import { useEffect, useState } from 'react';
import { PlayCircle, RefreshCw, Banknote } from 'lucide-react';
import { loanApi } from '../services/api';
import { Loan } from '../types/loan';
import LoanTable from '../components/LoanTable';
import LoanDetailModal from '../components/LoanDetailModal';

export default function Execution() {
  const [loans, setLoans] = useState<Loan[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedLoan, setSelectedLoan] = useState<Loan | null>(null);
  const [actionLoan, setActionLoan] = useState<Loan | null>(null);
  const [accountNumber, setAccountNumber] = useState('');
  const [processing, setProcessing] = useState(false);

  const fetchLoans = () => {
    setLoading(true);
    loanApi.getApproved()
      .then(setLoans)
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchLoans();
  }, []);

  const handleExecute = async () => {
    if (!actionLoan) return;
    if (!accountNumber.trim()) {
      alert('입금계좌를 입력해주세요.');
      return;
    }
    
    setProcessing(true);
    try {
      await loanApi.execute(actionLoan.id, {
        handler: '영업점실행담당',
        accountNumber,
        memo: '대출 실행 완료',
      });
      setActionLoan(null);
      setAccountNumber('');
      fetchLoans();
      alert('대출 실행이 완료되었습니다.');
    } catch (error) {
      console.error('실행 실패:', error);
      alert('대출 실행에 실패했습니다.');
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
            <PlayCircle className="w-8 h-8 text-primary-500" />
            대출 실행
          </h1>
          <p className="text-slate-500 dark:text-slate-400">
            승인된 대출 건을 실행합니다. ({loans.length}건)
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

      {/* Table */}
      <LoanTable 
        loans={loans}
        onSelect={setSelectedLoan}
        showActions
        actionLabel="실행"
        onAction={setActionLoan}
      />

      {/* Detail Modal */}
      {selectedLoan && (
        <LoanDetailModal 
          loan={selectedLoan} 
          onClose={() => setSelectedLoan(null)} 
        />
      )}

      {/* Execution Modal */}
      {actionLoan && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm" onClick={() => setActionLoan(null)} />
          <div className="relative w-full max-w-md bg-white dark:bg-slate-800 rounded-2xl shadow-2xl p-6 animate-scale-in">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-green-500 to-green-600 flex items-center justify-center">
                <Banknote className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                  대출 실행
                </h3>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  {actionLoan.customer?.name}님의 대출 건
                </p>
              </div>
            </div>
            
            <div className="p-4 bg-slate-50 dark:bg-slate-700/50 rounded-xl mb-6">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-slate-500 dark:text-slate-400">대출금액</p>
                  <p className="font-semibold text-slate-900 dark:text-white">
                    {actionLoan.loanAmount ? new Intl.NumberFormat('ko-KR', { style: 'currency', currency: 'KRW', maximumFractionDigits: 0 }).format(actionLoan.loanAmount) : '-'}
                  </p>
                </div>
                <div>
                  <p className="text-slate-500 dark:text-slate-400">이자율</p>
                  <p className="font-semibold text-slate-900 dark:text-white">
                    {actionLoan.interestRate}%
                  </p>
                </div>
              </div>
            </div>

            <label className="label">입금계좌 *</label>
            <input
              type="text"
              value={accountNumber}
              onChange={(e) => setAccountNumber(e.target.value)}
              className="input-field mb-6"
              placeholder="123-456-789012"
            />
            
            <div className="flex justify-end gap-3">
              <button
                onClick={() => {
                  setActionLoan(null);
                  setAccountNumber('');
                }}
                className="btn-secondary"
              >
                취소
              </button>
              <button
                onClick={handleExecute}
                disabled={processing}
                className="btn-primary"
              >
                {processing ? '처리중...' : '실행'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

