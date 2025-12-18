package com.loan.dto;

import com.loan.entity.Customer;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CustomerDto {
    private Long id;
    private String name;
    private String phone;
    private BigDecimal annualIncome;
    private String creditGrade;
    private LocalDateTime createdAt;
    
    public static CustomerDto fromEntity(Customer customer) {
        if (customer == null) return null;
        return CustomerDto.builder()
                .id(customer.getId())
                .name(customer.getName())
                .phone(customer.getPhone())
                .annualIncome(customer.getAnnualIncome())
                .creditGrade(customer.getCreditGrade())
                .createdAt(customer.getCreatedAt())
                .build();
    }
    
    public Customer toEntity() {
        return Customer.builder()
                .id(this.id)
                .name(this.name)
                .phone(this.phone)
                .annualIncome(this.annualIncome)
                .creditGrade(this.creditGrade)
                .build();
    }
}

