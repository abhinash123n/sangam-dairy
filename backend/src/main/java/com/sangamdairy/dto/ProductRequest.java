package com.sangamdairy.dto;

import jakarta.validation.constraints.*;
import java.math.BigDecimal;

public record ProductRequest(
        @NotBlank @Size(max = 120) String name,
        @Size(max = 1000) String description,
        @NotBlank @Size(max = 60) String category,
        @NotNull @DecimalMin(value = "0.01") @Digits(integer = 8, fraction = 2) BigDecimal price,
        @NotBlank @Size(max = 30) String unit,
        @NotNull @Min(0) @Max(1000000) Integer stockQuantity,
        @Size(max = 500) String imageUrl,
        boolean active
) {
}