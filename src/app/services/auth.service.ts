import { Injectable, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Observable, BehaviorSubject, throwError } from 'rxjs';
import { 
  UserLoginDTO,
  UserRegisterDTO,
  AuthResponse,
  ForgotPasswordDTO,
  ResetPasswordDTO,
  // Legacy classes for backwards compatibility
  UserLogin,
  UserRegister,
  ForgotPasswordRequest,
  ResetPasswordRequest
} from '../models/auth.model';
import { GoogleLoginRequest } from '../models/google-auth.model';
import { ApiRoutes } from '../config/route-paths';
import { ApiConnectionService } from './api-connection.service';
import { AudioService } from './audio.service';
import { tap, catchError, finalize } from 'rxjs/operators';
import { CookieService } from 'ngx-cookie-service';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private loadingSubject = new BehaviorSubject<boolean>(false);
  public loading$ = this.loadingSubject.asObservable();

  constructor(
    private api: ApiConnectionService, 
    private cookieService: CookieService,
    private audioService: AudioService,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {
    if (isPlatformBrowser(this.platformId)) {
      window.addEventListener('beforeunload', () => {
        this.audioService.stop();
      });
    }
  }

  // POST /api/Auth/login
  login(credentials: UserLoginDTO | UserLogin): Observable<AuthResponse> {
    this.setLoading(true);
    return this.api.post<AuthResponse>(
      `${ApiRoutes.auth}${ApiRoutes.login}`,
      credentials
    ).pipe(
      tap((response: AuthResponse) => {
        this.cookieService.set('token', response.token, 7);
        this.cookieService.set('user', JSON.stringify(response.user), 7);
        localStorage.setItem('token', response.token);
        this.setLoading(false);
      }),
      catchError(error => {
        this.setLoading(false);
        return throwError(() => error);
      })
    );
  }

  // POST /api/Auth/register
  register(user: UserRegisterDTO | UserRegister): Observable<any> {
    this.setLoading(true);
    return this.api.post<any>(
      `${ApiRoutes.auth}${ApiRoutes.register}`,
      user
    ).pipe(
      finalize(() => this.setLoading(false))
    );
  }

  // POST /api/Auth/google-login
  loginWithGoogle(googleToken: string): Observable<AuthResponse> {
    this.setLoading(true);
    const request: GoogleLoginRequest = { token: googleToken };
    return this.api.post<AuthResponse>(
      `${ApiRoutes.auth}/google-login`,
      request
    ).pipe(
      tap((response: AuthResponse) => {
        this.cookieService.set('token', response.token, 7);
        this.cookieService.set('user', JSON.stringify(response.user), 7);
        localStorage.setItem('token', response.token);
        this.setLoading(false);
      }),
      catchError(error => {
        this.setLoading(false);
        return throwError(() => error);
      })
    );
  }

  // POST /api/Auth/forgot-password
  forgotPassword(request: ForgotPasswordDTO | ForgotPasswordRequest): Observable<any> {
    this.setLoading(true);
    return this.api.post<any>(
      `${ApiRoutes.auth}${ApiRoutes.forgotPassword}`,
      request
    ).pipe(
      finalize(() => this.setLoading(false))
    );
  }

  // POST /api/Auth/reset-password
  resetPassword(request: ResetPasswordDTO | ResetPasswordRequest): Observable<any> {
    this.setLoading(true);
    return this.api.post<any>(
      `${ApiRoutes.auth}${ApiRoutes.resetPassword}`,
      request
    ).pipe(
      finalize(() => this.setLoading(false))
    );
  }

  logout(): void {
    this.audioService.stop();
    this.cookieService.delete('token');
    this.cookieService.delete('user');
    localStorage.removeItem('token');
  }

  isLoggedIn(): boolean {
    return this.cookieService.check('token') || !!localStorage.getItem('token');
  }

  public setLoading(loading: boolean): void {
    this.loadingSubject.next(loading);
  }
}
