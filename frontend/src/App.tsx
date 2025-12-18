import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import LoanApplication from './pages/LoanApplication';
import Reception from './pages/Reception';
import Approval from './pages/Approval';
import Execution from './pages/Execution';
import RejectionNotice from './pages/RejectionNotice';
import DocumentManagement from './pages/DocumentManagement';
import OverdueCheck from './pages/OverdueCheck';
import GraceRequest from './pages/GraceRequest';
import Collection from './pages/Collection';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="application" element={<LoanApplication />} />
          <Route path="reception" element={<Reception />} />
          <Route path="approval" element={<Approval />} />
          <Route path="execution" element={<Execution />} />
          <Route path="rejection" element={<RejectionNotice />} />
          <Route path="documents" element={<DocumentManagement />} />
          <Route path="overdue" element={<OverdueCheck />} />
          <Route path="grace" element={<GraceRequest />} />
          <Route path="collection" element={<Collection />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;

