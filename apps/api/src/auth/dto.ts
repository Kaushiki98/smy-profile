import { IsEmail, IsOptional, IsString, Matches, MaxLength, MinLength } from "class-validator";

const passwordRule = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{10,}$/;
const gstinRule = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/;
const panRule = /^[A-Z]{5}[0-9]{4}[A-Z]$/;

export class RegisterBuyerDto {
  @IsString() @MinLength(2) @MaxLength(120) fullName!: string;
  @IsString() @MinLength(2) @MaxLength(180) companyName!: string;
  @IsEmail() email!: string;
  @IsString() @MinLength(8) @MaxLength(24) phone!: string;
  @IsString() @MinLength(2) country!: string;
  @IsString() @MinLength(2) state!: string;
  @IsString() @MinLength(2) city!: string;
  @IsString() @MinLength(5) @MaxLength(300) businessAddress!: string;
  @IsString() @MinLength(2) businessType!: string;
  @IsOptional() @Matches(gstinRule, { message: "Enter a valid GSTIN or leave it blank" }) gstin?: string;
  @IsOptional() @IsString() @MaxLength(80) registrationNumber?: string;
  @IsString()
  @Matches(passwordRule, { message: "Use at least 10 characters with upper case, lower case and a number" })
  password!: string;
}

export class RegisterSupplierDto {
  @IsString() @MinLength(2) supplierName!: string;
  @IsString() @MinLength(2) companyName!: string;
  @IsString() @MinLength(2) contactPerson!: string;
  @IsEmail() email!: string;
  @IsString() @MinLength(8) phone!: string;
  @IsString() country!: string;
  @IsString() state!: string;
  @IsString() district!: string;
  @IsString() @MinLength(5) address!: string;
  @Matches(gstinRule, { message: "Enter a valid GSTIN" }) gstin!: string;
  @IsOptional() @Matches(panRule, { message: "Enter a valid PAN or leave it blank" }) pan?: string;
  @IsOptional() @IsString() registrationNumber?: string;
  @IsString() businessCategory!: string;
  @IsString() materialSourcingLocation!: string;
  @IsString()
  @Matches(passwordRule, { message: "Use at least 10 characters with upper case, lower case and a number" })
  password!: string;
}

export class LoginDto {
  @IsEmail() email!: string;
  @IsString() password!: string;
}

export class MfaDto {
  @IsString() mfaToken!: string;
  @IsString() @Matches(/^\d{6}$/) code!: string;
}

export class EmailTokenDto {
  @IsString() @MinLength(20) token!: string;
}

export class ForgotDto {
  @IsEmail() email!: string;
}

export class ResetDto {
  @IsString() @MinLength(20) token!: string;
  @IsString()
  @Matches(passwordRule, { message: "Use at least 10 characters with upper case, lower case and a number" })
  password!: string;
}

export class ChangePasswordDto {
  @IsString() currentPassword!: string;
  @IsString()
  @Matches(passwordRule, { message: "Use at least 10 characters with upper case, lower case and a number" })
  newPassword!: string;
}

export class EnableMfaDto {
  @IsString() @Matches(/^\d{6}$/) code!: string;
}
