package com.example.marketplace.service;

import com.example.marketplace.exception.BadRequestException;
import com.example.marketplace.exception.ResourceNotFoundException;
import com.example.marketplace.model.Category;
import com.example.marketplace.repository.CategoryRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class CategoryService {

    @Autowired
    private CategoryRepository categoryRepository;

    public List<Category> getAllCategories() {
        return categoryRepository.findAll();
    }

    public Category getCategoryById(Long id) {
        return categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found with ID: " + id));
    }

    public Category createCategory(Category category) {
        if (category.getName() == null || category.getName().trim().isEmpty()) {
            throw new BadRequestException("Category name cannot be empty");
        }
        if (categoryRepository.existsByNameIgnoreCase(category.getName())) {
            throw new BadRequestException("Category '" + category.getName() + "' already exists");
        }
        return categoryRepository.save(category);
    }

    public Category updateCategory(Long id, Category updatedCategory) {
        Category existing = getCategoryById(id);
        if (updatedCategory.getName() != null && !updatedCategory.getName().equalsIgnoreCase(existing.getName())) {
            if (categoryRepository.existsByNameIgnoreCase(updatedCategory.getName())) {
                throw new BadRequestException("Category '" + updatedCategory.getName() + "' already exists");
            }
            existing.setName(updatedCategory.getName());
        }
        if (updatedCategory.getDescription() != null) existing.setDescription(updatedCategory.getDescription());
        if (updatedCategory.getImageUrl() != null) existing.setImageUrl(updatedCategory.getImageUrl());
        return categoryRepository.save(existing);
    }

    public void deleteCategory(Long id) {
        if (!categoryRepository.existsById(id)) {
            throw new ResourceNotFoundException("Category not found with ID: " + id);
        }
        categoryRepository.deleteById(id);
    }
}
