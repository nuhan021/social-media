import { Body, Controller, Put, UseGuards } from '@nestjs/common';
import { SubscriptionsService } from './subscriptions.service';
import { AuthGuard } from '@nestjs/passport';
import { User } from 'src/auth/decorator/user.decorator';
import { UpdateSubscriptionDto } from './dto/update.subscription.dto';

/**
 * SubscriptionsController
 * 
 * Handles HTTP endpoints for user subscription operations:
 * - Updating user subscription tier and plan information
 * 
 * All endpoints require JWT access token authentication
 * User ID is extracted from the JWT token payload via @User decorator
 */
@Controller('subscription')
export class SubscriptionsController {
    constructor(
        // Inject SubscriptionsService for business logic operations
        private readonly subscriptionsService: SubscriptionsService,
    ){}

    /**
     * Updates the authenticated user's subscription plan/tier
     * 
     * HTTP Method: PUT
     * Route: /subscription
     * Authentication: Required (JWT access token)
     * 
     * @param id - Authenticated user's ID extracted from JWT token
     * @param updateSubscriptionDto - Request body containing subscription fields to update (subscription type, plan details, etc.)
     * @returns Updated Subscription entity with new plan information
     * @throws NotFoundException if subscription not found for the user
     */
    @UseGuards(AuthGuard('jwt-access'))
    @Put()
    async updateSubscription(@User('id') id: number, @Body() updateSubscriptionDto: UpdateSubscriptionDto) {
        // Delegate to service for subscription plan update
        return this.subscriptionsService.updateSubscription(id, updateSubscriptionDto);
    }
}
