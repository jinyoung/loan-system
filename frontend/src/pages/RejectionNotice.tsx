import { useEffect, useState } from 'react';
import { XCircle, RefreshCw, AlertTriangle } from 'lucide-react';
import { loanApi } from '../services/api';
import { Loan } from '../types/loan';
import StatusBadge from '../components/StatusBadge';
import LoanDetailModal from '../components/LoanDetailModal';

export default function RejectionNotice() {
  const [loans, setLoans] = useState<Loan[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedLoan, setSelectedLoan] = useState<Loan | null>(null);

  const fetchLoans = () => {
    setLoading(true);
    loanApi.getRejected()
      .then(setLoans)
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchLoans();
  }, []);

  const formatDate = (dateStr: string) => {
    if (!dateStr) return '-';
    return new Date(dateStr).toLocaleDateString('ko-KR');
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('ko-KR', {
      style: 'currency',
      currency: 'KRW',
      maximumFractionDigits: 0,
    }).format(amount);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary-500 border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-2 flex items-center gap-3">
            <XCircle className="w-8 h-8 text-red-500" />
            반려 알림
          </h1>
          <p className="text-slate-500 dark:text-slate-400">
            반려된 대출 건 목록입니다. ({loans.length}건)
          </p>
        </div>
        <button
          onClick={fetchLoans}
          className="btn-secondary flex items-center gap-2"
        >
          <RefreshCw className="w-4 h-4" />
          새로고침
        </button>
      </div>

      {/* Cards */}
      {loans.length === 0 ? (
        <div className="card p-12 text-center">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-slate-100 dark:bg-slate-700 flex items-center justify-center">
            <XCircle className="w-8 h-8 text-slate-400" />
          </div>
          <h3 className="text-lg font-medium text-slate-700 dark:text-slate-300 mb-2">
            반려 건이 없습니다
          </h3>
          <p className="text-slate-500 dark:text-slate-400">
            반려된 대출 건이 없습니다.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {loans.map((loan) => (
            <div
              key={loan.id}
              onClick={() => setSelectedLoan(loan)}
              className="card card-hover p-6 cursor-pointer"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-slate-200 to-slate-300 dark:from-slate-600 dark:to-slate-700 flex items-center justify-center text-sm font-medium text-slate-600 dark:text-slate-300">
                    {loan.customer?.name?.charAt(0) || '?'}
                  </div>
                  <div>
                    <p className="font-medium text-slate-900 dark:text-white">
                      {loan.customer?.name}
                    </p>
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                      {loan.consultationNumber || `#${loan.id}`}
                    </p>
                  </div>
                </div>
                <StatusBadge status={loan.status} size="sm" />
              </div>

              <div className="grid grid-cols-2 gap-4 text-sm mb-4">
                <div>
                  <p className="text-slate-500 dark:text-slate-400">상품명</p>
                  <p className="font-medium text-slate-700 dark:text-slate-300">{loan.productName || '-'}</p>
                </div>
                <div>
                  <p className="text-slate-500 dark:text-slate-400">대출금액</p>
                  <p className="font-medium text-slate-700 dark:text-slate-300">
                    {loan.loanAmount ? formatCurrency(loan.loanAmount) : '-'}
                  </p>
                </div>
                <div className="col-span-2">
                  <p className="text-slate-500 dark:text-slate-400">반려일</p>
                  <p className="font-medium text-slate-700 dark:text-slate-300">{formatDate(loan.updatedAt)}</p>
                </div>
              </div>

              {loan.rejectionReason && (
                <div className="p-4 bg-red-50 dark:bg-red-900/20 rounded-xl border border-red-200 dark:border-red-800">
                  <div className="flex items-start gap-2">
                    <AlertTriangle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm font-medium text-red-700 dark:text-red-400 mb-1">반려 사유</p>
                      <p className="text-sm text-red-600 dark:text-red-300">{loan.rejectionReason}</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Detail Modal */}
      {selectedLoan && (
        <LoanDetailModal 
          loan={selectedLoan} 
          onClose={() => setSelectedLoan(null)} 
        />
      )}
    </div>
  );
}

