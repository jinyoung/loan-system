package com.loan.controller;

import com.loan.dto.*;
import com.loan.entity.LoanStatus;
import com.loan.service.LoanService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/loans")
@RequiredArgsConstructor
public class LoanController {
    
    private final LoanService loanService;
    
    // 대출 신청
    @PostMapping("/apply")
    public ResponseEntity<LoanResponseDto> applyLoan(@RequestBody LoanRequestDto request) {
        return ResponseEntity.ok(loanService.applyLoan(request));
    }
    
    // 대출 접수
    @PostMapping("/{id}/receive")
    public ResponseEntity<LoanResponseDto> receiveLoan(
            @PathVariable Long id,
            @RequestBody LoanRequestDto request) {
        return ResponseEntity.ok(loanService.receiveLoan(id, request));
    }
    
    // 대출 승인
    @PostMapping("/{id}/approve")
    public ResponseEntity<LoanResponseDto> approveLoan(
            @PathVariable Long id,
            @RequestBody LoanRequestDto request) {
        return ResponseEntity.ok(loanService.approveLoan(id, request));
    }
    
    // 대출 반려
    @PostMapping("/{id}/reject")
    public ResponseEntity<LoanResponseDto> rejectLoan(
            @PathVariable Long id,
            @RequestBody LoanRequestDto request) {
        return ResponseEntity.ok(loanService.rejectLoan(id, request));
    }
    
    // 대출 실행
    @PostMapping("/{id}/execute")
    public ResponseEntity<LoanResponseDto> executeLoan(
            @PathVariable Long id,
            @RequestBody LoanRequestDto request) {
        return ResponseEntity.ok(loanService.executeLoan(id, request));
    }
    
    // 연체 등록
    @PostMapping("/{id}/overdue")
    public ResponseEntity<LoanResponseDto> markAsOverdue(
            @PathVariable Long id,
            @RequestParam int overdueDays,
            @RequestParam(required = false) String handler,
            @RequestParam(required = false) String memo) {
        return ResponseEntity.ok(loanService.markAsOverdue(id, overdueDays, handler, memo));
    }
    
    // 유예 요청
    @PostMapping("/{id}/grace/request")
    public ResponseEntity<LoanResponseDto> requestGrace(
            @PathVariable Long id,
            @RequestBody LoanRequestDto request) {
        return ResponseEntity.ok(loanService.requestGrace(id, request));
    }
    
    // 유예 승인
    @PostMapping("/{id}/grace/approve")
    public ResponseEntity<LoanResponseDto> approveGrace(
            @PathVariable Long id,
            @RequestBody LoanRequestDto request) {
        return ResponseEntity.ok(loanService.approveGrace(id, request));
    }
    
    // 유예 거절
    @PostMapping("/{id}/grace/reject")
    public ResponseEntity<LoanResponseDto> rejectGrace(
            @PathVariable Long id,
            @RequestBody LoanRequestDto request) {
        return ResponseEntity.ok(loanService.rejectGrace(id, request));
    }
    
    // 추심 등록
    @PostMapping("/{id}/collect")
    public ResponseEntity<LoanResponseDto> markAsCollected(
            @PathVariable Long id,
            @RequestBody LoanRequestDto request) {
        return ResponseEntity.ok(loanService.markAsCollected(id, request));
    }
    
    // 대출 완료
    @PostMapping("/{id}/complete")
    public ResponseEntity<LoanResponseDto> completeLoan(
            @PathVariable Long id,
            @RequestBody LoanRequestDto request) {
        return ResponseEntity.ok(loanService.completeLoan(id, request));
    }
    
    // 전체 대출 목록
    @GetMapping
    public ResponseEntity<List<LoanResponseDto>> getAllLoans() {
        return ResponseEntity.ok(loanService.getAllLoans());
    }
    
    // 대출 상세 조회
    @GetMapping("/{id}")
    public ResponseEntity<LoanResponseDto> getLoanById(@PathVariable Long id) {
        return ResponseEntity.ok(loanService.getLoanById(id));
    }
    
    // 상태별 대출 목록
    @GetMapping("/status/{status}")
    public ResponseEntity<List<LoanResponseDto>> getLoansByStatus(@PathVariable LoanStatus status) {
        return ResponseEntity.ok(loanService.getLoansByStatus(status));
    }
    
    // 신청 대기 목록
    @GetMapping("/applied")
    public ResponseEntity<List<LoanResponseDto>> getAppliedLoans() {
        return ResponseEntity.ok(loanService.getLoansByStatus(LoanStatus.APPLIED));
    }
    
    // 접수된 대출 목록
    @GetMapping("/received")
    public ResponseEntity<List<LoanResponseDto>> getReceivedLoans() {
        return ResponseEntity.ok(loanService.getLoansByStatus(LoanStatus.RECEIVED));
    }
    
    // 승인된 대출 목록
    @GetMapping("/approved")
    public ResponseEntity<List<LoanResponseDto>> getApprovedLoans() {
        return ResponseEntity.ok(loanService.getLoansByStatus(LoanStatus.APPROVED));
    }
    
    // 반려된 대출 목록
    @GetMapping("/rejected")
    public ResponseEntity<List<LoanResponseDto>> getRejectedLoans() {
        return ResponseEntity.ok(loanService.getLoansByStatus(LoanStatus.REJECTED));
    }
    
    // 실행된 대출 목록
    @GetMapping("/executed")
    public ResponseEntity<List<LoanResponseDto>> getExecutedLoans() {
        return ResponseEntity.ok(loanService.getLoansByStatus(LoanStatus.EXECUTED));
    }
    
    // 연체 대출 목록
    @GetMapping("/overdue")
    public ResponseEntity<List<LoanResponseDto>> getOverdueLoans() {
        return ResponseEntity.ok(loanService.getOverdueLoans());
    }
    
    // 유예 요청 목록
    @GetMapping("/grace-requested")
    public ResponseEntity<List<LoanResponseDto>> getGraceRequestedLoans() {
        return ResponseEntity.ok(loanService.getGraceRequestedLoans());
    }
    
    // 추심 목록
    @GetMapping("/collected")
    public ResponseEntity<List<LoanResponseDto>> getCollectionLoans() {
        return ResponseEntity.ok(loanService.getCollectionLoans());
    }
    
    // 대시보드 통계
    @GetMapping("/stats")
    public ResponseEntity<DashboardStatsDto> getDashboardStats() {
        return ResponseEntity.ok(loanService.getDashboardStats());
    }
}

