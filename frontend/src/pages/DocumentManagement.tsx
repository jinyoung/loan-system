import { useEffect, useState } from 'react';
import { FolderOpen, RefreshCw, FileCheck, FileX, Upload } from 'lucide-react';
import { loanApi } from '../services/api';
import { Loan } from '../types/loan';
import StatusBadge from '../components/StatusBadge';
import LoanDetailModal from '../components/LoanDetailModal';

export default function DocumentManagement() {
  const [loans, setLoans] = useState<Loan[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedLoan, setSelectedLoan] = useState<Loan | null>(null);

  const fetchLoans = () => {
    setLoading(true);
    loanApi.getExecuted()
      .then(setLoans)
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchLoans();
  }, []);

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

  // Mock document status
  const documents = [
    { name: '대출계약서', status: 'complete' },
    { name: '신분증 사본', status: 'complete' },
    { name: '소득증빙서류', status: 'complete' },
    { name: '담보설정서류', status: 'pending' },
  ];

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
            <FolderOpen className="w-8 h-8 text-primary-500" />
            서류 관리
          </h1>
          <p className="text-slate-500 dark:text-slate-400">
            실행된 대출의 서류를 관리합니다. ({loans.length}건)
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
            <FolderOpen className="w-8 h-8 text-slate-400" />
          </div>
          <h3 className="text-lg font-medium text-slate-700 dark:text-slate-300 mb-2">
            관리 대상이 없습니다
          </h3>
          <p className="text-slate-500 dark:text-slate-400">
            실행된 대출 건이 없습니다.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {loans.map((loan) => (
            <div
              key={loan.id}
              className="card overflow-hidden"
            >
              {/* Header */}
              <div 
                className="p-6 border-b border-slate-200 dark:border-slate-700 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors"
                onClick={() => setSelectedLoan(loan)}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-green-400 to-green-500 flex items-center justify-center text-sm font-medium text-white">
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

                <div className="grid grid-cols-3 gap-4 text-sm">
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
                  <div>
                    <p className="text-slate-500 dark:text-slate-400">실행일</p>
                    <p className="font-medium text-slate-700 dark:text-slate-300">{formatDate(loan.executedAt)}</p>
                  </div>
                </div>
              </div>

              {/* Documents */}
              <div className="p-6 bg-slate-50 dark:bg-slate-700/30">
                <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-4">서류 현황</h4>
                <div className="space-y-3">
                  {documents.map((doc, index) => (
                    <div key={index} className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        {doc.status === 'complete' ? (
                          <FileCheck className="w-4 h-4 text-green-500" />
                        ) : (
                          <FileX className="w-4 h-4 text-orange-500" />
                        )}
                        <span className="text-sm text-slate-700 dark:text-slate-300">{doc.name}</span>
                      </div>
                      {doc.status === 'complete' ? (
                        <span className="text-xs px-2 py-1 rounded-full bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400">
                          완료
                        </span>
                      ) : (
                        <button className="text-xs px-2 py-1 rounded-full bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-400 flex items-center gap-1 hover:bg-primary-200 dark:hover:bg-primary-900/50 transition-colors">
                          <Upload className="w-3 h-3" />
                          업로드
                        </button>
                      )}
                    </div>
                  ))}
                </div>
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

