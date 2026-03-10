import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { AuthService } from '../auth.service';
import { API_BASE_URL } from '../../api-url';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class LoginComponent {
  username = '';
  password = '';
  errorMessage = '';
  loading = false;

  constructor(
    private http: HttpClient,
    private auth: AuthService,
    private router: Router
  ) {}

  onSubmit(): void {
    this.errorMessage = '';
    if (!this.username.trim() || !this.password) {
      this.errorMessage = 'Please enter username and password.';
      return;
    }
    this.loading = true;
    this.http
      .post<{ token: string; username: string }>(`${API_BASE_URL}/api/auth/login`, {
        username: this.username.trim(),
        password: this.password
      })
      .subscribe({
        next: (res) => {
          this.loading = false;
          this.auth.login(res.token, res.username);
          this.router.navigate(['/tasks']);
        },
        error: (err) => {
          this.loading = false;
          this.errorMessage = err.error?.message || err.status === 401
            ? 'Invalid username or password.'
            : 'Login failed. Please try again.';
        },
        complete: () => { this.loading = false; }
      });
  }
}
