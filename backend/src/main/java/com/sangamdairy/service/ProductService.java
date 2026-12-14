package com.sangamdairy.service;

import com.sangamdairy.dto.ProductRequest;
import com.sangamdairy.entity.Product;
import com.sangamdairy.repository.ProductRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class ProductService {

    private final ProductRepository productRepository;

    public ProductService(ProductRepository productRepository) {
        this.productRepository = productRepository;
    }

    @Transactional(readOnly = true)
    public List<Product> publicProducts() {
        return productRepository.findAllByActiveTrueOrderByNameAsc();
    }

    @Transactional(readOnly = true)
    public List<Product> allProducts() {
        return productRepository.findAllByOrderByCreatedAtDesc();
    }

    @Transactional
    public Product create(ProductRequest request) {
        Product product = new Product();
        product.update(clean(request.name()), clean(request.description()), clean(request.category()),
                request.price(), clean(request.unit()), request.stockQuantity(),
                clean(request.imageUrl()), request.active());
        return productRepository.save(product);
    }

    @Transactional
    public Product update(Long id, ProductRequest request) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Product not found"));
        product.update(clean(request.name()), clean(request.description()), clean(request.category()),
                request.price(), clean(request.unit()), request.stockQuantity(),
                clean(request.imageUrl()), request.active());
        return productRepository.save(product);
    }

    @Transactional
    public void delete(Long id) {
        if (!productRepository.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Product not found");
        }
        productRepository.deleteById(id);
    }

    private String clean(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }
}