import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject, tap } from 'rxjs';
import { JwtResponse, UserProfile } from '../models/auth.models';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/auth`;
  
  private readonly currentUserSubject = new BehaviorSubject<JwtResponse | null>(null);
  public currentUser$ = this.currentUserSubject.asObservable();

  constructor() {
    const savedUser = localStorage.getItem('inventory_user');
    if (savedUser) {
      try {
        this.currentUserSubject.next(JSON.parse(savedUser));
      } catch (e) {
        this.logout();
      }
    }
  }

  public login(loginData: any): Observable<JwtResponse> {
    return this.http.post<JwtResponse>(`${this.apiUrl}/login`, loginData).pipe(
      tap(response => {
        localStorage.setItem('inventory_user', JSON.stringify(response));
        localStorage.setItem('inventory_token', response.token);
        this.currentUserSubject.next(response);
      })
    );
  }

  public logout(): void {
    localStorage.removeItem('inventory_user');
    localStorage.removeItem('inventory_token');
    this.currentUserSubject.next(null);
  }

  public isLoggedIn(): boolean {
    return localStorage.getItem('inventory_token') !== null;
  }

  public getToken(): string | null {
    return localStorage.getItem('inventory_token');
  }

  public getCurrentUserValue(): JwtResponse | null {
    return this.currentUserSubject.value;
  }

  public hasRole(requiredRole: string): boolean {
    const user = this.getCurrentUserValue();
    if (!user) return false;
    return user.role === requiredRole;
  }

  public isAdmin(): boolean {
    return this.hasRole('ROLE_ADMIN');
  }
}