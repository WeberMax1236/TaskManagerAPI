import { Injectable, signal, computed } from '@angular/core';

const TOKEN_KEY = 'taskmanager_token';
const USER_KEY = 'taskmanager_user';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private tokenSignal = signal<string | null>(this.getStoredToken());
  private userSignal = signal<string | null>(this.getStoredUser());

  isLoggedIn = computed(() => !!this.tokenSignal());
  username = computed(() => this.userSignal());

  getToken(): string | null {
    return this.tokenSignal();
  }

  login(token: string, username: string): void {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, username);
    this.tokenSignal.set(token);
    this.userSignal.set(username);
  }

  logout(): void {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    this.tokenSignal.set(null);
    this.userSignal.set(null);
  }

  private getStoredToken(): string | null {
    return typeof localStorage !== 'undefined' ? localStorage.getItem(TOKEN_KEY) : null;
  }

  private getStoredUser(): string | null {
    return typeof localStorage !== 'undefined' ? localStorage.getItem(USER_KEY) : null;
  }
}
