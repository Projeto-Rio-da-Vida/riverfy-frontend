import {Component, signal} from '@angular/core';
import {User, UserService} from '../../../../core/services/users.service';
import {DatePipe} from '@angular/common';
import {TimeAgoPipe} from '../../../../shared/pipes/time-ago.pipe';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  templateUrl: './admin-dashboard.component.html',
  imports: [
    TimeAgoPipe
  ],
  styleUrls: ['./admin-dashboard.component.scss']
})
export class AdminDashboardComponent {

  activeMembers = signal<number>(0);
  recentMembers = signal<User[]>([]);

  constructor(private userService: UserService) {
  }

  ngOnInit() {
    this.loadRecentMembers();
    this.loadDashboard()
  }

  loadDashboard() {
    this.userService.getActiveMembersCount()
      .subscribe(count => {
        this.activeMembers.set(count);
        console.log(this.activeMembers)
      });
  }

  loadRecentMembers(): void {
    this.userService.getRecentMembers()
      .subscribe({
        next: (members) => {
          this.recentMembers.set(members);
        }
      });
  }

}

