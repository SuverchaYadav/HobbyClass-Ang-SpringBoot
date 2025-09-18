import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DataService } from '../../core/services/data.service';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-my-registrations',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <section class="my-registrations">
      <div class="header">
        <h1>My Registrations</h1>
        <p class="sub">View and manage your enrolled classes</p>
      </div>

      <div *ngIf="registrations.length === 0" class="no-registrations">
        <p>You haven't registered for any classes yet.</p>
        <button (click)="navigateToExplore()" class="explore-btn">Explore Classes</button>
      </div>

      <div *ngIf="registrations.length > 0" class="registrations-list">
        <div *ngFor="let registration of registrations" class="registration-card">
          <div class="class-info">
            <h3>{{ registration.classEntity.title }}</h3>
            <p class="category">{{ registration.classEntity.category }}</p>
            <p class="description">{{ registration.classEntity.description }}</p>
            <div class="class-details">
              <p><strong>Date:</strong> {{ registration.classEntity.date }}</p>
              <p><strong>Time:</strong> {{ registration.classEntity.time }}</p>
              <p><strong>Max Students:</strong> {{ registration.classEntity.maxStudents }}</p>
            </div>
          </div>
          
          <div class="mentor-info">
            <h4>Mentor Details</h4>
            <p><strong>Name:</strong> {{ registration.classEntity.mentor.name }}</p>
            <p><strong>Expertise:</strong> {{ registration.classEntity.mentor.expertise }}</p>
            <p><strong>Description:</strong> {{ registration.classEntity.mentor.profileDescription }}</p>
          </div>

          <div class="actions">
            <button (click)="viewClassDetails(registration.classEntity)" class="details-btn">
              View Details
            </button>
            <button (click)="contactMentor(registration.classEntity.mentor)" class="contact-btn">
              Contact Mentor
            </button>
          </div>
        </div>
      </div>
    </section>
  `,
  styles: `
    .my-registrations { padding: 40px 100px; }
    .header h1 { margin: 0; font-family: 'Source Sans Pro', sans-serif; font-weight: 600; font-size: 48px; color: #020061; }
    .header .sub { margin: 10px 0 40px; color: #b2b2b2; font-size: 24px; font-family: 'Source Sans Pro', sans-serif; font-weight: 600; }
    .no-registrations { text-align: center; padding: 60px 20px; }
    .no-registrations p { color: #666; font-size: 18px; margin-bottom: 20px; }
    .explore-btn { background: #020061; color: #fff; border: none; border-radius: 10px; padding: 16px 32px; font-size: 18px; cursor: pointer; }
    .explore-btn:hover { background: #333399; }
    .registrations-list { display: flex; flex-direction: column; gap: 20px; }
    .registration-card { background: #fff; border: 1px solid #ddd; border-radius: 15px; padding: 30px; box-shadow: 0 4px 10px rgba(0,0,0,0.1); }
    .class-info h3 { color: #020061; margin: 0 0 10px; font-size: 24px; }
    .category { background: #e6f3ff; color: #020061; padding: 6px 12px; border-radius: 6px; display: inline-block; font-size: 14px; margin-bottom: 15px; }
    .description { color: #666; margin-bottom: 20px; line-height: 1.6; }
    .class-details { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 10px; margin-bottom: 20px; }
    .class-details p { color: #333; margin: 5px 0; }
    .mentor-info { background: #f8f9fa; padding: 20px; border-radius: 10px; margin: 20px 0; }
    .mentor-info h4 { color: #020061; margin: 0 0 15px; }
    .mentor-info p { color: #555; margin: 8px 0; }
    .actions { display: flex; gap: 15px; margin-top: 20px; }
    .details-btn, .contact-btn { border: none; border-radius: 8px; padding: 12px 24px; font-size: 16px; cursor: pointer; }
    .details-btn { background: #020061; color: #fff; }
    .details-btn:hover { background: #333399; }
    .contact-btn { background: #28a745; color: #fff; }
    .contact-btn:hover { background: #218838; }
  `
})
export class MyRegistrationsComponent implements OnInit {
  registrations: any[] = [];
  currentUser: any = null;

  constructor(
    private dataService: DataService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.currentUser = this.authService.currentUser;
    this.loadRegistrations();
  }

  loadRegistrations(): void {
    if (this.currentUser) {
      this.dataService.getUserRegistrations(this.currentUser.id).subscribe({
        next: (response: any) => {
          if (response.success) {
            this.registrations = response.registrations;
          }
        },
        error: (error: any) => {
          console.error('Error loading registrations:', error);
        }
      });
    }
  }

  viewClassDetails(classEntity: any): void {
    console.log('Viewing class details:', classEntity);
    // Navigate to class details or show modal with class information
    alert(`Class: ${classEntity.title}\nDescription: ${classEntity.description}\nDate: ${classEntity.date}\nTime: ${classEntity.time}`);
  }

  contactMentor(mentor: any): void {
    console.log('Contacting mentor:', mentor);
    // Implement mentor contact functionality
    alert(`Contacting ${mentor.name}\nExpertise: ${mentor.expertise}\nEmail functionality will be implemented here.`);
  }

  navigateToExplore(): void {
    // Navigate to explore page
    window.location.href = '/explore';
  }
}
