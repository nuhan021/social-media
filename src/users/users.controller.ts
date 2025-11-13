import { BadRequestException, Body, Controller, Get, Put, Req, UseGuards } from '@nestjs/common';
import { User } from 'src/auth/decorator/user.decorator';
import { UsersService } from './users.service';
import { AuthGuard } from '@nestjs/passport';
import { UpdateUserDto } from './dot/update.user.dto';

/**
 * UsersController
 * 
 * Handles HTTP endpoints for user profile operations:
 * - Retrieving authenticated user's profile information with subscription details
 * - Updating authenticated user's profile (address, bio, etc.)
 * 
 * All endpoints require JWT access token authentication
 * User ID is extracted from the JWT token payload via @User decorator
 */
@Controller('user')
export class UsersController {

    constructor(
        // Inject UsersService for business logic operations
        private readonly userService: UsersService,
    ){}

    /**
     * Retrieves the authenticated user's profile information
     * 
     * HTTP Method: GET
     * Route: /user
     * Authentication: Required (JWT access token)
     * 
     * @param id - Authenticated user's ID extracted from JWT token
     * @returns User entity with subscription information
     * @throws NotFoundException if user not found
     */
    @UseGuards(AuthGuard('jwt-access'))
    @Get()
    async user(@User('id') id: number) {
        // Delegate to service to retrieve user profile with subscription
        return await this.userService.getUser(id);
    }

    /**
     * Updates the authenticated user's profile information
     * 
     * HTTP Method: PUT
     * Route: /user
     * Authentication: Required (JWT access token)
     * 
     * Validation:
     * - At least one field (address or bio) must be provided
     * - Both fields can be updated simultaneously
     * 
     * @param id - Authenticated user's ID extracted from JWT token
     * @param updateUserDto - Request body containing fields to update (address, bio)
     * @returns Updated User entity with new timestamp
     * @throws BadRequestException if neither address nor bio is provided
     * @throws NotFoundException if user not found
     */
    @UseGuards(AuthGuard('jwt-access'))
    @Put()
    async updateUser(@User('id') id: number, @Body() updateUserDto: UpdateUserDto) {
        // Validate that at least one update field is provided
        if(updateUserDto.address === undefined && updateUserDto.bio === undefined) throw new BadRequestException('please provide atleast one argument!');
        
        // Delegate to service for user profile update
        return await this.userService.updateUser(id, updateUserDto);
    }

}
