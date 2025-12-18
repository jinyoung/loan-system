import { useEffect, useState } from 'react';
import { CheckCircle2, RefreshCw, ThumbsUp, ThumbsDown } from 'lucide-react';
import { loanApi } from '../services/api';
import { Loan } from '../types/loan';
import LoanTable from '../components/LoanTable';
import LoanDetailModal from '../components/LoanDetailModal';

export default function Approval() {
  const [loans, setLoans] = useState<Loan[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedLoan, setSelectedLoan] = useState<Loan | null>(null);
  const [actionLoan, setActionLoan] = useState<Loan | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [processing, setProcessing] = useState(false);

  const fetchLoans = () => {
    setLoading(true);
    loanApi.getReceived()
      .then(setLoans)
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchLoans();
  }, []);

  const handleApprove = async (loan: Loan) => {
    if (!confirm(`${loan.customer?.name}님의 대출 건을 승인하시겠습니까?`)) return;
    
    setProcessing(true);
    try {
      await loanApi.approve(loan.id, {
        handler: '영업점승인자',
        approvalAuthority: '부점장',
        memo: '승인 완료',
      });
      fetchLoans();
      alert('승인이 완료되었습니다.');
    } catch (error) {
      console.error('승인 실패:', error);
      alert('승인에 실패했습니다.');
    } finally {
      setProcessing(false);
    }
  };

  const handleReject = async () => {
    if (!actionLoan) return;
    if (!rejectionReason.trim()) {
      alert('반려 사유를 입력해주세요.');
      return;
    }
    
    setProcessing(true);
    try {
      await loanApi.reject(actionLoan.id, {
        handler: '영업점승인자',
        rejectionReason,
      });
      setActionLoan(null);
      setRejectionReason('');
      fetchLoans();
      alert('반려 처리가 완료되었습니다.');
    } catch (error) {
      console.error('반려 실패:', error);
      alert('반려 처리에 실패했습니다.');
    } finally {
      setProcessing(false);
    }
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
            <CheckCircle2 className="w-8 h-8 text-primary-500" />
            대출 승인
          </h1>
          <p className="text-slate-500 dark:text-slate-400">
            접수된 대출 건을 심사하고 승인/반려합니다. ({loans.length}건)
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

      {/* Custom Table with Actions */}
      {loans.length === 0 ? (
        <div className="card p-12 text-center">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-slate-100 dark:bg-slate-700 flex items-center justify-center">
            <CheckCircle2 className="w-8 h-8 text-slate-400" />
          </div>
          <h3 className="text-lg font-medium text-slate-700 dark:text-slate-300 mb-2">
            승인 대기 건이 없습니다
          </h3>
          <p className="text-slate-500 dark:text-slate-400">
            접수된 대출 건이 없습니다.
          </p>
        </div>
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-700/50 border-b border-slate-200 dark:border-slate-700">
                  <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">상담번호</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">고객명</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">상품명</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">대출금액</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">신용등급</th>
                  <th className="px-6 py-4 text-right text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">액션</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                {loans.map((loan) => (
                  <tr 
                    key={loan.id}
                    className="hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors cursor-pointer"
                    onClick={() => setSelectedLoan(loan)}
                  >
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="text-sm font-medium text-primary-600 dark:text-primary-400">
                        {loan.consultationNumber || `#${loan.id}`}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-900 dark:text-white">
                      {loan.customer?.name || '-'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-700 dark:text-slate-300">
                      {loan.productName || '-'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-slate-900 dark:text-white">
                      {loan.loanAmount ? new Intl.NumberFormat('ko-KR', { style: 'currency', currency: 'KRW', maximumFractionDigits: 0 }).format(loan.loanAmount) : '-'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-700 dark:text-slate-300">
                      {loan.customer?.creditGrade || '-'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right space-x-2">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleApprove(loan);
                        }}
                        disabled={processing}
                        className="inline-flex items-center gap-1 px-3 py-1.5 text-sm font-medium text-white bg-gradient-to-r from-green-500 to-green-600 rounded-lg hover:from-green-600 hover:to-green-700 transition-all"
                      >
                        <ThumbsUp className="w-4 h-4" />
                        승인
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setActionLoan(loan);
                        }}
                        disabled={processing}
                        className="inline-flex items-center gap-1 px-3 py-1.5 text-sm font-medium text-white bg-gradient-to-r from-red-500 to-red-600 rounded-lg hover:from-red-600 hover:to-red-700 transition-all"
                      >
                        <ThumbsDown className="w-4 h-4" />
                        반려
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Detail Modal */}
      {selectedLoan && (
        <LoanDetailModal 
          loan={selectedLoan} 
          onClose={() => setSelectedLoan(null)} 
        />
      )}

      {/* Rejection Modal */}
      {actionLoan && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm" onClick={() => setActionLoan(null)} />
          <div className="relative w-full max-w-md bg-white dark:bg-slate-800 rounded-2xl shadow-2xl p-6 animate-scale-in">
            <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-4">
              반려 처리
            </h3>
            <p className="text-slate-600 dark:text-slate-400 mb-4">
              <strong>{actionLoan.customer?.name}</strong>님의 대출 건을 반려합니다.
            </p>
            <label className="label">반려 사유 *</label>
            <textarea
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              rows={4}
              className="input-field resize-none mb-6"
              placeholder="반려 사유를 입력하세요..."
            />
            <div className="flex justify-end gap-3">
              <button
                onClick={() => {
                  setActionLoan(null);
                  setRejectionReason('');
                }}
                className="btn-secondary"
              >
                취소
              </button>
              <button
                onClick={handleReject}
                disabled={processing}
                className="btn-danger"
              >
                {processing ? '처리중...' : '반려'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

