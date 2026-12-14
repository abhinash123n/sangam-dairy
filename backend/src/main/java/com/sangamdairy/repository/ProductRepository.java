package com.sangamdairy.repository;

import com.sangamdairy.entity.Product;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ProductRepository extends JpaRepository<Product, Long> {
    List<Product> findAllByActiveTrueOrderByNameAsc();
    List<Product> findAllByOrderByCreatedAtDesc();
}