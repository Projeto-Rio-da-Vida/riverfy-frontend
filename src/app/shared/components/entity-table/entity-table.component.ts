import { CommonModule } from '@angular/common';
import {
  Component,
  ContentChild,
  Input,
  TemplateRef
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TableColumn } from './models/table-column';

@Component({
  selector: 'app-entity-table',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule
  ],
  templateUrl: './entity-table.component.html',
  styleUrls: ['./entity-table.component.css']
})
export class EntityTableComponent {

  @Input() data: any[] = [];

  @Input() columns: TableColumn[] = [];

  @Input() loading = false;

  @ContentChild('tableBody')
  tableBodyTemplate!: TemplateRef<any>;

}
