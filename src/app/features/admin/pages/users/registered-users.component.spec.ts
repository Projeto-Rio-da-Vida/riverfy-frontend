import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { vi } from 'vitest';

import { RegisteredUsersComponent } from './registered-users.component';
import { AuthService } from '../../../../core/services/auth.service';
import { UserService } from '../../../../core/services/users.service';
import { Router } from '@angular/router';

const createUsers = (amount: number) =>
  Array.from({ length: amount }, (_, index) => ({
    id: index + 1,
    name: `Usuário ${index + 1}`,
    email: `usuario${index + 1}@riverfy.com`,
    role: 'USER' as const,
    status: 'ACTIVE' as const
  }));

describe('RegisteredUsersComponent', () => {
  let component: RegisteredUsersComponent;
  let fixture: ComponentFixture<RegisteredUsersComponent>;
  let userServiceMock: {
    getUsers: ReturnType<typeof vi.fn>;
    updateUser: ReturnType<typeof vi.fn>;
    create: ReturnType<typeof vi.fn>;
    activateUser: ReturnType<typeof vi.fn>;
    deactivateUser: ReturnType<typeof vi.fn>;
    deleteUser: ReturnType<typeof vi.fn>;
  };

  beforeEach(() => {
    userServiceMock = {
      getUsers: vi.fn((page = 0, size = 10) => of({
        content: [],
        page: {
          totalElements: 25,
          totalPages: 3,
          size,
          number: page
        }
      })),
      updateUser: vi.fn(() => of({})),
      create: vi.fn(() => of({})),
      activateUser: vi.fn(() => of(undefined)),
      deactivateUser: vi.fn(() => of(undefined)),
      deleteUser: vi.fn(() => of(undefined))
    };

    TestBed.configureTestingModule({
      imports: [RegisteredUsersComponent],
      providers: [
        {
          provide: UserService,
          useValue: userServiceMock
        },
        {
          provide: AuthService,
          useValue: {
            hasRole: () => true,
            getDefaultRoute: () => '/admin/dashboard'
          }
        },
        {
          provide: Router,
          useValue: {
            navigate: () => Promise.resolve(true)
          }
        }
      ]
    });
    fixture = TestBed.createComponent(RegisteredUsersComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should request the next page when clicking next', () => {
    component.nextPage();

    expect(userServiceMock.getUsers).toHaveBeenLastCalledWith(1, 10, '');
    expect(component.currentPage).toBe(1);
  });

  it('should never request NaN as page', () => {
    component.loadUsers(Number.NaN);

    expect(userServiceMock.getUsers).toHaveBeenLastCalledWith(0, 10, '');
    expect(component.currentPage).toBe(0);
  });

  it('should request next page when totalPages is unavailable but current page is full', () => {
    component.users = createUsers(10);
    component.totalPages = Number.NaN;
    component.currentPage = 0;

    component.nextPage();

    expect(userServiceMock.getUsers).toHaveBeenLastCalledWith(1, 10, '');
  });
});
