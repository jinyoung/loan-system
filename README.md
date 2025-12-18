# 대출 관리 시스템 (Loan Management System)

대출 요청부터 추심까지의 전체 워크플로우를 처리하는 대출 관리 시스템입니다.
Kafka를 통한 이벤트 기반 아키텍처와 Debezium CDC를 지원합니다.

## 기술 스택

### Backend
- Java 17
- Spring Boot 3.2
- Spring Data JPA
- Spring Kafka
- PostgreSQL / H2

### Frontend
- React 18
- TypeScript
- Vite
- Tailwind CSS
- React Router
- Axios

### Infrastructure
- Docker & Docker Compose
- Apache Kafka
- Zookeeper
- Debezium (CDC)
- Kafka Connect

## 아키텍처

```
┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│   Frontend  │────▶│   Backend   │────▶│  PostgreSQL │
│   (React)   │     │(Spring Boot)│     │             │
└─────────────┘     └──────┬──────┘     └──────┬──────┘
                           │                    │
                           ▼                    ▼
                    ┌─────────────┐     ┌─────────────┐
                    │    Kafka    │◀────│  Debezium   │
                    │             │     │(CDC Connect)│
                    └─────────────┘     └─────────────┘
```

## 이벤트 타입

| 이벤트 | 토픽 | 설명 |
|--------|------|------|
| LOAN_APPLIED | loan.events.loan_applied | 대출 신청됨 |
| LOAN_RECEIVED | loan.events.loan_received | 대출 접수됨 |
| LOAN_APPROVED | loan.events.loan_approved | 대출 승인됨 |
| LOAN_REJECTED | loan.events.loan_rejected | 대출 반려됨 |
| LOAN_EXECUTED | loan.events.loan_executed | 대출 실행됨 |
| LOAN_OVERDUE | loan.events.loan_overdue | 대출 연체됨 |
| GRACE_REQUESTED | loan.events.grace_requested | 유예 요청됨 |
| GRACE_APPROVED | loan.events.grace_approved | 유예 승인됨 |
| LOAN_COLLECTED | loan.events.loan_collected | 추심 등록됨 |
| LOAN_COMPLETED | loan.events.loan_completed | 대출 완료됨 |

## 프로젝트 구조

```
loan-system/
├── backend/                    # Spring Boot 백엔드
│   ├── src/main/java/com/loan/
│   │   ├── LoanApplication.java
│   │   ├── config/            # Kafka, CORS 설정
│   │   ├── controller/        # REST API 컨트롤러
│   │   ├── service/           # 비즈니스 로직
│   │   ├── repository/        # JPA Repository
│   │   ├── entity/            # JPA Entity
│   │   ├── event/             # Kafka 이벤트 발행
│   │   └── dto/               # DTO 클래스
│   └── src/main/resources/
│       └── application.yml    # 설정 파일
│
├── frontend/                   # React 프론트엔드
│   ├── src/
│   │   ├── pages/             # 페이지 컴포넌트
│   │   ├── components/        # 공통 컴포넌트
│   │   ├── services/          # API 서비스
│   │   └── types/             # TypeScript 타입
│   └── package.json
│
├── docker/                     # Docker 관련 설정
│   ├── postgres/
│   │   └── init.sql           # DB 초기화 스크립트
│   └── connectors/
│       ├── postgres-connector.json   # Debezium CDC 커넥터
│       └── outbox-connector.json     # Outbox 패턴 커넥터
│
├── scripts/
│   ├── start-infrastructure.sh      # 인프라 시작 스크립트
│   └── setup-connectors.sh          # Kafka Connect 설정 스크립트
│
├── docker-compose.yml          # Docker Compose 설정
└── README.md
```

## 빠른 시작

### 1. 인프라 시작 (Docker Compose)

```bash
# 스크립트에 실행 권한 부여
chmod +x scripts/*.sh

# 인프라 시작 (PostgreSQL, Kafka, Zookeeper, Kafka Connect, Kafka UI)
./scripts/start-infrastructure.sh

# Debezium 커넥터 등록
./scripts/setup-connectors.sh
```

### 2. 백엔드 실행

```bash
cd backend

# PostgreSQL 프로파일로 실행 (Docker의 PostgreSQL 사용)
SPRING_PROFILES_ACTIVE=postgres ./mvnw spring-boot:run

# 또는 H2 프로파일로 실행 (인메모리 DB)
./mvnw spring-boot:run
```

### 3. 프론트엔드 실행

```bash
cd frontend
npm install
npm run dev
```

### 접속 URL

| 서비스 | URL |
|--------|-----|
| Frontend | http://localhost:5173 |
| Backend API | http://localhost:8080 |
| Kafka UI | http://localhost:8090 |
| H2 Console | http://localhost:8080/h2-console |
| Kafka Connect | http://localhost:8083 |

## Docker 서비스

```bash
# 모든 서비스 시작
docker-compose up -d

# 로그 확인
docker-compose logs -f

# 특정 서비스 로그
docker-compose logs -f kafka

# 서비스 중지
docker-compose down

# 볼륨 포함 삭제
docker-compose down -v
```

## Kafka 토픽 확인

```bash
# Kafka 컨테이너 접속
docker exec -it loan-kafka bash

# 토픽 목록 확인
kafka-topics --bootstrap-server localhost:9092 --list

# 토픽 메시지 소비
kafka-console-consumer --bootstrap-server localhost:9092 \
  --topic loan.events.loan_applied --from-beginning
```

## API 엔드포인트

### 대출 API (`/api/loans`)

| Method | Endpoint | 설명 | 이벤트 |
|--------|----------|------|--------|
| POST | `/apply` | 대출 신청 | LOAN_APPLIED |
| POST | `/{id}/receive` | 접수 처리 | LOAN_RECEIVED |
| POST | `/{id}/approve` | 승인 처리 | LOAN_APPROVED |
| POST | `/{id}/reject` | 반려 처리 | LOAN_REJECTED |
| POST | `/{id}/execute` | 실행 처리 | LOAN_EXECUTED |
| POST | `/{id}/overdue` | 연체 등록 | LOAN_OVERDUE |
| POST | `/{id}/grace/request` | 유예 요청 | GRACE_REQUESTED |
| POST | `/{id}/grace/approve` | 유예 승인 | GRACE_APPROVED |
| POST | `/{id}/collect` | 추심 등록 | LOAN_COLLECTED |
| POST | `/{id}/complete` | 완료 처리 | LOAN_COMPLETED |

## 환경 변수

| 변수 | 기본값 | 설명 |
|------|--------|------|
| SPRING_PROFILES_ACTIVE | h2 | 활성 프로파일 (h2/postgres) |
| DB_HOST | localhost | PostgreSQL 호스트 |
| DB_PORT | 5432 | PostgreSQL 포트 |
| DB_NAME | loan_system | 데이터베이스 이름 |
| DB_USER | postgres | 데이터베이스 사용자 |
| DB_PASSWORD | postgres | 데이터베이스 비밀번호 |
| KAFKA_BOOTSTRAP_SERVERS | localhost:9092 | Kafka 브로커 주소 |

## 라이선스

MIT License
