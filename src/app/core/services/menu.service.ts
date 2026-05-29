import { Injectable, computed, inject } from '@angular/core';
import { ADMIN_MENU } from '../menus/admin.menu';
import { USER_MENU } from '../menus/user.menu';
import { MenuConfig } from '../models/menu-config.model';
import { UserRole } from '../models/user-role.model';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class MenuService {
  private readonly authService = inject(AuthService);
  private readonly menus = [...ADMIN_MENU, ...USER_MENU];

  readonly items = computed(() => this.getMenuByRole(this.authService.role()));

  getMenuByRole(role: UserRole | null): MenuConfig[] {
    if (!role) {
      return [];
    }

    return this.menus.filter((item) => item.roles.includes(role));
  }
}

