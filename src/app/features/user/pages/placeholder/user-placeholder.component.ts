import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-user-placeholder',
  standalone: true,
  template: `
    <section class="placeholder-page">
      <span>{{ eyebrow }}</span>
      <h1>{{ title }}</h1>
      <p>{{ description }}</p>
    </section>
  `,
  styles: [`
    .placeholder-page {
      padding: 32px;
      border: 1px solid rgba(137, 186, 229, 0.32);
      border-radius: 24px;
      background: rgba(255, 255, 255, 0.86);
      box-shadow: 0 20px 48px rgba(40, 100, 150, 0.1);
    }

    span {
      color: #2476b9;
      font-size: 0.78rem;
      font-weight: 800;
      letter-spacing: 0.08em;
      text-transform: uppercase;
    }

    h1 {
      margin: 8px 0;
      color: #0f2845;
      font-size: clamp(1.8rem, 4vw, 2.7rem);
    }

    p {
      max-width: 620px;
      margin: 0;
      color: #5d6d7f;
      line-height: 1.6;
    }
  `]
})
export class UserPlaceholderComponent {
  @Input() eyebrow = 'Portal do membro';
  @Input() title = 'Página em construção';
  @Input() description = 'Esta área já está conectada ao layout compartilhado e pronta para receber a funcionalidade.';
}

