export interface ChangePasswordDTO {
  currentPassword: string;
  newPassword: string;
}

export type ChangePasswordRequest = ChangePasswordDTO;
