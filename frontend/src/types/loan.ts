export type LoanStatus = 
  | 'APPLIED'
  | 'RECEIVED'
  | 'APPROVED'
  | 'REJECTED'
  | 'EXECUTED'
  | 'OVERDUE'
  | 'GRACE_REQUESTED'
  | 'GRACE_APPROVED'
  | 'COLLECTED'
  | 'COMPLETED';

export const LoanStatusLabels: Record<LoanStatus, string> = {
  APPLIED: '신청',
  RECEIVED: '접수',
  APPROVED: '승인',
  REJECTED: '반려',
  EXECUTED: '실행',
  OVERDUE: '연체',
  GRACE_REQUESTED: '유예요청',
  GRACE_APPROVED: '유예승인',
  COLLECTED: '추심',
  COMPLETED: '완료',
};

export const LoanStatusColors: Record<LoanStatus, string> = {
  APPLIED: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300',
  RECEIVED: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/30 dark:text-indigo-300',
  APPROVED: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300',
  REJECTED: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300',
  EXECUTED: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300',
  OVERDUE: 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300',
  GRACE_REQUESTED: 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300',
  GRACE_APPROVED: 'bg-teal-100 text-teal-800 dark:bg-teal-900/30 dark:text-teal-300',
  COLLECTED: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300',
  COMPLETED: 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-300',
};

export interface Customer {
  id: number;
  name: string;
  phone: string;
  annualIncome: number;
  creditGrade: string;
  createdAt: string;
}

export interface Loan {
  id: number;
  customer: Customer;
  consultationNumber: string;
  productName: string;
  department: string;
  loanAmount: number;
  interestRate: number;
  loanPeriod: number;
  loanStartDate: string;
  loanEndDate: string;
  repaymentMethod: string;
  collateralType: string;
  collateralAmount: number;
  accountNumber: string;
  approvalAuthority: string;
  status: LoanStatus;
  statusDescription: string;
  rejectionReason: string;
  overdueDays: number;
  graceRequested: boolean;
  graceReason: string;
  executedAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface LoanRequest {
  customerName?: string;
  customerPhone?: string;
  annualIncome?: number;
  creditGrade?: string;
  consultationNumber?: string;
  productName?: string;
  department?: string;
  loanAmount?: number;
  interestRate?: number;
  loanPeriod?: number;
  loanStartDate?: string;
  loanEndDate?: string;
  repaymentMethod?: string;
  collateralType?: string;
  collateralAmount?: number;
  accountNumber?: string;
  approvalAuthority?: string;
  handler?: string;
  memo?: string;
  rejectionReason?: string;
  graceReason?: string;
}

export interface WorkflowHistory {
  id: number;
  loanId: number;
  step: string;
  action: string;
  handler: string;
  memo: string;
  createdAt: string;
}

export interface DashboardStats {
  totalLoans: number;
  appliedCount: number;
  receivedCount: number;
  approvedCount: number;
  rejectedCount: number;
  executedCount: number;
  overdueCount: number;
  graceRequestedCount: number;
  collectedCount: number;
}

