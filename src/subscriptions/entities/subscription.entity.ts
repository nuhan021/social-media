import { SubscriptionType } from "enum";
import { User } from "src/users/entities/user.entity";
import { Column, CreateDateColumn, Entity, OneToOne, PrimaryGeneratedColumn } from "typeorm";

@Entity({name: 'subscription'})
export class Subscription {
    @PrimaryGeneratedColumn()
    id: number;
    
    @Column({
        type: 'enum',
        enum: SubscriptionType,
        default: SubscriptionType.FREE,
    })
    subscriptionType: SubscriptionType;

    @CreateDateColumn()
    startDate: Date;

    @CreateDateColumn()
    endDate: Date;

    @OneToOne(() => User, (user) => user.subscription, {onDelete: 'CASCADE'})
    user: User;
}