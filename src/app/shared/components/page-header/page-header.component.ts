import { NgIf } from '@angular/common';
import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-page-header',
  standalone: true,
  imports: [NgIf],
  template: `
    <header class="page-header">
      <span *ngIf="eyebrow">{{ eyebrow }}</span>
      <h1>{{ title }}</h1>
      <p *ngIf="description">{{ description }}</p>
    </header>
  `,
  styles: [`
    .page-header {
      display: grid;
      gap: 6px;
      margin-bottom: 24px;
    }

    span {
      color: #2476b9;
      font-size: 0.78rem;
      font-weight: 800;
      letter-spacing: 0.08em;
      text-transform: uppercase;
    }

    h1,
    p {
      margin: 0;
    }

    h1 {
      color: #0f2845;
      font-size: clamp(1.8rem, 4vw, 2.8rem);
      letter-spacing: 0;
    }

    p {
      max-width: 680px;
      color: #5d6d7f;
      line-height: 1.6;
    }
  `]
})
export class PageHeaderComponent {
  @Input() eyebrow = '';
  @Input() title = '';
  @Input() description = '';
}
