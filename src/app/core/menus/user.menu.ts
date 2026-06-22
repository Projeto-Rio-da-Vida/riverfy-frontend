import { MenuConfig } from '../models/menu-config.model';

export const USER_MENU: MenuConfig[] = [
  { label: 'Início', icon: 'bi bi-house-fill', route: '/user/home', roles: ['USER'] },
  { label: 'Eventos', icon: 'bi bi-calendar-event-fill', route: '/user/events', roles: ['USER'] },
  { label: 'Avisos', icon: 'bi bi-bell-fill', route: '/user/notices', roles: ['USER'] },
  { label: 'Devocional', icon: 'bi bi-book-fill', route: '/user/devotional', roles: ['USER'] },
  // { label: 'Bíblia', icon: 'bi bi-book-fill', route: '/user/bible', roles: ['USER'] }
];

