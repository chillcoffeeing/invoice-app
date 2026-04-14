import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'app-skeleton',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="skeleton"
      [style.width]="ancho()"
      [style.height]="alto()"
      [style.borderRadius]="radio()"
    ></div>
  `,
})
export class Skeleton {
  readonly ancho = input<string>('100%');
  readonly alto = input<string>('16px');
  readonly radio = input<string>('var(--radius-md)');
}
