package com.loan.event;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.loan.config.KafkaConfig;
import com.loan.entity.Loan;
import com.loan.entity.LoanEvent;
import com.loan.repository.LoanEventRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.apache.kafka.clients.producer.ProducerRecord;
import org.apache.kafka.common.header.internals.RecordHeader;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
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
    
    /**
     * 대출 이벤트를 Outbox 테이블에 저장하고 Kafka로 발행
     * 모든 이벤트는 단일 토픽(loan.events)으로 발행되며,
     * 이벤트 타입은 Kafka 헤더(type)와 JSON 페이로드(type)에 포함됨
     */
    @Transactional
    public void publishLoanEvent(Loan loan, LoanEventType eventType, String handler, String memo) {
        Map<String, Object> payload = buildPayload(loan, eventType, handler, memo);
        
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
        
        // Kafka로 발행 (단일 토픽, 헤더에 이벤트 타입 포함)
        try {
            String message = objectMapper.writeValueAsString(payload);
            
            // ProducerRecord를 사용하여 헤더 추가
            ProducerRecord<String, String> record = new ProducerRecord<>(
                    KafkaConfig.LOAN_EVENTS_TOPIC,
                    null,  // partition
                    loan.getId().toString(),  // key
                    message  // value
            );
            
            // 헤더 추가 (type으로 변경)
            record.headers()
                    .add(new RecordHeader("type", eventType.name().getBytes(StandardCharsets.UTF_8)))
                    .add(new RecordHeader("eventId", event.getEventId().toString().getBytes(StandardCharsets.UTF_8)))
                    .add(new RecordHeader("aggregateType", "loan".getBytes(StandardCharsets.UTF_8)))
                    .add(new RecordHeader("aggregateId", loan.getId().toString().getBytes(StandardCharsets.UTF_8)))
                    .add(new RecordHeader("timestamp", LocalDateTime.now().toString().getBytes(StandardCharsets.UTF_8)));
            
            kafkaTemplate.send(record)
                    .whenComplete((result, ex) -> {
                        if (ex == null) {
                            log.info("Event published to Kafka: topic={}, key={}, type={}, offset={}", 
                                    KafkaConfig.LOAN_EVENTS_TOPIC, 
                                    loan.getId(),
                                    eventType.name(),
                                    result.getRecordMetadata().offset());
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
     * 이벤트 페이로드 생성 - 이벤트 타입이 JSON에 "type"으로 포함됨
     */
    private Map<String, Object> buildPayload(Loan loan, LoanEventType eventType, String handler, String memo) {
        Map<String, Object> payload = new HashMap<>();
        
        // 이벤트 메타 정보 (type으로 변경)
        payload.put("type", eventType.name());
        payload.put("typeDescription", eventType.getDescription());
        payload.put("eventId", UUID.randomUUID().toString());
        payload.put("timestamp", LocalDateTime.now().toString());
        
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
