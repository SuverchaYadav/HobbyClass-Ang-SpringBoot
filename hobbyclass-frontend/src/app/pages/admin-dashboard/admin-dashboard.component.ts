import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { FormsModule } from '@angular/forms';
import { AuthService, User } from '../../core/services/auth.service';
import { DataService } from '../../core/services/data.service';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  template: `
    <section class="admin-dashboard">
      <div class="header">
        <h1>Admin Dashboard</h1>
        <p class="sub">Manage users and mentors</p>
      </div>

      <div class="actions">
        <button class="btn-primary" (click)="showAddUserForm = !showAddUserForm">
          {{ showAddUserForm ? 'Cancel' : 'Add New User' }}
        </button>
      </div>

      <!-- Add User Form -->
      <div class="add-user-section" *ngIf="showAddUserForm">
        <h3>Add New User</h3>
        <div *ngIf="addUserErrorMessage" class="error-message">
          {{ addUserErrorMessage }}
        </div>
        <div *ngIf="addUserSuccessMessage" class="success-message">
          {{ addUserSuccessMessage }}
        </div>
        
        <form class="add-user-form" [formGroup]="addUserForm" (ngSubmit)="onAddUser()">
          <div class="form-row">
            <input 
              class="field" 
              type="text" 
              placeholder="Full Name" 
              formControlName="name"
              [class.error]="addUserForm.get('name')?.invalid && addUserForm.get('name')?.touched"
            />
            <input 
              class="field" 
              type="email" 
              placeholder="Email" 
              formControlName="email"
              [class.error]="addUserForm.get('email')?.invalid && addUserForm.get('email')?.touched"
            />
          </div>
          <div class="form-row">
            <input 
              class="field" 
              type="password" 
              placeholder="Password" 
              formControlName="password"
              [class.error]="addUserForm.get('password')?.invalid && addUserForm.get('password')?.touched"
            />
            <select 
              class="field" 
              formControlName="role"
              [class.error]="addUserForm.get('role')?.invalid && addUserForm.get('role')?.touched"
            >
              <option value="">Select Role</option>
              <option value="USER">Student</option>
              <option value="MENTOR">Mentor</option>
              <option value="ADMIN">Admin</option>
            </select>
          </div>
          <button 
            class="btn-primary" 
            type="submit" 
            [disabled]="addUserForm.invalid || isAddingUser"
          >
            {{ isAddingUser ? 'Adding User...' : 'Add User' }}
          </button>
        </form>
      </div>

      <!-- Users Table -->
      <div class="users-section">
        <h3>Registered Users ({{ users.length }})</h3>
        
        <!-- Filters -->
        <div class="filters">
          <select class="filter-select" [(ngModel)]="roleFilter" (ngModelChange)="filterUsers()">
            <option value="">All Roles</option>
            <option value="USER">Students</option>
            <option value="MENTOR">Mentors</option>
            <option value="ADMIN">Admins</option>
          </select>
          <input 
            class="search-input" 
            type="text" 
            placeholder="Search by name or email..."
            [(ngModel)]="searchTerm"
            (ngModelChange)="filterUsers()"
          />
        </div>

        <div class="table-container">
          <table class="users-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let user of filteredUsers; trackBy: trackByUserId">
                <td>{{ user.id }}</td>
                <td>{{ user.name }}</td>
                <td>{{ user.email }}</td>
                <td>
                  <span class="role-badge" [class]="'role-' + user.role.toLowerCase()">
                    {{ user.role }}
                  </span>
                </td>
                <td>
                  <span class="status-badge active">Active</span>
                </td>
                <td>
                  <div class="action-buttons">
                    <button class="btn-delete" (click)="deleteUser(user)" [disabled]="user.id === currentUser?.id">
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
          
          <div *ngIf="filteredUsers.length === 0" class="no-data">
            <p>No users found matching your criteria.</p>
          </div>
        </div>
      </div>
    </section>
  `,
  styles: `
    .admin-dashboard {
      padding: 60px 100px;
      min-height: 100vh;
      background: #f8f9fa;
    }
    
    .header h1 {
      margin: 0;
      font-family: 'Source Sans Pro', sans-serif;
      font-weight: 600;
      font-size: 48px;
      color: #020061;
    }
    
    .header .sub {
      margin: 10px 0 40px;
      color: #b2b2b2;
      font-size: 24px;
      font-family: 'Source Sans Pro', sans-serif;
      font-weight: 600;
    }
    
    .actions {
      display: flex;
      gap: 20px;
      margin-bottom: 30px;
    }
    
    .btn-primary {
      background: #020061;
      color: #fff;
      border: none;
      border-radius: 10px;
      padding: 12px 24px;
      font-size: 16px;
      font-weight: 600;
      cursor: pointer;
      transition: background 0.3s;
    }
    
    .btn-primary:hover {
      background: #1a1a7a;
    }
    
    .btn-primary:disabled {
      background: #ccc;
      cursor: not-allowed;
    }
    
    .btn-secondary {
      background: #fff;
      color: #020061;
      border: 2px solid #020061;
      border-radius: 10px;
      padding: 10px 22px;
      font-size: 16px;
      font-weight: 600;
      cursor: pointer;
    }
    
    .btn-secondary:hover {
      background: #f0f0f0;
    }
    
    .add-user-section {
      background: #fff;
      border-radius: 15px;
      padding: 30px;
      margin-bottom: 30px;
      box-shadow: 0 2px 10px rgba(0,0,0,0.1);
    }
    
    .add-user-section h3 {
      margin: 0 0 20px;
      color: #020061;
      font-family: 'Source Sans Pro', sans-serif;
      font-weight: 600;
      font-size: 24px;
    }
    
    .add-user-form {
      display: flex;
      flex-direction: column;
      gap: 20px;
    }
    
    .form-row {
      display: flex;
      gap: 20px;
    }
    
    .field {
      flex: 1;
      height: 50px;
      border: 2px solid #020061;
      border-radius: 10px;
      padding: 0 16px;
      font-size: 16px;
      font-family: 'Source Sans Pro', sans-serif;
    }
    
    .field.error {
      border-color: #ff4444;
    }
    
    .error-message {
      background: #ffe6e6;
      color: #cc0000;
      padding: 10px;
      border-radius: 5px;
      margin-bottom: 15px;
    }
    
    .success-message {
      background: #e6ffe6;
      color: #006600;
      padding: 10px;
      border-radius: 5px;
      margin-bottom: 15px;
    }
    
    .users-section {
      background: #fff;
      border-radius: 15px;
      padding: 30px;
      box-shadow: 0 2px 10px rgba(0,0,0,0.1);
    }
    
    .users-section h3 {
      margin: 0 0 20px;
      color: #020061;
      font-family: 'Source Sans Pro', sans-serif;
      font-weight: 600;
      font-size: 24px;
    }
    
    .filters {
      display: flex;
      gap: 20px;
      margin-bottom: 20px;
    }
    
    .filter-select,
    .search-input {
      height: 40px;
      border: 2px solid #020061;
      border-radius: 8px;
      padding: 0 12px;
      font-size: 14px;
    }
    
    .search-input {
      flex: 1;
      max-width: 300px;
    }
    
    .table-container {
      overflow-x: auto;
    }
    
    .users-table {
      width: 100%;
      border-collapse: collapse;
      font-family: 'Source Sans Pro', sans-serif;
    }
    
    .users-table th,
    .users-table td {
      padding: 15px;
      text-align: left;
      border-bottom: 1px solid #e0e0e0;
    }
    
    .users-table th {
      background: #f8f9fa;
      font-weight: 600;
      color: #020061;
      font-size: 16px;
    }
    
    .users-table td {
      font-size: 14px;
    }
    
    .role-badge {
      padding: 4px 12px;
      border-radius: 20px;
      font-size: 12px;
      font-weight: 600;
      text-transform: uppercase;
    }
    
    .role-user {
      background: #e3f2fd;
      color: #1565c0;
    }
    
    .role-mentor {
      background: #f3e5f5;
      color: #7b1fa2;
    }
    
    .role-admin {
      background: #ffebee;
      color: #c62828;
    }
    
    .status-badge {
      padding: 4px 12px;
      border-radius: 20px;
      font-size: 12px;
      font-weight: 600;
    }
    
    .status-badge.active {
      background: #e8f5e8;
      color: #2e7d32;
    }
    
    .action-buttons {
      display: flex;
      gap: 10px;
    }
    
    .btn-edit,
    .btn-delete {
      padding: 6px 12px;
      border: none;
      border-radius: 5px;
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
    }
    
    .btn-edit {
      background: #2196f3;
      color: #fff;
    }
    
    .btn-edit:hover {
      background: #1976d2;
    }
    
    .btn-delete {
      background: #f44336;
      color: #fff;
    }
    
    .btn-delete:hover {
      background: #d32f2f;
    }
    
    .btn-delete:disabled {
      background: #ccc;
      cursor: not-allowed;
    }
    
    .no-data {
      text-align: center;
      padding: 40px;
      color: #666;
    }
  `
})
export class AdminDashboardComponent implements OnInit {
  users: User[] = [];
  filteredUsers: User[] = [];
  currentUser: User | null = null;
  showAddUserForm = false;
  addUserForm: FormGroup;
  isAddingUser = false;
  addUserErrorMessage = '';
  addUserSuccessMessage = '';
  
  // Filters
  roleFilter = '';
  searchTerm = '';

  constructor(
    private authService: AuthService,
    private dataService: DataService,
    private fb: FormBuilder
  ) {
    this.addUserForm = this.fb.group({
      name: ['', [Validators.required]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      role: ['', [Validators.required]]
    });
  }

  ngOnInit(): void {
    this.currentUser = this.authService.currentUser;
    this.loadUsers();
  }

  loadUsers(): void {
    // Load all users and mentors from backend
    this.users = [];
    
    // Load users (including admins)
    this.dataService.getAllUsers().subscribe({
      next: (response) => {
        if (response.success && response.users) {
          // Transform backend users to match our User interface
          const backendUsers = response.users.map((user: any) => ({
            id: user.id?.toString() || '',
            name: user.name || '',
            email: user.email || '',
            role: user.role || 'USER'
          }));
          this.users = [...this.users, ...backendUsers];
          this.filterUsers();
        }
      },
      error: (error) => {
        console.error('Failed to load users:', error);
      }
    });

    // Load mentors
    this.dataService.getAllMentors().subscribe({
      next: (response) => {
        if (response.success && response.mentors) {
          // Transform backend mentors to match our User interface
          const backendMentors = response.mentors.map((mentor: any) => ({
            id: mentor.id?.toString() || '',
            name: mentor.name || '',
            email: mentor.email || '',
            role: 'MENTOR' as const
          }));
          this.users = [...this.users, ...backendMentors];
          this.filterUsers();
        }
      },
      error: (error) => {
        console.error('Failed to load mentors:', error);
      }
    });
  }

  refreshUsers(): void {
    this.loadUsers();
  }

  onAddUser(): void {
    if (this.addUserForm.valid) {
      this.isAddingUser = true;
      this.addUserErrorMessage = '';
      this.addUserSuccessMessage = '';

      const { name, email, password, role } = this.addUserForm.value;

        if (role === 'MENTOR') {
          // Mentor creation requires expertise and profileDescription
          const mentorData = {
            name,
            email,
            password,
            role,
            expertise: 'General', // You can add a field in the form for this
            profileDescription: 'Experienced mentor' // Or add a field in the form
          };
          this.dataService.createMentor(mentorData).subscribe({
            next: (response: any) => {
              if (response.success) {
                // Add the new mentor to the users list
                const newMentor: User = {
                  id: response.mentor.id?.toString() || '',
                  name: response.mentor.name || name,
                  email: response.mentor.email || email,
                  role: 'MENTOR'
                };
                this.users.push(newMentor);
                this.filterUsers();
                this.addUserForm.reset();
                this.addUserSuccessMessage = `Mentor "${name}" added successfully!`;
                setTimeout(() => this.addUserSuccessMessage = '', 3000);
              } else {
                this.addUserErrorMessage = response.message || 'Failed to add mentor.';
              }
              this.isAddingUser = false;
            },
            error: (error: any) => {
              this.addUserErrorMessage = error.error?.message || 'Failed to add mentor.';
              this.isAddingUser = false;
            }
          });
        } else {
          // User or Admin creation
          this.dataService.createUser({ name, email, password, role }).subscribe({
            next: (response: any) => {
              if (response.success) {
                // Add the new user to the users list
                const newUser: User = {
                  id: response.user.id?.toString() || '',
                  name: response.user.name || name,
                  email: response.user.email || email,
                  role: response.user.role || role
                };
                this.users.push(newUser);
                this.filterUsers();
                this.addUserForm.reset();
                this.addUserSuccessMessage = `${role} "${name}" added successfully!`;
                setTimeout(() => this.addUserSuccessMessage = '', 3000);
              } else {
                this.addUserErrorMessage = response.message || 'Failed to add user.';
              }
              this.isAddingUser = false;
            },
            error: (error: any) => {
              this.addUserErrorMessage = error.error?.message || 'Failed to add user.';
              this.isAddingUser = false;
            }
          });
        }
    }
  }

  editUser(user: User): void {
    // TODO: Implement edit functionality
    console.log('Edit user:', user);
    alert(`Edit functionality for ${user.name} will be implemented soon.`);
  }

  deleteUser(user: User): void {
    if (confirm(`Are you sure you want to delete ${user.name}?`)) {
      if (user.role === 'MENTOR') {
        // Delete mentor using mentor endpoint
        this.dataService.deleteMentor(user.id).subscribe({
          next: (response) => {
            if (response.success) {
              this.users = this.users.filter(u => u.id !== user.id);
              this.filterUsers();
            } else {
              alert(response.message || 'Failed to delete mentor.');
            }
          },
          error: (error) => {
            console.error('Failed to delete mentor:', error);
            alert('Failed to delete mentor. Please try again.');
          }
        });
      } else {
        // Delete user (USER or ADMIN) using user endpoint
        this.dataService.deleteUser(user.id).subscribe({
          next: (response) => {
            if (response.success) {
              this.users = this.users.filter(u => u.id !== user.id);
              this.filterUsers();
            } else {
              alert(response.message || 'Failed to delete user.');
            }
          },
          error: (error) => {
            console.error('Failed to delete user:', error);
            alert('Failed to delete user. Please try again.');
          }
        });
      }
    }
  }

  filterUsers(): void {
    this.filteredUsers = this.users.filter(user => {
      const matchesRole = !this.roleFilter || user.role === this.roleFilter;
      const matchesSearch = !this.searchTerm || 
        user.name.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        user.email.toLowerCase().includes(this.searchTerm.toLowerCase());
      
      return matchesRole && matchesSearch;
    });
  }

  trackByUserId(index: number, user: User): string {
    return user.id;
  }
}
