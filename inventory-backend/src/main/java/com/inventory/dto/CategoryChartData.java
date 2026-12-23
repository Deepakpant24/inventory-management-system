package com.inventory.dto;

public class CategoryChartData {

    private String categoryName;
    private Long value;

    public CategoryChartData() {}

    public CategoryChartData(String categoryName, Long value) {
        this.categoryName = categoryName;
        this.value = value;
    }

    public String getCategoryName() { return categoryName; }
    public void setCategoryName(String categoryName) { this.categoryName = categoryName; }

    public Long getValue() { return value; }
    public void setValue(Long value) { this.value = value; }
}