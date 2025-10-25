import { Component, EventEmitter, Input, Output, OnChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { UserReadDTO, UserUpdateDTO } from '../../../models/user.model';
import { UserService } from '../../../services/user.service';
import { NotificationService } from '../../../services/notification.service';

@Component({
  selector: 'app-edit-profile-modal',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule
  ],
  templateUrl: './edit-profile-modal.component.html',
  styleUrls: ['./edit-profile-modal.component.scss']
})
export class EditProfileModalComponent implements OnChanges {
  @Input() isOpen = false;
  @Input() currentUser: UserReadDTO | null = null;
  @Output() close = new EventEmitter<void>();
  @Output() profileUpdated = new EventEmitter<UserReadDTO>();

  user: UserUpdateDTO = {
    id: 0,
    firstName: '',
    lastName: '',
    email: '',
    country: '',
    role: '',
    isActive: true,
    isDeleted: false
  };

  constructor(
    private userService: UserService,
    private notificationService: NotificationService
  ) {}

  ngOnChanges(): void {
    if (this.currentUser && this.isOpen) {
      this.user = {
        id: this.currentUser.id,
        firstName: this.currentUser.firstName,
        lastName: this.currentUser.lastName,
        email: this.currentUser.email,
        country: this.currentUser.country,
        role: this.currentUser.role,
        isActive: this.currentUser.isActive,
        isDeleted: this.currentUser.isDeleted
      };
    }
  }

  onCancel(): void {
    this.close.emit();
  }

  onSave(): void {
    if (!this.user.firstName || !this.user.lastName || !this.user.email) {
      this.notificationService.error('Please fill in all required fields');
      return;
    }

    this.userService.updateProfile(this.user.id, this.user).subscribe({
      next: () => {
        this.notificationService.success('Profile updated successfully!');
        const updatedUser: UserReadDTO = {
          id: this.user.id,
          firstName: this.user.firstName,
          lastName: this.user.lastName,
          email: this.user.email,
          country: this.user.country,
          role: this.user.role,
          isActive: this.user.isActive,
          isDeleted: this.user.isDeleted
        };
        this.profileUpdated.emit(updatedUser);
        this.close.emit();
      },
      error: (error: any) => {
        console.error('Error updating profile:', error);
        this.notificationService.error('Failed to update profile');
      }
    });
  }

  onOverlayClick(event: MouseEvent): void {
    if (event.target === event.currentTarget) {
      this.onCancel();
    }
  }
}
