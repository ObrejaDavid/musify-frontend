import { Injectable } from '@angular/core';
import { Observable, BehaviorSubject } from 'rxjs';
import { UserLogin, UserRegister, AuthResponse } from '../models/auth.model';
import { ApiRoutes } from '../config/route-paths';
import { ApiConnectionService } from './api-connection.service';
import { tap } from 'rxjs/operators';
import { CookieService } from 'ngx-cookie-service';
import { ForgotPasswordRequest, ResetPasswordRequest } from '../models/auth.model';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private loadingSubject = new BehaviorSubject<boolean>(false);
  public loading$ = this.loadingSubject.asObservable();

  constructor(private api: ApiConnectionService, private cookieService: CookieService) {}

  login(credentials: UserLogin): Observable<AuthResponse> {
    return this.api.post<AuthResponse>(
      `${ApiRoutes.auth}${ApiRoutes.login}`,
      credentials
    ).pipe(
      tap((response: AuthResponse) => {
        this.cookieService.set('token', response.token, 7);
        this.cookieService.set('user', JSON.stringify(response.user), 7);
      })
    );
  }

  register(user: UserRegister): Observable<any> {
    return this.api.post<any>(
      `${ApiRoutes.auth}${ApiRoutes.register}`,
      user
    );
  }

  logout(): void {
    this.cookieService.delete('token');
    this.cookieService.delete('user'); //cuchi
  }

  isLoggedIn(): boolean {
    return this.cookieService.check('token');
  }

  forgotPassword(request: ForgotPasswordRequest): Observable<any> {
    return this.api.post<any>(
      `${ApiRoutes.auth}${ApiRoutes.forgotPassword}`,
      request
    );
  }

  resetPassword(request: ResetPasswordRequest): Observable<any> {
    return this.api.post<any>(
      `${ApiRoutes.auth}${ApiRoutes.resetPassword}`,
      request
    );
  }

  loginWithGoogle(googleToken: string): Observable<AuthResponse> {
    return this.api.post<AuthResponse>(
      `${ApiRoutes.auth}/google-login`,
      { token: googleToken }
    ).pipe(
      tap((response: AuthResponse) => {
        this.cookieService.set('token', response.token, 7);
        this.cookieService.set('user', JSON.stringify(response.user), 7);
      })
    );
  }

  public setLoading(loading: boolean): void {
    this.loadingSubject.next(loading);
  }
}
