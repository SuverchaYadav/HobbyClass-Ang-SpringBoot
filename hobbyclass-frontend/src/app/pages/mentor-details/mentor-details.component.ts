import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { DataService, Mentor } from '../../core/services/data.service';
import { AuthService, User } from '../../core/services/auth.service';

export interface MentorProfile {
  id: string | number;
  name: string;
  email: string;
  expertise: string;
  profileDescription: string;
  totalClasses?: number;
}

@Component({
  selector: 'app-mentor-details',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <section class="mentor">
      <div class="header">
        <h1>Mentor Details</h1>
        <p class="sub">Learn from world’s best professionals</p>
      </div>

      <div class="profile">
        <div class="photo" [style.background-image]="'url(/assets/calligraphy.jpg)'"></div>
        <div class="info" *ngIf="mentorProfile">
          <div *ngIf="!isEditing">
            <h2>{{ mentorProfile.name }}</h2>
            <p class="role">{{ mentorProfile.expertise }}</p>
            <p class="desc">{{ mentorProfile.profileDescription }}</p>
            <div class="stats" *ngIf="mentorProfile.totalClasses !== undefined">
              <div class="stat">
                <strong>{{ mentorProfile.totalClasses }}</strong>
                <span>Total Classes</span>
              </div>
            </div>
            <button class="cta" (click)="editProfile()" *ngIf="currentUser && currentUser.role === 'MENTOR'">Edit Profile</button>
          </div>
          <div *ngIf="isEditing">
            <h3>Edit Profile</h3>
            <div class="edit-form">
              <label>Name:</label>
              <input [(ngModel)]="mentorProfile.name" class="field" />
              
              <label>Email:</label>
              <input [(ngModel)]="mentorProfile.email" class="field" type="email" />
              
              <label>Expertise:</label>
              <input [(ngModel)]="mentorProfile.expertise" class="field" />
              
              <label>Profile Description:</label>
              <textarea [(ngModel)]="mentorProfile.profileDescription" class="field" rows="4"></textarea>
              
              <div class="button-group">
                <button class="cta" (click)="saveProfile()">Save Changes</button>
                <button class="cta-secondary" (click)="cancelEdit()">Cancel</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  `,
  styles: `
    .mentor { padding: 60px 100px; }
    .header h1 { margin:0; font-family:'Source Sans Pro', sans-serif; font-weight:600; font-size:48px; color:#020061; }
    .header .sub { margin:10px 0 40px; color:#b2b2b2; font-size:24px; font-family:'Source Sans Pro', sans-serif; font-weight:600; }
    .profile { display:flex; gap:40px; align-items:flex-start; }
    .photo { width:520px; height:520px; border-radius:20px; background-image:url('src/assets/calligraphy.jpg'); background-size:cover; background-position:center; }
    .info h2 { margin:0 0 8px; font-family:'Source Sans Pro', sans-serif; font-weight:600; font-size:36px; color:#020061; }
    .role { margin:0 0 16px; color:#020061; font-size:24px; font-family:'Source Sans Pro', sans-serif; font-weight:600; opacity:.8; }
    .desc { margin:0 0 24px; font-size:18px; color:#333; max-width:640px; }
    .stats { display:flex; gap:30px; margin: 10px 0 30px; }
    .stat { display:flex; flex-direction:column; align-items:flex-start; }
    .stat strong { font-size:24px; color:#020061; }
    .stat span { color:#555; }
    .cta { background:#020061; color:#fff; border:none; border-radius:10px; padding:16px 28px; font-size:18px; font-weight:600; cursor:pointer; margin-right: 10px; }
    .cta-secondary { background:#fff; color:#020061; border:2px solid #020061; border-radius:10px; padding:14px 26px; font-size:18px; font-weight:600; cursor:pointer; }
    .edit-form { max-width: 640px; }
    .edit-form label { display: block; margin: 20px 0 5px; font-weight: 600; color: #020061; }
    .field { width: 100%; padding: 12px; border: 2px solid #ddd; border-radius: 8px; font-size: 16px; margin-bottom: 10px; }
    .field:focus { outline: none; border-color: #020061; }
    .button-group { margin-top: 20px; }
    h3 { color: #020061; font-family:'Source Sans Pro', sans-serif; font-weight:600; font-size:28px; margin: 0 0 20px; }
  `
})
export class MentorDetailsComponent implements OnInit {
  mentorProfile: MentorProfile | null = null;
  isAuthenticated = false;
  isEditing = false;
  currentUser: User | null = null;
  originalProfile: MentorProfile | null = null;

  constructor(
    private route: ActivatedRoute,
    private dataService: DataService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.isAuthenticated = this.authService.isAuthenticated;
    this.currentUser = this.authService.currentUser;
    
    // Get mentor ID from current user if mentor, or from route
    if (this.currentUser && this.currentUser.role === 'MENTOR') {
      this.loadMentorProfile(this.currentUser.id.toString());
    } else {
      const mentorId = this.route.snapshot.paramMap.get('id') || '1';
      this.loadMentorProfile(mentorId);
    }
  }

  loadMentorProfile(mentorId: string): void {
    this.dataService.getMentorProfile(mentorId).subscribe({
      next: (response) => {
        if (response.success) {
          this.mentorProfile = {
            id: response.mentor.id,
            name: response.mentor.name,
            email: response.mentor.email,
            expertise: response.mentor.expertise,
            profileDescription: response.mentor.profileDescription,
            totalClasses: response.totalClasses
          };
          this.originalProfile = { ...this.mentorProfile };
        }
      },
      error: (error) => {
        console.error('Error loading mentor profile:', error);
      }
    });
  }

  editProfile(): void {
    if (this.mentorProfile) {
      this.isEditing = true;
      this.originalProfile = { ...this.mentorProfile };
    }
  }

  saveProfile(): void {
    if (!this.mentorProfile) return;

    const updateData = {
      name: this.mentorProfile.name,
      email: this.mentorProfile.email,
      expertise: this.mentorProfile.expertise,
      profileDescription: this.mentorProfile.profileDescription
    };

    this.dataService.updateMentorProfile(this.mentorProfile.id.toString(), updateData).subscribe({
      next: (response) => {
        if (response.success) {
          this.isEditing = false;
          if (this.mentorProfile) {
            this.originalProfile = { ...this.mentorProfile };
          }
          alert('Profile updated successfully!');
        }
      },
      error: (error) => {
        console.error('Error updating profile:', error);
        alert('Failed to update profile. Please try again.');
      }
    });
  }

  cancelEdit(): void {
    if (this.originalProfile) {
      this.mentorProfile = { ...this.originalProfile };
    }
    this.isEditing = false;
  }
}
