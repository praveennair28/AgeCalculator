import { Injectable } from '@angular/core';
import { Router } from '@angular/router';

interface User {
  username: string;
  password: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly USERS_KEY = 'users';
  private readonly SESSION_KEY = 'authenticated';
  private readonly CURRENT_USER_KEY = 'currentUser';

  constructor(private router: Router) {}

  private getUsers(): User[] {
    try {
      return JSON.parse(localStorage.getItem(this.USERS_KEY) ?? '[]');
    } catch {
      return [];
    }
  }

  private saveUsers(users: User[]): void {
    localStorage.setItem(this.USERS_KEY, JSON.stringify(users));
  }

  register(username: string, password: string): 'ok' | 'duplicate' {
    const users = this.getUsers();
    const normalized = username.trim().toLowerCase();
    if (users.some(u => u.username === normalized)) return 'duplicate';
    users.push({ username: normalized, password });
    this.saveUsers(users);
    return 'ok';
  }

  login(username: string, password: string): boolean {
    const normalized = username.trim().toLowerCase();
    const user = this.getUsers().find(u => u.username === normalized && u.password === password);
    if (user) {
      localStorage.setItem(this.SESSION_KEY, 'true');
      localStorage.setItem(this.CURRENT_USER_KEY, user.username);
      return true;
    }
    return false;
  }

  logout(): void {
    localStorage.removeItem(this.SESSION_KEY);
    localStorage.removeItem(this.CURRENT_USER_KEY);
    this.router.navigate(['/login']);
  }

  isAuthenticated(): boolean {
    return localStorage.getItem(this.SESSION_KEY) === 'true';
  }

  getCurrentUser(): string | null {
    return localStorage.getItem(this.CURRENT_USER_KEY);
  }
}
