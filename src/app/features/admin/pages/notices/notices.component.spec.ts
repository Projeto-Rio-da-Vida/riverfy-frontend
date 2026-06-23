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
        name: 'Aviso',
        description: 'Descrição',
        date: '2026-06-15',
        active: true
      })),
      update: vi.fn(() => of({
        id: 1,
        name: 'Aviso',
        description: 'Descrição',
        date: '2026-06-15',
        active: true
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

  it('should read pagination metadata from root response fields', () => {
    noticesServiceMock.getNotices.mockReturnValueOnce(of({
      content: [],
      size: 8,
      number: 1,
      totalElements: 18,
      totalPages: 3
    }));

    component.loadNotices(1);

    expect(component.currentPage).toBe(1);
    expect(component.totalPages).toBe(3);
    expect(component.totalElements).toBe(18);
  });
});
