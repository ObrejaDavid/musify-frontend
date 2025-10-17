import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiConnectionService } from './api-connection.service';
import { 
  User,
  UserReadDTO,
  UserCreateDTO,
  UserUpdateDTO,
  ChangeUserRoleDTO
} from '../models/user.model';
import { ChangePasswordDTO } from '../models/change-password.model';
import { map, catchError, of, throwError } from 'rxjs';
import { CookieService } from 'ngx-cookie-service';
import { ApiRoutes } from '../config/route-paths';

@Injectable({
  providedIn: 'root'
})
export class UserService {
  private readonly endpoint = ApiRoutes.user;

  constructor(private api: ApiConnectionService, private cookieService: CookieService) {}

  // GET /api/User
  getAll(): Observable<UserReadDTO[]> {
    return this.api.get<UserReadDTO[]>(this.endpoint, true);
  }

  // GET /api/User/{id}
  getById(id: number): Observable<UserReadDTO | null> {
    return this.api.get<UserReadDTO>(`${this.endpoint}/${id}`, true).pipe(
      catchError((err) => {
        if (err.status === 400 || err.status === 404) {
          return of(null);
        }
        throw err;
      })
    );
  }

  // POST /api/User
  create(user: UserCreateDTO): Observable<UserReadDTO> {
    return this.api.post<UserReadDTO>(this.endpoint, user, true);
  }

  // PUT /api/User/{id}
  update(user: UserUpdateDTO): Observable<void> {
    return this.api.put<void>(`${this.endpoint}/${user.id}`, user, true);
  }

  // DELETE /api/User/{id}
  delete(id: number): Observable<void> {
    return this.api.delete<void>(`${this.endpoint}/${id}`, true);
  }

  // PUT /api/User/change-password
  changePassword(payload: ChangePasswordDTO): Observable<any> {
    return this.api.put<any>(`${this.endpoint}${ApiRoutes.changePassword}`, payload, true);
  }

  // PUT /api/User/{id}/change-role
  changeUserRole(id: number, newRole: string): Observable<void> {
    const dto: ChangeUserRoleDTO = { role: newRole };
    return this.api.put<void>(`${this.endpoint}/${id}${ApiRoutes.changeUserRole}`, newRole, true);
  }

  // PUT /api/User/{id}/deactivate
  deactivateUser(id: number): Observable<void> {
    return this.api.put<void>(`${this.endpoint}/${id}${ApiRoutes.deactivateUser}`, null, true);
  }

  // PUT /api/User/{id}/activate
  activateUser(id: number): Observable<void> {
    return this.api.put<void>(`${this.endpoint}/${id}${ApiRoutes.activateUser}`, null, true);
  }

  // Helper method to get current user profile from token
  getProfile(): Observable<UserReadDTO> {
    const token = this.cookieService.get('token') || localStorage.getItem('token');
    if (!token) throw new Error('No token found');

    try {
      const payloadBase64 = token.split('.')[1];
      const payload = JSON.parse(atob(payloadBase64));
      const userId: number = +payload["http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier"];

      return this.getById(userId).pipe(
        map((user) => {
          if (!user) throw new Error('Logged-in user not found');
          return user;
        })
      );
    } catch (err) {
      return throwError(() => new Error('Invalid token format'));
    }
  }

  // Helper method to update profile
  updateProfile(id: number, data: UserUpdateDTO): Observable<void> {
    return this.update(data);
  }

  // Helper method to soft delete current user
  softDelete(): Observable<void> {
    const token = this.cookieService.get('token') || localStorage.getItem('token');
    if (!token) return throwError(() => new Error('No token found'));

    try {
      const payloadBase64 = token.split('.')[1];
      const payload = JSON.parse(atob(payloadBase64));
      const userId: number = +payload["http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier"];
      return this.delete(userId);
    } catch {
      return throwError(() => new Error('Invalid token format'));
    }
  }

  // Helper method to get all users (alias)
  getAllUsers(): Observable<UserReadDTO[]> {
    return this.getAll();
  }

  // Helper method to search users
  searchUsers(query: string): Observable<UserReadDTO[]> {
    return this.getAllUsers().pipe(
      map(users =>
        users.filter(user =>
          (`${user.firstName} ${user.lastName}`.toLowerCase().includes(query.toLowerCase()))
        )
      )
    );
  }
}
