import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { EventCardComponent } from '../../../../shared/components/cards/event-card/event-card.component';

@Component({
  selector: 'app-user-home',
  standalone: true,
  imports: [CommonModule, EventCardComponent],
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss']
})
export class HomeComponent {}

