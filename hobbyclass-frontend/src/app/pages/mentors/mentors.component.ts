import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService, User } from '../../core/services/auth.service';
import { DataService } from '../../core/services/data.service';

export interface Mentor {
  id: string;
  name: string;
  email: string;
  specialization: string[];
  totalStudents: number;
  profileImage?: string;
  bio: string;
  availability: 'AVAILABLE' | 'BUSY' | 'OFFLINE';
  joinedDate: Date;
}

@Component({
  selector: 'app-mentors',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <section class="mentors-page">
      <div class="header">
        <h1>Choose Your Mentor</h1>
        <p class="sub">Find the perfect mentor to guide your learning journey</p>
      </div>

      <!-- Filters Section -->
      <div class="filters-section">
        <div class="filters-container">
          <div class="filter-group">
            <label>Specialization:</label>
            <select [(ngModel)]="selectedSpecialization" (change)="filterMentors()" class="filter-select">
              <option value="">All Specializations</option>
              <option value="Art">Art</option>
              <option value="Music">Music</option>
              <option value="Dance">Dance</option>
              <option value="Cooking">Cooking</option>
              <option value="Crafts">Crafts</option>
              <option value="Sports">Sports</option>
              <option value="Language">Language</option>
              <option value="Technology">Technology</option>
            </select>
          </div>

          <div class="filter-group">
            <label>Availability:</label>
            <select [(ngModel)]="selectedAvailability" (change)="filterMentors()" class="filter-select">
              <option value="">All Mentors</option>
              <option value="AVAILABLE">Available</option>
              <option value="BUSY">Busy</option>
              <option value="OFFLINE">Offline</option>
            </select>
          </div>

          <div class="filter-group">
            <label>Search:</label>
            <input 
              type="text" 
              placeholder="Search mentors..." 
              [(ngModel)]="searchTerm" 
              (input)="filterMentors()"
              class="search-input"
            />
          </div>

          <button class="btn-reset" (click)="resetFilters()">Reset Filters</button>
        </div>
      </div>

      <!-- Stats Section -->
      <div class="stats-section">
        <div class="stat-item">
          <span class="stat-number">{{ mentors.length }}</span>
          <span class="stat-label">Total Mentors</span>
        </div>
        <div class="stat-item">
          <span class="stat-number">{{ getAvailableMentorsCount() }}</span>
          <span class="stat-label">Available Now</span>
        </div>
        <div class="stat-item">
          <span class="stat-number">{{ filteredMentors.length }}</span>
          <span class="stat-label">Matching Your Search</span>
        </div>
      </div>

      <!-- Mentors Table -->
      <div class="mentors-table-container">
        <div class="table-header">
          <h3>Available Mentors</h3>
          <div class="view-toggle">
            <button 
              class="toggle-btn" 
              [class.active]="viewMode === 'table'"
              (click)="viewMode = 'table'"
            >
              Table View
            </button>
            <button 
              class="toggle-btn" 
              [class.active]="viewMode === 'card'"
              (click)="viewMode = 'card'"
            >
              Card View
            </button>
          </div>
        </div>

        <!-- Table View -->
        <div class="table-view" *ngIf="viewMode === 'table' && filteredMentors.length > 0">
          <table class="mentors-table">
            <thead>
              <tr>
                <th>Mentor</th>
                <th>Specialization</th>
                <th>Students</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let mentor of filteredMentors" class="mentor-row">
                <td class="mentor-info">
                  <div class="mentor-avatar">
                    <img [src]="mentor.profileImage || '/assets/hero1.jpg'" [alt]="mentor.name">
                  </div>
                  <div class="mentor-details">
                    <div class="mentor-name">{{ mentor.name }}</div>
                    <div class="mentor-email">{{ mentor.email }}</div>
                  </div>
                </td>
                <td class="specialization">
                  <div class="spec-tags">
                    <span class="spec-tag" *ngFor="let spec of mentor.specialization.slice(0, 2)">
                      {{ spec }}
                    </span>
                    <span class="spec-more" *ngIf="mentor.specialization.length > 2">
                      +{{ mentor.specialization.length - 2 }}
                    </span>
                  </div>
                </td>
                <td class="students">{{ mentor.totalStudents }}</td>
                <td class="status">
                  <span class="status-badge" [class]="'status-' + mentor.availability.toLowerCase()">
                    {{ mentor.availability }}
                  </span>
                </td>
                <td class="actions">
                  <button 
                    class="btn-choose" 
                    (click)="chooseMentor(mentor)"
                    [disabled]="mentor.availability === 'OFFLINE'"
                  >
                    {{ mentor.availability === 'OFFLINE' ? 'Unavailable' : 'Choose' }}
                  </button>
                  <button class="btn-view" (click)="viewMentorProfile(mentor)">
                    View Profile
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Card View -->
        <div class="card-view" *ngIf="viewMode === 'card' && filteredMentors.length > 0">
          <div class="mentors-grid">
            <div class="mentor-card" *ngFor="let mentor of filteredMentors">
              <div class="card-header">
                <div class="mentor-avatar-large">
                  <img [src]="mentor.profileImage || '/assets/hero1.jpg'" [alt]="mentor.name">
                </div>
                <span class="status-badge" [class]="'status-' + mentor.availability.toLowerCase()">
                  {{ mentor.availability }}
                </span>
              </div>
              
              <div class="card-content">
                <h4 class="mentor-name">{{ mentor.name }}</h4>
                <p class="mentor-bio">{{ mentor.bio }}</p>
                
                <div class="mentor-stats">
                  <div class="stat">
                    <span class="stat-label">Students:</span>
                    <span class="stat-value">{{ mentor.totalStudents }}</span>
                  </div>
                  <div class="stat">
                    <span class="stat-label">Status:</span>
                    <span class="stat-value">{{ mentor.availability }}</span>
                  </div>
                </div>

                <div class="specializations">
                  <span class="spec-tag" *ngFor="let spec of mentor.specialization">
                    {{ spec }}
                  </span>
                </div>
              </div>

              <div class="card-actions">
                <button 
                  class="btn-choose" 
                  (click)="chooseMentor(mentor)"
                  [disabled]="mentor.availability === 'OFFLINE'"
                >
                  {{ mentor.availability === 'OFFLINE' ? 'Unavailable' : 'Choose Mentor' }}
                </button>
                <button class="btn-view" (click)="viewMentorProfile(mentor)">
                  View Profile
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- No Results -->
        <div class="no-results" *ngIf="filteredMentors.length === 0">
          <h3>No mentors found</h3>
          <p>{{ mentors.length === 0 ? 'No mentors are currently registered.' : 'Try adjusting your search criteria.' }}</p>
          <button class="btn-reset" (click)="resetFilters()">Reset Filters</button>
        </div>
      </div>
    </section>
  `,
  styles: `
    .mentors-page {
      padding: 40px;
      max-width: 1400px;
      margin: 0 auto;
      font-family: 'Source Sans Pro', sans-serif;
    }

    .header {
      text-align: center;
      margin-bottom: 40px;
    }

    .header h1 {
      font-size: 48px;
      color: #020061;
      margin: 0 0 10px 0;
      font-weight: 600;
    }

    .sub {
      font-size: 18px;
      color: #666;
      margin: 0;
    }

    .filters-section {
      background: white;
      padding: 30px;
      border-radius: 15px;
      box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
      margin-bottom: 30px;
    }

    .filters-container {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 20px;
      align-items: end;
    }

    .filter-group {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .filter-group label {
      font-weight: 600;
      color: #333;
      font-size: 14px;
    }

    .filter-select, .search-input {
      padding: 12px;
      border: 2px solid #e1e5e9;
      border-radius: 8px;
      font-size: 14px;
      font-family: 'Source Sans Pro', sans-serif;
    }

    .filter-select:focus, .search-input:focus {
      outline: none;
      border-color: #020061;
    }

    .btn-reset {
      padding: 12px 24px;
      background: #f8f9fa;
      color: #020061;
      border: 2px solid #020061;
      border-radius: 8px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.3s ease;
    }

    .btn-reset:hover {
      background: #020061;
      color: white;
    }

    .stats-section {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 20px;
      margin-bottom: 30px;
    }

    .stat-item {
      background: white;
      padding: 25px;
      border-radius: 10px;
      box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
      text-align: center;
    }

    .stat-number {
      display: block;
      font-size: 36px;
      font-weight: 700;
      color: #020061;
      margin-bottom: 5px;
    }

    .stat-label {
      font-size: 14px;
      color: #666;
      font-weight: 600;
    }

    .mentors-table-container {
      background: white;
      border-radius: 15px;
      box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
      overflow: hidden;
    }

    .table-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 30px;
      border-bottom: 2px solid #f0f0f0;
    }

    .table-header h3 {
      margin: 0;
      font-size: 24px;
      color: #020061;
      font-weight: 600;
    }

    .view-toggle {
      display: flex;
      gap: 10px;
    }

    .toggle-btn {
      padding: 10px 20px;
      border: 2px solid #020061;
      background: white;
      color: #020061;
      border-radius: 6px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.3s ease;
    }

    .toggle-btn.active, .toggle-btn:hover {
      background: #020061;
      color: white;
    }

    /* Table View Styles */
    .table-view {
      overflow-x: auto;
    }

    .mentors-table {
      width: 100%;
      border-collapse: collapse;
    }

    .mentors-table th {
      background: #f8f9fa;
      padding: 20px 15px;
      text-align: left;
      font-weight: 600;
      color: #333;
      border-bottom: 2px solid #e1e5e9;
    }

    .mentors-table td {
      padding: 20px 15px;
      border-bottom: 1px solid #f0f0f0;
      vertical-align: middle;
    }

    .mentor-row:hover {
      background: #f8f9fa;
    }

    .mentor-info {
      display: flex;
      align-items: center;
      gap: 15px;
      min-width: 200px;
    }

    .mentor-avatar {
      width: 50px;
      height: 50px;
      border-radius: 50%;
      overflow: hidden;
    }

    .mentor-avatar img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .mentor-name {
      font-weight: 600;
      color: #333;
      font-size: 16px;
    }

    .mentor-email {
      font-size: 14px;
      color: #666;
    }

    .spec-tags {
      display: flex;
      flex-wrap: wrap;
      gap: 5px;
      max-width: 150px;
    }

    .spec-tag {
      background: #e3f2fd;
      color: #1976d2;
      padding: 4px 8px;
      border-radius: 12px;
      font-size: 12px;
      font-weight: 600;
    }

    .spec-more {
      background: #f0f0f0;
      color: #666;
      padding: 4px 8px;
      border-radius: 12px;
      font-size: 12px;
    }

    .rating-container {
      display: flex;
      flex-direction: column;
      gap: 5px;
    }

    .stars {
      color: #ffa726;
      font-size: 16px;
    }

    .rating-value {
      font-size: 14px;
      color: #666;
    }

    .status-badge {
      padding: 6px 12px;
      border-radius: 20px;
      font-size: 12px;
      font-weight: 600;
      text-transform: uppercase;
    }

    .status-available {
      background: #e8f5e8;
      color: #2e7d32;
    }

    .status-busy {
      background: #fff3e0;
      color: #f57c00;
    }

    .status-offline {
      background: #ffebee;
      color: #c62828;
    }

    .actions {
      display: flex;
      flex-direction: column;
      gap: 10px;
      min-width: 120px;
    }

    .btn-choose, .btn-view {
      padding: 8px 16px;
      border: none;
      border-radius: 6px;
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.3s ease;
    }

    .btn-choose {
      background: #020061;
      color: white;
    }

    .btn-choose:hover:not(:disabled) {
      background: #0066cc;
    }

    .btn-choose:disabled {
      background: #ccc;
      cursor: not-allowed;
    }

    .btn-view {
      background: #f8f9fa;
      color: #020061;
      border: 1px solid #020061;
    }

    .btn-view:hover {
      background: #020061;
      color: white;
    }

    /* Card View Styles */
    .mentors-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
      gap: 30px;
      padding: 30px;
    }

    .mentor-card {
      background: white;
      border: 2px solid #f0f0f0;
      border-radius: 15px;
      overflow: hidden;
      transition: all 0.3s ease;
      position: relative;
    }

    .mentor-card:hover {
      transform: translateY(-5px);
      box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15);
      border-color: #020061;
    }

    .card-header {
      background: linear-gradient(135deg, #020061 0%, #0066cc 100%);
      padding: 30px;
      text-align: center;
      position: relative;
    }

    .mentor-avatar-large {
      width: 80px;
      height: 80px;
      border-radius: 50%;
      overflow: hidden;
      margin: 0 auto;
      border: 4px solid white;
    }

    .mentor-avatar-large img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .card-header .status-badge {
      position: absolute;
      top: 15px;
      right: 15px;
    }

    .card-content {
      padding: 25px;
    }

    .card-content .mentor-name {
      font-size: 20px;
      color: #020061;
      margin: 0 0 10px 0;
      font-weight: 600;
    }

    .mentor-bio {
      color: #666;
      font-size: 14px;
      line-height: 1.5;
      margin: 0 0 20px 0;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }

    .mentor-stats {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 15px;
      margin-bottom: 20px;
    }

    .stat {
      display: flex;
      flex-direction: column;
      gap: 5px;
    }

    .stat-label {
      font-size: 12px;
      color: #666;
      font-weight: 600;
    }

    .stat-value {
      font-size: 14px;
      color: #333;
      font-weight: 600;
    }

    .specializations {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      margin-bottom: 20px;
    }

    .card-actions {
      display: flex;
      gap: 10px;
    }

    .card-actions .btn-choose,
    .card-actions .btn-view {
      flex: 1;
      padding: 12px;
      font-size: 14px;
    }

    .no-results {
      text-align: center;
      padding: 60px 30px;
      color: #666;
    }

    .no-results h3 {
      color: #333;
      margin-bottom: 10px;
    }

    @media (max-width: 768px) {
      .mentors-page {
        padding: 20px;
      }

      .filters-container {
        grid-template-columns: 1fr;
      }

      .table-header {
        flex-direction: column;
        gap: 20px;
        align-items: flex-start;
      }

      .mentors-table {
        font-size: 14px;
      }

      .mentors-table th,
      .mentors-table td {
        padding: 15px 10px;
      }

      .mentors-grid {
        grid-template-columns: 1fr;
        padding: 20px;
      }
    }
  `
})
export class MentorsComponent implements OnInit {
  currentUser: User | null = null;
  mentors: Mentor[] = [];
  filteredMentors: Mentor[] = [];
  
  // Filters
  selectedSpecialization = '';
  selectedAvailability = '';
  searchTerm = '';
  
  // View mode
  viewMode: 'table' | 'card' = 'table';

  constructor(
    private authService: AuthService,
    private dataService: DataService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.currentUser = this.authService.currentUser;
    this.loadMentors();
  }

  loadMentors(): void {
    // Mock data for now - replace with actual API call when backend is ready
    this.mentors = [
      {
        id: 'mentor-1',
        name: 'Jane Smith',
        email: 'jane@hobby.com',
        specialization: ['Art', 'Painting', 'Watercolor'],
        totalStudents: 156,
        profileImage: '/assets/hero1.jpg',
        bio: 'Professional artist with 8+ years of teaching experience. Specializes in watercolor and acrylic painting techniques.',
        availability: 'AVAILABLE',
        joinedDate: new Date('2020-03-15')
      },
      {
        id: 'mentor-2',
        name: 'Michael Johnson',
        email: 'michael@hobby.com',
        specialization: ['Music', 'Guitar', 'Piano'],
        totalStudents: 203,
        profileImage: '/assets/hero2.jpg',
        bio: 'Professional musician and certified music instructor. Expert in guitar, piano, and music theory.',
        availability: 'AVAILABLE',
        joinedDate: new Date('2018-07-22')
      },
      {
        id: 'mentor-3',
        name: 'Sarah Wilson',
        email: 'sarah@hobby.com',
        specialization: ['Dance', 'Ballet', 'Contemporary'],
        totalStudents: 89,
        profileImage: '/assets/hero3.jpg',
        bio: 'Former professional dancer turned instructor. Passionate about teaching ballet and contemporary dance.',
        availability: 'BUSY',
        joinedDate: new Date('2021-01-10')
      },
      {
        id: 'mentor-4',
        name: 'David Chen',
        email: 'david@hobby.com',
        specialization: ['Cooking', 'Asian Cuisine', 'Baking'],
        totalStudents: 134,
        profileImage: '/assets/calligraphy.jpg',
        bio: 'Chef with expertise in Asian cuisine and pastry arts. Love sharing culinary traditions and techniques.',
        availability: 'AVAILABLE',
        joinedDate: new Date('2019-05-08')
      },
      {
        id: 'mentor-5',
        name: 'Lisa Brown',
        email: 'lisa@hobby.com',
        specialization: ['Crafts', 'Pottery', 'Ceramics'],
        totalStudents: 67,
        profileImage: '/assets/pottery.jpg',
        bio: 'Ceramic artist specializing in pottery and hand-building techniques. Creating beautiful functional art.',
        availability: 'OFFLINE',
        joinedDate: new Date('2022-09-12')
      }
    ];
    
    // Uncomment this when Spring Boot backend is ready:
    // this.dataService.getAllMentors().subscribe({
    //   next: (mentors) => {
    //     this.mentors = mentors;
    //     this.filterMentors();
    //   },
    //   error: (error) => {
    //     console.error('Failed to load mentors:', error);
    //   }
    // });
    
    this.filterMentors();
  }

  filterMentors(): void {
    this.filteredMentors = this.mentors.filter(mentor => {
      const matchesSpecialization = !this.selectedSpecialization || 
        mentor.specialization.some(spec => spec.toLowerCase().includes(this.selectedSpecialization.toLowerCase()));
      
      const matchesAvailability = !this.selectedAvailability || 
        mentor.availability === this.selectedAvailability;
      
      const matchesSearch = !this.searchTerm || 
        mentor.name.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        mentor.specialization.some(spec => spec.toLowerCase().includes(this.searchTerm.toLowerCase())) ||
        mentor.bio.toLowerCase().includes(this.searchTerm.toLowerCase());
      
      return matchesSpecialization && matchesAvailability && matchesSearch;
    });
  }

  resetFilters(): void {
    this.selectedSpecialization = '';
    this.selectedAvailability = '';
    this.searchTerm = '';
    this.filterMentors();
  }

  getAvailableMentorsCount(): number {
    return this.mentors.filter(m => m.availability === 'AVAILABLE').length;
  }

  chooseMentor(mentor: Mentor): void {
    if (mentor.availability === 'OFFLINE') {
      return;
    }

    // TODO: Implement mentor selection/booking logic
    alert(`You selected ${mentor.name} as your mentor! 🎉\n\nThis will redirect to booking/enrollment page when implemented.`);
    
    // Example: Navigate to booking page with mentor ID
    // this.router.navigate(['/book-mentor', mentor.id]);
  }

  viewMentorProfile(mentor: Mentor): void {
    // Navigate to detailed mentor profile
    this.router.navigate(['/mentor-details', mentor.id]);
  }
}
