import { Routes } from '@angular/router';
import { provideRouter } from '@angular/router';
import { ExploreComponent } from './pages/explore/explore.component';
import { MentorDetailsComponent } from './pages/mentor-details/mentor-details.component';
import { MentorsComponent } from './pages/mentors/mentors.component';
import { LoginComponent } from './pages/login/login.component';
import { RegisterComponent } from './pages/register/register.component';
import { AdminDashboardComponent } from './pages/admin-dashboard/admin-dashboard.component';
import { MentorDashboardComponent } from './pages/mentor-dashboard/mentor-dashboard.component';
import { UserDashboardComponent } from './pages/user-dashboard/user-dashboard.component';
import { UserClassesComponent } from './pages/user-classes/user-classes.component';
import { MyRegistrationsComponent } from './pages/my-registrations/my-registrations.component';
import { AuthGuard, GuestGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  { path: '', redirectTo: '/login', pathMatch: 'full' },
  { path: 'explore', component: ExploreComponent },
  { path: 'mentors', component: MentorsComponent, canActivate: [AuthGuard] },
  { path: 'mentor-details/:id', component: MentorDetailsComponent },
  { path: 'mentor-details', component: MentorDetailsComponent }, // Keep existing route for compatibility
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  
  // Admin routes
  { path: 'dashboard', component: AdminDashboardComponent, canActivate: [AuthGuard], data: { role: 'ADMIN' } },
  
  // Mentor routes
  { path: 'mentor-dashboard', component: MentorDashboardComponent, canActivate: [AuthGuard], data: { role: 'MENTOR' } },
  
  // User routes
  { path: 'user-dashboard', component: UserDashboardComponent, canActivate: [AuthGuard], data: { role: 'USER' } },
  { path: 'user-classes', component: UserClassesComponent, canActivate: [AuthGuard], data: { role: 'USER' } },
  { path: 'my-registrations', component: MyRegistrationsComponent, canActivate: [AuthGuard], data: { role: 'USER' } },
  
  // TODO: Create these components later
  // { path: 'my-classes', loadComponent: () => import('./pages/my-classes/my-classes.component').then(m => m.MyClassesComponent), canActivate: [AuthGuard] },
  // { path: 'profile', loadComponent: () => import('./pages/profile/profile.component').then(m => m.ProfileComponent), canActivate: [AuthGuard] },
  
  { path: '**', redirectTo: '/login' }
];
