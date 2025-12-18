import { useEffect, useState } from 'react';
import { AlertTriangle, RefreshCw, Clock, Phone, ArrowRight } from 'lucide-react';
import { loanApi } from '../services/api';
import { Loan } from '../types/loan';
import StatusBadge from '../components/StatusBadge';
import LoanDetailModal from '../components/LoanDetailModal';

export default function OverdueCheck() {
  const [loans, setLoans] = useState<Loan[]>([]);
  const [executedLoans, setExecutedLoans] = useState<Loan[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedLoan, setSelectedLoan] = useState<Loan | null>(null);
  const [overdueModal, setOverdueModal] = useState<Loan | null>(null);
  const [overdueDays, setOverdueDays] = useState(1);
  const [processing, setProcessing] = useState(false);

  const fetchLoans = () => {
    setLoading(true);
    Promise.all([
      loanApi.getOverdue(),
      loanApi.getExecuted()
    ]).then(([overdueData, executedData]) => {
      setLoans(overdueData);
      setExecutedLoans(executedData);
    }).catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchLoans();
  }, []);

  const handleMarkOverdue = async () => {
    if (!overdueModal) return;
    
    setProcessing(true);
    try {
      await loanApi.markOverdue(overdueModal.id, overdueDays, '관리담당자', `연체 ${overdueDays}일`);
      setOverdueModal(null);
      setOverdueDays(1);
      fetchLoans();
      alert('연체 등록이 완료되었습니다.');
    } catch (error) {
      console.error('연체 등록 실패:', error);
      alert('연체 등록에 실패했습니다.');
    } finally {
      setProcessing(false);
    }
  };

  const handleRequestGrace = async (loan: Loan) => {
    const reason = prompt('유예 요청 사유를 입력하세요:');
    if (!reason) return;

    setProcessing(true);
    try {
      await loanApi.requestGrace(loan.id, {
        handler: '고객',
        graceReason: reason,
      });
      fetchLoans();
      alert('유예 요청이 완료되었습니다.');
    } catch (error) {
      console.error('유예 요청 실패:', error);
      alert('유예 요청에 실패했습니다.');
    } finally {
      setProcessing(false);
    }
  };

  const handleCollect = async (loan: Loan) => {
    if (!confirm(`${loan.customer?.name}님의 대출 건을 추심 등록하시겠습니까?`)) return;

    setProcessing(true);
    try {
      await loanApi.collect(loan.id, {
        handler: '관리담당자',
        memo: '추심 등록',
      });
      fetchLoans();
      alert('추심 등록이 완료되었습니다.');
    } catch (error) {
      console.error('추심 등록 실패:', error);
      alert('추심 등록에 실패했습니다.');
    } finally {
      setProcessing(false);
    }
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
            <AlertTriangle className="w-8 h-8 text-orange-500" />
            연체 확인
          </h1>
          <p className="text-slate-500 dark:text-slate-400">
            연체 현황을 확인하고 관리합니다.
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
        <div className="card p-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-orange-100 dark:bg-orange-900/30 flex items-center justify-center">
              <AlertTriangle className="w-6 h-6 text-orange-500" />
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-900 dark:text-white">{loans.length}</p>
              <p className="text-sm text-slate-500 dark:text-slate-400">연체 건수</p>
            </div>
          </div>
        </div>
        <div className="card p-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
              <Clock className="w-6 h-6 text-green-500" />
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-900 dark:text-white">{executedLoans.length}</p>
              <p className="text-sm text-slate-500 dark:text-slate-400">정상 대출</p>
            </div>
          </div>
        </div>
        <div className="card p-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-red-100 dark:bg-red-900/30 flex items-center justify-center">
              <Phone className="w-6 h-6 text-red-500" />
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-900 dark:text-white">
                {loans.filter(l => l.overdueDays > 30).length}
              </p>
              <p className="text-sm text-slate-500 dark:text-slate-400">30일 이상 연체</p>
            </div>
          </div>
        </div>
      </div>

      {/* Register Overdue */}
      {executedLoans.length > 0 && (
        <div className="card p-6">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">실행 대출 목록</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">연체 등록이 필요한 경우 해당 건을 선택하세요.</p>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-700/50 border-b border-slate-200 dark:border-slate-700">
                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 dark:text-slate-400">고객명</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 dark:text-slate-400">상품명</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 dark:text-slate-400">대출금액</th>
                  <th className="px-4 py-3 text-right text-xs font-semibold text-slate-500 dark:text-slate-400">액션</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                {executedLoans.slice(0, 5).map((loan) => (
                  <tr key={loan.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/30">
                    <td className="px-4 py-3 text-sm text-slate-900 dark:text-white">{loan.customer?.name}</td>
                    <td className="px-4 py-3 text-sm text-slate-700 dark:text-slate-300">{loan.productName}</td>
                    <td className="px-4 py-3 text-sm text-slate-700 dark:text-slate-300">{formatCurrency(loan.loanAmount)}</td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => setOverdueModal(loan)}
                        className="text-sm text-orange-600 dark:text-orange-400 hover:text-orange-700 font-medium"
                      >
                        연체등록
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Overdue List */}
      <div>
        <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-4">연체 목록</h2>
        {loans.length === 0 ? (
          <div className="card p-12 text-center">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
              <Clock className="w-8 h-8 text-green-500" />
            </div>
            <h3 className="text-lg font-medium text-slate-700 dark:text-slate-300 mb-2">
              연체 건이 없습니다
            </h3>
            <p className="text-slate-500 dark:text-slate-400">
              모든 대출이 정상 상환 중입니다.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {loans.map((loan) => (
              <div key={loan.id} className="card p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                      loan.overdueDays > 30 
                        ? 'bg-gradient-to-br from-red-400 to-red-500' 
                        : 'bg-gradient-to-br from-orange-400 to-orange-500'
                    } text-white text-sm font-medium`}>
                      {loan.overdueDays}
                    </div>
                    <div>
                      <p className="font-medium text-slate-900 dark:text-white">{loan.customer?.name}</p>
                      <p className="text-sm text-slate-500">연체 {loan.overdueDays}일</p>
                    </div>
                  </div>
                  <StatusBadge status={loan.status} size="sm" />
                </div>

                <div className="grid grid-cols-2 gap-4 text-sm mb-4">
                  <div>
                    <p className="text-slate-500">상품명</p>
                    <p className="font-medium text-slate-700 dark:text-slate-300">{loan.productName}</p>
                  </div>
                  <div>
                    <p className="text-slate-500">대출금액</p>
                    <p className="font-medium text-slate-700 dark:text-slate-300">{formatCurrency(loan.loanAmount)}</p>
                  </div>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => handleRequestGrace(loan)}
                    disabled={processing}
                    className="flex-1 btn-secondary text-sm py-2 flex items-center justify-center gap-1"
                  >
                    <Clock className="w-4 h-4" />
                    유예요청
                  </button>
                  <button
                    onClick={() => handleCollect(loan)}
                    disabled={processing}
                    className="flex-1 btn-danger text-sm py-2 flex items-center justify-center gap-1"
                  >
                    추심등록
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Detail Modal */}
      {selectedLoan && (
        <LoanDetailModal 
          loan={selectedLoan} 
          onClose={() => setSelectedLoan(null)} 
        />
      )}

      {/* Overdue Registration Modal */}
      {overdueModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm" onClick={() => setOverdueModal(null)} />
          <div className="relative w-full max-w-md bg-white dark:bg-slate-800 rounded-2xl shadow-2xl p-6 animate-scale-in">
            <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-4">
              연체 등록
            </h3>
            <p className="text-slate-600 dark:text-slate-400 mb-4">
              <strong>{overdueModal.customer?.name}</strong>님의 대출 건을 연체 등록합니다.
            </p>
            <label className="label">연체일수 *</label>
            <input
              type="number"
              min="1"
              value={overdueDays}
              onChange={(e) => setOverdueDays(Number(e.target.value))}
              className="input-field mb-6"
            />
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setOverdueModal(null)}
                className="btn-secondary"
              >
                취소
              </button>
              <button
                onClick={handleMarkOverdue}
                disabled={processing}
                className="bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white font-medium py-2.5 px-5 rounded-xl transition-all"
              >
                {processing ? '처리중...' : '등록'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

