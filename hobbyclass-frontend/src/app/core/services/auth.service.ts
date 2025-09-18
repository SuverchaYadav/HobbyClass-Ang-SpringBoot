import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { tap } from 'rxjs/operators';
import { environment } from '../../../environments/environment';

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'USER' | 'MENTOR' | 'ADMIN';
}

export interface AuthResponse {
  success: boolean;
  message: string;
  user: User;
  token?: string;
  userId?: string;
  mentorId?: string;
  adminId?: string;
  username?: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private apiUrl = environment.apiUrl; // Use environment configuration
  private currentUserSubject = new BehaviorSubject<User | null>(null);
  public currentUser$ = this.currentUserSubject.asObservable();

  constructor(private http: HttpClient, private router: Router) {
    // Check for existing token on service initialization
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');
    if (token && userData) {
      this.currentUserSubject.next(JSON.parse(userData));
    }
  }

  get currentUser(): User | null {
    return this.currentUserSubject.value;
  }

  get isAuthenticated(): boolean {
    return !!this.currentUser;
  }

  get userRole(): 'USER' | 'MENTOR' | 'ADMIN' | null {
    return this.currentUser?.role || null;
  }

  login(email: string, password: string): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/auth/login`, { email, password })
      .pipe(
        tap(response => {
          if (response.success) {
            // Transform Spring Boot response to our format
            const user: User = {
              id: response.userId || response.mentorId || response.adminId || '',
              name: response.username || response.name || '',
              email: email,
              role: response.role as 'USER' | 'MENTOR' | 'ADMIN'
            };
            const authResponse: AuthResponse = {
              success: response.success,
              message: response.message,
              user: user,
              token: `jwt-token-${user.id}` // Mock token since backend doesn't provide one yet
            };
            this.setAuth(authResponse);
          }
        })
      );
  }

  register(name: string, email: string, password: string, role: 'USER' | 'MENTOR'): Observable<any> {
    const requestBody: any = { username: name, email, password, role };
    
    // Add additional fields for MENTOR registration
    if (role === 'MENTOR') {
      requestBody.expertise = 'General'; // Default expertise
      requestBody.profileDescription = 'Experienced mentor'; // Default description
    }
    
    return this.http.post<any>(`${this.apiUrl}/auth/register`, requestBody)
      .pipe(
        tap(response => {
          if (response.success) {
            // Transform Spring Boot response to our format
            const user: User = {
              id: response.userId || response.mentorId || response.adminId || '',
              name: response.username || response.name || '',
              email: email,
              role: role
            };
            const authResponse: AuthResponse = {
              success: response.success,
              message: response.message,
              user: user,
              token: `jwt-token-${user.id}` // Mock token since backend doesn't provide one yet
            };
            this.setAuth(authResponse);
          }
        })
      );
  }

  logout(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    this.currentUserSubject.next(null);
    this.router.navigate(['/login']); // Navigate to login page after logout
  }

  private setAuth(authResponse: AuthResponse): void {
    if (authResponse.token) {
      localStorage.setItem('token', authResponse.token);
    }
    localStorage.setItem('user', JSON.stringify(authResponse.user));
    this.currentUserSubject.next(authResponse.user);
  }
}
