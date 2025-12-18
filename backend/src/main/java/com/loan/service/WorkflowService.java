package com.loan.service;

import com.loan.dto.WorkflowHistoryDto;
import com.loan.repository.WorkflowHistoryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class WorkflowService {
    
    private final WorkflowHistoryRepository workflowHistoryRepository;
    
    public List<WorkflowHistoryDto> getWorkflowHistory(Long loanId) {
        return workflowHistoryRepository.findByLoanIdOrderByCreatedAtAsc(loanId).stream()
                .map(WorkflowHistoryDto::fromEntity)
                .collect(Collectors.toList());
    }
    
    public List<WorkflowHistoryDto> getWorkflowHistoryDesc(Long loanId) {
        return workflowHistoryRepository.findByLoanIdOrderByCreatedAtDesc(loanId).stream()
                .map(WorkflowHistoryDto::fromEntity)
                .collect(Collectors.toList());
    }
}

