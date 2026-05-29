import { MenuConfig } from '../models/menu-config.model';

export const ADMIN_MENU: MenuConfig[] = [
  { label: 'Dashboard', icon: 'dashboard', route: '/admin/dashboard', roles: ['ADMIN'] },
  { label: 'Membros', icon: 'group', route: '/admin/users', roles: ['ADMIN'] },
  { label: 'Eventos', icon: 'event', route: '/admin/events', roles: ['ADMIN'] },
  { label: 'Avisos', icon: 'campaign', route: '/admin/notice', roles: ['ADMIN'] },
  { label: 'Categorias', icon: 'campaign', route: '/admin/category', roles: ['ADMIN'] },
  { label: 'Devocional', icon: 'menu_book', route: '/admin/devocional', roles: ['ADMIN'] }
];
