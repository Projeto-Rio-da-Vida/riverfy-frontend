import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { finalize } from 'rxjs';
import Swal from 'sweetalert2';

import {
  Devotional,
  DevotionalPageResponse,
  DevotionalService,
  CreateDevotionalRequest,
  UpdateDevotionalRequest
} from '../../../../core/services/devotional.service';

@Component({
  selector: 'app-devotionals',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './devotionals.component.html',
  styleUrls: ['./devotionals.component.css']
})
export class DevotionalsComponent implements OnInit {

  private readonly fb = inject(FormBuilder);

  devotionals: Devotional[] = [];

  loading = false;
  saving = false;
  hasLoadedDevotionals = false;

  creatingDevotional = false;
  editingDevotional: Devotional | null = null;

  errorMessage = '';
  actionLoadingId: number | null = null;

  currentPage = 0;
  pageSize = 6;

  totalPages = 0;
  totalElements = 0;

  readonly form = this.fb.nonNullable.group({
    titulo: ['', [Validators.required, Validators.minLength(3)]],
    texto: ['', [Validators.required, Validators.minLength(20)]],
    dataPublicacao: ['', Validators.required]
  });

  constructor(
    private devotionalService: DevotionalService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadDevotionals();
  }

  get displayCurrentPage(): number {
    return this.currentPage + 1;
  }

  get displayTotalPages(): number {
    return this.totalPages;
  }

  get canGoToPreviousPage(): boolean {
    return this.currentPage > 0;
  }

  get canGoToNextPage(): boolean {
    return this.currentPage < this.totalPages - 1;
  }

  loadDevotionals(page: number = this.currentPage): void {

    this.loading = true;
    this.currentPage = page;

    this.devotionalService
      .getDevotionals(page, this.pageSize)
      .pipe(
        finalize(() => {
          this.loading = false;
          this.cdr.detectChanges();
        })
      )
      .subscribe({
        next: (response: DevotionalPageResponse<Devotional>) => {

          this.devotionals = response.content;

          this.totalPages = response.page.totalPages;
          this.totalElements = response.page.totalElements;
          this.currentPage = response.page.number;

          this.hasLoadedDevotionals = true;
        },
        error: () => {
          this.errorMessage =
            'Não foi possível carregar os devocionais.';
        }
      });
  }

  openCreateDevotional(): void {

    this.creatingDevotional = true;
    this.editingDevotional = null;

    this.form.reset({
      titulo: '',
      texto: '',
      dataPublicacao: new Date()
        .toISOString()
        .substring(0, 10)
    });
  }

  openEditDevotional(devotional: Devotional): void {

    this.editingDevotional = devotional;

    this.form.reset({
      titulo: devotional.titulo,
      texto: devotional.texto,
      dataPublicacao:
        devotional.dataPublicacao.substring(0, 10)
    });
  }

  closeDialog(): void {

    this.creatingDevotional = false;
    this.editingDevotional = null;

    this.form.reset();
  }

  submit(): void {

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const payload = this.buildPayload();

    if (this.editingDevotional) {

      this.updateDevotional(
        this.editingDevotional.id,
        payload
      );

      return;
    }

    this.createDevotional(payload);
  }

  createDevotional(
    payload: CreateDevotionalRequest
  ): void {

    this.saving = true;

    this.devotionalService
      .create(payload)
      .pipe(
        finalize(() => {
          this.saving = false;
        })
      )
      .subscribe({
        next: () => {

          this.closeDialog();

          this.showSuccessToast(
            'Devocional criado com sucesso'
          );

          this.loadDevotionals(0);
        }
      });
  }

  updateDevotional(
    id: number,
    payload: UpdateDevotionalRequest
  ): void {

    this.saving = true;

    this.devotionalService
      .update(id, payload)
      .pipe(
        finalize(() => {
          this.saving = false;
        })
      )
      .subscribe({
        next: () => {

          this.closeDialog();

          this.showSuccessToast(
            'Devocional atualizado com sucesso'
          );

          this.loadDevotionals();
        }
      });
  }

  deleteDevotional(
    devotional: Devotional
  ): void {

    this.actionLoadingId = devotional.id;

    this.devotionalService
      .delete(devotional.id)
      .pipe(
        finalize(() => {
          this.actionLoadingId = null;
        })
      )
      .subscribe({
        next: () => {

          this.showSuccessToast(
            'Devocional removido com sucesso'
          );

          this.loadDevotionals();
        }
      });
  }

  previousPage(): void {
    this.loadDevotionals(this.currentPage - 1);
  }

  nextPage(): void {
    this.loadDevotionals(this.currentPage + 1);
  }

  hasError(
    field: keyof typeof this.form.controls
  ): boolean {

    const control = this.form.controls[field];

    return control.invalid &&
      (control.touched || control.dirty);
  }

  private buildPayload(): CreateDevotionalRequest {

    const value = this.form.getRawValue();

    return {
      titulo: value.titulo.trim(),
      texto: value.texto.trim(),
      dataPublicacao: value.dataPublicacao
    };
  }

  private showSuccessToast(
    message: string
  ): void {

    Swal.fire({
      toast: true,
      icon: 'success',
      position: 'top-end',
      title: message,
      timer: 1800,
      showConfirmButton: false
    });
  }
}
