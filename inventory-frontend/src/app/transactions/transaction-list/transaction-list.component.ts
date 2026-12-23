import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { StockService } from '../../shared/services/stock.service';
import { StockTransaction } from '../../shared/models/api.models';

@Component({
  selector: 'app-transaction-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './transaction-list.component.html',
  styleUrls: ['./transaction-list.component.css']
})
export class TransactionListComponent implements OnInit {
  private readonly stockService = inject(StockService);
  private readonly cdr = inject(ChangeDetectorRef);

  transactions: StockTransaction[] = [];
  filtered: StockTransaction[] = [];
  loading = false;
  errorMessage = '';
  typeFilter = 'ALL';

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading = true;
    this.stockService.getTransactions().subscribe({
      next: (data) => {
        this.transactions = data || [];
        this.applyFilter();
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.loading = false;
        this.errorMessage = err?.error?.message || 'Failed to load transactions';
        this.cdr.detectChanges();
      }
    });
  }

  applyFilter(): void {
    if (this.typeFilter === 'ALL') {
      this.filtered = [...this.transactions];
    } else {
      this.filtered = this.transactions.filter(t => t.type === this.typeFilter);
    }
    this.cdr.detectChanges();
  }
}