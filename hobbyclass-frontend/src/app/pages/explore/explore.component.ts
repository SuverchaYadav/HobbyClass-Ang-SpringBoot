import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { DataService } from '../../core/services/data.service';
import { AuthService } from '../../core/services/auth.service';

export interface BackendClass {
  id: number;
  title: string;
  category: string;
  date: string;
  time: string;
  maxStudents: number;
  description: string;
  mentor: {
    id: number;
    name: string;
    expertise: string;
    profileDescription: string;
  };
  registrations?: any[];
}
@Component({
  selector: 'app-explore',
  standalone: true,
  imports: [FormsModule, CommonModule],
  template: `
    <section class="explore-classes">
      <h1>Explore All Classes</h1>
      <div class="filter-section">
        <input class="field" type="text" placeholder="Filter by category..." [(ngModel)]="filter" />
        <button (click)="loadClasses()" class="refresh-btn">Refresh</button>
      </div>
      
      <div *ngIf="classes.length === 0" class="no-classes">
        <p>No classes available at the moment. Please check back later.</p>
        <button (click)="loadClasses()" class="refresh-btn">Try Again</button>
        <div class="debug-info" style="margin-top: 20px; padding: 10px; border: 1px solid #ddd; background: #f9f9f9;">
          <p><strong>Debug Info:</strong></p>
          <p>Current User: {{ currentUser ? currentUser.name + ' (ID: ' + currentUser.id + ')' : 'Not logged in' }}</p>
          <p>Classes Array Length: {{ classes.length || 0 }}</p>
        </div>
      </div>
      
      <table class="classes-table" *ngIf="classes.length > 0">
        <thead>
          <tr>
            <th>Class Title</th>
            <th>Category</th>
            <th>Date & Time</th>
            <th>Mentor</th>
            <th>Capacity</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          <tr *ngFor="let c of filteredClasses()">
            <td>
              <strong>{{ c.title }}</strong>
              <br><small>{{ c.description }}</small>
            </td>
            <td>{{ c.category }}</td>
            <td>{{ formatDateTime(c.date, c.time) }}</td>
            <td>
              <button (click)="viewMentor(c.mentor)" class="mentor-btn">
                {{ c.mentor.name }}
                <br><small>{{ c.mentor.expertise }}</small>
              </button>
            </td>
            <td>{{ getClassStatus(c) }}</td>
            <td>
              <button *ngIf="!isUserEnrolled(c.id)" (click)="enroll(c)" 
                      [disabled]="!currentUser || getClassStatus(c) === 'Full'" 
                      class="enroll-btn">
                {{ !currentUser ? 'Login to Register' : 'Choose' }}
              </button>
              <span *ngIf="isUserEnrolled(c.id)" class="enrolled-badge">Enrolled ✓</span>
            </td>
          </tr>
        </tbody>
      </table>
    </section>
  `,
  styles: `
    .explore-classes { padding: 40px 100px; }
    .filter-section { margin-bottom: 20px; display: flex; gap: 10px; align-items: center; }
    .field { padding: 10px; border: 2px solid #ddd; border-radius: 5px; font-size: 16px; width: 300px; }
    .refresh-btn { background: #020061; color: #fff; border: none; border-radius: 5px; padding: 10px 20px; cursor: pointer; }
    .refresh-btn:hover { background: #333399; }
    .classes-table { width: 100%; border-collapse: collapse; margin-top: 20px; }
    .classes-table th, .classes-table td { border: 1px solid #ddd; padding: 12px; text-align: left; }
    .classes-table th { background: #f4f4f4; font-weight: 600; color: #020061; }
    .classes-table tr:nth-child(even) { background: #f9f9f9; }
    .classes-table tr:hover { background: #f0f0f0; }
    .mentor-btn { background: #e6f3ff; color: #020061; border: 1px solid #020061; border-radius: 5px; padding: 8px 12px; cursor: pointer; }
    .mentor-btn:hover { background: #cce7ff; }
    .enroll-btn { background: #020061; color: #fff; border: none; border-radius: 5px; padding: 8px 16px; cursor: pointer; }
    .enroll-btn:hover:not(:disabled) { background: #333399; }
    .enroll-btn:disabled { background: #ccc; cursor: not-allowed; }
    .enrolled-badge { background: #4CAF50; color: white; padding: 4px 8px; border-radius: 3px; font-size: 12px; }
    .no-classes { text-align: center; padding: 40px; color: #666; font-size: 18px; }
    small { color: #666; font-size: 12px; }
    strong { color: #020061; }
  `
})
export class ExploreComponent implements OnInit {
  filter = '';
  classes: BackendClass[] = [];
  userRegistrations: any[] = [];
  currentUser: any = null;
  isAuthenticated = false;
  
  constructor(
    private dataService: DataService,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit() {
    this.isAuthenticated = this.authService.isAuthenticated;
    this.currentUser = this.authService.currentUser;
    
    console.log('Explore component initialized');
    console.log('Is authenticated:', this.isAuthenticated);
    console.log('Current user:', this.currentUser);
    console.log('API URL:', this.dataService.getApiUrl());
    
    this.loadClasses();
    if (this.currentUser) {
      this.loadUserRegistrations();
    }
  }

  loadClasses(): void {
    console.log('Loading classes from backend...');
    this.dataService.getAllUserClasses().subscribe({
      next: (response) => {
        console.log('Classes response:', response);
        if (response && response.success) {
          this.classes = response.classes || [];
          console.log('Loaded classes:', this.classes);
        } else {
          console.warn('No classes returned or unsuccessful response:', response);
          this.classes = [];
        }
      },
      error: (error) => {
        console.error('Error loading classes:', error);
        this.classes = [];
      }
    });
  }

  loadUserRegistrations(): void {
    if (this.currentUser) {
      console.log('Loading user registrations for user:', this.currentUser.id);
      this.dataService.getUserRegistrations(this.currentUser.id).subscribe({
        next: (response) => {
          console.log('User registrations response:', response);
          if (response && response.success) {
            this.userRegistrations = response.registrations || [];
            console.log('Loaded user registrations:', this.userRegistrations);
          } else {
            console.warn('No registrations returned or unsuccessful response:', response);
            this.userRegistrations = [];
          }
        },
        error: (error) => {
          console.error('Error loading user registrations:', error);
          this.userRegistrations = [];
        }
      });
    } else {
      console.warn('No current user found for loading registrations');
    }
  }

  enroll(classData: BackendClass): void {
    console.log('Attempting to enroll in class:', classData);
    console.log('Current user:', this.currentUser);
    
    if (!this.currentUser) {
      alert('Please login to register for classes');
      return;
    }

    if (this.isUserEnrolled(classData.id)) {
      alert('You are already enrolled in this class');
      return;
    }

    console.log('Sending registration request for user:', this.currentUser.id, 'class:', classData.id);
    this.dataService.registerForClass(this.currentUser.id, classData.id).subscribe({
      next: (response) => {
        console.log('Registration response:', response);
        if (response && response.success) {
          alert('Successfully registered for class!');
          this.loadUserRegistrations(); // Refresh registration status
        } else {
          console.error('Registration failed:', response);
          alert(response?.message || 'Registration failed');
        }
      },
      error: (error) => {
        console.error('Error registering for class:', error);
        alert('Registration failed. Please try again.');
      }
    });
  }

  viewMentor(mentor: any): void {
    // Navigate to mentor details page or show mentor information
    try {
      this.router.navigate(['/mentor-details', mentor.id]);
    } catch (error) {
      // Fallback: show mentor info in alert if navigation fails
      alert(`Mentor: ${mentor.name}\nExpertise: ${mentor.expertise}\nDescription: ${mentor.profileDescription}`);
    }
  }

  isUserEnrolled(classId: number): boolean {
    return this.userRegistrations.some(reg => reg.classEntity.id === classId);
  }

  getClassStatus(classData: BackendClass): string {
    const enrolledCount = classData.registrations ? classData.registrations.length : 0;
    const maxStudents = classData.maxStudents;
    
    if (enrolledCount >= maxStudents) {
      return 'Full';
    } else if (enrolledCount > 0) {
      return `${enrolledCount}/${maxStudents}`;
    } else {
      return 'Available';
    }
  }

  formatDateTime(date: string, time: string): string {
    return `${date} ${time}`;
  }

  filteredClasses(): BackendClass[] {
    return this.classes.filter(c => 
      !this.filter || c.category.toLowerCase().includes(this.filter.toLowerCase())
    );
  }
}
