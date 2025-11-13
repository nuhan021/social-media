import { IsEnum, IsString } from "class-validator";
import { MediaType } from "enum";

export class CreatePostDto {
    @IsString()
    imgLink: string;

    @IsString()
    caption: string;

    @IsEnum(MediaType, {message: 'Invlide media type'})
    type: MediaType;
}