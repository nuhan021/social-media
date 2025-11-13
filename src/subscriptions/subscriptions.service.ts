import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Subscription } from './entities/subscription.entity';
import { Repository } from 'typeorm';
import { UpdateSubscriptionDto } from './dto/update.subscription.dto';

/**
 * SubscriptionsService
 * 
 * Handles subscription-related operations including:
 * - Updating user subscription tier and plan information
 * 
 * Manages relationships between:
 * - Subscriptions and their associated Users
 * - Users and their authentication records through subscription
 */
@Injectable()
export class SubscriptionsService {
    constructor(
        // Repository for Subscription entity database operations
        @InjectRepository(Subscription)
        private readonly subscriptionRepository: Repository<Subscription>,
    ){}

    /**
     * Updates a user's subscription plan/tier information
     * 
     * Process:
     * 1. Find subscription by user's authentication ID
     * 2. Merge update data into subscription entity
     * 3. Save updated subscription to database
     * 
     * @param authId - User's authentication ID from JWT token
     * @param updateSubscriptionDto - Data Transfer Object containing subscription fields to update (subscription type, plan details, etc.)
     * @returns Updated Subscription entity
     * @throws NotFoundException if subscription not found for the user
     * 
     * @example
     * const updatedSubscription = await this.updateSubscription(1, { subscriptionType: 'PREMIUM' });
     */
    async updateSubscription(authId: number, updateSubscriptionDto: UpdateSubscriptionDto): Promise<Subscription> {
        // Query subscription by user's authentication ID through user relationship
        const subscription = await this.subscriptionRepository.findOne({
            where: {user: {auth: {id: authId}}}
        })

        if(!subscription) throw new NotFoundException('subscription not found!');

        // Merge provided update data into the subscription entity
        Object.assign(subscription, updateSubscriptionDto);

        // Save updated subscription entity to database
        return await this.subscriptionRepository.save(subscription);
    }
}
