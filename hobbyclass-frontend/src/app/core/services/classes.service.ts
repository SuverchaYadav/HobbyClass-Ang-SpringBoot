import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export interface HobbyClass {
  id: string;
  title: string;
  category: string;
  date: string;
  time: string;
  mentor: string;
  status: string;
  enrolled?: boolean;
}

@Injectable({ providedIn: 'root' })
export class ClassesService {
  private classesSubject = new BehaviorSubject<HobbyClass[]>([]);
  classes$ = this.classesSubject.asObservable();

  constructor() {
    // Initial mock data
    this.classesSubject.next([
      { id: '1', title: 'Watercolor Basics', category: 'Art', date: '2025-09-20', time: '15:00', mentor: 'Jane Doe', status: 'Draft' },
      { id: '2', title: 'Pottery 101', category: 'Craft', date: '2025-09-22', time: '17:00', mentor: 'John Smith', status: 'Published' }
    ]);
  }

  getClasses() {
    return this.classesSubject.value;
  }

  addClass(newClass: HobbyClass) {
    const updated = [...this.classesSubject.value, newClass];
    this.classesSubject.next(updated);
  }

  enroll(classId: string) {
    const updated = this.classesSubject.value.map(c => c.id === classId ? { ...c, enrolled: true } : c);
    this.classesSubject.next(updated);
  }
}
