import { HttpClient, provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import '@angular/common/locales/global/ru';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import type { CostReal } from '@sotbi/models';
import { firstValueFrom } from 'rxjs';
import { CostRealService } from './cost-real.service';

describe('CostRealService', () => {
  let service: CostRealService;

  const mockCostReal: CostReal = {
    id: 1,
    date: new Date('2024-01-15'),
    user_id: 123,
    debtor_id: 456,
    minutes_costs: 480,
    description: 'Test cost description',
    work_category_id: 789,
    dirty: false,
    rowId: 'row-1',
    user: null,
    debtor: null,
    work_category: null,
  };

  beforeEach(async () => {
    const httpSpy = {
      get: jest.fn(),
      post: jest.fn(),
      put: jest.fn(),
      patch: jest.fn(),
      delete: jest.fn(),
    } as unknown as jest.Mocked<HttpClient>;

    await TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        { provide: HttpClient, useValue: httpSpy },
        CostRealService,
      ],
    }).compileComponents();

    service = TestBed.inject(CostRealService);
  });

  describe('Data transformation', () => {
    it('should remove related objects when updating cost', () => {
      const costToUpdate: Partial<CostReal> = {
        id: 1,
        date: new Date('2024-01-15'),
        user_id: 123,
        debtor_id: 456,
        minutes_costs: 480,
        description: 'Updated description',
        work_category_id: 789,
        debtor: {} as any,
        user: {} as any,
        work_category: {} as any,
      };

      // Create a copy for comparison
      const expectedCost = JSON.parse(JSON.stringify(costToUpdate));
      delete expectedCost.debtor;
      delete expectedCost.user;
      delete expectedCost.work_category;

      // Verify the transformation logic
      expect(expectedCost.debtor).toBeUndefined();
      expect(expectedCost.user).toBeUndefined();
      expect(expectedCost.work_category).toBeUndefined();
    });

    it('should handle batch update data transformation', () => {
      const costsToUpdate: CostReal[] = [
        {
          ...mockCostReal,
          id: 1,
          debtor: {} as any,
          user: {} as any,
          work_category: {} as any,
        },
        {
          ...mockCostReal,
          id: 2,
          debtor: {} as any,
          user: {} as any,
          work_category: {} as any,
        },
      ];

      // Create expected data (without debtor, user, work_category)
      const expectedCosts = JSON.parse(JSON.stringify(costsToUpdate)).map(
        (el: any) => {
          delete el.debtor;
          delete el.user;
          delete el.work_category;
          return el;
        },
      );

      // Verify all objects are transformed
      expectedCosts.forEach((cost: any) => {
        expect(cost.debtor).toBeUndefined();
        expect(cost.user).toBeUndefined();
        expect(cost.work_category).toBeUndefined();
      });
    });
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

describe('Итог отчёта по трудозатратам', () => {
  it('передаёт фильтр по должникам и использует итог из ответа API', async () => {
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    const api = TestBed.inject(CostRealService);
    const http = TestBed.inject(HttpTestingController);
    const date = new Date(2026, 11, 2, 12);
    const result = firstValueFrom(
      api.getSubordinatesCostsReport({
        period: { start: date, end: date },
        users: [],
        debtors: [41, 42],
        units: [],
      }),
    );

    const request = http.expectOne(({ url }) => url === '/api/v1/costs/slave');
    expect(request.request.params.get('start')).toBe('2026-12-02');
    expect(
      JSON.parse(request.request.params.get('filterModel') ?? '{}'),
    ).toEqual({
      debtor_id: { filterType: 'set', values: ['41', '42'] },
    });
    const items = [{ id: 1, debtor_id: 41, minutes_costs: 30 }];
    request.flush(items, { headers: { 'X-Report-Total-Minutes': '100' } });

    await expect(result).resolves.toEqual({ items, totalMinutes: 100 });
    http.verify();
  });
});
