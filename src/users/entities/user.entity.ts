import { Subscription } from "src/subscriptions/entities/subscription.entity";
import { Auth } from "src/auth/entities/auth.entity";
import { Post } from "src/posts/entities/post.entity";
import { Comment } from "src/comments/entities/comment.entity";
import { Column, CreateDateColumn, Entity, JoinColumn, JoinTable, OneToMany, OneToOne, PrimaryGeneratedColumn } from "typeorm";
import { Like } from "src/likes/entities/like.entity";

@Entity({name: 'user'})
export class User {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({nullable: false})
    userName: string;

    @Column({nullable: true})
    bio: string;

    @Column({nullable: true})
    address: string;

    @CreateDateColumn()
    createdAt: Date;
    
    @CreateDateColumn()
    updateAt: Date;

    @OneToOne(() => Auth, (auth) => auth.user)
    auth: Auth

    @OneToMany(() => Post, (post) => post.user)
    posts: Post[]

    @OneToOne(() => Subscription, (subscription) => subscription.user, {cascade: true})
    @JoinColumn()
    subscription: Subscription

    @OneToMany(() => Comment, (comment) => comment.user)
    comments: Comment[]

    @OneToMany(() => Like, (like) => like.user)
    likes: Like[];
}