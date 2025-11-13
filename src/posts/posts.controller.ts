import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { User } from 'src/auth/decorator/user.decorator';
import { PostsService } from './posts.service';
import { CreatePostDto } from './dto/create.post.dto';

/**
 * PostsController
 * 
 * Handles HTTP endpoints for post-related operations:
 * - Creating new posts with media attachments
 * - Retrieving all posts for authenticated users
 * 
 * All endpoints require JWT access token authentication
 * User ID is extracted from the JWT token payload via @User decorator
 */
@Controller('posts')
export class PostsController {
    
    constructor(
        // Inject PostsService for business logic operations
        private readonly postsService: PostsService,
    ){}

    /**
     * Creates a new post with associated media
     * 
     * HTTP Method: POST
     * Route: /posts/create
     * Authentication: Required (JWT access token)
     * 
     * @param id - Authenticated user's ID extracted from JWT token
     * @param createPostDto - Request body containing caption, image link, and media type
     * @returns Created Media entity with post association
     * @throws NotFoundException if user not found
     * @throws InternalServerErrorException if creation fails
     */
    @UseGuards(AuthGuard('jwt-access'))
    @Post('create')
    async createPost(@User('id') id: number, @Body() createPostDto: CreatePostDto) {
        // Delegate to service for post creation with user context
        return await this.postsService.createPost(id, createPostDto);
    }

    /**
     * Retrieves all posts created by the authenticated user
     * 
     * HTTP Method: GET
     * Route: /posts
     * Authentication: Required (JWT access token)
     * 
     * @param id - Authenticated user's ID extracted from JWT token
     * @returns Array of Post entities with loaded media relations
     * @throws NotFoundException if no posts found for user
     */
    @UseGuards(AuthGuard('jwt-access'))
    @Get()
    async getAllPost(@User('id') id: number) {
        // Delegate to service to retrieve user's posts
        return await this.postsService.getAll(id);
    }

}
