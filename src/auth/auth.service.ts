import { BadRequestException, Inject, Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Auth } from './entities/auth.entity';
import { Repository } from 'typeorm';
import { AuthDto } from './dto/auth.dto';
import * as bcrypt from 'bcrypt';
import { plainToInstance } from 'class-transformer';
import { User } from 'src/users/entities/user.entity';
import { JwtService } from '@nestjs/jwt';
import jwtRefreshTokenConfig from './config/jwt-refresh-token.config';
import type { ConfigType } from '@nestjs/config';
import { RefreshToken } from './entities/refresh-token.entity';
import { Subscription } from 'src/subscriptions/entities/subscription.entity';
import { SubscriptionType } from 'enum';


@Injectable()
export class AuthService {

    private otpStore = new Map<string, { otp: string; expires: number; password: string}>(); // store otp

    constructor(
        @InjectRepository(Auth)
        private readonly authRepository: Repository<Auth>,

        @InjectRepository(RefreshToken)
        private readonly refreshTokenRepository: Repository<RefreshToken>,

        private readonly jwtService: JwtService,

        @Inject(jwtRefreshTokenConfig.KEY)
        private readonly refreshTokenConfig: ConfigType<typeof jwtRefreshTokenConfig>,
    ) { }


    // ========================== OTP Functions ==========================

    /**
     * Generates a 6-digit OTP and stores it with an expiration time of 5 minutes
     * @param email - User's email address
     * @param password - User's password to be stored temporarily with OTP
     * @returns Generated OTP string
     */
    generateOtp(email: string, password: string): string {
        // Generate a random 6-digit OTP
        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        // Set expiration time to 5 minutes from now
        const expires = Date.now() + 5 * 60 * 1000; // 5 min

        // Store OTP with expiration and password temporarily
        this.otpStore.set(email, { otp, expires, password});
        return otp;
    }

    /**
     * Verifies if the provided OTP matches the stored OTP and hasn't expired
     * @param email - User's email address
     * @param otp - OTP provided by user
     * @returns True if OTP is valid and not expired, false otherwise
     */
    verifyOtp(email: string, otp: string): boolean {
        // Retrieve the stored OTP record for the email
        const record = this.otpStore.get(email);
        if (!record) return false;
        // Check if OTP has expired
        if (Date.now() > record.expires) return false;
        // Verify OTP matches
        return record.otp === otp;
    }

    /**
     * Retrieves the temporarily stored record containing OTP, expiration, and password
     * @param email - User's email address
     * @returns Record object or undefined if not found
     */
    getRecord(email: string): { otp: string; expires: number; password: string; } | undefined {
        return this.otpStore.get(email);
    }

    /**
     * Deletes the temporary OTP record for an email after verification
     * @param email - User's email address
     * @returns True if deletion was successful
     */
    deleteRecord(email: string): boolean {
        this.otpStore.delete(email);
        return true;
    }

    // ======================== End OTP Functions ========================


    /**
     * Creates a new user account with email and password
     * Generates a unique username, hashes the password, and creates associated user and subscription entities
     * @param signUpDto - Data Transfer Object containing email and password
     * @returns Created Auth entity instance
     * @throws BadRequestException if user already exists, password hashing fails, or save operation fails
     */
    async signUp(signUpDto: AuthDto): Promise<Auth> {

        const email = signUpDto.email;

        // Check if user with this email already exists
        const finduUser = await this.authRepository.findOne(
            {
                where: { email }
            }
        )

        if (finduUser) throw new BadRequestException('user with this email already exist!');

        // Hash the password using bcrypt with salt rounds of 10
        try {
            signUpDto.password = await bcrypt.hashSync(signUpDto.password, 10);
        } catch {
            throw new BadRequestException('Password hashing failed!');
        }

        // Generate unique username from email (part before '@')
        let userName = email.split("@")[0]; // split before '@'
        let counter = 1;

        // Ensure username uniqueness by appending counter if needed
        while (await this.authRepository.findOne({ where: { userName } })) {
            userName = `${userName}${counter}`;
            counter++;
        }

        // Create user entity with generated username
        const userEntity = new User();
        userEntity.userName = userName;

        // Create subscription entity with FREE tier
        const subscriptionEntity = new Subscription();
        subscriptionEntity.subscriptionType = SubscriptionType.FREE;

        userEntity.subscription = subscriptionEntity;

        // Create auth entity with user relationship (cascade save)
        const signUpEntity = this.authRepository.create({
            userName: userName,
            email: signUpDto.email,
            password: signUpDto.password,
            user: userEntity, // trigger cascade 
        });

        let savedAuth: Auth;

        // Save auth entity to database
        try {
            savedAuth = await this.authRepository.save(signUpEntity);
        } catch {
            throw new BadRequestException('User save failed!');
        }

        return plainToInstance(Auth, savedAuth);
    }


    /**
     * Authenticates user by verifying email and password
     * Generates and stores JWT access and refresh tokens on successful authentication
     * @param loginDto - Data Transfer Object containing email and password
     * @returns Object containing refresh_token and access_token
     * @throws UnauthorizedException if email not found or password doesn't match
     * @throws BadRequestException if refresh token save fails
     */
    async login(loginDto: AuthDto): Promise<any> {
        const email = loginDto.email;
        const password = loginDto.password;

        // Check if email exists in database
        const user = await this.authRepository.findOne(
            {
                where: { email }
            }
        )

        if (!user) throw new UnauthorizedException('Wrong credential');

        // Verify password matches the stored hashed password
        const isPasswordMatch = await bcrypt.compareSync(password, user.password);
        if (!isPasswordMatch) throw new UnauthorizedException('Wrong credential');

        // Create JWT payload with user information
        const payload = {
            sub: user.id,
            userName: user.userName,
            email: user.email,
        }

        // Generate access token with default expiration (short-lived)
        const accessToken = this.jwtService.sign(payload);
        // Generate refresh token with longer expiration using refresh token config
        const refreshToken = this.jwtService.sign(payload, this.refreshTokenConfig)
        
        // Create refresh token entity for database storage
        const refreshTokenEntity = this.refreshTokenRepository.create({
            token: refreshToken,
            auth: user,
        });

        // Save refresh token to database
        try {
            await this.refreshTokenRepository.save(refreshTokenEntity);
        } catch {
            throw new BadRequestException('something wrong!');
        }

        return {
            refresh_token: refreshToken,
            access_token: accessToken,
        }
    }



    /**
     * Logs out user by revoking their refresh token
     * Sets the revoked flag on the refresh token to prevent token reuse
     * @param refreshToken - The refresh token to revoke
     * @param id - User ID for verification
     * @throws BadRequestException if user not found or refresh token is invalid
     */
    async logout(refreshToken: string, id: number): Promise<any> {
        // Find user by ID
        const user = await this.authRepository.findOneBy({ id });

        if (!user) throw new BadRequestException('Something wrong! 1');

        // Find the active (non-revoked) refresh token for the user
        const authUser = await this.refreshTokenRepository.findOne({
            where: { token: refreshToken, revoked: false, auth: { id: user.id } }
        })

        if (!authUser) throw new BadRequestException('Something wrong! 2');

        // Mark the refresh token as revoked to invalidate it
        authUser.revoked = true;

        // Save the revoked token status to database
        try {
            await this.refreshTokenRepository.save(authUser);
        } catch {
            throw new BadRequestException('something wrong! 3');
        }
    }


    /**
     * Generates a new access token using a valid refresh token
     * Validates that the refresh token hasn't been revoked before issuing new access token
     * @param refreshToken - Valid refresh token
     * @param id - User ID
     * @returns Object containing both refresh_token and newly generated access_token
     * @throws UnauthorizedException if refresh token is invalid, missing, or revoked
     * @throws NotFoundException if user is not found
     */
    async createAccessToken(refreshToken: string, id: number): Promise<any> {
        // Find the refresh token and verify it hasn't been revoked
        const refreshTokenEntity = await this.refreshTokenRepository.findOne({
            where: { token: refreshToken, revoked: false },
        });

        if (!refreshTokenEntity) throw new UnauthorizedException('login again');

        // Additional check to ensure token is not revoked
        if (refreshTokenEntity.revoked) throw new UnauthorizedException('login again');

        // Retrieve user entity by ID
        const userEntity = await this.authRepository.findOneBy({ id });

        if (!userEntity) throw new NotFoundException('user not found');

        // Create JWT payload with current user information
        const payload = {
            sub: userEntity.id,
            userName: userEntity.userName,
            email: userEntity.email,
        }
        
        // Generate new access token with default expiration
        const accessToken = this.jwtService.sign(payload);

        return {
            refresh_token: refreshToken,
            access_token: accessToken,
        }
    }
}
