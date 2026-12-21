import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';

export interface RingChartItem {
  readonly label: string;
  readonly color: string;
  readonly fraction: number;
  readonly value: string;
  readonly percentage: string;
  readonly caption?: string;
}

@Component({
  selector: 'sotbi-ring-chart',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './ring-chart.component.html',
  styleUrl: './ring-chart.component.scss',
})
export class RingChartComponent {
  public readonly items = input.required<readonly RingChartItem[]>();
  public readonly total = input.required<string | null>();
  public readonly totalCaption = input.required<string>();
  public readonly emptyMessage = input.required<string>();

  protected readonly offsets = computed(() => {
    let offset = 0;
    return this.items().map(({ fraction }) => {
      const start = offset;
      offset += fraction;
      return start;
    });
  });
}
