import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { UserService } from '../../services/user.service';
import { UserReadDTO } from '../../models/user.model';
import { RoutePaths } from '../../config/route-paths';
import { Router, RouterModule } from '@angular/router';
import { EditProfileModalComponent } from '../shared/edit-profile-modal/edit-profile-modal.component';
import { DeleteAccountModalComponent } from '../shared/delete-account-modal/delete-account-modal.component';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [
    CommonModule, 
    MatCardModule, 
    MatIconModule,
    MatButtonModule,
    MatProgressSpinnerModule,
    RouterModule,
    EditProfileModalComponent,
    DeleteAccountModalComponent
  ],
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.scss']
})
export class ProfileComponent implements OnInit {
  routePaths = RoutePaths;
  user: UserReadDTO | null = null;
  isEditModalOpen = false;
  isDeleteModalOpen = false;

  constructor(private userService: UserService, private router: Router) {}

  ngOnInit(): void {
    this.userService.getProfile().subscribe({
      next: (res) => {
        this.user = res;
      },
      error: (err) => console.error('Failed to fetch profile', err)
    });
  }

  getRoleLabel(role: string): string {
    if (role === 'Admin') {
      return 'Administrator';
    } else if (role === 'User') {
      return 'Regular User';
    }
    return role;
  }

  getInitials(): string {
    if (!this.user) return '';
    const firstInitial = this.user.firstName?.charAt(0) || '';
    const lastInitial = this.user.lastName?.charAt(0) || '';
    return `${firstInitial}${lastInitial}`.toUpperCase();
  }

  hasGooglePhoto(): boolean {
    return !!localStorage.getItem('googlePhotoUrl');
  }

  getGooglePhotoUrl(): string {
    return localStorage.getItem('googlePhotoUrl') || '';
  }

  navigateToChangePassword(): void {
    this.router.navigate([`/${this.routePaths.changePassword}`]);
  }

  openEditModal(): void {
    this.isEditModalOpen = true;
  }

  closeEditModal(): void {
    this.isEditModalOpen = false;
  }

  openDeleteModal(): void {
    this.isDeleteModalOpen = true;
  }

  closeDeleteModal(): void {
    this.isDeleteModalOpen = false;
  }

  onProfileUpdated(updatedUser: UserReadDTO): void {
    this.user = updatedUser;
    this.closeEditModal();
  }
}
