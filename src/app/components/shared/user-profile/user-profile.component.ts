import { Component, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatMenuModule } from '@angular/material/menu';
import { RouterModule, Router } from '@angular/router';
import { MatDividerModule } from '@angular/material/divider';
import { RoutePaths } from '../../../config/route-paths';
import { UserReadDTO } from '../../../models/user.model';
import { UserRole } from '../../../models/user-role.enum';
import { CookieService } from 'ngx-cookie-service';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-user-profile',
  standalone: true,
  imports: [
    CommonModule,
    MatIconModule,
    MatButtonModule,
    MatMenuModule,
    MatDividerModule,
    RouterModule
  ],
  templateUrl: './user-profile.component.html',
  styleUrls: ['./user-profile.component.scss']
})
export class UserProfileComponent implements OnInit {
  @Input() user: UserReadDTO | null = null;
  routePaths = RoutePaths;
  userRole = UserRole;

  constructor(
    private router: Router, 
    private cookieService: CookieService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    const photoUrl = localStorage.getItem('googlePhotoUrl');
    if (photoUrl) {
      console.log('Google photo URL found:', photoUrl);
    } else {
      console.log('No Google photo URL in localStorage');
    }
  }

  getInitials(): string {
    if (!this.user) return '';
    
    const firstName = this.user.firstName?.charAt(0).toUpperCase() || '';
    const lastName = this.user.lastName?.charAt(0).toUpperCase() || '';
    
    return firstName + lastName;
  }

  hasGooglePhoto(): boolean {
    const photoUrl = localStorage.getItem('googlePhotoUrl');
    return !!photoUrl;
  }

  getGooglePhotoUrl(): string | null {
    const photoUrl = localStorage.getItem('googlePhotoUrl');
    return photoUrl;
  }

  onPhotoError(): void {
    console.error('Failed to load Google photo, falling back to initials');
    localStorage.removeItem('googlePhotoUrl');
  }

  onPhotoLoad(): void {
    console.log('Google photo loaded successfully');
  }

  isAdmin(): boolean {
    return this.user?.role?.toLowerCase() === 'admin';
  }

  logout(): void {
    this.authService.logout();
    localStorage.clear();
    this.router.navigate([this.routePaths.login]);
  }
}