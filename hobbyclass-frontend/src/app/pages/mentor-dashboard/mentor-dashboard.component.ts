import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { FormsModule } from '@angular/forms';
import { AuthService, User } from '../../core/services/auth.service';
import { DataService } from '../../core/services/data.service';

export interface Class {
  id: string;
  title: string;
  description: string;
  category: string;
  maxStudents: number;
  mentorId: string;
  mentorName: string;
  imageUrl?: string;
  status: 'ACTIVE' | 'INACTIVE' | 'DRAFT';
  createdAt: Date;
  updatedAt: Date;
  date: string; // ISO string or date string from backend
  time: string; // time string from backend
}

@Component({
  selector: 'app-mentor-dashboard',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  template: `
    <section class="mentor-dashboard">
      <div class="header">
        <h1>Mentor Dashboard</h1>
        <p class="sub">Manage your classes and track student enrollments</p>
      </div>

      <div class="stats-cards">
        <div class="stat-card">
          <h3>Total Classes</h3>
          <p class="stat-number">{{ classes.length }}</p>
        </div>
        <div class="stat-card">
          <h3>Active Classes</h3>
          <p class="stat-number">{{ getActiveClassesCount() }}</p>
        </div>
        <div class="stat-card">
          <h3>Total Students</h3>
          <p class="stat-number">{{ getTotalStudentsCount() }}</p>
        </div>
      </div>

      <div class="actions">
        <button class="btn-primary" (click)="showAddClassForm = !showAddClassForm">
          {{ showAddClassForm ? 'Cancel' : 'Add New Class' }}
        </button>
        <button class="btn-secondary" (click)="refreshClasses()">
          Refresh Data
        </button>
      </div>

      <!-- Add Class Form -->
      <div class="add-class-section" *ngIf="showAddClassForm">
        <h3>Add New Class</h3>
        <div *ngIf="addClassErrorMessage" class="error-message">
          {{ addClassErrorMessage }}
        </div>
        <div *ngIf="addClassSuccessMessage" class="success-message">
          {{ addClassSuccessMessage }}
        </div>
        
        <form class="add-class-form" [formGroup]="addClassForm" (ngSubmit)="onAddClass()">
          <div class="form-row">
            <input 
              class="field" 
              type="text" 
              placeholder="Class Title" 
              formControlName="title"
              [class.error]="addClassForm.get('title')?.invalid && addClassForm.get('title')?.touched"
            />
            <select 
              class="field" 
              formControlName="category"
              [class.error]="addClassForm.get('category')?.invalid && addClassForm.get('category')?.touched"
            >
              <option value="">Select Category</option>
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
          
          <div class="form-row">
            <input 
              class="field" 
              type="date" 
              placeholder="Date" 
              formControlName="date"
              [class.error]="addClassForm.get('date')?.invalid && addClassForm.get('date')?.touched"
            />
            <input 
              class="field" 
              type="time" 
              placeholder="Time" 
              formControlName="time"
              [class.error]="addClassForm.get('time')?.invalid && addClassForm.get('time')?.touched"
            />
          </div>

          <div class="form-row">
            <input 
              class="field" 
              type="number" 
              placeholder="Max Students" 
              formControlName="maxStudents"
              [class.error]="addClassForm.get('maxStudents')?.invalid && addClassForm.get('maxStudents')?.touched"
            />
            <select 
              class="field" 
              formControlName="status"
            >
              <option value="DRAFT">Draft</option>
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Inactive</option>
            </select>
          </div>

          <textarea 
            class="field description" 
            placeholder="Class Description" 
            formControlName="description"
            rows="4"
            [class.error]="addClassForm.get('description')?.invalid && addClassForm.get('description')?.touched"
          ></textarea>

          <input 
            class="field" 
            type="url" 
            placeholder="Image URL (optional)" 
            formControlName="imageUrl"
          />

          <button 
            class="btn-primary" 
            type="submit" 
            [disabled]="addClassForm.invalid || isAddingClass"
          >
            {{ isAddingClass ? 'Adding Class...' : 'Add Class' }}
          </button>
        </form>
      </div>

      <!-- Classes List -->
      <div class="classes-section">
        <div class="section-header">
          <h3>My Classes</h3>
          <div class="filters">
            <select [(ngModel)]="selectedStatus" (change)="filterClasses()" class="filter-select">
              <option value="">All Statuses</option>
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Inactive</option>
              <option value="DRAFT">Draft</option>
            </select>
            <input 
              type="text" 
              placeholder="Search classes..." 
              [(ngModel)]="searchTerm" 
              (input)="filterClasses()"
              class="search-input"
            />
          </div>
        </div>

        <div class="classes-grid" *ngIf="filteredClasses.length > 0">
          <div class="class-card" *ngFor="let class of filteredClasses">
            <div class="class-image" [style.background-image]="'url(' + (class.imageUrl || '/assets/hero1.jpg') + ')'">
              <span class="status-badge" [class]="'status-' + class.status.toLowerCase()">{{ class.status }}</span>
            </div>
            <div class="class-content">
              <h4>{{ class.title }}</h4>
              <p class="category">{{ class.category }}</p>
              <p class="description">{{ class.description }}</p>
              <div class="class-details">
                <span class="max-students">Max: {{ class.maxStudents }}</span>
              </div>
              <div class="class-actions">
                <button class="btn-edit" (click)="editClass(class)">Edit</button>
                <button class="btn-delete" (click)="deleteClass(class.id)">Delete</button>
                <button 
                  class="btn-toggle" 
                  (click)="toggleClassStatus(class)"
                  [class.active]="class.status === 'ACTIVE'"
                >
                  {{ class.status === 'ACTIVE' ? 'Deactivate' : 'Activate' }}
                </button>
              </div>
            </div>
          </div>
        </div>

        <div class="no-classes" *ngIf="filteredClasses.length === 0">
          <p>{{ classes.length === 0 ? 'No classes created yet. Add your first class!' : 'No classes match your search criteria.' }}</p>
        </div>
      </div>
    </section>
  `,
  styles: `
    .mentor-dashboard {
      padding: 40px;
      max-width: 1200px;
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

    .stats-cards {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 20px;
      margin-bottom: 40px;
    }

    .stat-card {
      background: white;
      padding: 30px;
      border-radius: 10px;
      box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
      text-align: center;
      border: 2px solid #f0f0f0;
    }

    .stat-card h3 {
      font-size: 16px;
      color: #666;
      margin: 0 0 10px 0;
      font-weight: 600;
    }

    .stat-number {
      font-size: 36px;
      color: #020061;
      margin: 0;
      font-weight: 700;
    }

    .actions {
      display: flex;
      gap: 20px;
      margin-bottom: 40px;
      justify-content: center;
    }

    .btn-primary, .btn-secondary {
      padding: 15px 30px;
      border: none;
      border-radius: 8px;
      font-size: 16px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.3s ease;
    }

    .btn-primary {
      background: #020061;
      color: white;
    }

    .btn-primary:hover {
      background: #0066cc;
      transform: translateY(-2px);
    }

    .btn-primary:disabled {
      background: #ccc;
      cursor: not-allowed;
      transform: none;
    }

    .btn-secondary {
      background: #f8f9fa;
      color: #020061;
      border: 2px solid #020061;
    }

    .btn-secondary:hover {
      background: #020061;
      color: white;
    }

    .add-class-section {
      background: white;
      padding: 40px;
      border-radius: 15px;
      box-shadow: 0 8px 25px rgba(0, 0, 0, 0.1);
      margin-bottom: 40px;
    }

    .add-class-section h3 {
      font-size: 24px;
      color: #020061;
      margin-bottom: 20px;
      font-weight: 600;
    }

    .add-class-form {
      display: flex;
      flex-direction: column;
      gap: 20px;
    }

    .form-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 20px;
    }

    .field {
      padding: 15px;
      border: 2px solid #e1e5e9;
      border-radius: 8px;
      font-size: 16px;
      font-family: 'Source Sans Pro', sans-serif;
      transition: border-color 0.3s ease;
    }

    .field:focus {
      outline: none;
      border-color: #020061;
    }

    .field.error {
      border-color: #e74c3c;
    }

    .field.description {
      grid-column: 1 / -1;
      resize: vertical;
      min-height: 100px;
    }

    .error-message {
      background: #fee;
      color: #e74c3c;
      padding: 15px;
      border-radius: 8px;
      border: 1px solid #e74c3c;
      margin-bottom: 20px;
    }

    .success-message {
      background: #efe;
      color: #27ae60;
      padding: 15px;
      border-radius: 8px;
      border: 1px solid #27ae60;
      margin-bottom: 20px;
    }

    .classes-section {
      background: white;
      padding: 40px;
      border-radius: 15px;
      box-shadow: 0 8px 25px rgba(0, 0, 0, 0.1);
    }

    .section-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 30px;
      flex-wrap: wrap;
      gap: 20px;
    }

    .section-header h3 {
      font-size: 24px;
      color: #020061;
      margin: 0;
      font-weight: 600;
    }

    .filters {
      display: flex;
      gap: 15px;
      align-items: center;
    }

    .filter-select, .search-input {
      padding: 10px;
      border: 2px solid #e1e5e9;
      border-radius: 6px;
      font-size: 14px;
    }

    .search-input {
      width: 250px;
    }

    .classes-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
      gap: 30px;
    }

    .class-card {
      background: white;
      border-radius: 15px;
      overflow: hidden;
      box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
      transition: transform 0.3s ease, box-shadow 0.3s ease;
    }

    .class-card:hover {
      transform: translateY(-5px);
      box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15);
    }

    .class-image {
      height: 200px;
      background-size: cover;
      background-position: center;
      position: relative;
    }

    .status-badge {
      position: absolute;
      top: 10px;
      right: 10px;
      padding: 5px 12px;
      border-radius: 20px;
      font-size: 12px;
      font-weight: 600;
      text-transform: uppercase;
    }

    .status-active {
      background: #27ae60;
      color: white;
    }

    .status-inactive {
      background: #e74c3c;
      color: white;
    }

    .status-draft {
      background: #f39c12;
      color: white;
    }

    .class-content {
      padding: 20px;
    }

    .class-content h4 {
      font-size: 20px;
      color: #020061;
      margin: 0 0 5px 0;
      font-weight: 600;
    }

    .category {
      color: #666;
      font-size: 14px;
      margin: 0 0 10px 0;
      font-weight: 600;
    }

    .description {
      color: #333;
      font-size: 14px;
      margin: 0 0 15px 0;
      line-height: 1.5;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }

    .class-details {
      display: flex;
      justify-content: space-between;
      margin-bottom: 15px;
      font-size: 14px;
      font-weight: 600;
    }

    .price {
      color: #27ae60;
      font-size: 16px;
    }

    .duration, .max-students {
      color: #666;
    }

    .class-actions {
      display: flex;
      gap: 10px;
      flex-wrap: wrap;
    }

    .btn-edit, .btn-delete, .btn-toggle {
      padding: 8px 16px;
      border: none;
      border-radius: 6px;
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.3s ease;
    }

    .btn-edit {
      background: #3498db;
      color: white;
    }

    .btn-edit:hover {
      background: #2980b9;
    }

    .btn-delete {
      background: #e74c3c;
      color: white;
    }

    .btn-delete:hover {
      background: #c0392b;
    }

    .btn-toggle {
      background: #95a5a6;
      color: white;
    }

    .btn-toggle.active {
      background: #27ae60;
    }

    .btn-toggle:hover {
      opacity: 0.8;
    }

    .no-classes {
      text-align: center;
      padding: 60px 20px;
      color: #666;
      font-size: 18px;
    }

    @media (max-width: 768px) {
      .mentor-dashboard {
        padding: 20px;
      }

      .form-row {
        grid-template-columns: 1fr;
      }

      .section-header {
        flex-direction: column;
        align-items: flex-start;
      }

      .filters {
        width: 100%;
        flex-direction: column;
      }

      .search-input {
        width: 100%;
      }

      .classes-grid {
        grid-template-columns: 1fr;
      }

      .class-actions {
        justify-content: space-between;
      }
    }
  `
})
export class MentorDashboardComponent implements OnInit {
  currentUser: User | null = null;
  classes: Class[] = [];
  filteredClasses: Class[] = [];
  
  // Form and UI state
  addClassForm: FormGroup;
  showAddClassForm = false;
  isAddingClass = false;
  addClassErrorMessage = '';
  addClassSuccessMessage = '';
  
  // Filters
  selectedStatus = '';
  searchTerm = '';

  constructor(
    private authService: AuthService,
    private dataService: DataService,
    private fb: FormBuilder
  ) {
    this.addClassForm = this.fb.group({
      title: ['', [Validators.required, Validators.minLength(3)]],
      description: ['', [Validators.required, Validators.minLength(10)]],
      category: ['', Validators.required],
      date: ['', Validators.required],
      time: ['', Validators.required],
      maxStudents: ['', [Validators.required, Validators.min(1)]],
      status: ['DRAFT', Validators.required],
      imageUrl: ['']
    });
  }

  ngOnInit(): void {
    this.currentUser = this.authService.currentUser;
    this.loadClasses();
  }

  loadClasses(): void {
    if (!this.currentUser?.id) {
      console.error('No current user or user ID found');
      return;
    }

    // Load classes from backend
    this.dataService.getMentorClasses(this.currentUser.id).subscribe({
      next: (response) => {
        if (response.success && response.classes) {
          // Transform backend classes to match our Class interface
          this.classes = response.classes.map((classItem: any) => ({
            id: classItem.id?.toString() || '',
            title: classItem.title || '',
            description: classItem.description || '',
            category: classItem.category || '',
            maxStudents: classItem.maxStudents || 0,
            mentorId: this.currentUser?.id || '',
            mentorName: this.currentUser?.name || '',
            imageUrl: classItem.imageUrl || '/assets/hero1.jpg',
            status: classItem.status || 'DRAFT',
            createdAt: classItem.createdAt ? new Date(classItem.createdAt) : new Date(),
            updatedAt: classItem.updatedAt ? new Date(classItem.updatedAt) : new Date(),
            date: classItem.date || '',
            time: classItem.time || ''
          }));
          this.filterClasses();
        } else {
          console.error('Failed to load classes:', response.message);
          this.classes = [];
          this.filterClasses();
        }
      },
      error: (error) => {
        console.error('Failed to load classes:', error);
        this.classes = [];
        this.filterClasses();
      }
    });
  }

  onAddClass(): void {
    if (this.addClassForm.valid && this.currentUser) {
      this.isAddingClass = true;
      this.addClassErrorMessage = '';
      this.addClassSuccessMessage = '';

      const formValue = this.addClassForm.value;
      
      // Prepare data for backend (matching MentorController expectations)
      const classData = {
        mentorId: parseInt(this.currentUser.id), // Backend expects Long
        title: formValue.title,
        description: formValue.description,
        category: formValue.category,
        date: formValue.date, // Should be in YYYY-MM-DD format
        time: formValue.time, // Should be in HH:MM format
        maxStudents: parseInt(formValue.maxStudents)
      };

      this.dataService.createClass(classData).subscribe({
        next: (response) => {
          if (response.success) {
            // Transform the response to match our Class interface
            const newClass: Class = {
              id: response.class.id?.toString() || response.classId?.toString() || '',
              title: response.class.title || formValue.title,
              description: response.class.description || formValue.description,
              category: response.class.category || formValue.category,
              maxStudents: response.class.maxStudents || parseInt(formValue.maxStudents),
              mentorId: this.currentUser?.id || '',
              mentorName: this.currentUser?.name || '',
              imageUrl: formValue.imageUrl || '/assets/hero1.jpg',
              status: formValue.status,
              createdAt: response.class.createdAt ? new Date(response.class.createdAt) : new Date(),
              updatedAt: response.class.updatedAt ? new Date(response.class.updatedAt) : new Date(),
              date: response.class.date || formValue.date,
              time: response.class.time || formValue.time
            };

            this.classes.push(newClass);
            this.filterClasses();
            this.addClassForm.reset({ status: 'DRAFT' });
            this.showAddClassForm = false;
            this.addClassSuccessMessage = 'Class added successfully!';
            
            // Clear success message after 3 seconds
            setTimeout(() => {
              this.addClassSuccessMessage = '';
            }, 3000);
          } else {
            this.addClassErrorMessage = response.message || 'Failed to add class.';
          }
          this.isAddingClass = false;
        },
        error: (error) => {
          this.isAddingClass = false;
          this.addClassErrorMessage = error.error?.message || 'Failed to add class. Please try again.';
          console.error('Failed to add class:', error);
        }
      });
    }
  }

  editClass(classItem: Class): void {
    // TODO: Implement edit functionality
    console.log('Edit class:', classItem);
    alert('Edit functionality will be implemented in the next update!');
  }

  deleteClass(classId: string): void {
    if (confirm('Are you sure you want to delete this class?')) {
      this.dataService.deleteClass(classId).subscribe({
        next: (response) => {
          if (response.success) {
            this.classes = this.classes.filter(c => c.id !== classId);
            this.filterClasses();
          } else {
            alert(response.message || 'Failed to delete class.');
          }
        },
        error: (error) => {
          console.error('Failed to delete class:', error);
          alert(error.error?.message || 'Failed to delete class. Please try again.');
        }
      });
    }
  }

  toggleClassStatus(classItem: Class): void {
    const newStatus = classItem.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    
    // Update class status via backend
    const updateData = {
      status: newStatus
    };
    
    this.dataService.updateClass(classItem.id, updateData).subscribe({
      next: (response) => {
        if (response.success) {
          classItem.status = newStatus;
          classItem.updatedAt = new Date();
        } else {
          alert(response.message || 'Failed to update class status.');
        }
      },
      error: (error) => {
        console.error('Failed to update class status:', error);
        alert(error.error?.message || 'Failed to update class status. Please try again.');
      }
    });
  }

  filterClasses(): void {
    this.filteredClasses = this.classes.filter(classItem => {
      const matchesStatus = !this.selectedStatus || classItem.status === this.selectedStatus;
      const matchesSearch = !this.searchTerm || 
        classItem.title.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        classItem.category.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        classItem.description.toLowerCase().includes(this.searchTerm.toLowerCase());
      
      return matchesStatus && matchesSearch;
    });
  }

  refreshClasses(): void {
    this.loadClasses();
  }

  getActiveClassesCount(): number {
    return this.classes.filter(c => c.status === 'ACTIVE').length;
  }

  getTotalStudentsCount(): number {
    // This would come from actual enrollment data in a real app
    return this.classes.reduce((total, c) => total + Math.floor(Math.random() * c.maxStudents), 0);
  }
}
