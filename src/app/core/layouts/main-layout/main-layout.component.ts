import { CommonModule } from '@angular/common';
import { Component, HostListener, computed, inject, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { NavbarComponent } from '../../../shared/components/navbar/navbar.component';
import { SidebarComponent } from '../../../shared/components/sidebar/sidebar.component';
import { AuthService } from '../../services/auth.service';
import { MenuService } from '../../services/menu.service';

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [CommonModule, RouterOutlet, SidebarComponent, NavbarComponent],
  templateUrl: './main-layout.component.html',
  styleUrls: ['./main-layout.component.scss']
})
export class MainLayoutComponent {
  private readonly menuService = inject(MenuService);
  private readonly authService = inject(AuthService);

  readonly menuItems = this.menuService.items;
  readonly user = this.authService.user;
  readonly isCollapsed = signal(false);
  readonly isMobileMenuOpen = signal(false);
  readonly isMobile = signal(this.getIsMobile());
  readonly shellClass = computed(() => ({
    'sidebar-collapsed': this.isCollapsed() && !this.isMobile(),
    'mobile-sidebar-open': this.isMobileMenuOpen()
  }));

  constructor() {
    this.isCollapsed.set(this.getIsTablet());
  }

  @HostListener('window:resize')
  onResize(): void {
    this.isMobile.set(this.getIsMobile());

    if (this.isMobile()) {
      this.isCollapsed.set(false);
      this.isMobileMenuOpen.set(false);
      return;
    }

    this.isCollapsed.set(this.getIsTablet());
  }

  toggleSidebar(): void {
    if (this.isMobile()) {
      this.isMobileMenuOpen.update((value) => !value);
      return;
    }

    this.isCollapsed.update((value) => !value);
  }

  closeMobileSidebar(): void {
    this.isMobileMenuOpen.set(false);
  }

  private getIsMobile(): boolean {
    return typeof window !== 'undefined' && window.innerWidth <= 680;
  }

  private getIsTablet(): boolean {
    return typeof window !== 'undefined' && window.innerWidth <= 1080;
  }
}

