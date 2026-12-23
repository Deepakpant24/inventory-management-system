package com.inventory.service;

import com.inventory.dto.CategoryChartData;
import com.inventory.dto.DashboardSummary;
import com.inventory.dto.TransactionResponse;
import com.inventory.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@Transactional(readOnly = true)
public class DashboardService {

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;
    private final SupplierRepository supplierRepository;
    private final StockTransactionRepository stockTransactionRepository;

    public DashboardService(ProductRepository productRepository,
                            CategoryRepository categoryRepository,
                            SupplierRepository supplierRepository,
                            StockTransactionRepository stockTransactionRepository) {
        this.productRepository = productRepository;
        this.categoryRepository = categoryRepository;
        this.supplierRepository = supplierRepository;
        this.stockTransactionRepository = stockTransactionRepository;
    }

    public DashboardSummary getDashboardSummary() {
        long totalProducts = productRepository.countByActiveTrue();
        long totalCategories = categoryRepository.countByActiveTrue();
        long totalSuppliers = supplierRepository.countByActiveTrue();
        long lowStockProducts = productRepository.countLowStockProducts();
        long totalStockIn = stockTransactionRepository.sumTotalStockInQuantity();
        long totalStockOut = stockTransactionRepository.sumTotalStockOutQuantity();

        List<TransactionResponse> recentTransactions = stockTransactionRepository
                .findTop10ByOrderByTransactionDateDesc().stream()
                .map(TransactionResponse::fromEntity)
                .collect(Collectors.toList());

        return new DashboardSummary(
                totalProducts,
                totalCategories,
                totalSuppliers,
                lowStockProducts,
                totalStockIn,
                totalStockOut,
                recentTransactions
        );
    }

    public List<CategoryChartData> getCategoryStockData() {
        List<Object[]> results = productRepository.sumStockByCategory();
        return results.stream()
                .map(row -> new CategoryChartData(
                        row[0] != null ? row[0].toString() : "Uncategorized",
                        row[1] != null ? ((Number) row[1]).longValue() : 0L
                ))
                .collect(Collectors.toList());
    }

    public List<CategoryChartData> getCategoryProductCountData() {
        List<Object[]> results = productRepository.countProductsByCategory();
        return results.stream()
                .map(row -> new CategoryChartData(
                        row[0] != null ? row[0].toString() : "Uncategorized",
                        row[1] != null ? ((Number) row[1]).longValue() : 0L
                ))
                .collect(Collectors.toList());
    }
}