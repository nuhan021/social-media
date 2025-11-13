import { Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Post } from './entities/post.entity';
import { Repository } from 'typeorm';
import { CreatePostDto } from './dto/create.post.dto';
import { Media } from 'src/medias/entities/media.entity';
import { User } from 'src/users/entities/user.entity';

/**
 * PostsService
 * 
 * Handles all post-related operations including:
 * - Creating new posts with associated media
 * - Retrieving user's posts with their media files
 * 
 * Manages relationships between:
 * - Posts and their creators (Users)
 * - Posts and their associated media files
 */
@Injectable()
export class PostsService {
    constructor(
        // Repository for Post entity database operations
        @InjectRepository(Post)
        private readonly postRepository: Repository<Post>,

        // Repository for Media entity database operations
        @InjectRepository(Media)
        private readonly mediaRepository: Repository<Media>,

        // Repository for User entity database operations
        @InjectRepository(User)
        private readonly userRepository: Repository<User>,
    ) {}

    /**
     * Creates a new post with associated media file
     * 
     * Process:
     * 1. Finds the user by authentication ID
     * 2. Creates a Post entity with caption and user reference
     * 3. Creates a Media entity linked to the post with image link and type
     * 
     * @param id - User's authentication ID from JWT token
     * @param createPostDto - Data Transfer Object containing caption, image link, and media type
     * @returns Created Media entity associated with the post
     * @throws NotFoundException if user is not found
     * @throws InternalServerErrorException if post or media creation fails
     */
    async createPost(id: number, createPostDto: CreatePostDto): Promise<Media> {
        // Find user by authentication ID
        const user = await this.userRepository.findOne({
            where: {auth: {id: id}}
        })

        if(!user) throw new NotFoundException('User not found');

        // Create new post entity with caption and user relationship
        const postEntity = this.postRepository.create({
            caption: createPostDto.caption,
            user: user,
        });

        // Save post entity to database
        const post = await this.postRepository.save(postEntity);

        if(!post) throw new InternalServerErrorException('something went wrong!');

        // Create media entity for the post with image link and media type
        const mediaEntity = this.mediaRepository.create({
            link: createPostDto.imgLink,
            mediaType: createPostDto.type,
            post: post
        });

        // Save media entity to database
        const media = await this.mediaRepository.save(mediaEntity);

        if(!media) throw new InternalServerErrorException('something went wrong!');

        return media;
    }

    /**
     * Retrieves all posts created by a specific user with their associated media
     * 
     * @param id - User's authentication ID from JWT token
     * @returns Array of Post entities with loaded media relations
     * @throws NotFoundException if no posts found for the user
     */
    async getAll(id: number):Promise<Post[]> {
        // Query posts by user's authentication ID with media relations loaded
        const posts = await this.postRepository.find({
            where: {user: {auth: {id: id}}},
            relations: ['medias']
        })

        if(posts.length === 0) throw new NotFoundException('posts not found!');

        if(!posts) throw new NotFoundException('user not found!');

        return posts;
    }
}
