import { CommonModule } from '@angular/common';
import { Component, ElementRef, HostListener, Input } from '@angular/core';
import { AuthUser } from '../../../core/models/auth-user.model';
import { AuthService } from '../../../core/services/auth.service';

type UserMenuItem = {
  label: string;
  icon: string;
  action?: 'logout';
};

@Component({
  selector: 'app-user-menu',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './user-menu.component.html',
  styleUrls: ['./user-menu.component.scss']
})
export class UserMenuComponent {
  @Input() user: AuthUser | null = null;

  isOpen = false;

  readonly menuItems: UserMenuItem[] = [
    // { label: 'Perfil', icon: '◉' },
    // { label: 'Configurações', icon: '⚙' },
    { label: 'Logout', icon: '↪', action: 'logout' }
  ];

  constructor(
    private authService: AuthService,
    private elementRef: ElementRef<HTMLElement>
  ) {}

  get initials(): string {
    const name = this.user?.name?.trim() || ' User';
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

  @HostListener('document:click', ['$event'])
  closeOnOutsideClick(event: MouseEvent): void {
    const target = event.target as Node;

    if (!this.elementRef.nativeElement.contains(target)) {
      this.isOpen = false;
    }
  }

  toggleMenu(): void {
    this.isOpen = !this.isOpen;
  }

  handleItemClick(item: UserMenuItem): void {
    if (item.action === 'logout') {
      this.logout();
      return;
    }

    this.isOpen = false;
  }

  logout(): void {
    this.isOpen = false;
    this.authService.logout();
  }
}

