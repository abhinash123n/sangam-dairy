package com.sangamdairy.controller;

import com.sangamdairy.dto.ProductRequest;
import com.sangamdairy.entity.Product;
import com.sangamdairy.service.ProductImageStorageService;
import com.sangamdairy.service.ProductService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;

@RestController
public class ProductController {

    private final ProductService productService;
    private final ProductImageStorageService imageStorageService;

    public ProductController(ProductService productService, ProductImageStorageService imageStorageService) {
        this.productService = productService;
        this.imageStorageService = imageStorageService;
    }

    @GetMapping("/api/products")
    public List<Product> publicProducts() {
        return productService.publicProducts();
    }

    @GetMapping("/api/admin/products")
    public List<Product> allProducts() {
        return productService.allProducts();
    }

    @PostMapping("/api/admin/products")
    public ResponseEntity<Product> create(@Valid @RequestBody ProductRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(productService.create(request));
    }

    @PutMapping("/api/admin/products/{id}")
    public Product update(@PathVariable Long id, @Valid @RequestBody ProductRequest request) {
        return productService.update(id, request);
    }

    @DeleteMapping("/api/admin/products/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        productService.delete(id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping(value = "/api/admin/products/upload-image", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public Map<String, String> uploadImage(@RequestParam("file") MultipartFile file) {
        return Map.of("imageUrl", imageStorageService.store(file));
    }
}