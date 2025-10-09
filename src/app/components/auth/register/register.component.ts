import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { Router } from '@angular/router';
import { AuthService } from '../../../services/auth.service';
import { UserRegister, AuthResponse } from '../../../models/auth.model';
import { RoutePaths } from '../../../config/route-paths';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { NotificationService } from '../../../services/notification.service';
import { NotificationMessages } from '../../../constants/notification-messages';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, MatCardModule, MatFormFieldModule, MatInputModule, MatIconModule, MatButtonModule, MatProgressSpinnerModule],
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.scss']
})
export class RegisterComponent {
  newUser: UserRegister = new UserRegister();
  error: string | null = null;
  hidePassword = true;
  hideConfirmPassword = true;
  authLoading$!: Observable<boolean>;
  googleLoading$!: Observable<boolean>;

  constructor(
    private authService: AuthService,
    private router: Router,
    private notification: NotificationService
  ) {
    this.authLoading$ = this.authService.loading$;
   
  }

  validateEmail() {
    if (!this.newUser.email) {
      this.notification.error(NotificationMessages.auth.emailRequired);
      return false;
    } else if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(this.newUser.email)) {
      this.notification.error(NotificationMessages.auth.emailInvalid);
      return false;
    } else {
      return true;
    }
  }

  onSubmit() {
    this.error = null;
    if (!this.newUser.firstName || !this.newUser.lastName || !this.newUser.email || !this.newUser.password || !this.newUser.confirmPassword || !this.newUser.country) {
      this.notification.error(NotificationMessages.auth.allFieldsRequired);
      return;
    }
    if(this.newUser.password != this.newUser.confirmPassword) {
      this.notification.error(NotificationMessages.auth.passwordAndConfirmPasswordError);
      return;
    }
    if(!this.validateEmail()) return;
    this.authService.setLoading(true);
    const user: UserRegister = {
      email: this.newUser.email,
      password: this.newUser.password,
      confirmPassword: this.newUser.confirmPassword,
      firstName: this.newUser.firstName,
      lastName: this.newUser.lastName,
      country: this.newUser.country
    };

    this.authService.register(user).subscribe({
      next: (res: AuthResponse) => {
        this.authService.setLoading(false);
        this.error = null;
        this.notification.success(NotificationMessages.auth.registerSuccess);
        setTimeout(() => {
          this.router.navigate([`/${RoutePaths.login}`]);
        }, 1500);
      },
      error: (err: any) => {
        this.authService.setLoading(false);
        this.error = err.error?.message || err.error || 'Registration failed.';
      }
    });
  }
}
