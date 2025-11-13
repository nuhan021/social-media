import { Post } from "src/posts/entities/post.entity";
import { User } from "src/users/entities/user.entity";
import { Column, CreateDateColumn, Entity, ManyToOne, PrimaryGeneratedColumn } from "typeorm";

@Entity({ name: 'comment' })
export class Comment {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    comment: string;

    @CreateDateColumn()
    createdAt: Date;

    @CreateDateColumn()
    updateAt: Date;

    @ManyToOne(() => User, (user) => user.comments, {onDelete: 'CASCADE'})
    user: User;

    @ManyToOne(() => Post, (post) => post.comments, {onDelete: 'CASCADE'})
    post: Post
}