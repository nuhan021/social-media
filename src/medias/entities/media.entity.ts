
import { MediaType } from "enum";
import { Post } from "src/posts/entities/post.entity";
import { Column, CreateDateColumn, Entity, ManyToOne, PrimaryGeneratedColumn } from "typeorm";

@Entity({ name: 'media' })
export class Media {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ nullable: true })
    link: string;

    @Column({
        type: 'enum',
        enum: MediaType,
    })
    mediaType: MediaType;

    @CreateDateColumn()
    createdAt: Date;

    @CreateDateColumn()
    updateAt: Date;

    @ManyToOne(() => Post, (post) => post.medias, {onDelete: 'CASCADE'})
    post: Post;

}