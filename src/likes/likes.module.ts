import { Module } from '@nestjs/common';
import { Like } from './entities/like.entity';
import { TypeOrmModule } from '@nestjs/typeorm';

@Module({
    imports: [
        TypeOrmModule.forFeature([Like])
    ]
})
export class LikesModule { }
