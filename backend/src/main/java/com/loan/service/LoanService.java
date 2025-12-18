package com.loan.service;

import com.loan.dto.*;
import com.loan.entity.*;
import com.loan.event.LoanEventPublisher;
import com.loan.event.LoanEventType;
import com.loan.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
@Slf4j
public class LoanService {
    
    private final LoanRepository loanRepository;
    private final CustomerRepository customerRepository;
    private final WorkflowHistoryRepository workflowHistoryRepository;
    private final LoanEventPublisher eventPublisher;
    
    // 대출 신청
    public LoanResponseDto applyLoan(LoanRequestDto request) {
        // 고객 생성 또는 조회
        Customer customer = customerRepository.findByPhone(request.getCustomerPhone())
                .orElseGet(() -> customerRepository.save(Customer.builder()
                        .name(request.getCustomerName())
                        .phone(request.getCustomerPhone())
                        .annualIncome(request.getAnnualIncome())
                        .creditGrade(request.getCreditGrade())
                        .build()));
        
        // 대출 생성
        Loan loan = Loan.builder()
                .customer(customer)
                .consultationNumber(generateConsultationNumber())
                .productName(request.getProductName())
                .department(request.getDepartment())
                .loanAmount(request.getLoanAmount())
                .interestRate(request.getInterestRate())
                .loanPeriod(request.getLoanPeriod())
                .loanStartDate(request.getLoanStartDate())
                .loanEndDate(request.getLoanEndDate())
                .repaymentMethod(request.getRepaymentMethod())
                .collateralType(request.getCollateralType())
                .collateralAmount(request.getCollateralAmount())
                .status(LoanStatus.APPLIED)
                .build();
        
        loan = loanRepository.save(loan);
        
        // 워크플로우 이력 저장
        saveWorkflowHistory(loan, "대출신청", "신청", request.getHandler(), request.getMemo());
        
        // 이벤트 발행
        publishEvent(loan, LoanEventType.LOAN_APPLIED, request.getHandler(), request.getMemo());
        
        return LoanResponseDto.fromEntity(loan);
    }
    
    // 대출 접수
    public LoanResponseDto receiveLoan(Long loanId, LoanRequestDto request) {
        Loan loan = findLoanById(loanId);
        loan.setStatus(LoanStatus.RECEIVED);
        loan = loanRepository.save(loan);
        
        saveWorkflowHistory(loan, "접수", "접수처리", request.getHandler(), request.getMemo());
        
        // 이벤트 발행
        publishEvent(loan, LoanEventType.LOAN_RECEIVED, request.getHandler(), request.getMemo());
        
        return LoanResponseDto.fromEntity(loan);
    }
    
    // 대출 승인
    public LoanResponseDto approveLoan(Long loanId, LoanRequestDto request) {
        Loan loan = findLoanById(loanId);
        loan.setStatus(LoanStatus.APPROVED);
        loan.setApprovalAuthority(request.getApprovalAuthority());
        loan = loanRepository.save(loan);
        
        saveWorkflowHistory(loan, "대출승인", "승인", request.getHandler(), request.getMemo());
        
        // 이벤트 발행
        publishEvent(loan, LoanEventType.LOAN_APPROVED, request.getHandler(), request.getMemo());
        
        return LoanResponseDto.fromEntity(loan);
    }
    
    // 대출 반려
    public LoanResponseDto rejectLoan(Long loanId, LoanRequestDto request) {
        Loan loan = findLoanById(loanId);
        loan.setStatus(LoanStatus.REJECTED);
        loan.setRejectionReason(request.getRejectionReason());
        loan = loanRepository.save(loan);
        
        saveWorkflowHistory(loan, "대출승인", "반려", request.getHandler(), request.getRejectionReason());
        
        // 이벤트 발행
        publishEvent(loan, LoanEventType.LOAN_REJECTED, request.getHandler(), request.getRejectionReason());
        
        return LoanResponseDto.fromEntity(loan);
    }
    
    // 대출 실행
    public LoanResponseDto executeLoan(Long loanId, LoanRequestDto request) {
        Loan loan = findLoanById(loanId);
        loan.setStatus(LoanStatus.EXECUTED);
        loan.setAccountNumber(request.getAccountNumber());
        loan.setExecutedAt(LocalDateTime.now());
        loan = loanRepository.save(loan);
        
        saveWorkflowHistory(loan, "대출실행", "실행", request.getHandler(), request.getMemo());
        
        // 이벤트 발행
        publishEvent(loan, LoanEventType.LOAN_EXECUTED, request.getHandler(), request.getMemo());
        
        return LoanResponseDto.fromEntity(loan);
    }
    
    // 연체 처리
    public LoanResponseDto markAsOverdue(Long loanId, int overdueDays, String handler, String memo) {
        Loan loan = findLoanById(loanId);
        loan.setStatus(LoanStatus.OVERDUE);
        loan.setOverdueDays(overdueDays);
        loan = loanRepository.save(loan);
        
        saveWorkflowHistory(loan, "연체확인", "연체등록", handler, memo);
        
        // 이벤트 발행
        publishEvent(loan, LoanEventType.LOAN_OVERDUE, handler, memo);
        
        return LoanResponseDto.fromEntity(loan);
    }
    
    // 유예 요청
    public LoanResponseDto requestGrace(Long loanId, LoanRequestDto request) {
        Loan loan = findLoanById(loanId);
        loan.setStatus(LoanStatus.GRACE_REQUESTED);
        loan.setGraceRequested(true);
        loan.setGraceReason(request.getGraceReason());
        loan = loanRepository.save(loan);
        
        saveWorkflowHistory(loan, "유예요청", "요청", request.getHandler(), request.getGraceReason());
        
        // 이벤트 발행
        publishEvent(loan, LoanEventType.GRACE_REQUESTED, request.getHandler(), request.getGraceReason());
        
        return LoanResponseDto.fromEntity(loan);
    }
    
    // 유예 승인
    public LoanResponseDto approveGrace(Long loanId, LoanRequestDto request) {
        Loan loan = findLoanById(loanId);
        loan.setStatus(LoanStatus.GRACE_APPROVED);
        loan = loanRepository.save(loan);
        
        saveWorkflowHistory(loan, "유예요청처리", "승인", request.getHandler(), request.getMemo());
        
        // 이벤트 발행
        publishEvent(loan, LoanEventType.GRACE_APPROVED, request.getHandler(), request.getMemo());
        
        return LoanResponseDto.fromEntity(loan);
    }
    
    // 유예 거절 (연체 상태로 복귀)
    public LoanResponseDto rejectGrace(Long loanId, LoanRequestDto request) {
        Loan loan = findLoanById(loanId);
        loan.setStatus(LoanStatus.OVERDUE);
        loan.setGraceRequested(false);
        loan = loanRepository.save(loan);
        
        saveWorkflowHistory(loan, "유예요청처리", "거절", request.getHandler(), request.getMemo());
        
        // 이벤트 발행
        publishEvent(loan, LoanEventType.GRACE_REJECTED, request.getHandler(), request.getMemo());
        
        return LoanResponseDto.fromEntity(loan);
    }
    
    // 추심 처리
    public LoanResponseDto markAsCollected(Long loanId, LoanRequestDto request) {
        Loan loan = findLoanById(loanId);
        loan.setStatus(LoanStatus.COLLECTED);
        loan = loanRepository.save(loan);
        
        saveWorkflowHistory(loan, "추심", "추심등록", request.getHandler(), request.getMemo());
        
        // 이벤트 발행
        publishEvent(loan, LoanEventType.LOAN_COLLECTED, request.getHandler(), request.getMemo());
        
        return LoanResponseDto.fromEntity(loan);
    }
    
    // 대출 완료
    public LoanResponseDto completeLoan(Long loanId, LoanRequestDto request) {
        Loan loan = findLoanById(loanId);
        loan.setStatus(LoanStatus.COMPLETED);
        loan = loanRepository.save(loan);
        
        saveWorkflowHistory(loan, "추심", "완료", request.getHandler(), request.getMemo());
        
        // 이벤트 발행
        publishEvent(loan, LoanEventType.LOAN_COMPLETED, request.getHandler(), request.getMemo());
        
        return LoanResponseDto.fromEntity(loan);
    }
    
    // 조회 메서드들
    @Transactional(readOnly = true)
    public LoanResponseDto getLoanById(Long id) {
        return LoanResponseDto.fromEntity(findLoanById(id));
    }
    
    @Transactional(readOnly = true)
    public List<LoanResponseDto> getAllLoans() {
        return loanRepository.findAll().stream()
                .map(LoanResponseDto::fromEntity)
                .collect(Collectors.toList());
    }
    
    @Transactional(readOnly = true)
    public List<LoanResponseDto> getLoansByStatus(LoanStatus status) {
        return loanRepository.findByStatusOrderByCreatedAtDesc(status).stream()
                .map(LoanResponseDto::fromEntity)
                .collect(Collectors.toList());
    }
    
    @Transactional(readOnly = true)
    public List<LoanResponseDto> getOverdueLoans() {
        return loanRepository.findOverdueLoans().stream()
                .map(LoanResponseDto::fromEntity)
                .collect(Collectors.toList());
    }
    
    @Transactional(readOnly = true)
    public List<LoanResponseDto> getGraceRequestedLoans() {
        return loanRepository.findGraceRequestedLoans().stream()
                .map(LoanResponseDto::fromEntity)
                .collect(Collectors.toList());
    }
    
    @Transactional(readOnly = true)
    public List<LoanResponseDto> getCollectionLoans() {
        return loanRepository.findCollectionLoans().stream()
                .map(LoanResponseDto::fromEntity)
                .collect(Collectors.toList());
    }
    
    @Transactional(readOnly = true)
    public DashboardStatsDto getDashboardStats() {
        return DashboardStatsDto.builder()
                .totalLoans(loanRepository.count())
                .appliedCount(loanRepository.countByStatus(LoanStatus.APPLIED))
                .receivedCount(loanRepository.countByStatus(LoanStatus.RECEIVED))
                .approvedCount(loanRepository.countByStatus(LoanStatus.APPROVED))
                .rejectedCount(loanRepository.countByStatus(LoanStatus.REJECTED))
                .executedCount(loanRepository.countByStatus(LoanStatus.EXECUTED))
                .overdueCount(loanRepository.countByStatus(LoanStatus.OVERDUE))
                .graceRequestedCount(loanRepository.countByStatus(LoanStatus.GRACE_REQUESTED))
                .collectedCount(loanRepository.countByStatus(LoanStatus.COLLECTED))
                .build();
    }
    
    // Helper methods
    private Loan findLoanById(Long id) {
        return loanRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("대출 정보를 찾을 수 없습니다: " + id));
    }
    
    private void saveWorkflowHistory(Loan loan, String step, String action, String handler, String memo) {
        WorkflowHistory history = WorkflowHistory.builder()
                .loan(loan)
                .step(step)
                .action(action)
                .handler(handler)
                .memo(memo)
                .build();
        workflowHistoryRepository.save(history);
    }
    
    private void publishEvent(Loan loan, LoanEventType eventType, String handler, String memo) {
        try {
            eventPublisher.publishLoanEvent(loan, eventType, handler, memo);
            log.info("Event published: {} for loan {}", eventType, loan.getId());
        } catch (Exception e) {
            log.error("Failed to publish event: {} for loan {}", eventType, loan.getId(), e);
            // 이벤트 발행 실패해도 메인 트랜잭션은 계속 진행 (Outbox 테이블에는 저장됨)
        }
    }
    
    private String generateConsultationNumber() {
        return "CNS" + System.currentTimeMillis();
    }
}
