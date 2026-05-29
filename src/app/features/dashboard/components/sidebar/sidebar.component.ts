import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';

type MenuItem = {
  label: string;
  icon: string;
  active?: boolean;
};

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.scss']
})
export class SidebarComponent {
  @Input() isCollapsed = false;
  @Output() toggleSidebar = new EventEmitter<void>();

  menuItems: MenuItem[] = [
    { label: 'Início', icon: '⌂', active: true },
    { label: 'Eventos', icon: '◴' },
    { label: 'Avisos', icon: '◌' },
    { label: 'Devocional', icon: '✦' },
    { label: 'Bíblia', icon: '▣' }
  ];

  onToggle(): void {
    this.toggleSidebar.emit();
  }
}
