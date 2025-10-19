import { UserRole } from './user-role.enum';

export interface User {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  passwordHash?: string;
  country: string;
  role: UserRole;
  isActive: boolean;
  isDeleted: boolean;
  token?: string;
}

export interface UserReadDTO {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  country: string;
  role: string;
  isActive: boolean;
  isDeleted: boolean;
}

export interface UserCreateDTO {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  country: string;
  role: string;
  isActive: boolean;
}

export interface UserUpdateDTO {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  country: string;
  role: string;
  isActive: boolean;
  isDeleted: boolean;
}

export interface ChangeUserRoleDTO {
  role: string;
}