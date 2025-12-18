import { useEffect, useState } from 'react';
import { Gavel, RefreshCw, Phone, Mail, CheckCircle, AlertCircle } from 'lucide-react';
import { loanApi } from '../services/api';
import { Loan } from '../types/loan';
import StatusBadge from '../components/StatusBadge';
import LoanDetailModal from '../components/LoanDetailModal';

export default function Collection() {
  const [loans, setLoans] = useState<Loan[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedLoan, setSelectedLoan] = useState<Loan | null>(null);
  const [processing, setProcessing] = useState<number | null>(null);

  const fetchLoans = () => {
    setLoading(true);
    loanApi.getCollected()
      .then(setLoans)
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchLoans();
  }, []);

  const handleComplete = async (loan: Loan) => {
    if (!confirm(`${loan.customer?.name}님의 추심을 완료 처리하시겠습니까?`)) return;
    
    setProcessing(loan.id);
    try {
      await loanApi.complete(loan.id, {
        handler: '추심담당자',
        memo: '추심 완료 - 상환 완료',
      });
      fetchLoans();
      alert('추심 완료 처리되었습니다.');
    } catch (error) {
      console.error('추심 완료 실패:', error);
      alert('추심 완료에 실패했습니다.');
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

  // Calculate total amount
  const totalAmount = loans.reduce((sum, loan) => sum + (loan.loanAmount || 0), 0);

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
            <Gavel className="w-8 h-8 text-purple-500" />
            추심
          </h1>
          <p className="text-slate-500 dark:text-slate-400">
            추심 대상을 관리하고 진행 상태를 추적합니다.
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

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="card p-6 bg-gradient-to-br from-purple-500 to-purple-600 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-purple-100 text-sm mb-1">추심 대상</p>
              <p className="text-3xl font-bold">{loans.length}건</p>
            </div>
            <Gavel className="w-10 h-10 text-purple-200" />
          </div>
        </div>
        <div className="card p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-500 dark:text-slate-400 text-sm mb-1">총 추심 금액</p>
              <p className="text-2xl font-bold text-slate-900 dark:text-white">{formatCurrency(totalAmount)}</p>
            </div>
            <AlertCircle className="w-10 h-10 text-red-400" />
          </div>
        </div>
        <div className="card p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-500 dark:text-slate-400 text-sm mb-1">평균 연체일</p>
              <p className="text-2xl font-bold text-slate-900 dark:text-white">
                {loans.length > 0 
                  ? Math.round(loans.reduce((sum, l) => sum + l.overdueDays, 0) / loans.length) 
                  : 0}일
              </p>
            </div>
            <Phone className="w-10 h-10 text-orange-400" />
          </div>
        </div>
      </div>

      {/* List */}
      {loans.length === 0 ? (
        <div className="card p-12 text-center">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
            <CheckCircle className="w-8 h-8 text-green-500" />
          </div>
          <h3 className="text-lg font-medium text-slate-700 dark:text-slate-300 mb-2">
            추심 대상이 없습니다
          </h3>
          <p className="text-slate-500 dark:text-slate-400">
            현재 추심 대상인 대출 건이 없습니다.
          </p>
        </div>
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-700/50 border-b border-slate-200 dark:border-slate-700">
                  <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">고객정보</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">대출정보</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">연체현황</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">상태</th>
                  <th className="px-6 py-4 text-center text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">연락</th>
                  <th className="px-6 py-4 text-right text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">액션</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                {loans.map((loan) => (
                  <tr 
                    key={loan.id}
                    className="hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-purple-400 to-purple-500 flex items-center justify-center text-white font-medium">
                          {loan.customer?.name?.charAt(0) || '?'}
                        </div>
                        <div>
                          <p 
                            className="font-medium text-slate-900 dark:text-white cursor-pointer hover:text-primary-600"
                            onClick={() => setSelectedLoan(loan)}
                          >
                            {loan.customer?.name}
                          </p>
                          <p className="text-sm text-slate-500 dark:text-slate-400">
                            {loan.customer?.phone}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-sm font-medium text-slate-900 dark:text-white">
                        {loan.productName}
                      </p>
                      <p className="text-sm text-slate-500 dark:text-slate-400">
                        {formatCurrency(loan.loanAmount)}
                      </p>
                    </td>
                    <td className="px-6 py-4">
                      <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-medium ${
                        loan.overdueDays > 60 
                          ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                          : loan.overdueDays > 30
                          ? 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400'
                          : 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400'
                      }`}>
                        <AlertCircle className="w-4 h-4" />
                        {loan.overdueDays}일 연체
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <StatusBadge status={loan.status} size="sm" />
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-center gap-2">
                        <button className="p-2 rounded-lg bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 hover:bg-blue-200 dark:hover:bg-blue-900/50 transition-colors">
                          <Phone className="w-4 h-4" />
                        </button>
                        <button className="p-2 rounded-lg bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 hover:bg-green-200 dark:hover:bg-green-900/50 transition-colors">
                          <Mail className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => handleComplete(loan)}
                        disabled={processing === loan.id}
                        className="inline-flex items-center gap-1 px-4 py-2 text-sm font-medium text-white bg-gradient-to-r from-green-500 to-green-600 rounded-lg hover:from-green-600 hover:to-green-700 transition-all disabled:opacity-50"
                      >
                        <CheckCircle className="w-4 h-4" />
                        완료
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
    </div>
  );
}

