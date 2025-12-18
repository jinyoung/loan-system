package com.loan.repository;

import com.loan.entity.LoanEvent;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface LoanEventRepository extends JpaRepository<LoanEvent, Long> {
    
    List<LoanEvent> findByPublishedFalseOrderByCreatedAtAsc();
    
    List<LoanEvent> findByAggregateTypeAndAggregateIdOrderByCreatedAtAsc(String aggregateType, Long aggregateId);
    
    @Modifying
    @Query("UPDATE LoanEvent e SET e.published = true, e.publishedAt = CURRENT_TIMESTAMP WHERE e.id = :id")
    void markAsPublished(@Param("id") Long id);
}

