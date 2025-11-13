import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity';
import { UpdateUserDto } from './dot/update.user.dto';

/**
 * UsersService
 * 
 * Handles user-related operations including:
 * - Retrieving user profile information with subscription details
 * - Updating user profile information with timestamp tracking
 * 
 * Manages relationships between:
 * - Users and their authentication records
 * - Users and their subscription tier information
 */
@Injectable()
export class UsersService {
    constructor(
        // Repository for User entity database operations
        @InjectRepository(User)
        private readonly userRepository: Repository<User>,
    ) {}

    /**
     * Retrieves a user's profile information by authentication ID
     * Loads associated subscription data for the user
     * 
     * @param authId - User's authentication ID from JWT token
     * @returns User entity with loaded subscription relation
     * @throws NotFoundException if user is not found
     * 
     * @example
     * const user = await this.getUser(1); // Returns user with subscription info
     */
    async getUser(authId: number): Promise<User> {
        // Query user by authentication ID and load subscription relation
        const user = await this.userRepository.findOne({
            where: {auth: {id: authId}},
            relations: ['subscription']
        });

        if(!user) throw new NotFoundException('User not fount!');

        return user;
    }

    /**
     * Updates a user's profile information
     * Automatically sets the update timestamp to current date/time
     * 
     * Process:
     * 1. Find user by authentication ID
     * 2. Merge update data into user entity
     * 3. Set updateAt timestamp to current time
     * 4. Save changes to database
     * 
     * @param authId - User's authentication ID from JWT token
     * @param updateUserDto - Data Transfer Object containing fields to update
     * @returns Updated User entity
     * @throws NotFoundException if user is not found
     * 
     * @example
     * const updatedUser = await this.updateUser(1, { userName: 'newName' });
     */
    async updateUser(authId: number, updateUserDto: UpdateUserDto): Promise<User> {
        // Find user by authentication ID
        const user = await this.userRepository.findOne({
            where: {auth: {id: authId}},
        });

        if(!user) throw new NotFoundException('User not fount!');

        // Merge provided update data into the user entity
        Object.assign(user, updateUserDto);

        // Update the modification timestamp to current date/time
        user.updateAt = new Date();

        // Save updated user entity to database
        return this.userRepository.save(user);
    }
}
