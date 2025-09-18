import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DataService } from '../../core/services/data.service';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-user-classes',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <section class="user-classes">
      <div class="header">
        <h1>Available Classes</h1>
        <p class="sub">Discover and enroll in amazing classes</p>
      </div>

      <div class="filter-section">
        <input 
          class="field" 
          type="text" 
          placeholder="Search classes..." 
          [(ngModel)]="searchKeyword"
          (input)="searchClasses()"
        />
        <button (click)="loadClasses()" class="refresh-btn">Refresh</button>
      </div>

      <div class="classes-grid">
        <div *ngFor="let classItem of classes" class="class-card">
          <h3>{{ classItem.title }}</h3>
          <p class="category">{{ classItem.category }}</p>
          <p class="description">{{ classItem.description }}</p>
          <p class="datetime">{{ classItem.date }} at {{ classItem.time }}</p>
          <p class="mentor">Mentor: {{ classItem.mentor.name }}</p>
          <div class="actions">
            <button (click)="enrollInClass(classItem)" 
                    [disabled]="isEnrolled(classItem.id)" 
                    class="enroll-btn">
              {{ isEnrolled(classItem.id) ? 'Enrolled' : 'Enroll' }}
            </button>
            <button (click)="viewMentorClasses(classItem.mentor)" class="mentor-btn">
              View Mentor
            </button>
          </div>
        </div>
      </div>

      <div *ngIf="classes.length === 0" class="no-classes">
        <p>No classes available at the moment.</p>
      </div>
    </section>
  `,
  styles: `
    .user-classes { padding: 40px 100px; }
    .header h1 { margin: 0; font-family: 'Source Sans Pro', sans-serif; font-weight: 600; font-size: 48px; color: #020061; }
    .header .sub { margin: 10px 0 40px; color: #b2b2b2; font-size: 24px; font-family: 'Source Sans Pro', sans-serif; font-weight: 600; }
    .filter-section { margin-bottom: 30px; display: flex; gap: 10px; }
    .field { padding: 10px; border: 2px solid #ddd; border-radius: 5px; font-size: 16px; width: 300px; }
    .refresh-btn { background: #020061; color: #fff; border: none; border-radius: 5px; padding: 10px 20px; cursor: pointer; }
    .classes-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(350px, 1fr)); gap: 20px; }
    .class-card { background: #fff; border: 1px solid #ddd; border-radius: 10px; padding: 20px; box-shadow: 0 2px 5px rgba(0,0,0,0.1); }
    .class-card h3 { color: #020061; margin: 0 0 10px; }
    .category { background: #e6f3ff; color: #020061; padding: 4px 8px; border-radius: 4px; display: inline-block; font-size: 12px; }
    .description { color: #666; margin: 10px 0; }
    .datetime { color: #333; font-weight: 500; }
    .mentor { color: #020061; font-weight: 500; }
    .actions { display: flex; gap: 10px; margin-top: 15px; }
    .enroll-btn { background: #28a745; color: #fff; border: none; border-radius: 5px; padding: 8px 16px; cursor: pointer; }
    .enroll-btn:disabled { background: #6c757d; cursor: not-allowed; }
    .mentor-btn { background: #020061; color: #fff; border: none; border-radius: 5px; padding: 8px 16px; cursor: pointer; }
    .no-classes { text-align: center; padding: 40px; color: #666; }
  `
})
export class UserClassesComponent implements OnInit {
  classes: any[] = [];
  userRegistrations: any[] = [];
  searchKeyword: string = '';
  currentUser: any = null;

  constructor(
    private dataService: DataService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.currentUser = this.authService.currentUser;
    this.loadClasses();
    this.loadUserRegistrations();
  }

  loadClasses(): void {
    this.dataService.getAllAvailableClasses().subscribe({
      next: (response: any) => {
        if (response.success) {
          this.classes = response.classes;
        }
      },
      error: (error: any) => {
        console.error('Error loading classes:', error);
      }
    });
  }

  loadUserRegistrations(): void {
    if (this.currentUser) {
      this.dataService.getUserRegistrations(this.currentUser.id).subscribe({
        next: (response: any) => {
          if (response.success) {
            this.userRegistrations = response.registrations;
          }
        },
        error: (error: any) => console.error('Error loading registrations:', error)
      });
    }
  }

  searchClasses(): void {
    if (this.searchKeyword.trim()) {
      this.dataService.searchClasses(this.searchKeyword).subscribe({
        next: (response: any) => {
          if (response.success) {
            this.classes = response.classes;
          }
        },
        error: (error: any) => console.error('Error searching classes:', error)
      });
    } else {
      this.loadClasses();
    }
  }

  enrollInClass(classItem: any): void {
    if (!this.currentUser) {
      alert('Please login to enroll in classes');
      return;
    }

    this.dataService.registerForClass(this.currentUser.id, classItem.id).subscribe({
      next: (response: any) => {
        if (response.success) {
          alert('Successfully enrolled in class!');
          this.loadUserRegistrations();
        }
      },
      error: (error: any) => {
        console.error('Error enrolling in class:', error);
        alert('Failed to enroll in class');
      }
    });
  }

  viewMentorClasses(mentor: any): void {
    this.dataService.getClassesByMentor(mentor.id).subscribe({
      next: (response: any) => {
        if (response.success) {
          console.log('Mentor classes:', response.classes);
          // You can navigate to mentor details or show mentor classes
        }
      },
      error: (error: any) => console.error('Error loading mentor classes:', error)
    });
  }

  isEnrolled(classId: number): boolean {
    return this.userRegistrations.some(reg => reg.classEntity.id === classId);
  }
}
