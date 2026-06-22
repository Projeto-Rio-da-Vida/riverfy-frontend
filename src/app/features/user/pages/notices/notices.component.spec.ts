import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';

import { NoticesComponent } from './notices.component';
import { NoticesService } from '../../../../core/services/notices.service';

describe('NoticesComponent', () => {
  let component: NoticesComponent;
  let fixture: ComponentFixture<NoticesComponent>;
  let noticesServiceMock: {
    getNotices: ReturnType<typeof vi.fn>;
  };

  beforeEach(() => {
    noticesServiceMock = {
      getNotices: vi.fn().mockReturnValue(of({
        content: [],
        page: {
          size: 8,
          number: 0,
          totalElements: 0,
          totalPages: 0
        }
      }))
    };

    TestBed.configureTestingModule({
      imports: [NoticesComponent],
      providers: [
        {
          provide: NoticesService,
          useValue: noticesServiceMock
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
