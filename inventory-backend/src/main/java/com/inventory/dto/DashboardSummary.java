package com.inventory.dto;

import java.util.List;

public class DashboardSummary {

    private long totalProducts;
    private long totalCategories;
    private long totalSuppliers;
    private long lowStockProducts;
    private long totalStockInVolume;
    private long totalStockOutVolume;
    private List<TransactionResponse> recentTransactions;

    public DashboardSummary() {}

    public DashboardSummary(long totalProducts, long totalCategories, long totalSuppliers,
                            long lowStockProducts, long totalStockInVolume, long totalStockOutVolume,
                            List<TransactionResponse> recentTransactions) {
        this.totalProducts = totalProducts;
        this.totalCategories = totalCategories;
        this.totalSuppliers = totalSuppliers;
        this.lowStockProducts = lowStockProducts;
        this.totalStockInVolume = totalStockInVolume;
        this.totalStockOutVolume = totalStockOutVolume;
        this.recentTransactions = recentTransactions;
    }

    public long getTotalProducts() { return totalProducts; }
    public void setTotalProducts(long totalProducts) { this.totalProducts = totalProducts; }

    public long getTotalCategories() { return totalCategories; }
    public void setTotalCategories(long totalCategories) { this.totalCategories = totalCategories; }

    public long getTotalSuppliers() { return totalSuppliers; }
    public void setTotalSuppliers(long totalSuppliers) { this.totalSuppliers = totalSuppliers; }

    public long getLowStockProducts() { return lowStockProducts; }
    public void setLowStockProducts(long lowStockProducts) { this.lowStockProducts = lowStockProducts; }

    public long getTotalStockInVolume() { return totalStockInVolume; }
    public void setTotalStockInVolume(long totalStockInVolume) { this.totalStockInVolume = totalStockInVolume; }

    public long getTotalStockOutVolume() { return totalStockOutVolume; }
    public void setTotalStockOutVolume(long totalStockOutVolume) { this.totalStockOutVolume = totalStockOutVolume; }

    public List<TransactionResponse> getRecentTransactions() { return recentTransactions; }
    public void setRecentTransactions(List<TransactionResponse> recentTransactions) { this.recentTransactions = recentTransactions; }
}