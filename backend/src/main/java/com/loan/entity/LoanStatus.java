package com.loan.entity;

public enum LoanStatus {
    APPLIED("신청"),
    RECEIVED("접수"),
    APPROVED("승인"),
    REJECTED("반려"),
    EXECUTED("실행"),
    OVERDUE("연체"),
    GRACE_REQUESTED("유예요청"),
    GRACE_APPROVED("유예승인"),
    COLLECTED("추심"),
    COMPLETED("완료");
    
    private final String description;
    
    LoanStatus(String description) {
        this.description = description;
    }
    
    public String getDescription() {
        return description;
    }
}

