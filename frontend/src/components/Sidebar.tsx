import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, 
  FileText, 
  ClipboardCheck, 
  CheckCircle2, 
  PlayCircle, 
  XCircle, 
  FolderOpen, 
  AlertTriangle, 
  Clock, 
  Gavel,
  Building2
} from 'lucide-react';
import clsx from 'clsx';

const menuItems = [
  { path: '/dashboard', label: '대시보드', icon: LayoutDashboard, group: '홈' },
  { path: '/application', label: '대출신청', icon: FileText, group: '고객' },
  { path: '/reception', label: '접수', icon: ClipboardCheck, group: '영업점' },
  { path: '/approval', label: '대출승인', icon: CheckCircle2, group: '영업점' },
  { path: '/execution', label: '대출실행', icon: PlayCircle, group: '영업점' },
  { path: '/rejection', label: '반려알림', icon: XCircle, group: '영업점' },
  { path: '/documents', label: '서류관리', icon: FolderOpen, group: '관리' },
  { path: '/overdue', label: '연체확인', icon: AlertTriangle, group: '관리' },
  { path: '/grace', label: '유예요청처리', icon: Clock, group: '적격심사부' },
  { path: '/collection', label: '추심', icon: Gavel, group: '추심부서' },
];

const groupedMenu = menuItems.reduce((acc, item) => {
  if (!acc[item.group]) {
    acc[item.group] = [];
  }
  acc[item.group].push(item);
  return acc;
}, {} as Record<string, typeof menuItems>);

export default function Sidebar() {
  return (
    <aside className="w-72 bg-white dark:bg-slate-800 border-r border-slate-200 dark:border-slate-700 h-screen sticky top-0 overflow-y-auto">
      {/* Logo */}
      <div className="p-6 border-b border-slate-200 dark:border-slate-700">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-primary-600 flex items-center justify-center shadow-lg shadow-primary-500/30">
            <Building2 className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="font-bold text-lg text-slate-900 dark:text-white">대출 관리</h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">Loan Management System</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="p-4">
        {Object.entries(groupedMenu).map(([group, items]) => (
          <div key={group} className="mb-6">
            <h2 className="px-3 mb-2 text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
              {group}
            </h2>
            <ul className="space-y-1">
              {items.map((item) => (
                <li key={item.path}>
                  <NavLink
                    to={item.path}
                    className={({ isActive }) =>
                      clsx(
                        'flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 group',
                        isActive
                          ? 'bg-primary-50 dark:bg-primary-500/10 text-primary-600 dark:text-primary-400 font-medium'
                          : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700/50 hover:text-slate-900 dark:hover:text-white'
                      )
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <item.icon 
                          className={clsx(
                            'w-5 h-5 transition-transform group-hover:scale-110',
                            isActive ? 'text-primary-500' : ''
                          )} 
                        />
                        <span>{item.label}</span>
                        {isActive && (
                          <div className="ml-auto w-1.5 h-1.5 rounded-full bg-primary-500" />
                        )}
                      </>
                    )}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>
    </aside>
  );
}

