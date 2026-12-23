import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { StockTransaction } from '../models/api.models';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class StockService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = environment.apiUrl;

  stockIn(payload: { productId: number; quantity: number; reference: string }): Observable<StockTransaction> {
    return this.http.post<StockTransaction>(`${this.baseUrl}/stock/in`, payload);
  }

  stockOut(payload: { productId: number; quantity: number; reference: string }): Observable<StockTransaction> {
    return this.http.post<StockTransaction>(`${this.baseUrl}/stock/out`, payload);
  }

  getTransactions(): Observable<StockTransaction[]> {
    return this.http.get<StockTransaction[]>(`${this.baseUrl}/transactions`);
  }
}