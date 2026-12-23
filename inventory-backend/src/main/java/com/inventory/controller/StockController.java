package com.inventory.controller;

import com.inventory.dto.StockRequest;
import com.inventory.dto.TransactionResponse;
import com.inventory.service.StockService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
public class StockController {

    private final StockService stockService;

    public StockController(StockService stockService) {
        this.stockService = stockService;
    }

    @PostMapping("/stock/in")
    public ResponseEntity<TransactionResponse> stockIn(@Valid @RequestBody StockRequest request) {
        return ResponseEntity.ok(stockService.stockIn(request));
    }

    @PostMapping("/stock/out")
    public ResponseEntity<TransactionResponse> stockOut(@Valid @RequestBody StockRequest request) {
        return ResponseEntity.ok(stockService.stockOut(request));
    }

    @PostMapping("/stock/adjust")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<TransactionResponse> adjustStock(@Valid @RequestBody StockRequest request) {
        return ResponseEntity.ok(stockService.adjustStock(request));
    }

    @GetMapping("/transactions")
    public ResponseEntity<List<TransactionResponse>> getAllTransactions() {
        return ResponseEntity.ok(stockService.getAllTransactions());
    }

    @GetMapping("/transactions/product/{productId}")
    public ResponseEntity<List<TransactionResponse>> getTransactionsByProduct(@PathVariable Long productId) {
        return ResponseEntity.ok(stockService.getTransactionsByProduct(productId));
    }
}