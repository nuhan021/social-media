import { IsEnum, IsNotEmpty, IsOptional, IsString } from "class-validator";
import { SubscriptionType } from "enum";

export class UpdateSubscriptionDto {
    @IsEnum(SubscriptionType, { message: 'Invalid subscription type' })
    subscriptionType?: SubscriptionType;
}