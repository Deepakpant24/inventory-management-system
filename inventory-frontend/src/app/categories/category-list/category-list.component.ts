import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { CategoryService } from '../../shared/services/category.service';
import { AuthService } from '../../core/services/auth.service';
import { Category } from '../../shared/models/api.models';

@Component({
  selector: 'app-category-list',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './category-list.component.html',
  styleUrls: ['./category-list.component.css']
})
export class CategoryListComponent implements OnInit {
  private readonly categoryService = inject(CategoryService);
  private readonly authService = inject(AuthService);
  private readonly fb = inject(FormBuilder);
  private readonly cdr = inject(ChangeDetectorRef);

  categories: Category[] = [];
  loading = false;
  saving = false;
  errorMessage = '';
  successMessage = '';
  editingId: number | null = null;
  showForm = false;

  form = this.fb.group({
    name: ['', [Validators.required, Validators.maxLength(100)]],
    description: [''],
    active: [true]
  });

  get isAdmin(): boolean {
    return this.authService.isAdmin();
  }

  ngOnInit(): void {
    this.loadCategories();
  }

  loadCategories(): void {
    this.loading = true;
    this.errorMessage = '';
    this.categoryService.getAll().subscribe({
      next: (data) => {
        this.categories = data || [];
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.loading = false;
        this.errorMessage = err?.error?.message || 'Failed to load categories';
        this.cdr.detectChanges();
      }
    });
  }

  openCreate(): void {
    this.editingId = null;
    this.showForm = true;
    this.successMessage = '';
    this.errorMessage = '';
    this.form.reset({ name: '', description: '', active: true });
    this.cdr.detectChanges();
  }

  openEdit(category: Category): void {
    this.editingId = category.id;
    this.showForm = true;
    this.successMessage = '';
    this.errorMessage = '';
    this.form.reset({
      name: category.name || '',
      description: category.description || '',
      active: category.active ?? true
    });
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
      this.errorMessage = 'Category name is required.';
      this.cdr.detectChanges();
      return;
    }

    this.saving = true;
    this.errorMessage = '';

    const formVal = this.form.getRawValue();
    const payload: Partial<Category> = {
      name: formVal.name || '',
      description: formVal.description || '',
      active: formVal.active ?? true
    };

    const request$ = this.editingId != null
      ? this.categoryService.update(this.editingId, payload)
      : this.categoryService.create(payload);

    request$.subscribe({
      next: () => {
        this.saving = false;
        this.showForm = false;
        this.editingId = null;
        this.successMessage = 'Category saved successfully.';
        this.loadCategories();
        setTimeout(() => {
          this.successMessage = '';
          this.cdr.detectChanges();
        }, 3000);
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.saving = false;
        this.errorMessage = err?.error?.message || 'Failed to save category';
        this.cdr.detectChanges();
      }
    });
  }

  deactivate(category: Category): void {
    if (!confirm(`Deactivate category "${category.name}"?`)) return;

    this.categoryService.delete(category.id).subscribe({
      next: () => {
        this.successMessage = 'Category deactivated.';
        this.loadCategories();
        setTimeout(() => {
          this.successMessage = '';
          this.cdr.detectChanges();
        }, 3000);
      },
      error: (err) => {
        this.errorMessage = err?.error?.message || 'Failed to deactivate category';
        this.cdr.detectChanges();
      }
    });
  }

  activate(category: Category): void {
    const payload: Partial<Category> = {
      name: category.name,
      description: category.description || '',
      active: true
    };

    this.categoryService.update(category.id, payload).subscribe({
      next: () => {
        this.successMessage = 'Category activated.';
        this.loadCategories();
        setTimeout(() => {
          this.successMessage = '';
          this.cdr.detectChanges();
        }, 3000);
      },
      error: (err) => {
        this.errorMessage = err?.error?.message || 'Failed to activate category';
        this.cdr.detectChanges();
      }
    });
  }
}