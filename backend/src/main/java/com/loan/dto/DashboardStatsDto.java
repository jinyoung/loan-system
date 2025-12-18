package com.loan.dto;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DashboardStatsDto {
    private long totalLoans;
    private long appliedCount;
    private long receivedCount;
    private long approvedCount;
    private long rejectedCount;
    private long executedCount;
    private long overdueCount;
    private long graceRequestedCount;
    private long collectedCount;
}

