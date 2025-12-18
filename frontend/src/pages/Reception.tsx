import { useEffect, useState } from 'react';
import { ClipboardCheck, RefreshCw } from 'lucide-react';
import { loanApi } from '../services/api';
import { Loan } from '../types/loan';
import LoanTable from '../components/LoanTable';
import LoanDetailModal from '../components/LoanDetailModal';

export default function Reception() {
  const [loans, setLoans] = useState<Loan[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedLoan, setSelectedLoan] = useState<Loan | null>(null);
  const [processing, setProcessing] = useState<number | null>(null);

  const fetchLoans = () => {
    setLoading(true);
    loanApi.getApplied()
      .then(setLoans)
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchLoans();
  }, []);

  const handleReceive = async (loan: Loan) => {
    if (!confirm(`${loan.customer?.name}님의 대출 건을 접수하시겠습니까?`)) return;
    
    setProcessing(loan.id);
    try {
      await loanApi.receive(loan.id, {
        handler: '영업점담당자',
        memo: '접수 완료',
      });
      fetchLoans();
      alert('접수가 완료되었습니다.');
    } catch (error) {
      console.error('접수 실패:', error);
      alert('접수에 실패했습니다.');
    } finally {
      setProcessing(null);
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
            <ClipboardCheck className="w-8 h-8 text-primary-500" />
            접수
          </h1>
          <p className="text-slate-500 dark:text-slate-400">
            신청된 대출 건을 접수합니다. ({loans.length}건)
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
        actionLabel="접수"
        onAction={handleReceive}
      />

      {/* Modal */}
      {selectedLoan && (
        <LoanDetailModal 
          loan={selectedLoan} 
          onClose={() => setSelectedLoan(null)} 
        />
      )}
    </div>
  );
}

