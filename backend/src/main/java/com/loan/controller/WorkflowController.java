package com.loan.controller;

import com.loan.dto.WorkflowHistoryDto;
import com.loan.service.WorkflowService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/workflow")
@RequiredArgsConstructor
public class WorkflowController {
    
    private final WorkflowService workflowService;
    
    @GetMapping("/loan/{loanId}")
    public ResponseEntity<List<WorkflowHistoryDto>> getWorkflowHistory(@PathVariable Long loanId) {
        return ResponseEntity.ok(workflowService.getWorkflowHistory(loanId));
    }
    
    @GetMapping("/loan/{loanId}/desc")
    public ResponseEntity<List<WorkflowHistoryDto>> getWorkflowHistoryDesc(@PathVariable Long loanId) {
        return ResponseEntity.ok(workflowService.getWorkflowHistoryDesc(loanId));
    }
}

