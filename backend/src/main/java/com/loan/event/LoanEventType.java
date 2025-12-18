package com.loan.event;

public enum LoanEventType {
    // 대출 신청 관련
    LOAN_APPLIED("대출 신청됨"),
    LOAN_RECEIVED("대출 접수됨"),
    
    // 승인 관련
    LOAN_APPROVED("대출 승인됨"),
    LOAN_REJECTED("대출 반려됨"),
    
    // 실행 관련
    LOAN_EXECUTED("대출 실행됨"),
    
    // 연체 관련
    LOAN_OVERDUE("대출 연체됨"),
    LOAN_OVERDUE_UPDATED("연체 정보 업데이트"),
    
    // 유예 관련
    GRACE_REQUESTED("유예 요청됨"),
    GRACE_APPROVED("유예 승인됨"),
    GRACE_REJECTED("유예 거절됨"),
    
    // 추심 관련
    LOAN_COLLECTED("추심 등록됨"),
    LOAN_COMPLETED("대출 완료됨");
    
    private final String description;
    
    LoanEventType(String description) {
        this.description = description;
    }
    
    public String getDescription() {
        return description;
    }
}

