import axios from 'axios';
import { Loan, LoanRequest, WorkflowHistory, DashboardStats, LoanStatus } from '../types/loan';

const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Loan API
export const loanApi = {
  // 대출 신청
  apply: (data: LoanRequest) => 
    api.post<Loan>('/loans/apply', data).then(res => res.data),
  
  // 대출 접수
  receive: (id: number, data: LoanRequest) => 
    api.post<Loan>(`/loans/${id}/receive`, data).then(res => res.data),
  
  // 대출 승인
  approve: (id: number, data: LoanRequest) => 
    api.post<Loan>(`/loans/${id}/approve`, data).then(res => res.data),
  
  // 대출 반려
  reject: (id: number, data: LoanRequest) => 
    api.post<Loan>(`/loans/${id}/reject`, data).then(res => res.data),
  
  // 대출 실행
  execute: (id: number, data: LoanRequest) => 
    api.post<Loan>(`/loans/${id}/execute`, data).then(res => res.data),
  
  // 연체 등록
  markOverdue: (id: number, overdueDays: number, handler?: string, memo?: string) => 
    api.post<Loan>(`/loans/${id}/overdue`, null, { 
      params: { overdueDays, handler, memo } 
    }).then(res => res.data),
  
  // 유예 요청
  requestGrace: (id: number, data: LoanRequest) => 
    api.post<Loan>(`/loans/${id}/grace/request`, data).then(res => res.data),
  
  // 유예 승인
  approveGrace: (id: number, data: LoanRequest) => 
    api.post<Loan>(`/loans/${id}/grace/approve`, data).then(res => res.data),
  
  // 유예 거절
  rejectGrace: (id: number, data: LoanRequest) => 
    api.post<Loan>(`/loans/${id}/grace/reject`, data).then(res => res.data),
  
  // 추심 등록
  collect: (id: number, data: LoanRequest) => 
    api.post<Loan>(`/loans/${id}/collect`, data).then(res => res.data),
  
  // 대출 완료
  complete: (id: number, data: LoanRequest) => 
    api.post<Loan>(`/loans/${id}/complete`, data).then(res => res.data),
  
  // 전체 목록
  getAll: () => 
    api.get<Loan[]>('/loans').then(res => res.data),
  
  // 상세 조회
  getById: (id: number) => 
    api.get<Loan>(`/loans/${id}`).then(res => res.data),
  
  // 상태별 조회
  getByStatus: (status: LoanStatus) => 
    api.get<Loan[]>(`/loans/status/${status}`).then(res => res.data),
  
  // 신청 목록
  getApplied: () => 
    api.get<Loan[]>('/loans/applied').then(res => res.data),
  
  // 접수 목록
  getReceived: () => 
    api.get<Loan[]>('/loans/received').then(res => res.data),
  
  // 승인 목록
  getApproved: () => 
    api.get<Loan[]>('/loans/approved').then(res => res.data),
  
  // 반려 목록
  getRejected: () => 
    api.get<Loan[]>('/loans/rejected').then(res => res.data),
  
  // 실행 목록
  getExecuted: () => 
    api.get<Loan[]>('/loans/executed').then(res => res.data),
  
  // 연체 목록
  getOverdue: () => 
    api.get<Loan[]>('/loans/overdue').then(res => res.data),
  
  // 유예요청 목록
  getGraceRequested: () => 
    api.get<Loan[]>('/loans/grace-requested').then(res => res.data),
  
  // 추심 목록
  getCollected: () => 
    api.get<Loan[]>('/loans/collected').then(res => res.data),
  
  // 대시보드 통계
  getStats: () => 
    api.get<DashboardStats>('/loans/stats').then(res => res.data),
};

// Workflow API
export const workflowApi = {
  getHistory: (loanId: number) => 
    api.get<WorkflowHistory[]>(`/workflow/loan/${loanId}`).then(res => res.data),
  
  getHistoryDesc: (loanId: number) => 
    api.get<WorkflowHistory[]>(`/workflow/loan/${loanId}/desc`).then(res => res.data),
};

export default api;

