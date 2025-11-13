import { Module } from '@nestjs/common';
import { Media } from './entities/media.entity';
import { TypeOrmModule } from '@nestjs/typeorm';

@Module({
    imports: [
        TypeOrmModule.forFeature([Media]),
    ],
    exports: [TypeOrmModule]
})
export class MediasModule { }
