package com.inventory.repository;

import com.inventory.entity.Product;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ProductRepository extends JpaRepository<Product, Long> {

    List<Product> findByActiveTrue();

    Optional<Product> findBySku(String sku);

    Boolean existsBySku(String sku);

    Boolean existsBySkuAndIdNot(String sku, Long id);

    List<Product> findByCategoryIdAndActiveTrue(Long categoryId);

    List<Product> findBySupplierIdAndActiveTrue(Long supplierId);

    // Search by name or SKU
    @Query("SELECT p FROM Product p WHERE p.active = true AND " +
           "(LOWER(p.name) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
           "LOWER(p.sku) LIKE LOWER(CONCAT('%', :query, '%')))")
    List<Product> searchActiveProducts(@Param("query") String query);

    // Find all products whose stock is at or below minimum threshold
    @Query("SELECT p FROM Product p WHERE p.active = true AND p.currentStock <= p.minStockLevel")
    List<Product> findLowStockProducts();

    // Count low-stock products for dashboard card
    @Query("SELECT COUNT(p) FROM Product p WHERE p.active = true AND p.currentStock <= p.minStockLevel")
    long countLowStockProducts();

    // Count total active products
    long countByActiveTrue();

    // Aggregated product count by category for dashboard charts
    @Query("SELECT c.name, COUNT(p) FROM Product p JOIN p.category c WHERE p.active = true GROUP BY c.name")
    List<Object[]> countProductsByCategory();

    // Aggregated stock quantity sum by category for dashboard charts
    @Query("SELECT c.name, SUM(p.currentStock) FROM Product p JOIN p.category c WHERE p.active = true GROUP BY c.name")
    List<Object[]> sumStockByCategory();
}