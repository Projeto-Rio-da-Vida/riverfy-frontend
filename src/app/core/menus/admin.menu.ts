import { MenuConfig } from '../models/menu-config.model';

export const ADMIN_MENU: MenuConfig[] = [
  { label: 'Dashboard', icon: 'bi bi-speedometer2', route: '/admin/dashboard', roles: ['ADMIN'] },
  { label: 'Membros', icon: 'bi bi-people-fill', route: '/admin/users', roles: ['ADMIN'] },
  { label: 'Eventos', icon: 'bi bi-calendar-event-fill', route: '/admin/events', roles: ['ADMIN'] },
  { label: 'Avisos', icon: 'bi bi-bell-fill', route: '/admin/notice', roles: ['ADMIN'] },
  // { label: 'Categorias', icon: 'bi bi-tags-fill', route: '/admin/category', roles: ['ADMIN'] },
  { label: 'Devocionais', icon: 'bi bi-book-fill', route: '/admin/devotionals', roles: ['ADMIN'] }
];
