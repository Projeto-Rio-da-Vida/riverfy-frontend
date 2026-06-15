import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, of } from 'rxjs';

export interface Notice {
  id: number;
  titulo: string;
  descricao: string;
  data: string;
}

export type CreateNoticeRequest = Pick<Notice, 'titulo' | 'descricao' | 'data'>;
export type UpdateNoticeRequest = Pick<Notice, 'titulo' | 'descricao' | 'data'>;

export interface NoticePageMetadata {
  size: number;
  number: number;
  totalElements: number;
  totalPages: number;
}

export interface NoticePageResponse<T> {
  content: T[];
  page: NoticePageMetadata;
}

@Injectable({
  providedIn: 'root'
})
export class NoticesService {

  private readonly API = 'http://localhost:8080/notice';

  constructor(
    private readonly http: HttpClient
  ) {}

  getNotices(
    page: number = 0,
    size: number = 8
  ): Observable<NoticePageResponse<Notice>> {

    const allNotices: Notice[] = [
      {
        id: 1,
        titulo: 'Mudança no horário das missas',
        descricao: 'A partir do próximo domingo, a missa da noite será às 19h.',
        data: '2026-06-15'
      },
      {
        id: 2,
        titulo: 'Inscrições para catequese',
        descricao: 'Estão abertas as inscrições para novas turmas de catequese.',
        data: '2026-06-16'
      },
      {
        id: 3,
        titulo: 'Campanha do agasalho',
        descricao: 'Doe roupas e cobertores para famílias em situação de vulnerabilidade.',
        data: '2026-06-17'
      },
      {
        id: 4,
        titulo: 'Encontro de casais',
        descricao: 'Participe do encontro especial para casais no próximo sábado.',
        data: '2026-06-18'
      },
      {
        id: 5,
        titulo: 'Retiro espiritual',
        descricao: 'Inscrições abertas para o retiro espiritual de julho.',
        data: '2026-06-19'
      },
      {
        id: 6,
        titulo: 'Mutirão de limpeza',
        descricao: 'Ajude na organização e limpeza da igreja.',
        data: '2026-06-20'
      },
      {
        id: 7,
        titulo: 'Grupo de jovens',
        descricao: 'Novo encontro do grupo de jovens nesta sexta-feira.',
        data: '2026-06-21'
      },
      {
        id: 8,
        titulo: 'Festa da padroeira',
        descricao: 'Confira a programação completa da festa da padroeira.',
        data: '2026-06-22'
      },
      {
        id: 9,
        titulo: 'Curso de batismo',
        descricao: 'Formação obrigatória para pais e padrinhos.',
        data: '2026-06-23'
      },
      {
        id: 10,
        titulo: 'Adoração ao Santíssimo',
        descricao: 'Momento de oração e reflexão todas as quintas-feiras.',
        data: '2026-06-24'
      }
    ];

    const start = page * size;
    const end = start + size;

    return of({
      content: allNotices.slice(start, end),
      page: {
        size,
        number: page,
        totalElements: allNotices.length,
        totalPages: Math.ceil(allNotices.length / size)
      }
    });
  }

  // getNotices(
  //   page: number = 0,
  //   size: number = 8
  // ): Observable<NoticePageResponse<Notice>> {
  //
  //   const safePage = this.normalizePage(page);
  //   const safeSize = this.normalizeSize(size);
  //
  //   const params = new HttpParams()
  //     .set('page', safePage.toString())
  //     .set('size', safeSize.toString());
  //
  //   return this.http.get<NoticePageResponse<Notice>>(
  //     this.API,
  //     { params }
  //   );
  // }

  create(data: CreateNoticeRequest): Observable<Notice> {

    return this.http.post<Notice>(
      this.API,
      data
    );
  }

  update(
    id: number,
    data: UpdateNoticeRequest
  ): Observable<Notice> {

    return this.http.put<Notice>(
      `${this.API}/${id}`,
      data
    );
  }

  delete(id: number): Observable<void> {

    return this.http.delete<void>(
      `${this.API}/${id}`
    );
  }

  private normalizePage(page: number): number {

    const numericPage = Number(page);

    return Number.isFinite(numericPage) && numericPage >= 0
      ? Math.floor(numericPage)
      : 0;
  }

  private normalizeSize(size: number): number {

    const numericSize = Number(size);

    return Number.isFinite(numericSize) && numericSize > 0
      ? Math.floor(numericSize)
      : 8;
  }
}
