import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { finalize } from 'rxjs';
import { BibleBook, BibleChapter, BiblePassageResponse, BibleService } from '../../../../core/services/bible.service';

type BibleTranslationId = 'almeida' | 'web' | 'kjv';

@Component({
  selector: 'app-bible',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './bible.component.html',
  styleUrls: ['./bible.component.css']
})
export class BibleComponent implements OnInit {

  private readonly formBuilder = inject(FormBuilder);

  readonly translationOptions: Array<{ value: BibleTranslationId; label: string; hint: string }> = [
    { value: 'almeida', label: 'Almeida', hint: 'Português' },
    { value: 'web', label: 'WEB', hint: 'Inglês' },
    { value: 'kjv', label: 'KJV', hint: 'Inglês clássico' }
  ];

  readonly form = this.formBuilder.nonNullable.group({
    translation: ['almeida' as BibleTranslationId, [Validators.required]],
    reference: ['João 3:16', [Validators.required, Validators.minLength(3)]],
    bookId: ['JHN', [Validators.required]],
    chapter: [3, [Validators.required, Validators.min(1)]]
  });

  books: BibleBook[] = [];
  chapters: BibleChapter[] = [];
  passage: BiblePassageResponse | null = null;
  loadingBooks = false;
  loadingChapters = false;
  loadingPassage = false;
  loadingRandom = false;
  errorMessage = '';
  statusMessage = 'Pronto para leitura';

  constructor(
    private readonly bibleService: BibleService,
    private readonly changeDetectorRef: ChangeDetectorRef
  ) {}

  ngOnInit(): void {

    this.loadBooks();
    this.loadPassage(this.form.controls.reference.value);
  }

  get selectedTranslation(): BibleTranslationId {

    return this.form.controls.translation.value;
  }

  get selectedBook(): BibleBook | undefined {

    return this.books.find((book) => book.id === this.form.controls.bookId.value);
  }

  get currentChapterIndex(): number {

    return this.chapters.findIndex((chapter) => chapter.chapter === this.form.controls.chapter.value);
  }

  get canOpenPreviousChapter(): boolean {

    return this.currentChapterIndex > 0 && !this.loadingPassage;
  }

  get canOpenNextChapter(): boolean {

    return this.currentChapterIndex >= 0 && this.currentChapterIndex < this.chapters.length - 1 && !this.loadingPassage;
  }

  submitReference(): void {

    if (this.form.controls.reference.invalid) {
      this.form.controls.reference.markAsTouched();
      return;
    }

    this.loadPassage(this.form.controls.reference.value);
  }

  openChapter(): void {

    if (this.form.controls.bookId.invalid || this.form.controls.chapter.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const book = this.selectedBook;
    const chapter = this.form.controls.chapter.value;

    if (!book) {
      this.errorMessage = 'Selecione um livro válido.';
      return;
    }

    this.form.controls.reference.setValue(`${book.name} ${chapter}`);
    this.loadChapter(book.id, chapter);
  }

  openPreviousChapter(): void {

    if (!this.canOpenPreviousChapter) {
      return;
    }

    const previousChapter = this.chapters[this.currentChapterIndex - 1];
    this.form.controls.chapter.setValue(previousChapter.chapter);
    this.openChapter();
  }

  openNextChapter(): void {

    if (!this.canOpenNextChapter) {
      return;
    }

    const nextChapter = this.chapters[this.currentChapterIndex + 1];
    this.form.controls.chapter.setValue(nextChapter.chapter);
    this.openChapter();
  }

  loadRandomVerse(): void {

    this.loadingRandom = true;
    this.errorMessage = '';
    this.statusMessage = 'Carregando versículo aleatório';

    this.bibleService
      .getRandomVerse(this.selectedTranslation)
      .pipe(
        finalize(() => {
          this.loadingRandom = false;
          this.changeDetectorRef.detectChanges();
        })
      )
      .subscribe({
        next: (response) => {
          this.passage = response;
          this.syncSelectionFromPassage(response);

          if (response.reference) {
            this.form.controls.reference.setValue(response.reference);
          }

          this.statusMessage = response.reference
            ? response.reference
            : 'Versículo aleatório carregado';
        },
        error: (error) => {
          console.error(error);
          this.errorMessage = 'Não foi possível carregar um versículo aleatório.';
        }
      });
  }

  onTranslationChange(): void {

    this.loadBooks();
    this.loadChapter(this.form.controls.bookId.value, this.form.controls.chapter.value);
  }

  onBookChange(): void {

    this.form.controls.chapter.setValue(1);
    this.loadChapters(this.form.controls.bookId.value);
  }

  getVerseLabel(verse: number): string {

    return String(verse).padStart(2, '0');
  }

  private loadBooks(): void {

    this.loadingBooks = true;
    this.errorMessage = '';

    this.bibleService
      .getBooks(this.selectedTranslation)
      .pipe(
        finalize(() => {
          this.loadingBooks = false;
          this.changeDetectorRef.detectChanges();
        })
      )
      .subscribe({
        next: (response) => {
          this.books = response.books ?? [];

          if (!this.books.some((book) => book.id === this.form.controls.bookId.value) && this.books.length > 0) {
            const firstBook = this.books[0];

            this.form.patchValue({
              bookId: firstBook.id,
              chapter: 1
            });
          }

          this.loadChapters(this.form.controls.bookId.value);
        },
        error: (error) => {
          console.error(error);
          this.errorMessage = 'Não foi possível carregar os livros da Bíblia.';
        }
      });
  }

  private loadChapters(bookId: string): void {

    if (!bookId) {
      this.chapters = [];
      return;
    }

    this.loadingChapters = true;
    this.errorMessage = '';

    this.bibleService
      .getChapters(this.selectedTranslation, bookId)
      .pipe(
        finalize(() => {
          this.loadingChapters = false;
          this.changeDetectorRef.detectChanges();
        })
      )
      .subscribe({
        next: (response) => {
          this.chapters = response.chapters ?? [];

          if (!this.chapters.some((chapter) => chapter.chapter === this.form.controls.chapter.value)) {
            this.form.controls.chapter.setValue(this.chapters[0]?.chapter ?? 1);
          }
        },
        error: (error) => {
          console.error(error);
          this.chapters = [];
          this.errorMessage = 'Não foi possível carregar os capítulos desse livro.';
        }
      });
  }

  private loadPassage(reference: string): void {

    const trimmedReference = reference.trim();

    if (!trimmedReference) {
      return;
    }

    this.loadingPassage = true;
    this.errorMessage = '';
    this.statusMessage = `Lendo ${trimmedReference}`;

    this.bibleService
      .getPassage(trimmedReference, this.selectedTranslation)
      .pipe(
        finalize(() => {
          this.loadingPassage = false;
          this.changeDetectorRef.detectChanges();
        })
      )
      .subscribe({
        next: (response) => {
          this.passage = response;
          this.syncSelectionFromPassage(response);

          if (response.reference) {
            this.statusMessage = response.reference;
          }
        },
        error: (error) => {
          console.error(error);
          this.errorMessage = 'Não foi possível carregar esse trecho.';
        }
      });
  }

  private loadChapter(bookId: string, chapter: number): void {

    this.loadingPassage = true;
    this.errorMessage = '';
    this.statusMessage = `Lendo ${this.selectedBook?.name ?? bookId} ${chapter}`;

    this.bibleService
      .getChapter(this.selectedTranslation, bookId, chapter)
      .pipe(
        finalize(() => {
          this.loadingPassage = false;
          this.changeDetectorRef.detectChanges();
        })
      )
      .subscribe({
        next: (response) => {
          this.passage = response;

          if (response.reference) {
            this.form.controls.reference.setValue(response.reference);
            this.statusMessage = response.reference;
          }
        },
        error: (error) => {
          console.error(error);
          this.errorMessage = 'Não foi possível carregar esse capítulo.';
        }
      });
  }

  private syncSelectionFromPassage(response: BiblePassageResponse): void {

    const firstVerse = response.verses?.[0];

    if (!firstVerse?.book_id || !firstVerse.chapter) {
      return;
    }

    this.form.patchValue({
      bookId: firstVerse.book_id,
      chapter: firstVerse.chapter
    });

    if (!this.chapters.some((chapter) => chapter.book_id === firstVerse.book_id)) {
      this.loadChapters(firstVerse.book_id);
    }
  }
}
