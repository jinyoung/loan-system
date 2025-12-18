package com.loan.dto;

import com.loan.entity.Loan;
import com.loan.entity.LoanStatus;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class LoanResponseDto {
    private Long id;
    private CustomerDto customer;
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
    private LoanStatus status;
    private String statusDescription;
    private String rejectionReason;
    private Integer overdueDays;
    private Boolean graceRequested;
    private String graceReason;
    private LocalDateTime executedAt;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    
    public static LoanResponseDto fromEntity(Loan loan) {
        return LoanResponseDto.builder()
                .id(loan.getId())
                .customer(CustomerDto.fromEntity(loan.getCustomer()))
                .consultationNumber(loan.getConsultationNumber())
                .productName(loan.getProductName())
                .department(loan.getDepartment())
                .loanAmount(loan.getLoanAmount())
                .interestRate(loan.getInterestRate())
                .loanPeriod(loan.getLoanPeriod())
                .loanStartDate(loan.getLoanStartDate())
                .loanEndDate(loan.getLoanEndDate())
                .repaymentMethod(loan.getRepaymentMethod())
                .collateralType(loan.getCollateralType())
                .collateralAmount(loan.getCollateralAmount())
                .accountNumber(loan.getAccountNumber())
                .approvalAuthority(loan.getApprovalAuthority())
                .status(loan.getStatus())
                .statusDescription(loan.getStatus().getDescription())
                .rejectionReason(loan.getRejectionReason())
                .overdueDays(loan.getOverdueDays())
                .graceRequested(loan.getGraceRequested())
                .graceReason(loan.getGraceReason())
                .executedAt(loan.getExecutedAt())
                .createdAt(loan.getCreatedAt())
                .updatedAt(loan.getUpdatedAt())
                .build();
    }
}

