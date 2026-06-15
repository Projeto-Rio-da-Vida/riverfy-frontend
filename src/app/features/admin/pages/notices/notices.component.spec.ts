import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { of } from 'rxjs';

import { NoticesComponent } from './notices.component';
import { AuthService } from '../../../../core/services/auth.service';
import { NoticesService } from '../../../../core/services/notices.service';

describe('NoticesComponent', () => {
  let component: NoticesComponent;
  let fixture: ComponentFixture<NoticesComponent>;
  let noticesServiceMock: {
    getNotices: ReturnType<typeof vi.fn>;
    create: ReturnType<typeof vi.fn>;
    update: ReturnType<typeof vi.fn>;
    delete: ReturnType<typeof vi.fn>;
  };

  beforeEach(() => {
    noticesServiceMock = {
      getNotices: vi.fn((page = 0, size = 8) => of({
        content: [],
        page: {
          size,
          number: page,
          totalElements: 0,
          totalPages: 0
        }
      })),
      create: vi.fn(() => of({
        id: 1,
        titulo: 'Aviso',
        descricao: 'Descrição',
        data: '2026-06-15'
      })),
      update: vi.fn(() => of({
        id: 1,
        titulo: 'Aviso',
        descricao: 'Descrição',
        data: '2026-06-15'
      })),
      delete: vi.fn(() => of(undefined))
    };

    TestBed.configureTestingModule({
      imports: [NoticesComponent],
      providers: [
        {
          provide: NoticesService,
          useValue: noticesServiceMock
        },
        {
          provide: AuthService,
          useValue: {
            hasRole: vi.fn(() => true),
            getDefaultRoute: vi.fn(() => '/admin/dashboard')
          }
        },
        {
          provide: Router,
          useValue: {
            navigate: vi.fn()
          }
        }
      ]
    });

    fixture = TestBed.createComponent(NoticesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load notices from service', () => {
    expect(noticesServiceMock.getNotices).toHaveBeenCalledWith(0, 8);
  });
});
