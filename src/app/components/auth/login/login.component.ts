import { Component, OnInit, AfterViewInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../../services/auth.service';
import { GoogleAuthService } from '../../../services/google-auth.service';
import { UserLogin, AuthResponse } from '../../../models/auth.model';
import { GoogleCredentialResponse } from '../../../models/google-auth.model';
import { RoutePaths } from '../../../config/route-paths';
import { NotificationMessages } from '../../../constants/notification-messages';
import { NotificationService } from '../../../services/notification.service';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatDividerModule } from '@angular/material/divider';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { CookieService } from 'ngx-cookie-service';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    CommonModule, 
    FormsModule, 
    HttpClientModule, 
    RouterModule, 
    MatCardModule, 
    MatFormFieldModule, 
    MatInputModule, 
    MatIconModule, 
    MatButtonModule, 
    MatDividerModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss']
})
export class LoginComponent implements OnInit, AfterViewInit, OnDestroy {
  email: string = '';
  password: string = '';
  error: string | null = null;
  errorMessage: string = '';
  public routePaths = RoutePaths;
  hidePassword = true;
  googleLoading$!: Observable<boolean>;
  authLoading$!: Observable<boolean>;

  constructor(
    private authService: AuthService, 
    private googleAuthService: GoogleAuthService,
    private router: Router, 
    private notification: NotificationService, 
    private cookieService: CookieService
  ) {
    this.googleLoading$ = this.googleAuthService.loading$;
    this.authLoading$ = this.authService.loading$;
  }

  ngOnInit(): void {
    this.googleAuthService.googleCredential$.subscribe({
      next: (response: GoogleCredentialResponse) => {
        const decodedToken = this.googleAuthService.decodeJwtToken(response.credential);
        if (decodedToken) {
          if (decodedToken.picture) {
            localStorage.setItem('googlePhotoUrl', decodedToken.picture);
          }
          
          this.authService.loginWithGoogle(response.credential).subscribe({
            next: (authResponse: AuthResponse) => {
              this.googleAuthService.setLoading(false);
              this.error = null;
              this.notification.success('Google Sign-In successful!');
              this.router.navigate([`/${RoutePaths.home}`]);
            },
            error: (error: any) => {
              this.googleAuthService.setLoading(false);
              console.error('Google login error:', error);
              this.error = error.error?.message || error.error || 'Google Sign-In failed.';
              this.notification.error('Google Sign-In failed');
            }
          });
        }
      },
      error: (error: any) => {
        console.error('Google Sign-In error:', error);
        this.notification.error('Google Sign-In failed');
        this.googleAuthService.setLoading(false);
      }
    });
  }

  ngAfterViewInit(): void {
    setTimeout(() => {
      this.googleAuthService.renderSignInButton('google-signin-button');
    }, 100);
  }

  validateEmail() {
    if (!this.email) {
      this.errorMessage = 'You must enter a value';
    } else if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(this.email)) {
      this.errorMessage = 'Not a valid email';
    } else {
      this.errorMessage = '';
    }
  }

  onSubmit() {
    this.validateEmail();
    if (!this.email || !this.password || this.errorMessage) return;
    
    this.authService.setLoading(true);
    const credentials: UserLogin = { email: this.email, password: this.password };
    
    this.authService.login(credentials).subscribe({
      next: (res: AuthResponse) => {
        this.authService.setLoading(false);
        this.cookieService.set('token', res.token, 7);
        this.error = null;
        localStorage.removeItem('googlePhotoUrl');
        this.notification.success(NotificationMessages.auth.loginSuccess);
        this.router.navigate([`/${RoutePaths.home}`]);
      },
      error: (err: any) => {
        this.authService.setLoading(false);
        this.error = err.error?.message || err.error || 'Login failed.';
        this.notification.error('Login failed');
      }
    });
  }

  handleGoogleSignIn(response: GoogleCredentialResponse): void {
    console.log('Handling Google Sign-In:', response);
    const userInfo = this.googleAuthService.decodeJwtToken(response.credential);
    console.log('User info from Google:', userInfo);
    
    if (userInfo && userInfo.picture) {
      localStorage.setItem('googlePhotoUrl', userInfo.picture);
      console.log('Stored Google photo URL:', userInfo.picture);
    }
    
    this.loginWithGoogleRetry(response.credential, 1);
  }

  private loginWithGoogleRetry(token: string, attempt: number, maxAttempts: number = 3): void {
    this.authService.loginWithGoogle(token).subscribe({
      next: (authResponse: AuthResponse) => {
        this.error = null;
        this.notification.success('Google Sign-In successful!');
        this.router.navigate([`/${RoutePaths.home}`]);
      },
      error: (err: any) => {
        console.error(`Google login error (attempt ${attempt}):`, err);
        
        const isTransientError = err.error?.message?.includes('transient failure') || 
                                 err.error?.message?.includes('timeout') ||
                                 err.status === 500 || err.status === 503;
        
        if (isTransientError && attempt < maxAttempts) {
          console.log(`Retrying Google login in ${attempt * 1000}ms... (attempt ${attempt + 1}/${maxAttempts})`);
          this.notification.info(`Login attempt failed, retrying... (${attempt}/${maxAttempts})`);
          
          setTimeout(() => {
            this.loginWithGoogleRetry(token, attempt + 1, maxAttempts);
          }, attempt * 1000);
        } else {
          this.error = err.error?.message || err.error || 'Google Sign-In failed.';
          localStorage.removeItem('googlePhotoUrl');
          if (attempt >= maxAttempts) {
            this.notification.error(`Google Sign-In failed after ${maxAttempts} attempts. Please try again.`);
          } else {
            this.notification.error('Google Sign-In failed');
          }
        }
      }
    });
  }

  ngOnDestroy(): void {

  }
}
