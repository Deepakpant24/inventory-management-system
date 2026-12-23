import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { SupplierService } from '../../shared/services/supplier.service';
import { AuthService } from '../../core/services/auth.service';
import { Supplier } from '../../shared/models/api.models';

@Component({
  selector: 'app-supplier-list',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './supplier-list.component.html',
  styleUrls: ['./supplier-list.component.css']
})
export class SupplierListComponent implements OnInit {
  private readonly supplierService = inject(SupplierService);
  private readonly authService = inject(AuthService);
  private readonly fb = inject(FormBuilder);
  private readonly cdr = inject(ChangeDetectorRef);

  suppliers: Supplier[] = [];
  loading = false;
  saving = false;
  errorMessage = '';
  successMessage = '';
  editingId: number | null = null;
  showForm = false;

  form = this.fb.group({
    name: ['', Validators.required],
    contactPerson: [''],
    phone: [''],
    email: [''],
    address: [''],
    active: [true]
  });

  get isAdmin(): boolean {
    return this.authService.isAdmin();
  }

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading = true;
    this.supplierService.getAll().subscribe({
      next: (data) => {
        this.suppliers = data || [];
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.loading = false;
        this.errorMessage = err?.error?.message || 'Failed to load suppliers';
        this.cdr.detectChanges();
      }
    });
  }

  openCreate(): void {
    this.editingId = null;
    this.showForm = true;
    this.form.reset({ name: '', contactPerson: '', phone: '', email: '', address: '', active: true });
    this.errorMessage = '';
    this.successMessage = '';
    this.cdr.detectChanges();
  }

  openEdit(s: Supplier): void {
    this.editingId = s.id;
    this.showForm = true;
    this.form.reset({
      name: s.name || '',
      contactPerson: s.contactPerson || '',
      phone: s.phone || '',
      email: s.email || '',
      address: s.address || '',
      active: s.active ?? true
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
      this.errorMessage = 'Supplier name is required.';
      this.cdr.detectChanges();
      return;
    }

    this.saving = true;
    const v = this.form.getRawValue();
    const payload: Partial<Supplier> = {
      name: v.name || '',
      contactPerson: v.contactPerson || '',
      phone: v.phone || '',
      email: v.email || '',
      address: v.address || '',
      active: v.active ?? true
    };

    const req$ = this.editingId != null
      ? this.supplierService.update(this.editingId, payload)
      : this.supplierService.create(payload);

    req$.subscribe({
      next: () => {
        this.saving = false;
        this.showForm = false;
        this.editingId = null;
        this.successMessage = 'Supplier saved successfully.';
        this.load();
        setTimeout(() => { this.successMessage = ''; this.cdr.detectChanges(); }, 3000);
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.saving = false;
        this.errorMessage = err?.error?.message || 'Failed to save supplier';
        this.cdr.detectChanges();
      }
    });
  }

  deactivate(s: Supplier): void {
    if (!confirm(`Deactivate supplier "${s.name}"?`)) return;
    this.supplierService.delete(s.id).subscribe({
      next: () => {
        this.successMessage = 'Supplier deactivated.';
        this.load();
        setTimeout(() => { this.successMessage = ''; this.cdr.detectChanges(); }, 3000);
      },
      error: (err) => {
        this.errorMessage = err?.error?.message || 'Failed to deactivate supplier';
        this.cdr.detectChanges();
      }
    });
  }

  activate(s: Supplier): void {
    const payload: Partial<Supplier> = {
      name: s.name,
      contactPerson: s.contactPerson || '',
      phone: s.phone || '',
      email: s.email || '',
      address: s.address || '',
      active: true
    };
    this.supplierService.update(s.id, payload).subscribe({
      next: () => {
        this.successMessage = 'Supplier activated.';
        this.load();
        setTimeout(() => { this.successMessage = ''; this.cdr.detectChanges(); }, 3000);
      },
      error: (err) => {
        this.errorMessage = err?.error?.message || 'Failed to activate supplier';
        this.cdr.detectChanges();
      }
    });
  }
}