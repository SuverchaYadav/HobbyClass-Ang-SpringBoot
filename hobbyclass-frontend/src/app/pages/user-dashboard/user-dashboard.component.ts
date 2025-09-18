import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { DataService } from '../../core/services/data.service';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-user-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <section class="user-dashboard">
      <div class="header">
        <h1>User Dashboard</h1>
        <p class="sub">Welcome back! Explore your learning journey.</p>
      </div>

      <div class="dashboard-content">
        <div class="stats-section">
          <div class="stat-card">
            <h3>{{ registrations.length }}</h3>
            <p>Enrolled Classes</p>
          </div>
          <div class="stat-card">
            <h3>{{ availableClasses.length }}</h3>
            <p>Available Classes</p>
          </div>
          <div class="stat-card">
            <h3>{{ mentors.length }}</h3>
            <p>Mentors</p>
          </div>
        </div>

        <div class="classes-section">
          <h2>My Enrolled Classes</h2>
          <div *ngIf="registrations.length === 0" class="no-content">
            <p>You haven't enrolled in any classes yet.</p>
          </div>
          <div class="classes-grid" *ngIf="registrations.length > 0">
            <div *ngFor="let registration of registrations" class="class-card">
              <h4>{{ registration.classEntity.title }}</h4>
              <p>{{ registration.classEntity.category }}</p>
              <p>{{ registration.classEntity.date }} {{ registration.classEntity.time }}</p>
              <p>Mentor: {{ registration.classEntity.mentor.name }}</p>
            </div>
          </div>
        </div>

        <div class="mentors-section">
          <h2>Available Mentors</h2>
          <div class="mentors-grid">
            <div *ngFor="let mentor of mentors" class="mentor-card">
              <h4>{{ mentor.name }}</h4>
              <p>{{ mentor.expertise }}</p>
              <button (click)="viewMentorClasses(mentor)" class="btn">View Classes</button>
            </div>
          </div>
        </div>
      </div>
    </section>
  `,
  styles: `
    .user-dashboard { padding: 40px 100px; }
    .header h1 { margin: 0; font-family: 'Source Sans Pro', sans-serif; font-weight: 600; font-size: 48px; color: #020061; }
    .header .sub { margin: 10px 0 40px; color: #b2b2b2; font-size: 24px; font-family: 'Source Sans Pro', sans-serif; font-weight: 600; }
    .stats-section { display: flex; gap: 20px; margin-bottom: 40px; }
    .stat-card { background: #f8f9fa; padding: 20px; border-radius: 10px; text-align: center; flex: 1; }
    .stat-card h3 { color: #020061; font-size: 36px; margin: 0; }
    .stat-card p { color: #666; margin: 10px 0 0; }
    .classes-section, .mentors-section { margin-bottom: 40px; }
    .classes-section h2, .mentors-section h2 { color: #020061; margin-bottom: 20px; }
    .classes-grid, .mentors-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 20px; }
    .class-card, .mentor-card { background: #fff; border: 1px solid #ddd; border-radius: 10px; padding: 20px; }
    .class-card h4, .mentor-card h4 { color: #020061; margin: 0 0 10px; }
    .btn { background: #020061; color: #fff; border: none; border-radius: 5px; padding: 10px 20px; cursor: pointer; }
    .btn:hover { background: #333399; }
    .no-content { text-align: center; padding: 40px; color: #666; }
  `
})
export class UserDashboardComponent implements OnInit {
  availableClasses: any[] = [];
  registrations: any[] = [];
  mentors: any[] = [];
  currentUser: any = null;

  constructor(
    private dataService: DataService,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.currentUser = this.authService.currentUser;
    
    console.log('User Dashboard initialized');
    console.log('Current user:', this.currentUser);
    
    this.loadAvailableClasses();
    this.loadUserRegistrations();
    this.loadMentors();
  }

  loadAvailableClasses(): void {
    console.log('Loading available classes...');
    this.dataService.getAllAvailableClasses().subscribe({
      next: (response: any) => {
        console.log('Available classes response:', response);
        if (response && response.success) {
          this.availableClasses = response.classes || [];
          console.log('Loaded available classes:', this.availableClasses);
        } else {
          console.warn('No classes returned or unsuccessful response:', response);
          this.availableClasses = [];
        }
      },
      error: (error: any) => {
        console.error('Error loading classes:', error);
        this.availableClasses = [];
      }
    });
  }

  loadUserRegistrations(): void {
    if (this.currentUser) {
      console.log('Loading user registrations for user:', this.currentUser.id);
      this.dataService.getUserRegistrations(this.currentUser.id).subscribe({
        next: (response: any) => {
          console.log('User registrations response:', response);
          if (response && response.success) {
            this.registrations = response.registrations || [];
            console.log('Loaded user registrations:', this.registrations);
          } else {
            console.warn('No registrations returned or unsuccessful response:', response);
            this.registrations = [];
          }
        },
        error: (error: any) => {
          console.error('Error loading registrations:', error);
          this.registrations = [];
        }
      });
    } else {
      console.warn('No current user found for loading registrations');
    }
  }

  loadMentors(): void {
    console.log('Loading mentors...');
    this.dataService.getAllMentorsForUser().subscribe({
      next: (response: any) => {
        console.log('Mentors response:', response);
        if (response && response.success) {
          this.mentors = response.mentors || [];
          console.log('Loaded mentors:', this.mentors);
        } else {
          console.warn('No mentors returned or unsuccessful response:', response);
          this.mentors = [];
        }
      },
      error: (error: any) => {
        console.error('Error loading mentors:', error);
        this.mentors = [];
      }
    });
  }

  viewMentorClasses(mentor: any): void {
    console.log('Viewing classes for mentor:', mentor);
    
    // Navigate to mentor details page
    try {
      this.router.navigate(['/mentor-details', mentor.id]);
    } catch (error) {
      console.error('Navigation error:', error);
      // Fallback: show mentor classes in alert
      this.dataService.getClassesByMentor(mentor.id).subscribe({
        next: (response: any) => {
          if (response && response.success) {
            const classes = response.classes || [];
            const classNames = classes.map((c: any) => c.title).join('\n');
            alert(`Mentor: ${mentor.name}\nClasses:\n${classNames || 'No classes available'}`);
          } else {
            alert(`Mentor: ${mentor.name}\nNo classes available`);
          }
        },
        error: (error: any) => {
          console.error('Error loading mentor classes:', error);
          alert(`Error loading classes for mentor: ${mentor.name}`);
        }
      });
    }
  }
}
