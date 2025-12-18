package com.loan.event;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.loan.entity.Loan;
import com.loan.entity.LoanEvent;
import com.loan.repository.LoanEventRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class LoanEventPublisher {
    
    private final LoanEventRepository loanEventRepository;
    private final KafkaTemplate<String, String> kafkaTemplate;
    private final ObjectMapper objectMapper;
    
    private static final String TOPIC_PREFIX = "loan.events.";
    
    /**
     * 대출 이벤트를 Outbox 테이블에 저장하고 Kafka로 발행
     */
    @Transactional
    public void publishLoanEvent(Loan loan, LoanEventType eventType, String handler, String memo) {
        Map<String, Object> payload = buildPayload(loan, handler, memo);
        
        // Outbox 패턴: 이벤트를 DB에 먼저 저장 (트랜잭션 보장)
        LoanEvent event = LoanEvent.builder()
                .eventId(UUID.randomUUID())
                .aggregateType("loan")
                .aggregateId(loan.getId())
                .eventType(eventType.name())
                .payload(payload)
                .published(false)
                .build();
        
        loanEventRepository.save(event);
        log.info("Loan event saved to outbox: {} for loan {}", eventType.name(), loan.getId());
        
        // Kafka로 직접 발행 (선택적 - Debezium이 자동으로 처리할 수도 있음)
        try {
            String topic = TOPIC_PREFIX + eventType.name().toLowerCase();
            String message = objectMapper.writeValueAsString(payload);
            
            kafkaTemplate.send(topic, loan.getId().toString(), message)
                    .whenComplete((result, ex) -> {
                        if (ex == null) {
                            log.info("Event published to Kafka: topic={}, key={}", topic, loan.getId());
                            markEventAsPublished(event.getId());
                        } else {
                            log.error("Failed to publish event to Kafka: {}", ex.getMessage());
                        }
                    });
        } catch (JsonProcessingException e) {
            log.error("Failed to serialize event payload", e);
        }
    }
    
    /**
     * 이벤트 페이로드 생성
     */
    private Map<String, Object> buildPayload(Loan loan, String handler, String memo) {
        Map<String, Object> payload = new HashMap<>();
        
        // 대출 기본 정보
        payload.put("loanId", loan.getId());
        payload.put("consultationNumber", loan.getConsultationNumber());
        payload.put("status", loan.getStatus().name());
        payload.put("statusDescription", loan.getStatus().getDescription());
        
        // 고객 정보
        if (loan.getCustomer() != null) {
            Map<String, Object> customer = new HashMap<>();
            customer.put("id", loan.getCustomer().getId());
            customer.put("name", loan.getCustomer().getName());
            customer.put("phone", loan.getCustomer().getPhone());
            payload.put("customer", customer);
        }
        
        // 대출 상세 정보
        payload.put("productName", loan.getProductName());
        payload.put("loanAmount", loan.getLoanAmount());
        payload.put("interestRate", loan.getInterestRate());
        payload.put("loanPeriod", loan.getLoanPeriod());
        payload.put("repaymentMethod", loan.getRepaymentMethod());
        
        // 상태 관련 정보
        if (loan.getRejectionReason() != null) {
            payload.put("rejectionReason", loan.getRejectionReason());
        }
        if (loan.getOverdueDays() != null && loan.getOverdueDays() > 0) {
            payload.put("overdueDays", loan.getOverdueDays());
        }
        if (loan.getGraceReason() != null) {
            payload.put("graceReason", loan.getGraceReason());
        }
        
        // 처리 정보
        payload.put("handler", handler);
        payload.put("memo", memo);
        payload.put("timestamp", LocalDateTime.now().toString());
        
        return payload;
    }
    
    /**
     * 이벤트를 발행됨으로 표시
     */
    @Transactional
    public void markEventAsPublished(Long eventId) {
        loanEventRepository.markAsPublished(eventId);
    }
}

