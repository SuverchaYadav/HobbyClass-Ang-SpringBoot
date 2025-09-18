import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { DataService, HobbyClass } from '../../core/services/data.service';
import { AuthService, User } from '../../core/services/auth.service';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule],
  template: `
    <section class="hero">
      <div class="left">
        <div *ngIf="currentUser" class="welcome-message">
          <h2>Welcome back, {{ currentUser.name }}!</h2>
          <p class="role-badge">{{ currentUser.role === 'USER' ? 'Student' : currentUser.role }}</p>
        </div>
        <h1>Explore Hobby Classes WITH US</h1>
        <p class="sub">Learn from world's best professionals</p>
        <input class="email" placeholder="Your Email address here" />
        <button class="btn">Sign Up</button>
        <div class="note">Keep up to date with new events and releases</div>
      </div>
      <div class="right">
        <div class="col hero1"></div>
        <div class="col hero2"></div>
        <div class="col hero3"></div>
      </div>
    </section>

    <section class="courses">
      <h2>Experience Live Classes</h2>
      <p class="subtitle">Experience One-to-One Classes with our Professionals</p>
      
      <div class="filters">
        <button class="filter active">Explore All</button>
        <button class="filter">Most Popular</button>
        <button class="filter">Trending</button>
        <button class="filter">Just Added</button>
      </div>

      <div class="carousel">
        <button class="nav-btn left">‹</button>
        <div class="cards">
          <div class="card" *ngFor="let hobbyClass of classes">
            <div class="card-bg" [ngClass]="getCardBgClass(hobbyClass.name)"></div>
            <div class="card-content">
              <h3>{{ hobbyClass.name.toUpperCase() }}</h3>
              <p>❤ {{ hobbyClass.enrolledCount }}K Enrolled</p>
            </div>
          </div>
        </div>
        <button class="nav-btn right">›</button>
      </div>
    </section>
  `,
  styles: `
    .hero { display:flex; gap:40px; padding: 60px 100px; align-items:flex-start; background: white; }
    .left { flex:1; color:#020061; }
    .welcome-message { margin-bottom: 20px; padding: 15px; background: #f0f8ff; border-radius: 10px; border-left: 4px solid #020061; }
    .welcome-message h2 { margin: 0 0 5px; font-size: 24px; color: #020061; }
    .welcome-message .role-badge { margin: 0; font-size: 14px; color: #666; text-transform: uppercase; font-weight: 600; }
    h1 { font-family:'Source Sans Pro', sans-serif; font-weight:600; font-size:36px; text-transform:uppercase; margin:0; }
    .sub { font-family:'Source Sans Pro', sans-serif; font-weight:600; font-size:24px; margin:10px 0 0 0; }
    .email { width:610px; height:80px; border:2px solid #020061; border-radius:10px; margin-top:60px; padding:0 24px; font-size:20px; background: white; }
    .btn { width:610px; height:80px; border-radius:10px; margin-top:28px; background:#020061; color:#fff; font-size:24px; font-weight:600; border:2px solid #020061; cursor: pointer; }
    .note { margin-top:28px; color:#b2b2b2; font-size:24px; font-family:'Source Sans Pro', sans-serif; font-weight:600; }
    .right { display:flex; gap:20px; }
    .col { width:200px; height:600px; border-radius:0; }
    /* Figma images */
  .hero1 { background-image:url('src/assets/hero1.jpg'); background-size:cover; background-position:center; }
  .hero2 { background-image:url('src/assets/hero2.jpg'); background-size:cover; background-position:center; }
  .hero3 { background-image:url('src/assets/hero3.jpg'); background-size:cover; background-position:center; }
    
    .courses { padding: 40px 100px; background: #f5f5f5; }
    .courses h2 { font-family:'Source Sans Pro', sans-serif; font-weight:600; font-size:48px; color:#020061; text-align:center; margin:0 0 20px 0; text-transform: capitalize; }
    .subtitle { font-family:'Source Sans Pro', sans-serif; font-weight:600; font-size:24px; color:#b2b2b2; text-align:center; margin:0 0 40px 0; }
    .filters { display:flex; gap:70px; justify-content:center; margin-bottom:60px; }
    .filter { padding:10px 20px; border-radius:10px; font-family:'Source Sans Pro', sans-serif; font-weight:600; font-size:24px; border:2px solid #020061; background:white; color:#020061; cursor: pointer; }
    .filter.active { background:#020061; color:white; }
    .carousel { position:relative; display:flex; align-items:center; justify-content:center; width: 100%; }
    .nav-btn { position:absolute; width:80px; height:80px; border-radius:50%; background:#020061; color:white; border:none; font-size:32px; z-index:10; cursor: pointer; display:flex; align-items:center; justify-content:center; }
    .nav-btn.left { left:60px; top: 50%; transform: translateY(-50%); }
    .nav-btn.right { right:60px; top: 50%; transform: translateY(-50%); }
    .cards { display:flex; gap:40px; }
    .card { position:relative; width:400px; height:500px; border-radius:20px; overflow:hidden; }
    .card-bg { width:100%; height:100%; background-size:cover; background-position:center; }
  .calligraphy-bg { background-image:url('src/assets/calligraphy.jpg'); background-size:cover; background-position:center; }
  .pottery-bg { background-image:url('src/assets/pottery.jpg'); background-size:cover; background-position:center; }
  .painting-bg { background-image:url('src/assets/painting.jpg'); background-size:cover; background-position:center; }
    .card-content { position:absolute; bottom:0; left:0; right:0; background:linear-gradient(transparent, rgba(0,0,0,0.8)); padding:40px 20px 20px; color:white; }
    .card-content h3 { font-family:'Source Sans Pro', sans-serif; font-weight:600; font-size:36px; margin:0 0 10px 0; text-transform:uppercase; }
    .card-content p { font-family:'Source Sans Pro', sans-serif; font-weight:600; font-size:24px; margin:0; }
  `
})
export class HomeComponent implements OnInit {
  classes: HobbyClass[] = [];
  currentUser: User | null = null;

  constructor(
    private dataService: DataService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.currentUser = this.authService.currentUser;
    this.loadClasses();
  }

  loadClasses(): void {
    // For now, use static data. Later, fetch from backend
    this.classes = [
      { id: '1', name: 'Calligraphy', image: '/assets/calligraphy.jpg', enrolledCount: 2.1, description: 'Learn beautiful calligraphy' },
      { id: '2', name: 'Pottery', image: '/assets/pottery.jpg', enrolledCount: 3.4, description: 'Create amazing pottery' },
      { id: '3', name: 'Painting', image: '/assets/painting.jpg', enrolledCount: 4.6, description: 'Express yourself through painting' }
    ];
    
    // Uncomment this when backend is ready:
    // this.dataService.getClasses().subscribe(classes => {
    //   this.classes = classes;
    // });
  }

  getCardBgClass(className: string): string {
    return className.toLowerCase() + '-bg';
  }
}
