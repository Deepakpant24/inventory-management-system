import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ProductService } from '../../shared/services/product.service';
import { StockService } from '../../shared/services/stock.service';
import { Product } from '../../shared/models/api.models';

@Component({
  selector: 'app-stock-in',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './stock-in.component.html',
  styleUrls: ['./stock-in.component.css']
})
export class StockInComponent implements OnInit {
  private readonly productService = inject(ProductService);
  private readonly stockService = inject(StockService);
  private readonly fb = inject(FormBuilder);
  private readonly cdr = inject(ChangeDetectorRef);

  products: Product[] = [];
  loading = false;
  saving = false;
  errorMessage = '';
  successMessage = '';
  selectedProduct: Product | null = null;

  form = this.fb.group({
    productId: [null as number | null, Validators.required],
    quantity: [1, [Validators.required, Validators.min(1)]],
    reference: ['', Validators.required]
  });

  ngOnInit(): void {
    this.productService.getActive().subscribe({
      next: (data) => {
        this.products = data || [];
        this.cdr.detectChanges();
      }
    });
  }

  onProductChange(): void {
    const id = Number(this.form.value.productId);
    this.selectedProduct = this.products.find(p => p.id === id) || null;
    this.cdr.detectChanges();
  }

  submit(): void {
    this.errorMessage = '';
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.errorMessage = 'Please fill product, quantity and reference.';
      this.cdr.detectChanges();
      return;
    }

    this.saving = true;
    const v = this.form.getRawValue();
    const payload = {
      productId: Number(v.productId),
      quantity: Number(v.quantity),
      reference: v.reference || ''
    };

    this.stockService.stockIn(payload).subscribe({
      next: (txn) => {
        this.saving = false;
        this.successMessage = `Stock IN successful. New stock: ${txn.newStock}`;
        this.form.reset({ productId: null, quantity: 1, reference: '' });
        this.selectedProduct = null;
        this.productService.getActive().subscribe({
          next: (data) => { this.products = data || []; this.cdr.detectChanges(); }
        });
        setTimeout(() => { this.successMessage = ''; this.cdr.detectChanges(); }, 3000);
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.saving = false;
        this.errorMessage = err?.error?.message || 'Stock IN failed';
        this.cdr.detectChanges();
      }
    });
  }
}