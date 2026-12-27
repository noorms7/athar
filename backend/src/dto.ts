import { IsArray, IsBoolean, IsEmail, IsIn, IsInt, IsOptional, IsString, Matches, MaxLength, MinLength } from 'class-validator';

export class LoginDto { @IsEmail() email: string; @IsString() @MaxLength(200) password: string; }

export class BookDto {
  @IsString() @MaxLength(200) title: string;
  @IsString() @MaxLength(200) author: string;
  @IsString() @MaxLength(30) year: string;
  @IsOptional() @IsString() @MaxLength(60) genre?: string;
  @IsIn(['ar', 'en', 'fr']) lang: string;
  @IsOptional() @IsString() @MaxLength(4000) synopsis?: string;
  @IsOptional() @IsIn(['AVAILABLE', 'LOANED']) status?: string;
  @IsOptional() @IsInt() position?: number;
}
export class EventDto {
  @IsString() @MaxLength(200) title: string;
  @IsOptional() @IsString() @MaxLength(3000) description?: string;
  @IsOptional() @IsString() @MaxLength(100) date?: string;
  @IsOptional() @IsBoolean() published?: boolean;
}
export class PostDto {
  @IsString() @MaxLength(200) title: string;
  @IsOptional() @IsString() @MaxLength(500) excerpt?: string;
  @IsOptional() @IsString() @MaxLength(20000) body?: string;
  @IsOptional() @IsBoolean() published?: boolean;
}
export class CollectionDto {
  @IsString() @MaxLength(120) nameAr: string;
  @IsOptional() @IsString() @MaxLength(120) nameEn?: string;
  @IsOptional() @IsString() @MaxLength(120) nameFr?: string;
  @IsArray() @IsInt({ each: true }) bookIds: number[];
}
export class BorrowDto {
  @IsInt() bookId: number;
  @IsOptional() @IsString() @MaxLength(40) phone?: string;
}
export class RegisterDto {
  @IsString() @MinLength(2) @MaxLength(100) name: string;
  @IsEmail() email: string;
  @IsString() @MinLength(8) @MaxLength(100) password: string;
}
export class MessageDto {
  @IsString() @MinLength(2) @MaxLength(100) name: string;
  @IsEmail() email: string;
  @IsString() @MinLength(2) @MaxLength(3000) message: string;
}
export class SubscribeDto { @IsEmail() email: string; }
export class StatusDto { @IsIn(['PENDING', 'APPROVED', 'REJECTED', 'RETURNED']) status: string; }
export class ReadDto { @IsBoolean() read: boolean; }
