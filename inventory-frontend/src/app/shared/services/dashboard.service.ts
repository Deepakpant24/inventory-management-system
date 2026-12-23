import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { DashboardSummary, CategoryChartData, Product } from '../models/api.models';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class DashboardService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = environment.apiUrl;

  getSummary(): Observable<DashboardSummary> {
    return this.http.get<DashboardSummary>(`${this.baseUrl}/dashboard/summary`);
  }

  getCategoryStockChart(): Observable<CategoryChartData[]> {
    return this.http.get<CategoryChartData[]>(`${this.baseUrl}/dashboard/charts/category-stock`);
  }

  getCategoryProductChart(): Observable<CategoryChartData[]> {
    return this.http.get<CategoryChartData[]>(`${this.baseUrl}/dashboard/charts/category-products`);
  }

  getLowStockProducts(): Observable<Product[]> {
    return this.http.get<Product[]>(`${this.baseUrl}/products/low-stock`);
  }
}