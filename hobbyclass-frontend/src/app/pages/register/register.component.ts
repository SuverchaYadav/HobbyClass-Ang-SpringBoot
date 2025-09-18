import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <section class="register">
      <div class="panel">
        <h1>Register</h1>
        <p class="sub">Create your account to get started.</p>
        
        <div *ngIf="errorMessage" class="error-message">
          {{ errorMessage }}
        </div>
        
        <form class="form" [formGroup]="registerForm" (ngSubmit)="onSubmit()">
          <input 
            class="field" 
            type="text" 
            placeholder="Full Name" 
            formControlName="name"
            [class.error]="registerForm.get('name')?.invalid && registerForm.get('name')?.touched"
          />
          <div *ngIf="registerForm.get('name')?.invalid && registerForm.get('name')?.touched" class="field-error">
            Name is required
          </div>
          
          <input 
            class="field" 
            type="email" 
            placeholder="Email" 
            formControlName="email"
            [class.error]="registerForm.get('email')?.invalid && registerForm.get('email')?.touched"
          />
          <div *ngIf="registerForm.get('email')?.invalid && registerForm.get('email')?.touched" class="field-error">
            Email is required and must be valid
          </div>
          
          <input 
            class="field" 
            type="password" 
            placeholder="Password" 
            formControlName="password"
            [class.error]="registerForm.get('password')?.invalid && registerForm.get('password')?.touched"
          />
          <div *ngIf="registerForm.get('password')?.invalid && registerForm.get('password')?.touched" class="field-error">
            Password must be at least 6 characters
          </div>
          
          <select 
            class="field" 
            formControlName="role"
            [class.error]="registerForm.get('role')?.invalid && registerForm.get('role')?.touched"
          >
            <option value="">Select Role</option>
            <option value="USER">Student</option>
            <option value="MENTOR">Mentor</option>
          </select>
          <div *ngIf="registerForm.get('role')?.invalid && registerForm.get('role')?.touched" class="field-error">
            Please select a role
          </div>
          
          <button 
            class="cta" 
            type="submit" 
            [disabled]="registerForm.invalid || isLoading"
          >
            {{ isLoading ? 'Creating Account...' : 'Create Account' }}
          </button>
        </form>
        
        <p class="login-link">
          Already have an account? <a routerLink="/login">Login here</a>
        </p>
      </div>
      <div class="art"></div>
    </section>
  `,
  styles: `
    .register { padding: 80px 100px; display:flex; gap:60px; align-items:center; justify-content:center; }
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
    .login-link { margin-top: 20px; text-align: center; }
    .login-link a { color: #020061; text-decoration: none; }
    .art { width:520px; height:520px; border-radius:20px; background-image:url('/assets/hero2.jpg'); background-size:cover; background-position:center; }
  `
})
export class RegisterComponent {
  registerForm: FormGroup;
  isLoading = false;
  errorMessage = '';

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) {
    this.registerForm = this.fb.group({
      name: ['', [Validators.required]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      role: ['', [Validators.required]]
    });
  }

  onSubmit(): void {
    if (this.registerForm.valid) {
      this.isLoading = true;
      this.errorMessage = '';
      
      const { name, email, password, role } = this.registerForm.value;
      
      this.authService.register(name, email, password, role).subscribe({
        next: (response: any) => {
          this.isLoading = false;
          // Check if registration was successful
          if (response.success) {
            // Get user from auth service after successful registration
            const currentUser = this.authService.currentUser;
            if (currentUser) {
              // Redirect based on user role after successful registration
              switch (currentUser.role) {
                case 'MENTOR':
                  this.router.navigate(['/login']);
                  break;
                case 'USER':
                  this.router.navigate(['/login']);
                  break;
                case 'ADMIN':
                  this.router.navigate(['/admin-dashboard']);
                  break;
                default:
                  this.router.navigate(['/']);
                  break;
              }
            }
          } else {
            this.errorMessage = response.message || 'Registration failed. Please check your information and try again.';
          }
        },
        error: (error) => {
          this.isLoading = false;
          this.errorMessage = error.error?.message || 'Registration failed. Please check your information and try again.';
        }
      });
    }
  }
}
