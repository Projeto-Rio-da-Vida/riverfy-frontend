import { Component, EventEmitter, Input, Output } from '@angular/core';
import { UserMenuComponent } from '../user-menu/user-menu.component';
import { AuthUser } from '../../../core/models/auth-user.model';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [UserMenuComponent],
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.scss']
})
export class NavbarComponent {
  @Input() user: AuthUser | null = null;
  @Output() menuClick = new EventEmitter<void>();
}

