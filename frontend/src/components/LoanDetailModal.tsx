import { X, User, CreditCard, Calendar, Building, FileText } from 'lucide-react';
import { Loan, WorkflowHistory } from '../types/loan';
import StatusBadge from './StatusBadge';
import { useEffect, useState } from 'react';
import { workflowApi } from '../services/api';

interface LoanDetailModalProps {
  loan: Loan | null;
  onClose: () => void;
}

export default function LoanDetailModal({ loan, onClose }: LoanDetailModalProps) {
  const [history, setHistory] = useState<WorkflowHistory[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (loan) {
      setLoading(true);
      workflowApi.getHistory(loan.id)
        .then(setHistory)
        .catch(console.error)
        .finally(() => setLoading(false));
    }
  }, [loan]);

  if (!loan) return null;

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('ko-KR', {
      style: 'currency',
      currency: 'KRW',
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatDate = (dateStr: string) => {
    if (!dateStr) return '-';
    return new Date(dateStr).toLocaleString('ko-KR');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm"
        onClick={onClose}
      />
      
      {/* Modal */}
      <div className="relative w-full max-w-3xl max-h-[90vh] bg-white dark:bg-slate-800 rounded-2xl shadow-2xl overflow-hidden animate-scale-in">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-slate-200 dark:border-slate-700">
          <div className="flex items-center gap-4">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              대출 상세정보
            </h2>
            <StatusBadge status={loan.status} />
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
          >
            <X className="w-5 h-5 text-slate-500" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-80px)]">
          {/* Customer Info */}
          <div className="mb-8">
            <h3 className="flex items-center gap-2 text-lg font-semibold text-slate-900 dark:text-white mb-4">
              <User className="w-5 h-5 text-primary-500" />
              고객 정보
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <InfoItem label="고객명" value={loan.customer?.name} />
              <InfoItem label="연락처" value={loan.customer?.phone} />
              <InfoItem label="연소득" value={loan.customer?.annualIncome ? formatCurrency(loan.customer.annualIncome) : '-'} />
              <InfoItem label="신용등급" value={loan.customer?.creditGrade} />
            </div>
          </div>

          {/* Loan Info */}
          <div className="mb-8">
            <h3 className="flex items-center gap-2 text-lg font-semibold text-slate-900 dark:text-white mb-4">
              <CreditCard className="w-5 h-5 text-primary-500" />
              대출 정보
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <InfoItem label="상담번호" value={loan.consultationNumber} />
              <InfoItem label="상품명" value={loan.productName} />
              <InfoItem label="대출금액" value={loan.loanAmount ? formatCurrency(loan.loanAmount) : '-'} />
              <InfoItem label="이자율" value={loan.interestRate ? `${loan.interestRate}%` : '-'} />
              <InfoItem label="대출기간" value={loan.loanPeriod ? `${loan.loanPeriod}개월` : '-'} />
              <InfoItem label="상환방법" value={loan.repaymentMethod} />
              <InfoItem label="담보유형" value={loan.collateralType} />
              <InfoItem label="담보금액" value={loan.collateralAmount ? formatCurrency(loan.collateralAmount) : '-'} />
            </div>
          </div>

          {/* Additional Info */}
          {(loan.rejectionReason || loan.graceReason || loan.overdueDays > 0) && (
            <div className="mb-8">
              <h3 className="flex items-center gap-2 text-lg font-semibold text-slate-900 dark:text-white mb-4">
                <FileText className="w-5 h-5 text-primary-500" />
                추가 정보
              </h3>
              <div className="space-y-3">
                {loan.rejectionReason && (
                  <div className="p-4 bg-red-50 dark:bg-red-900/20 rounded-xl border border-red-200 dark:border-red-800">
                    <p className="text-sm font-medium text-red-700 dark:text-red-400 mb-1">반려 사유</p>
                    <p className="text-red-600 dark:text-red-300">{loan.rejectionReason}</p>
                  </div>
                )}
                {loan.overdueDays > 0 && (
                  <div className="p-4 bg-orange-50 dark:bg-orange-900/20 rounded-xl border border-orange-200 dark:border-orange-800">
                    <p className="text-sm font-medium text-orange-700 dark:text-orange-400 mb-1">연체일수</p>
                    <p className="text-orange-600 dark:text-orange-300">{loan.overdueDays}일</p>
                  </div>
                )}
                {loan.graceReason && (
                  <div className="p-4 bg-amber-50 dark:bg-amber-900/20 rounded-xl border border-amber-200 dark:border-amber-800">
                    <p className="text-sm font-medium text-amber-700 dark:text-amber-400 mb-1">유예 요청 사유</p>
                    <p className="text-amber-600 dark:text-amber-300">{loan.graceReason}</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Workflow History */}
          <div>
            <h3 className="flex items-center gap-2 text-lg font-semibold text-slate-900 dark:text-white mb-4">
              <Calendar className="w-5 h-5 text-primary-500" />
              처리 이력
            </h3>
            {loading ? (
              <p className="text-slate-500 dark:text-slate-400">로딩 중...</p>
            ) : history.length === 0 ? (
              <p className="text-slate-500 dark:text-slate-400">처리 이력이 없습니다.</p>
            ) : (
              <div className="space-y-3">
                {history.map((item, index) => (
                  <div 
                    key={item.id} 
                    className="flex gap-4 p-4 bg-slate-50 dark:bg-slate-700/50 rounded-xl"
                  >
                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center text-sm font-medium text-primary-600 dark:text-primary-400">
                      {index + 1}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-medium text-slate-900 dark:text-white">{item.step}</span>
                        <span className="px-2 py-0.5 text-xs bg-slate-200 dark:bg-slate-600 rounded text-slate-700 dark:text-slate-300">
                          {item.action}
                        </span>
                      </div>
                      <p className="text-sm text-slate-500 dark:text-slate-400">
                        {item.handler && `담당: ${item.handler} · `}
                        {formatDate(item.createdAt)}
                      </p>
                      {item.memo && (
                        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{item.memo}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function InfoItem({ label, value }: { label: string; value?: string | null }) {
  return (
    <div className="p-3 bg-slate-50 dark:bg-slate-700/50 rounded-xl">
      <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">{label}</p>
      <p className="font-medium text-slate-900 dark:text-white">{value || '-'}</p>
    </div>
  );
}

