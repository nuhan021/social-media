import { Module } from '@nestjs/common';
import { Comment } from './entities/comment.entity';
import { TypeOrmModule } from '@nestjs/typeorm';

@Module({
    imports: [
        TypeOrmModule.forFeature([Comment])
    ]
})
export class CommentsModule { }
