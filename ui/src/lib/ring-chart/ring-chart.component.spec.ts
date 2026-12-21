import type { ComponentFixture } from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';

import { RingChartComponent } from './ring-chart.component';

describe('RingChartComponent', () => {
  let fixture: ComponentFixture<RingChartComponent>;
  let element: HTMLElement;

  beforeEach(() => {
    fixture = TestBed.createComponent(RingChartComponent);
    element = fixture.nativeElement;
    fixture.componentRef.setInput('items', [
      {
        label: 'Первая категория',
        color: '#0079a8',
        fraction: 0.75,
        value: '30 ч',
        percentage: '75 %',
      },
      {
        label: 'Вторая категория',
        color: '#b45b13',
        fraction: 0.25,
        value: '10 ч',
        percentage: '25 %',
      },
      {
        label: 'Без часов',
        color: '#718096',
        fraction: 0,
        value: '0 ч',
        percentage: '0 %',
      },
    ]);
    fixture.componentRef.setInput('total', '40 ч');
    fixture.componentRef.setInput('totalCaption', 'Рабочие часы');
    fixture.componentRef.setInput('emptyMessage', 'Нет рабочих часов');
  });

  it('показывает итог и текстовую легенду для всех категорий', () => {
    fixture.detectChanges();

    expect(element.querySelector('.total')?.textContent).toContain('40 ч');
    expect(element.querySelector('.total')?.textContent).toContain(
      'Рабочие часы',
    );
    const legend = element.querySelectorAll('li');
    expect(legend).toHaveLength(3);
    expect(legend[0].textContent).toContain('30 ч');
    expect(legend[0].textContent).toContain('75 %');
    expect(legend[2].textContent).toContain('Без часов');
    expect(legend[2].textContent).toContain('0 %');
  });

  it('рисует секторы по долям и пропускает нулевую долю', () => {
    fixture.detectChanges();

    expect(element.querySelector('svg')?.getAttribute('aria-hidden')).toBe(
      'true',
    );
    const sectors = element.querySelectorAll('circle');
    expect(sectors).toHaveLength(2);
    expect(sectors[0].getAttribute('stroke-dasharray')).toBe('0.75 1');
    expect(sectors[1].getAttribute('stroke-dasharray')).toBe('0.25 1');
    expect(sectors[1].getAttribute('stroke-dashoffset')).toBe('-0.75');
  });

  it('показывает сообщение при отсутствии итога', () => {
    fixture.componentRef.setInput('total', null);
    fixture.detectChanges();

    expect(element.textContent).toContain('Нет рабочих часов');
    expect(element.querySelector('svg')).toBeNull();
    expect(element.querySelector('ul')).toBeNull();
  });
});
