import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Post } from './entities/post.entity';
import { PostsController } from './posts.controller';
import { PostsService } from './posts.service';
import { MediasModule } from 'src/medias/medias.module';
import { UsersModule } from 'src/users/users.module';

@Module({
    imports: [
        TypeOrmModule.forFeature([Post]),
        MediasModule,
        UsersModule,
    ],
    controllers: [PostsController],
    providers: [PostsService]
})
export class PostsModule { }
