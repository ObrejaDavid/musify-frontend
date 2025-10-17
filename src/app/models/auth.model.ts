import { UserRole } from './user-role.enum';

export interface UserLoginDTO {
  email: string;
  password: string;
}

export interface UserRegisterDTO {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  country: string;
}

export interface ForgotPasswordDTO {
  email: string;
}

export interface ResetPasswordDTO {
  token: string;
  newPassword: string;
}

export interface AuthResponse {
  token: string;
  user: {
    id?: number;
    firstName: string;
    lastName: string;
    email: string;
    role: UserRole;
  };
}

export class UserLogin implements UserLoginDTO {
  email!: string;
  password!: string;
  constructor(value?: Partial<UserLogin>) {
    if (value) Object.assign(this, value);
  }
}

export class UserRegister implements UserRegisterDTO {
  firstName!: string;
  lastName!: string;
  email!: string;
  password!: string;
  confirmPassword?: string; 
  country!: string;
  constructor(value?: Partial<UserRegister>) {
    if (value) Object.assign(this, value);
  }
}

export class ForgotPasswordRequest implements ForgotPasswordDTO {
  email!: string;
  constructor(value?: Partial<ForgotPasswordRequest>) {
    if (value) Object.assign(this, value);
  }
}

export class ResetPasswordRequest implements ResetPasswordDTO {
  token!: string;
  newPassword!: string;
  constructor(value?: Partial<ResetPasswordRequest>) {
    if (value) Object.assign(this, value);
  }
}

