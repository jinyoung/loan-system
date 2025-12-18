package com.loan.dto;

import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDate;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class LoanRequestDto {
    // Customer Info
    private String customerName;
    private String customerPhone;
    private BigDecimal annualIncome;
    private String creditGrade;
    
    // Loan Info
    private String consultationNumber;
    private String productName;
    private String department;
    private BigDecimal loanAmount;
    private BigDecimal interestRate;
    private Integer loanPeriod;
    private LocalDate loanStartDate;
    private LocalDate loanEndDate;
    private String repaymentMethod;
    private String collateralType;
    private BigDecimal collateralAmount;
    private String accountNumber;
    private String approvalAuthority;
    
    // Action Info
    private String handler;
    private String memo;
    private String rejectionReason;
    private String graceReason;
}

