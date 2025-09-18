import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface HobbyClass {
  id: string;
  name: string;
  image: string;
  enrolledCount: number;
  description: string;
  mentorId?: string;
}

export interface Mentor {
  id: string;
  name: string;
  role: string;
  bio: string;
  image: string;
  rating: number;
  enrolledCount: number;
  classesCount: number;
}

@Injectable({
  providedIn: 'root'
})
export class DataService {
  createMentor(mentorData: { name: string; email: string; password: string; role: string; expertise: string; profileDescription: string }): Observable<any> {
    return this.http.post(`${this.apiUrl}/admin/mentors`, mentorData);
  }
  private apiUrl = environment.apiUrl; // Use environment configuration

  constructor(private http: HttpClient) {}

  // Getter for debugging purposes
  getApiUrl(): string {
    return this.apiUrl;
  }

  // Classes
  getClasses(filter?: string): Observable<HobbyClass[]> {
    const url = filter ? `${this.apiUrl}/classes?filter=${filter}` : `${this.apiUrl}/classes`;
    return this.http.get<HobbyClass[]>(url);
  }

  getClass(id: string): Observable<HobbyClass> {
    return this.http.get<HobbyClass>(`${this.apiUrl}/classes/${id}`);
  }

  // Mentors
  getMentors(): Observable<Mentor[]> {
    return this.http.get<Mentor[]>(`${this.apiUrl}/mentors`);
  }

  getMentor(id: string): Observable<Mentor> {
    return this.http.get<Mentor>(`${this.apiUrl}/mentors/${id}`);
  }

  // Booking
  bookSession(mentorId: string, classId: string, dateTime: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/sessions/book`, {
      mentorId,
      classId,
      dateTime
    });
  }

  // User Management (Admin only)
  getAllUsers(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/admin/users`);
  }

  getAllMentors(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/admin/mentors`);
  }

  createUser(userData: { name: string; email: string; password: string; role: string }): Observable<any> {
    return this.http.post(`${this.apiUrl}/admin/users`, userData);
  }

  updateUser(userId: string, userData: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/admin/users/${userId}`, userData);
  }

  deleteUser(userId: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/admin/users/${userId}`);
  }

  deleteMentor(mentorId: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/admin/mentors/${mentorId}`);
  }

  // Mentor-specific endpoints
  createClass(classData: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/mentor/classes`, classData);
  }

  getMentorClasses(mentorId: string): Observable<any> {
    return this.http.get(`${this.apiUrl}/mentor/${mentorId}/classes`);
  }

  updateClass(classId: string, classData: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/mentor/classes/${classId}`, classData);
  }

  deleteClass(classId: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/mentor/classes/${classId}`);
  }

  getMentorProfile(mentorId: string): Observable<any> {
    return this.http.get(`${this.apiUrl}/mentor/profile/${mentorId}`);
  }

  updateMentorProfile(mentorId: string, profileData: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/mentor/profile/${mentorId}`, profileData);
  }

  // User-specific endpoints
  getAllUserClasses(): Observable<any> {
    return this.http.get(`${this.apiUrl}/user/classes`);
  }

  getAllAvailableClasses(): Observable<any> {
    return this.http.get(`${this.apiUrl}/user/classes`);
  }

  getAllUserMentors(): Observable<any> {
    return this.http.get(`${this.apiUrl}/user/mentors`);
  }

  getAllMentorsForUser(): Observable<any> {
    return this.http.get(`${this.apiUrl}/user/mentors`);
  }

  registerForClass(userId: number, classId: number): Observable<any> {
    return this.http.post(`${this.apiUrl}/user/register-class`, { userId, classId });
  }

  getUserRegistrations(userId: string | number): Observable<any> {
    return this.http.get(`${this.apiUrl}/user/${userId}/registrations`);
  }

  searchClasses(keyword: string): Observable<any> {
    return this.http.get(`${this.apiUrl}/user/classes/search?keyword=${keyword}`);
  }

  getMentorClassesForUser(mentorId: string): Observable<any> {
    return this.http.get(`${this.apiUrl}/user/mentors/${mentorId}/classes`);
  }

  getClassesByMentor(mentorId: string | number): Observable<any> {
    return this.http.get(`${this.apiUrl}/user/mentors/${mentorId}/classes`);
  }
}
