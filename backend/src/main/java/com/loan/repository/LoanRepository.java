package com.loan.repository;

import com.loan.entity.Loan;
import com.loan.entity.LoanStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface LoanRepository extends JpaRepository<Loan, Long> {
    
    List<Loan> findByStatus(LoanStatus status);
    
    List<Loan> findByStatusIn(List<LoanStatus> statuses);
    
    List<Loan> findByCustomerId(Long customerId);
    
    @Query("SELECT l FROM Loan l WHERE l.status = :status ORDER BY l.createdAt DESC")
    List<Loan> findByStatusOrderByCreatedAtDesc(@Param("status") LoanStatus status);
    
    @Query("SELECT l FROM Loan l WHERE l.overdueDays > 0 ORDER BY l.overdueDays DESC")
    List<Loan> findOverdueLoans();
    
    @Query("SELECT l FROM Loan l WHERE l.graceRequested = true AND l.status = 'GRACE_REQUESTED'")
    List<Loan> findGraceRequestedLoans();
    
    @Query("SELECT l FROM Loan l WHERE l.status = 'COLLECTED' ORDER BY l.updatedAt DESC")
    List<Loan> findCollectionLoans();
    
    long countByStatus(LoanStatus status);
}

