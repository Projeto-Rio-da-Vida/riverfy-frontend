import { MenuConfig } from '../models/menu-config.model';

export const USER_MENU: MenuConfig[] = [
  { label: 'Início', icon: '⌂', route: '/user/home', roles: ['USER'] },
  { label: 'Eventos', icon: '◴', route: '/user/events', roles: ['USER'] },
  { label: 'Avisos', icon: '◌', route: '/user/notices', roles: ['USER'] },
  { label: 'Devocional', icon: '✦', route: '/user/devotional', roles: ['USER'] },
  { label: 'Bíblia', icon: '▣', route: '/user/bible', roles: ['USER'] }
];

