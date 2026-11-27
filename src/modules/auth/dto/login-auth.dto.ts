import { ApiProperty } from "@nestjs/swagger";
import { IsEmail, IsNotEmpty, MaxLength, MinLength } from "class-validator";
import { User } from "../interfaces/user.interface";

export class LoginAuthDto implements User {

    @ApiProperty({ description: 'Correo Electronico', example: 'rp@hm.com' })
    @IsNotEmpty()
    @IsEmail()
    email!: string;

    @ApiProperty({ description: 'Contraseña de usuario', example: '123456' })
    @MinLength(6)
    @MaxLength(25)
    @IsNotEmpty()
    password!: string;


}
