import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ProductService } from '../../shared/services/product.service';
import { StockService } from '../../shared/services/stock.service';
import { Product, StockTransaction } from '../../shared/models/api.models';

@Component({
  selector: 'app-report-page',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './report-page.component.html',
  styleUrls: ['./report-page.component.css']
})
export class ReportPageComponent implements OnInit {
  private readonly productService = inject(ProductService);
  private readonly stockService = inject(StockService);
  private readonly cdr = inject(ChangeDetectorRef);

  activeTab: 'inventory' | 'low' | 'transactions' = 'inventory';
  products: Product[] = [];
  lowStock: Product[] = [];
  transactions: StockTransaction[] = [];
  loading = false;
  errorMessage = '';

  ngOnInit(): void {
    this.load();
  }

  setTab(tab: 'inventory' | 'low' | 'transactions'): void {
    this.activeTab = tab;
    this.cdr.detectChanges();
  }

  load(): void {
    this.loading = true;
    this.errorMessage = '';

    this.productService.getAll().subscribe({
      next: (data) => {
        this.products = data || [];
        this.lowStock = (data || []).filter(p => p.lowStock || p.currentStock <= p.minStockLevel);
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.loading = false;
        this.errorMessage = 'Failed to load inventory report';
        this.cdr.detectChanges();
      }
    });

    this.stockService.getTransactions().subscribe({
      next: (data) => {
        this.transactions = data || [];
        this.cdr.detectChanges();
      }
    });
  }
}