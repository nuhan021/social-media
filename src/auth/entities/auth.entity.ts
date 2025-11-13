import { User } from "src/users/entities/user.entity";
import { Column, CreateDateColumn, Entity, JoinColumn, JoinTable, OneToMany, OneToOne, PrimaryGeneratedColumn } from "typeorm";
import { RefreshToken } from "./refresh-token.entity";
import { Exclude } from "class-transformer";

@Entity({name: "auth"})
export class Auth {
    @Exclude()
    @PrimaryGeneratedColumn()
    id: number;

    @Column({unique: true})
    userName: string;

    @Column({unique: true})
    email: string;

    @Exclude()
    @Column()
    password: string;

    @Exclude()
    @CreateDateColumn()
    createdAt: Date;

    @Exclude()
    @CreateDateColumn()
    updateAt: Date;

    @Exclude()
    @OneToMany(() => RefreshToken, (refreshToken) => refreshToken.auth)
    tokens: RefreshToken[]

    @Exclude()
    @OneToOne(() => User, (user) => user.auth, {cascade: true})
    @JoinColumn()
    user: User
}