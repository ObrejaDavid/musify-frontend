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

  getAll(): Observable<UserReadDTO[]> {
    return this.api.get<UserReadDTO[]>(this.endpoint, true);
  }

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

  create(user: UserCreateDTO): Observable<UserReadDTO> {
    return this.api.post<UserReadDTO>(this.endpoint, user, true);
  }

  update(user: UserUpdateDTO): Observable<void> {
    return this.api.put<void>(`${this.endpoint}/${user.id}`, user, true);
  }

  delete(id: number): Observable<void> {
    return this.api.delete<void>(`${this.endpoint}/${id}`, true);
  }

  changePassword(payload: ChangePasswordDTO): Observable<any> {
    return this.api.put<any>(`${this.endpoint}${ApiRoutes.changePassword}`, payload, true);
  }

  changeUserRole(id: number, newRole: string): Observable<void> {
    const dto: ChangeUserRoleDTO = { role: newRole };
    return this.api.put<void>(`${this.endpoint}/${id}${ApiRoutes.changeUserRole}`, newRole, true);
  }

  deactivateUser(id: number): Observable<void> {
    return this.api.put<void>(`${this.endpoint}/${id}${ApiRoutes.deactivateUser}`, null, true);
  }

  activateUser(id: number): Observable<void> {
    return this.api.put<void>(`${this.endpoint}/${id}${ApiRoutes.activateUser}`, null, true);
  }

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

  updateProfile(id: number, data: UserUpdateDTO): Observable<void> {
    return this.update(data);
  }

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

  getAllUsers(): Observable<UserReadDTO[]> {
    return this.getAll();
  }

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
