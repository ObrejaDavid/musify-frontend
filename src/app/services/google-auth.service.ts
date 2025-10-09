import { Injectable } from '@angular/core';
import { Observable, Subject, BehaviorSubject } from 'rxjs';
import { GoogleCredentialResponse } from '../models/google-auth.model';
import { environment } from '../../environments/environment';

declare var google: any;

@Injectable({
  providedIn: 'root'
})
export class GoogleAuthService {
  private googleCredentialSubject = new Subject<GoogleCredentialResponse>();
  public googleCredential$ = this.googleCredentialSubject.asObservable();

  private loadingSubject = new BehaviorSubject<boolean>(false);
  public loading$ = this.loadingSubject.asObservable();

  private readonly GOOGLE_CLIENT_ID = environment.googleClientId;

  constructor() {
    this.initializeGoogleSignIn();
  }

  private initializeGoogleSignIn(): void {
    // Wait for Google Identity Services to load
    if (typeof google !== 'undefined' && google.accounts) {
      this.setupGoogleSignIn();
    } else {
      // Wait for the script to load with multiple fallbacks
      const checkGoogleLoaded = () => {
        if (typeof google !== 'undefined' && google.accounts) {
          this.setupGoogleSignIn();
        } else {
          setTimeout(checkGoogleLoaded, 100);
        }
      };
      
      window.addEventListener('load', checkGoogleLoaded);
      // Also check immediately in case the script loads quickly
      setTimeout(checkGoogleLoaded, 100);
    }
  }

  private setupGoogleSignIn(): void {
    try {
      google.accounts.id.initialize({
        client_id: this.GOOGLE_CLIENT_ID,
        callback: (response: GoogleCredentialResponse) => {
          this.loadingSubject.next(true);
          this.handleGoogleSignIn(response);
        },
        auto_select: false,
        cancel_on_tap_outside: true,
        use_fedcm_for_prompt: false // Disable FedCM to avoid COOP issues
      });
    } catch (error) {
      console.error('Google Sign-In initialization error:', error);
      this.loadingSubject.next(false);
    }
  }

  private handleGoogleSignIn(response: GoogleCredentialResponse): void {
    console.log('Google Sign-In Response:', response);
    this.googleCredentialSubject.next(response);
  }

  public renderSignInButton(elementId: string): void {
    if (typeof google !== 'undefined' && google.accounts) {
      const element = document.getElementById(elementId);
      if (element) {
        try {
          google.accounts.id.renderButton(element, {
            theme: 'outline',
            size: 'large',
            type: 'standard',
            text: 'signin_with',
            shape: 'rectangular',
            logo_alignment: 'left',
            width: 300
          });
        } catch (error) {
          console.error('Error rendering Google Sign-In button:', error);
          // Fallback: create a simple button
          element.innerHTML = `
            <button type="button" style="
              display: flex;
              align-items: center;
              justify-content: center;
              width: 300px;
              padding: 12px 16px;
              border: 1px solid #dadce0;
              border-radius: 8px;
              background: white;
              color: #3c4043;
              font-family: 'Google Sans', Roboto, sans-serif;
              font-size: 14px;
              cursor: pointer;
              transition: box-shadow 0.2s;
            " onmouseover="this.style.boxShadow='0 2px 8px rgba(0,0,0,0.1)'" 
               onmouseout="this.style.boxShadow='none'">
              <svg width="18" height="18" viewBox="0 0 24 24" style="margin-right: 12px;">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
              </svg>
              Sign in with Google
            </button>
          `;
        }
      }
    }
  }

  public promptGoogleSignIn(): void {
    if (typeof google !== 'undefined' && google.accounts) {
      google.accounts.id.prompt();
    }
  }

  public decodeJwtToken(token: string): any {
    try {
      const base64Url = token.split('.')[1];
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
      const jsonPayload = decodeURIComponent(atob(base64).split('').map(function(c) {
        return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
      }).join(''));
      return JSON.parse(jsonPayload);
    } catch (error) {
      console.error('Error decoding JWT token:', error);
      return null;
    }
  }

  public setLoading(loading: boolean): void {
    this.loadingSubject.next(loading);
  }
}