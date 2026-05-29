import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import {EditUserComponent} from '../users/edit-user/edit-user.component';
import {FormsModule} from '@angular/forms';
import {EntityTableComponent} from '../../../../shared/components/entity-table/entity-table.component';
import {TableColumn} from '../../../../shared/components/entity-table/models/table-column';

// export interface Event {
//   id: number;
//   title: string;
//   location: string;
//   date: string;
//   status: 'ACTIVE' | 'INACTIVE';
// }
interface EventCard {
  id: number;
  title: string;
  date: string;
  participants: number;
  comments: number;
  icon: string;
}

@Component({
  selector: 'app-events',
  standalone: true,
  imports: [CommonModule, FormsModule, EntityTableComponent],
  templateUrl: './events.component.html',
  styleUrls: ['./events.component.css']
})
export class EventsComponent {
  events: EventCard[] = [
    {
      id: 1,
      title: 'Culto de Celebração',
      date: '22 Mai 2026 às 19:00',
      participants: 180,
      comments: 12,
      icon: '🎉'
    },
    {
      id: 2,
      title: 'Estudo Bíblico',
      date: '24 Mai 2026 às 20:00',
      participants: 45,
      comments: 8,
      icon: '📖'
    },
    {
      id: 3,
      title: 'Encontro de Jovens',
      date: '25 Mai 2026 às 18:30',
      participants: 65,
      comments: 15,
      icon: '🎸'
    },
    {
      id: 4,
      title: 'Retiro Espiritual',
      date: '28 Mai 2026 às 08:00',
      participants: 120,
      comments: 24,
      icon: '🏔️'
    }
  ];

  createEvent() {
    console.log('Criar evento');
  }

  editEvent(event: EventCard) {
    console.log('Editar', event);
  }

  deleteEvent(event: EventCard) {
    console.log('Excluir', event);
  }
  //
  // columns: TableColumn[] = [
  //   {
  //     key: 'id',
  //     label: 'ID'
  //   },
  //   {
  //     key: 'title',
  //     label: 'Evento'
  //   },
  //   {
  //     key: 'location',
  //     label: 'Local'
  //   },
  //   {
  //     key: 'date',
  //     label: 'Data'
  //   },
  //   {
  //     key: 'status',
  //     label: 'Status'
  //   }
  // ];
  //
  // events: Event[] = [
  //   {
  //     id: 1,
  //     title: 'Culto Jovem',
  //     location: 'Fortaleza',
  //     date: '2026-05-21',
  //     status: 'ACTIVE'
  //   },
  //   {
  //     id: 2,
  //     title: 'Conferência',
  //     location: 'Sobral',
  //     date: '2026-05-25',
  //     status: 'INACTIVE'
  //   }
  // ];
}
