import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ProductService } from '../../shared/services/product.service';
import { CategoryService } from '../../shared/services/category.service';
import { SupplierService } from '../../shared/services/supplier.service';
import { AuthService } from '../../core/services/auth.service';
import { Category, Product, Supplier } from '../../shared/models/api.models';

@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './product-list.component.html',
  styleUrls: ['./product-list.component.css']
})
export class ProductListComponent implements OnInit {
  private readonly productService = inject(ProductService);
  private readonly categoryService = inject(CategoryService);
  private readonly supplierService = inject(SupplierService);
  private readonly authService = inject(AuthService);
  private readonly fb = inject(FormBuilder);
  private readonly cdr = inject(ChangeDetectorRef);

  products: Product[] = [];
  filtered: Product[] = [];
  categories: Category[] = [];
  suppliers: Supplier[] = [];

  loading = false;
  saving = false;
  errorMessage = '';
  successMessage = '';
  editingId: number | null = null;
  showForm = false;
  searchText = '';

  form = this.fb.group({
    name: ['', Validators.required],
    sku: ['', Validators.required],
    description: [''],
    unit: ['pcs'],
    purchasePrice: [0],
    sellingPrice: [0],
    minStockLevel: [5, Validators.min(0)],
    categoryId: [null as number | null],
    supplierId: [null as number | null],
    active: [true]
  });

  get isAdmin(): boolean {
    return this.authService.isAdmin();
  }

  ngOnInit(): void {
    this.loadAll();
  }

  loadAll(): void {
    this.loading = true;
    this.productService.getAll().subscribe({
      next: (data) => {
        this.products = data || [];
        this.applyFilter();
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.loading = false;
        this.errorMessage = err?.error?.message || 'Failed to load products';
        this.cdr.detectChanges();
      }
    });

    this.categoryService.getActive().subscribe({
      next: (data) => { this.categories = data || []; this.cdr.detectChanges(); }
    });

    this.supplierService.getActive().subscribe({
      next: (data) => { this.suppliers = data || []; this.cdr.detectChanges(); }
    });
  }

  onSearch(value: string): void {
    this.searchText = value || '';
    this.applyFilter();
  }

  applyFilter(): void {
    const q = this.searchText.trim().toLowerCase();
    if (!q) {
      this.filtered = [...this.products];
    } else {
      this.filtered = this.products.filter(p =>
        (p.name || '').toLowerCase().includes(q) ||
        (p.sku || '').toLowerCase().includes(q) ||
        (p.categoryName || '').toLowerCase().includes(q)
      );
    }
    this.cdr.detectChanges();
  }

  openCreate(): void {
    this.editingId = null;
    this.showForm = true;
    this.form.reset({
      name: '', sku: '', description: '', unit: 'pcs',
      purchasePrice: 0, sellingPrice: 0, minStockLevel: 5,
      categoryId: null, supplierId: null, active: true
    });
    this.errorMessage = '';
    this.successMessage = '';
    this.cdr.detectChanges();
  }

  openEdit(p: Product): void {
    this.editingId = p.id;
    this.showForm = true;
    this.form.reset({
      name: p.name || '',
      sku: p.sku || '',
      description: p.description || '',
      unit: p.unit || 'pcs',
      purchasePrice: p.purchasePrice || 0,
      sellingPrice: p.sellingPrice || 0,
      minStockLevel: p.minStockLevel || 0,
      categoryId: p.categoryId ?? null,
      supplierId: p.supplierId ?? null,
      active: p.active ?? true
    });
    this.errorMessage = '';
    this.successMessage = '';
    this.cdr.detectChanges();
  }

  cancelForm(): void {
    this.showForm = false;
    this.editingId = null;
    this.cdr.detectChanges();
  }

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.errorMessage = 'Product name and SKU are required.';
      this.cdr.detectChanges();
      return;
    }

    this.saving = true;
    const v = this.form.getRawValue();
    const payload = {
      name: v.name || '',
      sku: v.sku || '',
      description: v.description || '',
      unit: v.unit || 'pcs',
      purchasePrice: Number(v.purchasePrice || 0),
      sellingPrice: Number(v.sellingPrice || 0),
      minStockLevel: Number(v.minStockLevel || 0),
      categoryId: v.categoryId ? Number(v.categoryId) : null,
      supplierId: v.supplierId ? Number(v.supplierId) : null,
      active: v.active ?? true
    };

    const req$ = this.editingId != null
      ? this.productService.update(this.editingId, payload)
      : this.productService.create(payload);

    req$.subscribe({
      next: () => {
        this.saving = false;
        this.showForm = false;
        this.editingId = null;
        this.successMessage = 'Product saved successfully.';
        this.loadAll();
        setTimeout(() => { this.successMessage = ''; this.cdr.detectChanges(); }, 3000);
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.saving = false;
        this.errorMessage = err?.error?.message || 'Failed to save product';
        this.cdr.detectChanges();
      }
    });
  }

  deactivate(p: Product): void {
    if (!confirm(`Deactivate product "${p.name}"?`)) return;
    this.productService.delete(p.id).subscribe({
      next: () => {
        this.successMessage = 'Product deactivated.';
        this.loadAll();
        setTimeout(() => { this.successMessage = ''; this.cdr.detectChanges(); }, 3000);
      },
      error: (err) => {
        this.errorMessage = err?.error?.message || 'Failed to deactivate product';
        this.cdr.detectChanges();
      }
    });
  }

  activate(p: Product): void {
    const payload = {
      name: p.name,
      sku: p.sku,
      description: p.description || '',
      unit: p.unit || 'pcs',
      purchasePrice: p.purchasePrice || 0,
      sellingPrice: p.sellingPrice || 0,
      minStockLevel: p.minStockLevel || 0,
      categoryId: p.categoryId ?? null,
      supplierId: p.supplierId ?? null,
      active: true
    };
    this.productService.update(p.id, payload).subscribe({
      next: () => {
        this.successMessage = 'Product activated.';
        this.loadAll();
        setTimeout(() => { this.successMessage = ''; this.cdr.detectChanges(); }, 3000);
      },
      error: (err) => {
        this.errorMessage = err?.error?.message || 'Failed to activate product';
        this.cdr.detectChanges();
      }
    });
  }
}