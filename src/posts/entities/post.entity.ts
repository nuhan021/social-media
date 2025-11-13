import { Comment } from "src/comments/entities/comment.entity";
import { Like } from "src/likes/entities/like.entity";
import { Media } from "src/medias/entities/media.entity";
import { User } from "src/users/entities/user.entity";
import { Column, CreateDateColumn, Entity, ManyToOne, OneToMany, PrimaryGeneratedColumn } from "typeorm";


@Entity({ name: 'post' })
export class Post {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ nullable: true })
    caption: string;

    @CreateDateColumn()
    createdAt: Date;

    @CreateDateColumn()
    updateAt: Date;

    @ManyToOne(() => User, (user) => user.posts, {onDelete: 'CASCADE'})
    user: User;

    @OneToMany(() => Comment, (comment) => comment.post)
    comments: Comment[]

    @OneToMany(() => Media, (media) => media.post)
    medias: Media[]

    @OneToMany(() => Like, (like) => like.post)
    likes: Like[];
}