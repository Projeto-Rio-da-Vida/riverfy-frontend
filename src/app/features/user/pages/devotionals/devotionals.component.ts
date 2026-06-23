import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { finalize } from 'rxjs';
import {
  Devotional,
  DevotionalPage,
  DevotionalService
} from '../../../../core/services/devotional.service';

@Component({
  selector: 'app-devotionals',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './devotionals.component.html',
  styleUrls: ['./devotionals.component.css']
})
export class DevotionalsComponent implements OnInit {
  @ViewChild('carouselTrack')
  private carouselTrack?: ElementRef<HTMLDivElement>;

  devotionals: Devotional[] = [];
  devotional: Devotional | null = null;
  loading = false;
  hasLoadedDevotional = false;
  errorMessage = '';
  currentPageIndex = 0;

  readonly fallbackCategory = 'Devocional Diário';
  readonly fallbackCoverImageUrl = 'https://images.unsplash.com/photo-1504052434569-70ad5836ab65?auto=format&fit=crop&w=1400&q=85';

  constructor(
    private readonly devotionalService: DevotionalService,
    private readonly changeDetectorRef: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadDevotional();
  }

  get orderedPages(): DevotionalPage[] {
    return [...(this.devotional?.pages ?? [])]
      .sort((firstPage, secondPage) => firstPage.pageNumber - secondPage.pageNumber);
  }

  get currentPage(): DevotionalPage | null {
    return this.orderedPages[this.currentPageIndex] ?? null;
  }

  get totalPages(): number {
    return this.orderedPages.length;
  }

  get displayCurrentPage(): number {
    return this.totalPages === 0
      ? 0
      : this.currentPageIndex + 1;
  }

  get canGoToPreviousPage(): boolean {
    return this.currentPageIndex > 0;
  }

  get canGoToNextPage(): boolean {
    return this.currentPageIndex < this.totalPages - 1;
  }

  get category(): string {
    return this.devotional?.category?.trim() || this.fallbackCategory;
  }

  get coverImageUrl(): string {
    return this.devotional?.coverImageUrl?.trim() || this.fallbackCoverImageUrl;
  }

  loadDevotional(): void {
    this.loading = true;
    this.errorMessage = '';

    this.devotionalService
      .getDevotionals({
        page: 0,
        size: 50,
        status: 'PUBLISHED',
        sort: 'createdAt,desc'
      })
      .pipe(
        finalize(() => {
          this.loading = false;
          this.changeDetectorRef.detectChanges();
        })
      )
      .subscribe({
        next: (response) => {
          this.devotionals = response.content ?? [];
          this.devotional = this.devotionals[0] ?? null;
          this.currentPageIndex = 0;
          this.hasLoadedDevotional = true;
        },
        error: (error) => {
          console.error(error);
          this.errorMessage = 'Não foi possível carregar o devocional.';
          this.hasLoadedDevotional = true;
        }
      });
  }

  scrollCarousel(direction: 'previous' | 'next'): void {
    const track = this.carouselTrack?.nativeElement;

    if (!track) {
      return;
    }

    const scrollAmount = Math.max(track.clientWidth * 0.8, 280);

    track.scrollBy({
      left: direction === 'next' ? scrollAmount : -scrollAmount,
      behavior: 'smooth'
    });
  }

  selectDevotional(devotional: Devotional): void {
    if (this.devotional?.id === devotional.id) {
      return;
    }

    this.devotional = devotional;
    this.currentPageIndex = 0;
  }

  getDevotionalPagesCount(devotional: Devotional): number {
    return Array.isArray(devotional.pages)
      ? devotional.pages.length
      : 0;
  }

  previousPage(): void {
    if (!this.canGoToPreviousPage) {
      return;
    }

    this.currentPageIndex--;
  }

  nextPage(): void {
    if (!this.canGoToNextPage) {
      return;
    }

    this.currentPageIndex++;
  }

  goToPage(index: number): void {
    if (index < 0 || index >= this.totalPages) {
      return;
    }

    this.currentPageIndex = index;
  }

  getParagraphs(text: string): string[] {
    return text
      .split(/\n{2,}|\r?\n/)
      .map((paragraph) => paragraph.trim())
      .filter(Boolean);
  }

}
