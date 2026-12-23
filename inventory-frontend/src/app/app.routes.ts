import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { roleGuard } from './core/guards/role.guard';
import { MainLayoutComponent } from './layout/main-layout/main-layout.component';
import { LoginComponent } from './auth/login/login.component';

export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  {
    path: '',
    component: MainLayoutComponent,
    canActivate: [authGuard],
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      {
        path: 'dashboard',
        loadComponent: () => import('./dashboard/dashboard.component').then(m => m.DashboardComponent)
      },
      {
        path: 'categories',
        loadComponent: () => import('./categories/category-list/category-list.component').then(m => m.CategoryListComponent)
      },
      {
        path: 'suppliers',
        loadComponent: () => import('./suppliers/supplier-list/supplier-list.component').then(m => m.SupplierListComponent)
      },
      {
        path: 'products',
        loadComponent: () => import('./products/product-list/product-list.component').then(m => m.ProductListComponent)
      },
      {
        path: 'stock/in',
        loadComponent: () => import('./stock/stock-in/stock-in.component').then(m => m.StockInComponent)
      },
      {
        path: 'stock/out',
        loadComponent: () => import('./stock/stock-out/stock-out.component').then(m => m.StockOutComponent)
      },
      {
        path: 'transactions',
        loadComponent: () => import('./transactions/transaction-list/transaction-list.component').then(m => m.TransactionListComponent)
      },
      {
        path: 'reports',
        loadComponent: () => import('./reports/report-page/report-page.component').then(m => m.ReportPageComponent)
      }
    ]
  },
  { path: '**', redirectTo: 'login' }
];