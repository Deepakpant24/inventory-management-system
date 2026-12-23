package com.inventory.service;

import com.inventory.dto.StockRequest;
import com.inventory.dto.TransactionResponse;
import com.inventory.entity.Product;
import com.inventory.entity.StockTransaction;
import com.inventory.entity.TransactionType;
import com.inventory.entity.User;
import com.inventory.exception.BadRequestException;
import com.inventory.exception.ResourceNotFoundException;
import com.inventory.repository.ProductRepository;
import com.inventory.repository.StockTransactionRepository;
import com.inventory.repository.UserRepository;
import com.inventory.security.CustomUserDetails;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@Transactional
public class StockService {

    private final ProductRepository productRepository;
    private final StockTransactionRepository stockTransactionRepository;
    private final UserRepository userRepository;

    public StockService(ProductRepository productRepository,
                        StockTransactionRepository stockTransactionRepository,
                        UserRepository userRepository) {
        this.productRepository = productRepository;
        this.stockTransactionRepository = stockTransactionRepository;
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public List<TransactionResponse> getAllTransactions() {
        return stockTransactionRepository.findAllByOrderByTransactionDateDesc().stream()
                .map(TransactionResponse::fromEntity)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<TransactionResponse> getTransactionsByProduct(Long productId) {
        return stockTransactionRepository.findByProductIdOrderByTransactionDateDesc(productId).stream()
                .map(TransactionResponse::fromEntity)
                .collect(Collectors.toList());
    }

    public TransactionResponse stockIn(StockRequest request) {
        Product product = productRepository.findById(request.getProductId())
                .orElseThrow(() -> new ResourceNotFoundException("Product", "id", request.getProductId()));

        if (!Boolean.TRUE.equals(product.getActive())) {
            throw new BadRequestException("Cannot add stock to an inactive product");
        }

        int previousStock = product.getCurrentStock();
        int newStock = previousStock + request.getQuantity();

        product.setCurrentStock(newStock);
        productRepository.save(product);

        User currentUser = getCurrentAuthenticatedUser();

        StockTransaction transaction = new StockTransaction(
                product,
                TransactionType.STOCK_IN,
                request.getQuantity(),
                previousStock,
                newStock,
                request.getReference(),
                currentUser
        );

        StockTransaction saved = stockTransactionRepository.save(transaction);
        return TransactionResponse.fromEntity(saved);
    }

    public TransactionResponse stockOut(StockRequest request) {
        Product product = productRepository.findById(request.getProductId())
                .orElseThrow(() -> new ResourceNotFoundException("Product", "id", request.getProductId()));

        if (!Boolean.TRUE.equals(product.getActive())) {
            throw new BadRequestException("Cannot issue stock from an inactive product");
        }

        int previousStock = product.getCurrentStock();
        if (previousStock < request.getQuantity()) {
            throw new BadRequestException("Insufficient inventory. Requested: " + request.getQuantity() 
                    + ", Available: " + previousStock);
        }

        int newStock = previousStock - request.getQuantity();
        product.setCurrentStock(newStock);
        productRepository.save(product);

        User currentUser = getCurrentAuthenticatedUser();

        StockTransaction transaction = new StockTransaction(
                product,
                TransactionType.STOCK_OUT,
                request.getQuantity(),
                previousStock,
                newStock,
                request.getReference(),
                currentUser
        );

        StockTransaction saved = stockTransactionRepository.save(transaction);
        return TransactionResponse.fromEntity(saved);
    }

    public TransactionResponse adjustStock(StockRequest request) {
        Product product = productRepository.findById(request.getProductId())
                .orElseThrow(() -> new ResourceNotFoundException("Product", "id", request.getProductId()));

        if (!Boolean.TRUE.equals(product.getActive())) {
            throw new BadRequestException("Cannot adjust stock on an inactive product");
        }

        int previousStock = product.getCurrentStock();
        // For adjustment, quantity field is treated as the actual absolute new stock level
        int newStock = request.getQuantity(); 
        int netChange = newStock - previousStock;

        product.setCurrentStock(newStock);
        productRepository.save(product);

        User currentUser = getCurrentAuthenticatedUser();

        StockTransaction transaction = new StockTransaction(
                product,
                TransactionType.ADJUSTMENT,
                Math.abs(netChange),
                previousStock,
                newStock,
                request.getReference(),
                currentUser
        );

        StockTransaction saved = stockTransactionRepository.save(transaction);
        return TransactionResponse.fromEntity(saved);
    }

    private User getCurrentAuthenticatedUser() {
        Object principal = SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        if (principal instanceof CustomUserDetails) {
            String username = ((CustomUserDetails) principal).getUsername();
            return userRepository.findByUsername(username).orElse(null);
        }
        return null;
    }
}