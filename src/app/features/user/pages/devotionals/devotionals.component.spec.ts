import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { DevotionalService } from '../../../../core/services/devotional.service';

import { DevotionalsComponent } from './devotionals.component';

describe('DevotionalsComponent', () => {
  let component: DevotionalsComponent;
  let fixture: ComponentFixture<DevotionalsComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [DevotionalsComponent],
      providers: [
        {
          provide: DevotionalService,
          useValue: {
            getDevotionals: () => of({
              content: [
                {
                  id: 1,
                  title: 'Devocional de teste',
                  status: 'PUBLISHED',
                  pages: [
                    {
                      id: 1,
                      title: 'Primeira seção',
                      text: 'Texto do devocional',
                      pageNumber: 1
                    }
                  ]
                },
                {
                  id: 2,
                  title: 'Outro devocional',
                  status: 'PUBLISHED',
                  pages: [
                    {
                      id: 2,
                      title: 'Outra seção',
                      text: 'Outro texto',
                      pageNumber: 1
                    }
                  ]
                }
              ]
            })
          }
        }
      ]
    });
    fixture = TestBed.createComponent(DevotionalsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should select another devotional and reset the page index', () => {
    component.currentPageIndex = 1;
    component.selectDevotional(component.devotionals[1]);

    expect(component.devotional?.id).toBe(2);
    expect(component.currentPageIndex).toBe(0);
  });
});
