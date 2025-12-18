# 대출 관리 시스템 (Loan Management System)

대출 요청부터 추심까지의 전체 워크플로우를 처리하는 대출 관리 시스템입니다.

## 기술 스택

### Backend
- Java 17
- Spring Boot 3.2
- Spring Data JPA
- PostgreSQL

### Frontend
- React 18
- TypeScript
- Vite
- Tailwind CSS
- React Router
- Axios

## 프로젝트 구조

```
loan-system/
├── backend/                    # Spring Boot 백엔드
│   ├── src/main/java/com/loan/
│   │   ├── LoanApplication.java
│   │   ├── config/            # 설정 (CORS 등)
│   │   ├── controller/        # REST API 컨트롤러
│   │   ├── service/           # 비즈니스 로직
│   │   ├── repository/        # JPA Repository
│   │   ├── entity/            # JPA Entity
│   │   └── dto/               # DTO 클래스
│   └── src/main/resources/
│       ├── application.yml    # 설정 파일
│       └── schema.sql         # DB 스키마
│
└── frontend/                   # React 프론트엔드
    ├── src/
    │   ├── App.tsx
    │   ├── pages/             # 페이지 컴포넌트
    │   ├── components/        # 공통 컴포넌트
    │   ├── services/          # API 서비스
    │   └── types/             # TypeScript 타입
    ├── package.json
    └── tailwind.config.js
```

## 대출 프로세스 워크플로우

```
신청 → 접수 → 승인/반려 → 실행 → 서류관리 → 연체확인 → 유예요청/추심 → 완료
```

### 상태 (Status)
- `APPLIED`: 신청
- `RECEIVED`: 접수
- `APPROVED`: 승인
- `REJECTED`: 반려
- `EXECUTED`: 실행
- `OVERDUE`: 연체
- `GRACE_REQUESTED`: 유예요청
- `GRACE_APPROVED`: 유예승인
- `COLLECTED`: 추심
- `COMPLETED`: 완료

## 화면 구성

| 화면 | 경로 | 설명 |
|------|------|------|
| 대시보드 | `/dashboard` | 전체 현황 요약 |
| 대출신청 | `/application` | 고객 대출 신청 |
| 접수 | `/reception` | 신청 건 접수 처리 |
| 대출승인 | `/approval` | 승인/반려 처리 |
| 대출실행 | `/execution` | 승인된 대출 실행 |
| 반려알림 | `/rejection` | 반려 건 목록 |
| 서류관리 | `/documents` | 대출 서류 관리 |
| 연체확인 | `/overdue` | 연체 현황 관리 |
| 유예요청처리 | `/grace` | 유예 요청 검토 |
| 추심 | `/collection` | 추심 대상 관리 |

## 설치 및 실행

### 사전 요구사항
- Java 17+
- Node.js 18+
- PostgreSQL 15+

### 데이터베이스 설정

1. PostgreSQL에서 데이터베이스 생성:
```sql
CREATE DATABASE loan_system;
```

2. `backend/src/main/resources/application.yml`에서 데이터베이스 연결 정보 수정:
```yaml
spring:
  datasource:
    url: jdbc:postgresql://localhost:5432/loan_system
    username: postgres
    password: postgres
```

### Backend 실행

```bash
cd backend

# Maven Wrapper 사용
./mvnw spring-boot:run

# 또는 Maven 직접 사용
mvn spring-boot:run
```

백엔드 서버: http://localhost:8080

### Frontend 실행

```bash
cd frontend

# 의존성 설치
npm install

# 개발 서버 실행
npm run dev
```

프론트엔드 서버: http://localhost:5173

## API 엔드포인트

### 대출 API (`/api/loans`)

| Method | Endpoint | 설명 |
|--------|----------|------|
| POST | `/apply` | 대출 신청 |
| POST | `/{id}/receive` | 접수 처리 |
| POST | `/{id}/approve` | 승인 처리 |
| POST | `/{id}/reject` | 반려 처리 |
| POST | `/{id}/execute` | 실행 처리 |
| POST | `/{id}/overdue` | 연체 등록 |
| POST | `/{id}/grace/request` | 유예 요청 |
| POST | `/{id}/grace/approve` | 유예 승인 |
| POST | `/{id}/grace/reject` | 유예 거절 |
| POST | `/{id}/collect` | 추심 등록 |
| POST | `/{id}/complete` | 완료 처리 |
| GET | `/` | 전체 목록 |
| GET | `/{id}` | 상세 조회 |
| GET | `/status/{status}` | 상태별 조회 |
| GET | `/stats` | 통계 조회 |

### 워크플로우 API (`/api/workflow`)

| Method | Endpoint | 설명 |
|--------|----------|------|
| GET | `/loan/{loanId}` | 처리 이력 조회 |

## 라이선스

MIT License

