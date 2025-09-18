import { Component, OnInit, OnDestroy } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService, User } from '../services/auth.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [RouterLink, CommonModule],
  template: `
    <header class="nav">
      <div class="brand">HobbyClass</div>
      <nav class="links">
        <!-- Not logged in -->
        <ng-container *ngIf="!currentUser">
          <a routerLink="/login">Login</a>
          <a routerLink="/register">Register</a>
        </ng-container>

        <!-- Logged in as USER -->
        <ng-container *ngIf="currentUser && currentUser.role === 'USER'">
          <a routerLink="/explore">All Classes</a>
          <span class="user-info">Welcome, {{ currentUser.name }}</span>
          <button class="logout-btn" (click)="logout()">Logout</button>
        </ng-container>

        <!-- Logged in as MENTOR -->
        <ng-container *ngIf="currentUser && currentUser.role === 'MENTOR'">
          <a routerLink="/mentor-dashboard">My Dashboard</a>
          <a routerLink="/mentor-details">My Profile</a>
          <span class="user-info">Welcome, {{ currentUser.name }}</span>
          <button class="logout-btn" (click)="logout()">Logout</button>
        </ng-container>

        <!-- Logged in as ADMIN -->
        <ng-container *ngIf="currentUser && currentUser.role === 'ADMIN'">
          <a routerLink="/dashboard">Dashboard</a>
          <span class="user-info">Welcome, {{ currentUser.name }}</span>
          <button class="logout-btn" (click)="logout()">Logout</button>
        </ng-container>
      </nav>
    </header>
  `,
  styles: `
    .nav { background: #020061; color: #fff; display: flex; align-items: center; justify-content: space-between; padding: 37px 100px; width: 100%; box-sizing: border-box; }
    .brand { font-family: 'Source Sans Pro', sans-serif; font-weight: 600; font-size: 36px; margin: 0; }
    .links { display: flex; gap: 80px; align-items: center; }
    .links a { color: #fff; text-decoration: none; font-family: 'Source Sans Pro', sans-serif; font-weight: 600; font-size: 24px; }
    .links a:hover { opacity: 0.8; }
    .logout-btn { background: transparent; border: 2px solid #fff; color: #fff; padding: 8px 16px; border-radius: 5px; cursor: pointer; font-family: 'Source Sans Pro', sans-serif; font-weight: 600; font-size: 24px; }
    .logout-btn:hover { background: #fff; color: #020061; }
    .user-info { color: #fff; font-family: 'Source Sans Pro', sans-serif; font-weight: 600; font-size: 18px; }
  `
})
export class HeaderComponent implements OnInit, OnDestroy {
  currentUser: User | null = null;
  private subscription: Subscription = new Subscription();

  constructor(private authService: AuthService) {}

  ngOnInit(): void {
    this.subscription.add(
      this.authService.currentUser$.subscribe(user => {
        this.currentUser = user;
      })
    );
  }

  ngOnDestroy(): void {
    this.subscription.unsubscribe();
  }

  logout(): void {
    this.authService.logout();
  }
}
