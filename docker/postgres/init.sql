-- 대출 시스템 초기 데이터베이스 설정

-- 고객 테이블
CREATE TABLE IF NOT EXISTS customers (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    phone VARCHAR(20),
    annual_income DECIMAL(15,2),
    credit_grade VARCHAR(10),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 대출 테이블
CREATE TABLE IF NOT EXISTS loans (
    id BIGSERIAL PRIMARY KEY,
    customer_id BIGINT REFERENCES customers(id),
    consultation_number VARCHAR(50),
    product_name VARCHAR(100),
    department VARCHAR(100),
    loan_amount DECIMAL(15,2),
    interest_rate DECIMAL(5,2),
    loan_period INTEGER,
    loan_start_date DATE,
    loan_end_date DATE,
    repayment_method VARCHAR(50),
    collateral_type VARCHAR(50),
    collateral_amount DECIMAL(15,2) DEFAULT 0,
    account_number VARCHAR(50),
    approval_authority VARCHAR(50),
    status VARCHAR(30) DEFAULT 'APPLIED',
    rejection_reason TEXT,
    overdue_days INTEGER DEFAULT 0,
    grace_requested BOOLEAN DEFAULT FALSE,
    grace_reason TEXT,
    executed_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 워크플로우 이력 테이블
CREATE TABLE IF NOT EXISTS workflow_history (
    id BIGSERIAL PRIMARY KEY,
    loan_id BIGINT REFERENCES loans(id),
    step VARCHAR(50),
    action VARCHAR(50),
    handler VARCHAR(100),
    memo TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 대출 이벤트 테이블 (Outbox Pattern)
CREATE TABLE IF NOT EXISTS loan_events (
    id BIGSERIAL PRIMARY KEY,
    event_id UUID NOT NULL UNIQUE,
    aggregate_type VARCHAR(50) NOT NULL,
    aggregate_id BIGINT NOT NULL,
    event_type VARCHAR(100) NOT NULL,
    payload JSONB NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    published BOOLEAN DEFAULT FALSE,
    published_at TIMESTAMP
);

-- 인덱스 생성
CREATE INDEX IF NOT EXISTS idx_loans_customer_id ON loans(customer_id);
CREATE INDEX IF NOT EXISTS idx_loans_status ON loans(status);
CREATE INDEX IF NOT EXISTS idx_workflow_loan_id ON workflow_history(loan_id);
CREATE INDEX IF NOT EXISTS idx_loan_events_published ON loan_events(published);
CREATE INDEX IF NOT EXISTS idx_loan_events_aggregate ON loan_events(aggregate_type, aggregate_id);

-- Debezium CDC를 위한 Publication 생성
CREATE PUBLICATION loan_publication FOR TABLE loans, loan_events;

-- Replication 권한 설정
ALTER USER postgres WITH REPLICATION;

