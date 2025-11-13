import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Auth } from './entities/auth.entity';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { RefreshToken } from './entities/refresh-token.entity';
import { PassportModule } from '@nestjs/passport';
import { JwtModule } from '@nestjs/jwt';
import jwtAccessTokenConfig from './config/jwt-access-token.config';
import { ConfigModule } from '@nestjs/config';
import jwtRefreshTokenConfig from './config/jwt-refresh-token.config';
import { JwtAccessTokenStrategy } from './strategy/jwt-acess-token.strategy';
import { JwtRefreshTokenStrategy } from './strategy/jwt-refresh-token.strategy';
import { MailModule } from 'src/mail/mail.module';

/**
 * AuthModule
 * 
 * Handles all authentication-related functionality for the application including:
 * - User signup with OTP verification
 * - User login with JWT token generation
 * - Token refresh and access token creation
 * - User logout and session management
 * 
 * Imports:
 * - TypeOrmModule: Registers Auth and RefreshToken entities for database operations
 * - PassportModule: Provides Passport authentication strategies framework
 * - JwtModule: Handles JWT token signing and verification for access tokens
 * - ConfigModule: Manages JWT configuration (access and refresh token configs)
 * - MailModule: Sends OTP emails during signup process
 * 
 * Controllers:
 * - AuthController: Handles HTTP endpoints for auth operations
 * 
 * Providers:
 * - AuthService: Core authentication business logic
 * - JwtAccessTokenStrategy: Validates JWT access tokens from requests
 * - JwtRefreshTokenStrategy: Validates JWT refresh tokens for token renewal
 */
@Module({
    imports: [
        // Register Auth and RefreshToken entities for database access
        TypeOrmModule.forFeature([Auth, RefreshToken]),
        // Enable Passport authentication framework
        PassportModule,
        // Register JWT module with async configuration for access tokens
        JwtModule.registerAsync(jwtAccessTokenConfig.asProvider()),
        // Load JWT access token configuration globally
        ConfigModule.forFeature(jwtAccessTokenConfig),
        // Load JWT refresh token configuration globally
        ConfigModule.forFeature(jwtRefreshTokenConfig),
        // Import mail service for sending OTP emails
        MailModule
    ],
    // Export controller to handle incoming HTTP requests
    controllers: [AuthController],
    // Register services and strategies for authentication
    providers: [AuthService, JwtAccessTokenStrategy, JwtRefreshTokenStrategy],
})
export class AuthModule { }
