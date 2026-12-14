import { TestBed } from '@angular/core/testing';

import { FilterBlockComponent } from './filter-block.component';

describe('FilterBlockComponent', () => {
  it('показывает шапку только при наличии заголовка', () => {
    const fixture = TestBed.createComponent(FilterBlockComponent);
    const root: HTMLElement = fixture.nativeElement;
    fixture.detectChanges();
    expect(root.querySelector('.top')).toBeNull();

    fixture.componentRef.setInput('title', 'Период');
    fixture.detectChanges();
    expect(root.querySelector('.top h6')?.textContent).toBe('Период');

    fixture.componentRef.setInput('title', '   ');
    fixture.detectChanges();
    expect(root.querySelector('.top')).toBeNull();
    expect(root.querySelector('h6')).toBeNull();
  });

  it('без заголовка сохраняет выбранное значение и действие очистки', () => {
    const fixture = TestBed.createComponent(FilterBlockComponent);
    const root: HTMLElement = fixture.nativeElement;
    const clear = jest.fn();
    fixture.componentInstance.clear.subscribe(clear);
    fixture.componentRef.setInput('title', '');
    fixture.componentRef.setInput('selectedText', 'Иванов');
    fixture.detectChanges();

    expect(root.querySelector('.top')).toBeNull();
    expect(root.querySelector('.summary')?.textContent).toBe('Иванов');
    root.querySelector('button')?.click();
    expect(clear).toHaveBeenCalledTimes(1);
  });
});
