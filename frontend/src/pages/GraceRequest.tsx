import { useEffect, useState } from 'react';
import { Clock, RefreshCw, Check, X, FileText } from 'lucide-react';
import { loanApi } from '../services/api';
import { Loan } from '../types/loan';
import StatusBadge from '../components/StatusBadge';
import LoanDetailModal from '../components/LoanDetailModal';

export default function GraceRequest() {
  const [loans, setLoans] = useState<Loan[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedLoan, setSelectedLoan] = useState<Loan | null>(null);
  const [processing, setProcessing] = useState<number | null>(null);

  const fetchLoans = () => {
    setLoading(true);
    loanApi.getGraceRequested()
      .then(setLoans)
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchLoans();
  }, []);

  const handleApprove = async (loan: Loan) => {
    if (!confirm(`${loan.customer?.name}님의 유예 요청을 승인하시겠습니까?`)) return;
    
    setProcessing(loan.id);
    try {
      await loanApi.approveGrace(loan.id, {
        handler: '적격심사담당자',
        memo: '유예 승인',
      });
      fetchLoans();
      alert('유예 승인이 완료되었습니다.');
    } catch (error) {
      console.error('유예 승인 실패:', error);
      alert('유예 승인에 실패했습니다.');
    } finally {
      setProcessing(null);
    }
  };

  const handleReject = async (loan: Loan) => {
    if (!confirm(`${loan.customer?.name}님의 유예 요청을 거절하시겠습니까?`)) return;
    
    setProcessing(loan.id);
    try {
      await loanApi.rejectGrace(loan.id, {
        handler: '적격심사담당자',
        memo: '유예 거절 - 연체 상태로 복귀',
      });
      fetchLoans();
      alert('유예 거절이 완료되었습니다.');
    } catch (error) {
      console.error('유예 거절 실패:', error);
      alert('유예 거절에 실패했습니다.');
    } finally {
      setProcessing(null);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('ko-KR', {
      style: 'currency',
      currency: 'KRW',
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatDate = (dateStr: string) => {
    if (!dateStr) return '-';
    return new Date(dateStr).toLocaleDateString('ko-KR');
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
            <Clock className="w-8 h-8 text-amber-500" />
            유예 요청 처리
          </h1>
          <p className="text-slate-500 dark:text-slate-400">
            상환 유예 요청을 검토하고 처리합니다. ({loans.length}건)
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

      {/* List */}
      {loans.length === 0 ? (
        <div className="card p-12 text-center">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-slate-100 dark:bg-slate-700 flex items-center justify-center">
            <Clock className="w-8 h-8 text-slate-400" />
          </div>
          <h3 className="text-lg font-medium text-slate-700 dark:text-slate-300 mb-2">
            유예 요청이 없습니다
          </h3>
          <p className="text-slate-500 dark:text-slate-400">
            처리 대기 중인 유예 요청이 없습니다.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {loans.map((loan) => (
            <div key={loan.id} className="card overflow-hidden">
              <div className="p-6">
                <div className="flex items-start justify-between mb-6">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-400 to-amber-500 flex items-center justify-center text-white font-medium">
                      {loan.customer?.name?.charAt(0) || '?'}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
                          {loan.customer?.name}
                        </h3>
                        <StatusBadge status={loan.status} size="sm" />
                      </div>
                      <p className="text-sm text-slate-500 dark:text-slate-400">
                        {loan.consultationNumber || `#${loan.id}`} · 연체 {loan.overdueDays}일
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleApprove(loan)}
                      disabled={processing === loan.id}
                      className="inline-flex items-center gap-1 px-4 py-2 text-sm font-medium text-white bg-gradient-to-r from-green-500 to-green-600 rounded-xl hover:from-green-600 hover:to-green-700 transition-all shadow-lg shadow-green-500/25"
                    >
                      <Check className="w-4 h-4" />
                      승인
                    </button>
                    <button
                      onClick={() => handleReject(loan)}
                      disabled={processing === loan.id}
                      className="inline-flex items-center gap-1 px-4 py-2 text-sm font-medium text-white bg-gradient-to-r from-red-500 to-red-600 rounded-xl hover:from-red-600 hover:to-red-700 transition-all shadow-lg shadow-red-500/25"
                    >
                      <X className="w-4 h-4" />
                      거절
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm mb-6">
                  <div className="p-3 bg-slate-50 dark:bg-slate-700/50 rounded-xl">
                    <p className="text-slate-500 dark:text-slate-400 mb-1">상품명</p>
                    <p className="font-medium text-slate-900 dark:text-white">{loan.productName || '-'}</p>
                  </div>
                  <div className="p-3 bg-slate-50 dark:bg-slate-700/50 rounded-xl">
                    <p className="text-slate-500 dark:text-slate-400 mb-1">대출금액</p>
                    <p className="font-medium text-slate-900 dark:text-white">
                      {loan.loanAmount ? formatCurrency(loan.loanAmount) : '-'}
                    </p>
                  </div>
                  <div className="p-3 bg-slate-50 dark:bg-slate-700/50 rounded-xl">
                    <p className="text-slate-500 dark:text-slate-400 mb-1">이자율</p>
                    <p className="font-medium text-slate-900 dark:text-white">{loan.interestRate}%</p>
                  </div>
                  <div className="p-3 bg-slate-50 dark:bg-slate-700/50 rounded-xl">
                    <p className="text-slate-500 dark:text-slate-400 mb-1">신청일</p>
                    <p className="font-medium text-slate-900 dark:text-white">{formatDate(loan.updatedAt)}</p>
                  </div>
                </div>

                {loan.graceReason && (
                  <div className="p-4 bg-amber-50 dark:bg-amber-900/20 rounded-xl border border-amber-200 dark:border-amber-800">
                    <div className="flex items-start gap-3">
                      <FileText className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="text-sm font-medium text-amber-700 dark:text-amber-400 mb-1">유예 요청 사유</p>
                        <p className="text-amber-600 dark:text-amber-300">{loan.graceReason}</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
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

