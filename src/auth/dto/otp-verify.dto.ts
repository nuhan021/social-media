import { IsEmail, IsNotEmpty, IsString } from "class-validator";

export class OtpVerifyDto {
    @IsEmail()
    @IsNotEmpty()
    email: string;


    @IsString()
    @IsNotEmpty()
    otp: string;
}