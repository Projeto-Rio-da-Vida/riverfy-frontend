import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthUser } from '../../../core/models/auth-user.model';
import { MenuConfig } from '../../../core/models/menu-config.model';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.scss']
})
export class SidebarComponent {
  @Input() items: MenuConfig[] = [];
  @Input() user: AuthUser | null = null;
  @Input() isCollapsed = false;
  @Input() isMobileOpen = false;
  @Output() toggleSidebar = new EventEmitter<void>();
  @Output() navigate = new EventEmitter<void>();

  get initials(): string {
    const name = this.user?.name?.trim() || 'Alyne Matos';
    return name
      .split(' ')
      .slice(0, 2)
      .map((part) => part[0])
      .join('')
      .toUpperCase();
  }

  get roleLabel(): string {
    return this.user?.role === 'ADMIN' ? 'Administrador' : 'Membro';
  }
}

