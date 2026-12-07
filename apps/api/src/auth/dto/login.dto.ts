import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, MinLength } from 'class-validator';

export class LoginDto {
  @ApiProperty({ example: 'admin' })
  @IsString()
  @IsNotEmpty()
  email!: string;

  @ApiProperty({ example: 'admin' })
  @IsString()
  @MinLength(1)
  password!: string;
}
