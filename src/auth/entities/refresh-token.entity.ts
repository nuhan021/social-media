import { Column, CreateDateColumn, Entity, ManyToOne, PrimaryGeneratedColumn } from "typeorm";
import { Auth } from "./auth.entity";

@Entity({ name: 'token' })
export class RefreshToken {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    token: string;

    @Column({ default: false })
    revoked: boolean;

    @CreateDateColumn()
    createdAt: Date;

    @CreateDateColumn()
    updateAt: Date;

    @ManyToOne(() => Auth, (auth) => auth.tokens, {onDelete: 'CASCADE'})
    auth: Auth;
}