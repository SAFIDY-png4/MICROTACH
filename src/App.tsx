import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext';
import Layout from './components/Layout';
import Login from './pages/Login';
import Register from './pages/Register';
import AdminDashboard from './pages/dashboards/AdminDashboard';
import AdvertiserDashboard from './pages/dashboards/AdvertiserDashboard';
import WorkerDashboard from './pages/dashboards/WorkerDashboard';
import CreateTask from './pages/annonceur/CreateTask';
import MyTasks from './pages/annonceur/MyTasks';
import Submissions from './pages/annonceur/Submissions';
import Deposit from './pages/annonceur/Deposit';
import TaskList from './pages/worker/TaskList';
import TaskDetail from './pages/worker/TaskDetail';
import MySubmissions from './pages/worker/MySubmissions';
import Withdrawal from './pages/worker/Withdrawal';
import Transactions from './pages/shared/Transactions';
import AdminUsers from './pages/admin/Users';
import AdminStatistics from './pages/admin/Statistics';
import Affiliation from './pages/worker/Affiliation';

// Protected Route wrapper
const ProtectedRoute: React.FC<{ children: React.ReactNode; allowedRoles?: string[] }> = ({ 
  children, 
  allowedRoles 
}) => {
  const { auth } = useApp();

  if (!auth.isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && auth.user && !allowedRoles.includes(auth.user.role)) {
    return <Navigate to="/dashboard" replace />;
  }

  return <Layout>{children}</Layout>;
};

// Dashboard router based on role
const DashboardRouter: React.FC = () => {
  const { auth } = useApp();

  if (!auth.user) return <Navigate to="/login" replace />;

  switch (auth.user.role) {
    case 'admin':
      return <AdminDashboard />;
    case 'annonceur':
      return <AdvertiserDashboard />;
    case 'utilisateur':
      return <WorkerDashboard />;
    default:
      return <Navigate to="/login" replace />;
  }
};

const AppRoutes: React.FC = () => {
  return (
    <Routes>
      {/* Public routes */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Protected routes */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <DashboardRouter />
          </ProtectedRoute>
        }
      />

      {/* Advertiser routes */}
      <Route
        path="/dashboard/creer-tache"
        element={
          <ProtectedRoute allowedRoles={['annonceur']}>
            <CreateTask />
          </ProtectedRoute>
        }
      />
      <Route
        path="/dashboard/mes-taches"
        element={
          <ProtectedRoute allowedRoles={['annonceur']}>
            <MyTasks />
          </ProtectedRoute>
        }
      />
      <Route
        path="/dashboard/soumissions"
        element={
          <ProtectedRoute allowedRoles={['annonceur']}>
            <Submissions />
          </ProtectedRoute>
        }
      />
      <Route
        path="/dashboard/depot"
        element={
          <ProtectedRoute allowedRoles={['annonceur']}>
            <Deposit />
          </ProtectedRoute>
        }
      />

      {/* Worker routes */}
      <Route
        path="/dashboard/taches"
        element={
          <ProtectedRoute allowedRoles={['utilisateur']}>
            <TaskList />
          </ProtectedRoute>
        }
      />
      <Route
        path="/dashboard/taches/:id"
        element={
          <ProtectedRoute allowedRoles={['utilisateur']}>
            <TaskDetail />
          </ProtectedRoute>
        }
      />
      <Route
        path="/dashboard/mes-soumissions"
        element={
          <ProtectedRoute allowedRoles={['utilisateur']}>
            <MySubmissions />
          </ProtectedRoute>
        }
      />
      <Route
        path="/dashboard/mes-gains"
        element={
          <ProtectedRoute allowedRoles={['utilisateur']}>
            <MySubmissions />
          </ProtectedRoute>
        }
      />
      <Route
        path="/dashboard/affiliation"
        element={
          <ProtectedRoute allowedRoles={['utilisateur']}>
            <Affiliation />
          </ProtectedRoute>
        }
      />

      {/* Worker routes - retrait uniquement pour workers */}
      <Route
        path="/dashboard/retrait"
        element={
          <ProtectedRoute allowedRoles={['utilisateur']}>
            <Withdrawal />
          </ProtectedRoute>
        }
      />
      <Route
        path="/dashboard/transactions"
        element={
          <ProtectedRoute allowedRoles={['annonceur', 'utilisateur']}>
            <Transactions />
          </ProtectedRoute>
        }
      />

      {/* Admin routes */}
      <Route
        path="/dashboard/depots"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AdminDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/dashboard/retraits"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AdminDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/dashboard/utilisateurs"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AdminUsers />
          </ProtectedRoute>
        }
      />
      <Route
        path="/dashboard/taches-admin"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AdminDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/dashboard/statistiques"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AdminStatistics />
          </ProtectedRoute>
        }
      />
      <Route
        path="/dashboard/parametres"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AdminDashboard />
          </ProtectedRoute>
        }
      />

      {/* Default redirect */}
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
};

const App: React.FC = () => {
  return (
    <AppProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AppProvider>
  );
};

export default App;
