package com.loan.entity;

import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "loans")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Loan {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "customer_id")
    private Customer customer;
    
    @Column(name = "consultation_number", length = 50)
    private String consultationNumber;
    
    @Column(name = "product_name", length = 100)
    private String productName;
    
    @Column(length = 100)
    private String department;
    
    @Column(name = "loan_amount", precision = 15, scale = 2)
    private BigDecimal loanAmount;
    
    @Column(name = "interest_rate", precision = 5, scale = 2)
    private BigDecimal interestRate;
    
    @Column(name = "loan_period")
    private Integer loanPeriod;
    
    @Column(name = "loan_start_date")
    private LocalDate loanStartDate;
    
    @Column(name = "loan_end_date")
    private LocalDate loanEndDate;
    
    @Column(name = "repayment_method", length = 50)
    private String repaymentMethod;
    
    @Column(name = "collateral_type", length = 50)
    private String collateralType;
    
    @Column(name = "collateral_amount", precision = 15, scale = 2)
    private BigDecimal collateralAmount;
    
    @Column(name = "account_number", length = 50)
    private String accountNumber;
    
    @Column(name = "approval_authority", length = 50)
    private String approvalAuthority;
    
    @Enumerated(EnumType.STRING)
    @Column(length = 30)
    @Builder.Default
    private LoanStatus status = LoanStatus.APPLIED;
    
    @Column(name = "rejection_reason", columnDefinition = "TEXT")
    private String rejectionReason;
    
    @Column(name = "overdue_days")
    @Builder.Default
    private Integer overdueDays = 0;
    
    @Column(name = "grace_requested")
    @Builder.Default
    private Boolean graceRequested = false;
    
    @Column(name = "grace_reason", columnDefinition = "TEXT")
    private String graceReason;
    
    @Column(name = "executed_at")
    private LocalDateTime executedAt;
    
    @Column(name = "created_at")
    private LocalDateTime createdAt;
    
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
    
    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();
    }
    
    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }
}

