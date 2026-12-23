export interface Category {
  id: number;
  name: string;
  description?: string;
  active: boolean;
  createdAt?: string;
}

export interface Supplier {
  id: number;
  name: string;
  contactPerson?: string;
  phone?: string;
  email?: string;
  address?: string;
  active: boolean;
  createdAt?: string;
}

export interface Product {
  id: number;
  name: string;
  sku: string;
  description?: string;
  unit?: string;
  purchasePrice?: number;
  sellingPrice?: number;
  currentStock: number;
  minStockLevel: number;
  categoryId?: number;
  categoryName?: string;
  supplierId?: number;
  supplierName?: string;
  active: boolean;
  lowStock?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface StockTransaction {
  id: number;
  productId: number;
  productName: string;
  productSku: string;
  type: string;
  quantity: number;
  previousStock: number;
  newStock: number;
  reference: string;
  username: string;
  transactionDate: string;
}

export interface DashboardSummary {
  totalProducts: number;
  totalCategories: number;
  totalSuppliers: number;
  lowStockProducts: number;
  totalStockInVolume: number;
  totalStockOutVolume: number;
  recentTransactions: StockTransaction[];
}

export interface CategoryChartData {
  categoryName: string;
  value: number;
}

export interface ApiResponse {
  success: boolean;
  message: string;
  timestamp?: string;
}