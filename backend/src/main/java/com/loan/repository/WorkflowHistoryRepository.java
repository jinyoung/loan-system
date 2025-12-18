package com.loan.repository;

import com.loan.entity.WorkflowHistory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface WorkflowHistoryRepository extends JpaRepository<WorkflowHistory, Long> {
    
    List<WorkflowHistory> findByLoanIdOrderByCreatedAtDesc(Long loanId);
    
    List<WorkflowHistory> findByLoanIdOrderByCreatedAtAsc(Long loanId);
}

