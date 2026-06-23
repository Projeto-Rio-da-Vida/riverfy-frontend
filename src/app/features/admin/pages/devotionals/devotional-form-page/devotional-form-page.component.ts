import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { finalize } from 'rxjs';
import Swal from 'sweetalert2';

import { Devotional, DevotionalPayload, DevotionalService } from '../../../../../core/services/devotional.service';
import { DevotionalFormComponent } from '../components/devotional-form/devotional-form.component';

@Component({
  selector: 'app-devotional-form-page',
  standalone: true,
  imports: [CommonModule, DevotionalFormComponent],
  templateUrl: './devotional-form-page.component.html',
  styleUrls: ['./devotional-form-page.component.css']
})
export class DevotionalFormPageComponent implements OnInit {

  devotional: Devotional | null = null;
  loading = false;
  saving = false;
  errorMessage = '';
  private devotionalId: number | null = null;

  constructor(
    private readonly devotionalService: DevotionalService,
    private readonly route: ActivatedRoute,
    private readonly router: Router,
    private readonly changeDetectorRef: ChangeDetectorRef
  ) {}

  get isEditing(): boolean {

    return this.devotionalId !== null;
  }

  ngOnInit(): void {

    const id = Number(this.route.snapshot.paramMap.get('id'));

    if (Number.isFinite(id) && id > 0) {
      this.devotionalId = id;
      this.loadDevotional(id);
    }
  }

  save(payload: DevotionalPayload): void {

    this.saving = true;
    this.errorMessage = '';

    const request = this.devotionalId
      ? this.devotionalService.update(this.devotionalId, payload)
      : this.devotionalService.create(payload);

    request
      .pipe(
        finalize(() => {
          this.saving = false;
          this.changeDetectorRef.detectChanges();
        })
      )
      .subscribe({
        next: (devotional) => {
          this.showSuccessToast(
            this.isEditing
              ? 'Devocional atualizado com sucesso'
              : 'Devocional criado com sucesso'
          );
          this.router.navigate(['/admin/devotionals', devotional.id]);
        },
        error: (error) => {
          console.error(error);
          this.errorMessage = this.isEditing
            ? 'Não foi possível atualizar o devocional.'
            : 'Não foi possível criar o devocional.';
        }
      });
  }

  cancel(): void {

    if (this.devotionalId) {
      this.router.navigate(['/admin/devotionals', this.devotionalId]);
      return;
    }

    this.router.navigate(['/admin/devotionals']);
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

  private showSuccessToast(message: string): void {

    Swal.fire({
      toast: true,
      position: 'top-end',
      icon: 'success',
      title: message,
      showConfirmButton: false,
      timer: 1800,
      timerProgressBar: true
    });
  }
}
