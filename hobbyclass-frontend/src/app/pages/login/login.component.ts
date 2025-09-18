import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <section class="login">
      <div class="panel">
        <h1>Login</h1>
        <p class="sub">Welcome back! Please enter your details.</p>
        
        <div *ngIf="errorMessage" class="error-message">
          {{ errorMessage }}
        </div>
        
        <form class="form" [formGroup]="loginForm" (ngSubmit)="onSubmit()">
          <input 
            class="field" 
            type="email" 
            placeholder="Email" 
            formControlName="email"
            [class.error]="loginForm.get('email')?.invalid && loginForm.get('email')?.touched"
          />
          <div *ngIf="loginForm.get('email')?.invalid && loginForm.get('email')?.touched" class="field-error">
            Email is required and must be valid
          </div>
          
          <input 
            class="field" 
            type="password" 
            placeholder="Password" 
            formControlName="password"
            [class.error]="loginForm.get('password')?.invalid && loginForm.get('password')?.touched"
          />
          <div *ngIf="loginForm.get('password')?.invalid && loginForm.get('password')?.touched" class="field-error">
            Password is required
          </div>
          
          <button 
            class="cta" 
            type="submit" 
            [disabled]="loginForm.invalid || isLoading"
          >
            {{ isLoading ? 'Signing In...' : 'Sign In' }}
          </button>
        </form>
        
        <p class="register-link">
          Don't have an account? <a routerLink="/register">Register here</a>
        </p>
        
        <a href="#" class="forgot-password">Forgot Password?</a>
        
        <!-- Test Credentials -->
        <div class="test-credentials">
          <h4>Test Credentials:</h4>
          <div class="credential-item">
            <strong>Admin:</strong> admin&#64;hobby.com / admin123
          </div>
          <div class="credential-item">
            <strong>Student:</strong> user&#64;hobby.com / user123
          </div>
          <div class="credential-item">
            <strong>Mentor:</strong> mentor&#64;hobby.com / mentor123
          </div>
        </div>
      </div>
      <div class="art"></div>
    </section>
  `,
  styles: `
    .login { padding: 80px 100px; display:flex; gap:60px; align-items:center; justify-content:center; }
    .panel { width: 480px; }
    h1 { margin:0; font-family:'Source Sans Pro', sans-serif; font-weight:600; font-size:48px; color:#020061; }
    .sub { margin:10px 0 30px; color:#b2b2b2; font-size:20px; font-family:'Source Sans Pro', sans-serif; font-weight:600; }
    .form { display:flex; flex-direction:column; gap:16px; }
    .field { height:56px; border:2px solid #020061; border-radius:10px; padding:0 16px; font-size:16px; }
    .field.error { border-color: #ff4444; }
    .field-error { color: #ff4444; font-size: 14px; margin-top: -10px; }
    .error-message { background: #ffe6e6; color: #cc0000; padding: 10px; border-radius: 5px; margin-bottom: 20px; }
    .cta { margin-top:10px; background:#020061; color:#fff; border:none; border-radius:10px; padding:14px 22px; font-weight:600; font-size:18px; cursor:pointer; }
    .cta:disabled { background: #ccc; cursor: not-allowed; }
    .register-link { margin-top: 20px; text-align: center; }
    .register-link a { color: #020061; text-decoration: none; }
    .forgot-password { color: #020061; text-decoration: none; display: block; text-align: center; margin-top: 10px; }
    .test-credentials { margin-top: 30px; padding: 20px; background: #f8f9fa; border-radius: 10px; border: 1px solid #e0e0e0; }
    .test-credentials h4 { margin: 0 0 15px; color: #020061; font-size: 16px; }
    .credential-item { margin: 8px 0; font-size: 14px; font-family: 'Source Sans Pro', sans-serif; }
    .credential-item strong { color: #020061; }
    .art { width:520px; height:520px; border-radius:20px; background-image:url('/assets/hero3.jpg'); background-size:cover; background-position:center; }
  `
})
export class LoginComponent {
  loginForm: FormGroup;
  isLoading = false;
  errorMessage = '';

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required]]
    });
  }

  onSubmit(): void {
    if (this.loginForm.valid) {
      this.isLoading = true;
      this.errorMessage = '';
      
      const { email, password } = this.loginForm.value;
      
      this.authService.login(email, password).subscribe({
        next: (response: any) => {
          this.isLoading = false;
          // Check if login was successful
          if (response.success) {
            // Get user from auth service after successful login
            const currentUser = this.authService.currentUser;
            if (currentUser) {
              // Redirect based on user role
              switch (currentUser.role) {
                case 'ADMIN':
                  this.router.navigate(['/dashboard']);
                  break;
                case 'MENTOR':
                  this.router.navigate(['/mentor-dashboard']);
                  break;
                case 'USER':
                  this.router.navigate(['/user-dashboard']);
                  break;
                default:
                  this.router.navigate(['/']);
                  break;
              }
            }
          } else {
            this.errorMessage = response.message || 'Login failed. Please check your credentials and try again.';
          }
        },
        error: (error) => {
          this.isLoading = false;
          this.errorMessage = error.error?.message || 'Login failed. Please check your credentials and try again.';
        }
      });
    }
  }
}
