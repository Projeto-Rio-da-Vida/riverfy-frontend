import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { EventCardComponent } from '../../../shared/components/cards/event-card/event-card.component';

@Component({
  standalone: true,
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss'],
  imports: [CommonModule, EventCardComponent]
})
export class DashboardComponent {}
