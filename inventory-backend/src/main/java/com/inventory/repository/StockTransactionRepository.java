package com.inventory.repository;

import com.inventory.entity.StockTransaction;
import com.inventory.entity.TransactionType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface StockTransactionRepository extends JpaRepository<StockTransaction, Long> {

    List<StockTransaction> findAllByOrderByTransactionDateDesc();

    List<StockTransaction> findTop10ByOrderByTransactionDateDesc();

    List<StockTransaction> findByProductIdOrderByTransactionDateDesc(Long productId);

    List<StockTransaction> findByTypeOrderByTransactionDateDesc(TransactionType type);

    List<StockTransaction> findByTransactionDateBetweenOrderByTransactionDateDesc(
            LocalDateTime startDate, LocalDateTime endDate);

    // Total quantity of stock added via STOCK_IN
    @Query("SELECT COALESCE(SUM(t.quantity), 0) FROM StockTransaction t WHERE t.type = 'STOCK_IN'")
    long sumTotalStockInQuantity();

    // Total quantity of stock issued via STOCK_OUT
    @Query("SELECT COALESCE(SUM(t.quantity), 0) FROM StockTransaction t WHERE t.type = 'STOCK_OUT'")
    long sumTotalStockOutQuantity();
}