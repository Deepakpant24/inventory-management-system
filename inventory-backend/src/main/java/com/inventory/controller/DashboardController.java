package com.inventory.controller;

import com.inventory.dto.CategoryChartData;
import com.inventory.dto.DashboardSummary;
import com.inventory.service.DashboardService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {

    private final DashboardService dashboardService;

    public DashboardController(DashboardService dashboardService) {
        this.dashboardService = dashboardService;
    }

    @GetMapping("/summary")
    public ResponseEntity<DashboardSummary> getSummary() {
        return ResponseEntity.ok(dashboardService.getDashboardSummary());
    }

    @GetMapping("/charts/category-stock")
    public ResponseEntity<List<CategoryChartData>> getCategoryStockChart() {
        return ResponseEntity.ok(dashboardService.getCategoryStockData());
    }

    @GetMapping("/charts/category-products")
    public ResponseEntity<List<CategoryChartData>> getCategoryProductsChart() {
        return ResponseEntity.ok(dashboardService.getCategoryProductCountData());
    }
}