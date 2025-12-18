import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  TrendingUp, 
  FileText, 
  CheckCircle, 
  XCircle, 
  PlayCircle, 
  AlertTriangle,
  Clock,
  Gavel,
  ArrowRight
} from 'lucide-react';
import { loanApi } from '../services/api';
import { DashboardStats, Loan } from '../types/loan';
import LoanTable from '../components/LoanTable';
import LoanDetailModal from '../components/LoanDetailModal';

export default function Dashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recentLoans, setRecentLoans] = useState<Loan[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedLoan, setSelectedLoan] = useState<Loan | null>(null);

  useEffect(() => {
    Promise.all([
      loanApi.getStats(),
      loanApi.getAll()
    ]).then(([statsData, loansData]) => {
      setStats(statsData);
      setRecentLoans(loansData.slice(0, 5));
    }).catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const statCards = [
    { label: '전체 대출', value: stats?.totalLoans || 0, icon: TrendingUp, color: 'from-blue-500 to-blue-600', link: '/reception' },
    { label: '신청 대기', value: stats?.appliedCount || 0, icon: FileText, color: 'from-indigo-500 to-indigo-600', link: '/reception' },
    { label: '승인 완료', value: stats?.approvedCount || 0, icon: CheckCircle, color: 'from-emerald-500 to-emerald-600', link: '/execution' },
    { label: '반려', value: stats?.rejectedCount || 0, icon: XCircle, color: 'from-red-500 to-red-600', link: '/rejection' },
    { label: '실행 완료', value: stats?.executedCount || 0, icon: PlayCircle, color: 'from-green-500 to-green-600', link: '/documents' },
    { label: '연체', value: stats?.overdueCount || 0, icon: AlertTriangle, color: 'from-orange-500 to-orange-600', link: '/overdue' },
    { label: '유예 요청', value: stats?.graceRequestedCount || 0, icon: Clock, color: 'from-amber-500 to-amber-600', link: '/grace' },
    { label: '추심', value: stats?.collectedCount || 0, icon: Gavel, color: 'from-purple-500 to-purple-600', link: '/collection' },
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
      <div>
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">
          대시보드
        </h1>
        <p className="text-slate-500 dark:text-slate-400">
          대출 현황을 한눈에 확인하세요.
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {statCards.map((stat, index) => (
          <Link
            key={stat.label}
            to={stat.link}
            className="card card-hover p-6 group"
            style={{ animationDelay: `${index * 50}ms` }}
          >
            <div className="flex items-start justify-between mb-4">
              <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center shadow-lg`}>
                <stat.icon className="w-6 h-6 text-white" />
              </div>
              <ArrowRight className="w-5 h-5 text-slate-300 dark:text-slate-600 group-hover:text-primary-500 group-hover:translate-x-1 transition-all" />
            </div>
            <p className="text-3xl font-bold text-slate-900 dark:text-white mb-1">
              {stat.value.toLocaleString()}
            </p>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              {stat.label}
            </p>
          </Link>
        ))}
      </div>

      {/* Recent Loans */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">
            최근 대출
          </h2>
          <Link 
            to="/reception" 
            className="text-sm text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 font-medium flex items-center gap-1"
          >
            전체보기 <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        <LoanTable 
          loans={recentLoans} 
          onSelect={setSelectedLoan}
        />
      </div>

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

