package com.loan.dto;

import com.loan.entity.WorkflowHistory;
import lombok.*;
import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class WorkflowHistoryDto {
    private Long id;
    private Long loanId;
    private String step;
    private String action;
    private String handler;
    private String memo;
    private LocalDateTime createdAt;
    
    public static WorkflowHistoryDto fromEntity(WorkflowHistory history) {
        return WorkflowHistoryDto.builder()
                .id(history.getId())
                .loanId(history.getLoan().getId())
                .step(history.getStep())
                .action(history.getAction())
                .handler(history.getHandler())
                .memo(history.getMemo())
                .createdAt(history.getCreatedAt())
                .build();
    }
}

