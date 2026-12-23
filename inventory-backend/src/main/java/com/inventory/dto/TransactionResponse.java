package com.inventory.dto;

import com.inventory.entity.StockTransaction;
import java.time.LocalDateTime;

public class TransactionResponse {

    private Long id;
    private Long productId;
    private String productName;
    private String productSku;
    private String type;
    private Integer quantity;
    private Integer previousStock;
    private Integer newStock;
    private String reference;
    private String username;
    private LocalDateTime transactionDate;

    public TransactionResponse() {}

    public static TransactionResponse fromEntity(StockTransaction transaction) {
        TransactionResponse r = new TransactionResponse();
        r.setId(transaction.getId());
        r.setProductId(transaction.getProduct().getId());
        r.setProductName(transaction.getProduct().getName());
        r.setProductSku(transaction.getProduct().getSku());
        r.setType(transaction.getType().name());
        r.setQuantity(transaction.getQuantity());
        r.setPreviousStock(transaction.getPreviousStock());
        r.setNewStock(transaction.getNewStock());
        r.setReference(transaction.getReference());
        if (transaction.getUser() != null) {
            r.setUsername(transaction.getUser().getUsername());
        } else {
            r.setUsername("System");
        }
        r.setTransactionDate(transaction.getTransactionDate());
        return r;
    }

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getProductId() { return productId; }
    public void setProductId(Long productId) { this.productId = productId; }

    public String getProductName() { return productName; }
    public void setProductName(String productName) { this.productName = productName; }

    public String getProductSku() { return productSku; }
    public void setProductSku(String productSku) { this.productSku = productSku; }

    public String getType() { return type; }
    public void setType(String type) { this.type = type; }

    public Integer getQuantity() { return quantity; }
    public void setQuantity(Integer quantity) { this.quantity = quantity; }

    public Integer getPreviousStock() { return previousStock; }
    public void setPreviousStock(Integer previousStock) { this.previousStock = previousStock; }

    public Integer getNewStock() { return newStock; }
    public void setNewStock(Integer newStock) { this.newStock = newStock; }

    public String getReference() { return reference; }
    public void setReference(String reference) { this.reference = reference; }

    public String getUsername() { return username; }
    public void setUsername(String username) { this.username = username; }

    public LocalDateTime getTransactionDate() { return transactionDate; }
    public void setTransactionDate(LocalDateTime transactionDate) { this.transactionDate = transactionDate; }
}