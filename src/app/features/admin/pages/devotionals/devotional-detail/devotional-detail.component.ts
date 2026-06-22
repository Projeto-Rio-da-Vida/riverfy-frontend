import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { finalize } from 'rxjs';

import { Devotional, DevotionalPage, DevotionalService, DevotionalStatus } from '../../../../../core/services/devotional.service';

@Component({
  selector: 'app-devotional-detail',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './devotional-detail.component.html',
  styleUrls: ['./devotional-detail.component.css']
})
export class DevotionalDetailComponent implements OnInit {

  devotional: Devotional | null = null;
  loading = false;
  errorMessage = '';

  readonly statusLabels: Record<DevotionalStatus, string> = {
    DRAFT: 'Rascunho',
    PUBLISHED: 'Publicado',
    ARCHIVED: 'Arquivado'
  };

  constructor(
    private readonly devotionalService: DevotionalService,
    private readonly route: ActivatedRoute,
    private readonly router: Router,
    private readonly changeDetectorRef: ChangeDetectorRef
  ) {}

  get orderedPages(): DevotionalPage[] {

    return [...(this.devotional?.pages ?? [])]
      .sort((firstPage, secondPage) => firstPage.pageNumber - secondPage.pageNumber);
  }

  ngOnInit(): void {

    const id = Number(this.route.snapshot.paramMap.get('id'));

    if (!Number.isFinite(id) || id <= 0) {
      this.errorMessage = 'Devocional inválido.';
      return;
    }

    this.loadDevotional(id);
  }

  edit(): void {

    if (this.devotional) {
      this.router.navigate(['/admin/devotionals', this.devotional.id, 'edit']);
    }
  }

  back(): void {

    this.router.navigate(['/admin/devotionals']);
  }

  getStatusLabel(status: DevotionalStatus): string {

    return this.statusLabels[status] ?? status;
  }

  private loadDevotional(id: number): void {

    this.loading = true;
    this.errorMessage = '';

    this.devotionalService
      .getById(id)
      .pipe(
        finalize(() => {
          this.loading = false;
          this.changeDetectorRef.detectChanges();
        })
      )
      .subscribe({
        next: (devotional) => {
          this.devotional = devotional;
        },
        error: (error) => {
          console.error(error);
          this.errorMessage = 'Não foi possível carregar o devocional.';
        }
      });
  }
}
