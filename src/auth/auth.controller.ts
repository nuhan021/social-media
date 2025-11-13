import { BadRequestException, Body, Controller, Delete, Get, Post, UnauthorizedException, UseGuards } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthDto } from './dto/auth.dto';
import { AuthGuard } from '@nestjs/passport';
import { Token } from './decorator/token.decorator';
import { User } from './decorator/user.decorator';
import { MailService } from 'src/mail/mail.service';
import { OtpVerifyDto } from './dto/otp-verify.dto';


@Controller('auth')
export class AuthController {

    constructor(private readonly authService: AuthService, private readonly mailService: MailService) { }

    // create new account
    @Post('signup')
    async signup(@Body() signupDto: AuthDto) {
        // Generate a one-time password (OTP) and store it with the user's credentials
        const otp = this.authService.generateOtp(signupDto.email, signupDto.password);
        
        // Send the OTP to the user's email address for verification
        await this.mailService.sendOtpEmail(signupDto.email, otp);
        
        // Return success message to confirm OTP was sent
        return { message: 'OTP sent successfully' };
    }


    @Post('verify-otp')
    async verifyOtp(@Body() otpVerifyDto: OtpVerifyDto) {
        // Validate the OTP against the email
        const isValid = this.authService.verifyOtp(otpVerifyDto.email, otpVerifyDto.otp);
        if (!isValid) throw new BadRequestException('Invalid or expired OTP');
        
        // Retrieve the stored record with the user's password hash
        const record = this.authService.getRecord(otpVerifyDto.email);
        if (!record?.password) throw new BadRequestException('Password not found');
        
        // Prepare the sign-up DTO with email and password from the record
        const signUpDto = new AuthDto();
        signUpDto.email = otpVerifyDto.email;
        signUpDto.password = record.password;
        
        // Clean up the temporary record after extracting credentials
        this.authService.deleteRecord(otpVerifyDto.email);
        
        // Create the user account and return authentication tokens
        return await this.authService.signUp(signUpDto);
    }

    // login user account
    @Post('login')
    async login(@Body() loginDto: AuthDto) {
        // Authenticate user credentials and return access and refresh tokens
        return await this.authService.login(loginDto);
    }

    // logout user
    @UseGuards(AuthGuard('jwt-refresh'))
    @Delete('logout')
    async logout(@Token() refreshToken: string, @User('id') id: number) {
        // Invalidate the refresh token and remove user's session
        await this.authService.logout(refreshToken, id);
        return 'logout successful';
    }

    // create access token
    @UseGuards(AuthGuard('jwt-refresh'))
    @Post('token')
    async createAccessToken(@Token() refreshToken: string, @User('id') id: number) {
        // Generate a new access token using the valid refresh token
        return await this.authService.createAccessToken(refreshToken, id);
    }
}
