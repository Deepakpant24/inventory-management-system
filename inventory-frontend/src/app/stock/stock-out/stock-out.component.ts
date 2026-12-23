import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ProductService } from '../../shared/services/product.service';
import { StockService } from '../../shared/services/stock.service';
import { Product } from '../../shared/models/api.models';

@Component({
  selector: 'app-stock-out',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './stock-out.component.html',
  styleUrls: ['./stock-out.component.css']
})
export class StockOutComponent implements OnInit {
  private readonly productService = inject(ProductService);
  private readonly stockService = inject(StockService);
  private readonly fb = inject(FormBuilder);
  private readonly cdr = inject(ChangeDetectorRef);

  products: Product[] = [];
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

    const v = this.form.getRawValue();
    const qty = Number(v.quantity);
    if (this.selectedProduct && qty > this.selectedProduct.currentStock) {
      this.errorMessage = `Insufficient stock. Available: ${this.selectedProduct.currentStock}`;
      this.cdr.detectChanges();
      return;
    }

    this.saving = true;
    const payload = {
      productId: Number(v.productId),
      quantity: qty,
      reference: v.reference || ''
    };

    this.stockService.stockOut(payload).subscribe({
      next: (txn) => {
        this.saving = false;
        this.successMessage = `Stock OUT successful. New stock: ${txn.newStock}`;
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
        this.errorMessage = err?.error?.message || 'Stock OUT failed';
        this.cdr.detectChanges();
      }
    });
  }
}