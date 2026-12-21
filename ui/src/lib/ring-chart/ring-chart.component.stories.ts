import type { Meta, StoryObj } from '@storybook/angular';

import { RingChartComponent } from './ring-chart.component';

const meta: Meta<RingChartComponent> = {
  title: 'RingChart',
  component: RingChartComponent,
  tags: ['autodocs'],
  args: {
    totalCaption: 'Рабочие часы',
    emptyMessage: 'Нет рабочих часов за выбранный период',
  },
};

export default meta;

type Story = StoryObj<RingChartComponent>;

export const Regular: Story = {
  args: {
    total: '40 ч',
    items: [
      {
        label: 'Своя команда',
        color: '#0079a8',
        fraction: 0.75,
        value: '30 ч',
        percentage: '75 %',
        caption: '3 сотрудника',
      },
      {
        label: 'Другие подразделения',
        color: '#b45b13',
        fraction: 0.25,
        value: '10 ч',
        percentage: '25 %',
        caption: '1 сотрудник',
      },
    ],
  },
};

export const Empty: Story = {
  args: { total: null, items: [] },
};
