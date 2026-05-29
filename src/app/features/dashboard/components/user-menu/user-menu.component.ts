import { CommonModule } from '@angular/common';
import { Component, ElementRef, HostListener } from '@angular/core';
import { AuthService } from '../../../../core/services/auth.service';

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
  isOpen = false;

  menuItems: UserMenuItem[] = [
    { label: 'Perfil', icon: '◉' },
    { label: 'Configurações', icon: '⚙' },
    { label: 'Sair', icon: '↪', action: 'logout' }
  ];

  constructor(
    private authService: AuthService,
    private elementRef: ElementRef<HTMLElement>
  ) {}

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
