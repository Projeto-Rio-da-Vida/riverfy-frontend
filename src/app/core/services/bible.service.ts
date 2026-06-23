import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

export interface BibleBook {
  id: string;
  name: string;
  url?: string;
}

export interface BibleChapter {
  book_id: string;
  book: string;
  chapter: number;
  url?: string;
}

export interface BibleTranslation {
  id?: string;
  identifier?: string;
  name?: string;
  language?: string;
}

export interface BibleIndexResponse {
  translation?: BibleTranslation;
  books: BibleBook[];
}

export interface BibleChaptersResponse {
  translation?: BibleTranslation;
  chapters: BibleChapter[];
}

export interface BibleVerse {
  book_id?: string;
  book?: string;
  book_name?: string;
  chapter: number;
  verse: number;
  text: string;
}

export interface BiblePassageResponse {
  reference?: string;
  text?: string;
  verses?: BibleVerse[];
  translation_id?: string;
  translation_name?: string;
}

interface BibleChapterResponse {
  translation?: BibleTranslation;
  verses?: BibleVerse[];
}

interface BibleRandomVerseResponse {
  translation?: BibleTranslation;
  random_verse?: BibleVerse;
}

@Injectable({
  providedIn: 'root'
})
export class BibleService {

  private readonly API = 'https://bible-api.com';

  constructor(
    private readonly http: HttpClient
  ) {}

  getBooks(translation: string): Observable<BibleIndexResponse> {

    return this.http.get<BibleIndexResponse>(
      `${this.API}/data/${translation}`
    );
  }

  getPassage(
    reference: string,
    translation: string
  ): Observable<BiblePassageResponse> {

    const params = new HttpParams()
      .set('translation', translation);

    return this.http.get<BiblePassageResponse>(
      `${this.API}/${encodeURIComponent(reference.trim())}`,
      { params }
    ).pipe(
      map((response) => this.normalizePassage(response))
    );
  }

  getChapters(
    translation: string,
    bookId: string
  ): Observable<BibleChaptersResponse> {

    return this.http.get<BibleChaptersResponse>(
      `${this.API}/data/${translation}/${bookId}`
    );
  }

  getChapter(
    translation: string,
    bookId: string,
    chapter: number
  ): Observable<BiblePassageResponse> {

    return this.http.get<BibleChapterResponse>(
      `${this.API}/data/${translation}/${bookId}/${chapter}`
    ).pipe(
      map((response) => this.toPassageResponse(response.verses ?? [], response.translation))
    );
  }

  getRandomVerse(translation: string): Observable<BiblePassageResponse> {

    return this.http.get<BibleRandomVerseResponse>(
      `${this.API}/data/${translation}/random`
    ).pipe(
      map((response) => this.toPassageResponse(
        response.random_verse ? [response.random_verse] : [],
        response.translation
      ))
    );
  }

  private toPassageResponse(
    verses: BibleVerse[],
    translation?: BibleTranslation
  ): BiblePassageResponse {

    const normalizedVerses = verses.map((verse) => ({
      ...verse,
      text: this.cleanText(verse.text)
    }));
    const firstVerse = normalizedVerses[0];
    const reference = firstVerse
      ? `${firstVerse.book_name || firstVerse.book || firstVerse.book_id} ${firstVerse.chapter}${normalizedVerses.length === 1 ? `:${firstVerse.verse}` : ''}`
      : undefined;

    return {
      reference,
      verses: normalizedVerses,
      text: normalizedVerses.map((verse) => verse.text).join(' '),
      translation_id: translation?.identifier,
      translation_name: translation?.name
    };
  }

  private normalizePassage(response: BiblePassageResponse): BiblePassageResponse {

    const verses = response.verses?.map((verse) => ({
      ...verse,
      text: this.cleanText(verse.text)
    }));

    return {
      ...response,
      text: this.cleanText(response.text ?? ''),
      verses
    };
  }

  private cleanText(text: string): string {

    return text.replace(/\s+/g, ' ').trim();
  }
}
