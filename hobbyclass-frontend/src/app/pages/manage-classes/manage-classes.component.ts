import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ClassesService, HobbyClass } from '../../core/services/classes.service';

@Component({
  selector: 'app-manage-classes',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <section class="manage-classes">
      <h2>Manage Classes</h2>
      <p>Here you can create, update, or delete your classes.</p>
      <form class="add-class-form" (ngSubmit)="addClass()">
        <input class="field" type="text" placeholder="Class Title" [(ngModel)]="newClass.title" name="title" required />
        <input class="field" type="text" placeholder="Category" [(ngModel)]="newClass.category" name="category" required />
        <input class="field" type="date" placeholder="Date" [(ngModel)]="newClass.date" name="date" required />
        <input class="field" type="time" placeholder="Time" [(ngModel)]="newClass.time" name="time" required />
        <select class="field" [(ngModel)]="newClass.status" name="status">
          <option value="Draft">Draft</option>
          <option value="Published">Published</option>
        </select>
        <button class="cta" type="submit">Add Class</button>
      </form>
      <div class="classes-list">
        <table>
          <thead>
            <tr>
              <th>Title</th>
              <th>Category</th>
              <th>Date</th>
              <th>Time</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let c of classes">
              <td>{{ c.title }}</td>
              <td>{{ c.category }}</td>
              <td>{{ c.date }}</td>
              <td>{{ c.time }}</td>
              <td>{{ c.status }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  `,
  styles: `
    .manage-classes { padding: 40px 100px; }
  `
})
export class ManageClassesComponent {
  classes: HobbyClass[] = [];
  newClass: Partial<HobbyClass> = { title: '', category: '', date: '', time: '', status: 'Draft' };
  constructor(private classesService: ClassesService) {
    this.classesService.classes$.subscribe(classes => {
      this.classes = classes;
    });
  }
  addClass() {
    if (this.newClass.title && this.newClass.category && this.newClass.date && this.newClass.time && this.newClass.status) {
      this.classesService.addClass({
        id: Date.now().toString(),
        title: this.newClass.title,
        category: this.newClass.category,
        date: this.newClass.date,
        time: this.newClass.time,
        mentor: 'Current Mentor', // Replace with actual mentor name from auth
        status: this.newClass.status
      });
      this.newClass = { title: '', category: '', date: '', time: '', status: 'Draft' };
    }
  }
}
