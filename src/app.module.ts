import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AuthModule } from './auth/auth.module';

import { UsersModule } from './users/users.module';
import { PostsModule } from './posts/posts.module';
import { SubscriptionsModule } from './subscriptions/subscriptions.module';
import { CommentsModule } from './comments/comments.module';
import { MediasModule } from './medias/medias.module';
import { LikesModule } from './likes/likes.module';

import { ChatsModule } from './chats/chats.module';
import { MailModule } from './mail/mail.module';


/**
 * AppModule
 * 
 * Root module of the social media application that orchestrates all feature modules
 * and configures global services.
 * 
 * Core Responsibilities:
 * - Configure environment variables from .env file
 * - Establish MySQL database connection with TypeORM
 * - Load and initialize all feature modules
 * 
 * Feature Modules:
 * - AuthModule: Handles user authentication, JWT tokens, and OTP verification
 * - UsersModule: Manages user profiles and user information updates
 * - PostsModule: Handles post creation and retrieval with media attachments
 * - SubscriptionsModule: Manages user subscription plans and tiers
 * - CommentsModule: Handles comments on posts
 * - MediasModule: Manages media files (images, videos) associated with posts
 * - LikesModule: Handles user likes on posts
 * - ChatsModule: Manages real-time messaging with WebSocket support
 * - MailModule: Sends emails (OTP, notifications, etc.)
 */
@Module({
  imports: [
    
    /**
     * Global Configuration Module
     * - Loads environment variables from .env file
     * - Makes configuration globally available throughout the application
     */
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),

    /**
     * TypeORM Database Configuration
     * - Establishes connection to MySQL database
     * - Uses async configuration to read database credentials from ConfigService
     * - Enables automatic entity synchronization with database schema
     * - Auto-loads all entities marked with @Entity() decorator
     * 
     * Database Connection Details:
     * - Type: MySQL
     * - Host, Port, Username, Password: Retrieved from environment variables
     * - Database Name: Retrieved from environment variables
     * - Synchronize: Enabled to auto-sync entities with database
     * - AutoLoadEntities: Enabled for automatic entity discovery
     */
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        // Database type configuration
        type: configService.get<any>('DB_TYPE'),
        // Database host address
        host: configService.get<string>('DB_HOST'),
        // Database port number
        port: configService.get<number>('DB_PORT'),
        // Database username for authentication
        username: configService.get<string>('DB_USERNAME'),
        // Database password for authentication
        password: configService.get<string>('DB_PASSWORD'),
        // Database schema name
        database: configService.get<string>('DB_NAME'),
        // Auto-sync database schema with entities
        synchronize: true,
        // Automatically load all entities in the application
        autoLoadEntities: true,
      })
    }),

    // Authentication module with JWT and OTP functionality
    AuthModule,

    // User profile management module
    UsersModule,

    // Post creation and retrieval module with media support
    PostsModule,

    // Subscription and payment tier management module
    SubscriptionsModule,

    // Comments on posts module
    CommentsModule,

    // Media files management module
    MediasModule,

    // Post likes functionality module
    LikesModule,

    // Real-time chat messaging module with WebSocket
    ChatsModule,

    // Email sending service module
    MailModule,
    
  ],
  // Controllers available at application root
  controllers: [AppController,],
  // Global services and providers
  providers: [AppService],
})
export class AppModule {}
