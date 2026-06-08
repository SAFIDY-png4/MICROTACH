import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import StatCard from '../../components/StatCard';
import { Users, Briefcase, DollarSign, Clock, CheckCircle, XCircle, TrendingUp, Smartphone, Bitcoin } from 'lucide-react';

const AdminDashboard: React.FC = () => {
  const { users, tasks, transactions, formatCurrency, updateTransaction, updateUser, addNotification } = useApp();
  const [, setRefreshKey] = useState(0);

  // Auto-refresh simulation
  useEffect(() => {
    const interval = setInterval(() => {
      setRefreshKey(prev => prev + 1);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  // Stats calculations
  const totalUsers = users.filter(u => u.role !== 'admin').length;
  const totalWorkers = users.filter(u => u.role === 'utilisateur').length;
  const totalAdvertisers = users.filter(u => u.role === 'annonceur').length;
  const activeTasks = tasks.filter(t => t.statut === 'active').length;
  const pendingDeposits = transactions.filter(t => t.type === 'depot' && t.statut === 'en_attente').length;
  const pendingWithdrawals = transactions.filter(t => t.type === 'retrait' && t.statut === 'en_attente').length;
  
  const totalPlatformRevenue = transactions
    .filter(t => t.statut === 'approuve' || t.statut === 'complete')
    .reduce((sum, t) => {
      if (t.type === 'depot') return sum + t.montant * 0.1; // 10% commission
      return sum;
    }, 0);

  const pendingDepositTransactions = transactions.filter(t => t.type === 'depot' && t.statut === 'en_attente');
  const pendingWithdrawalTransactions = transactions.filter(t => t.type === 'retrait' && t.statut === 'en_attente');

  const handleApproveDeposit = (transaction: typeof transactions[0]) => {
    // Update transaction status
    updateTransaction({
      ...transaction,
      statut: 'approuve',
      adminId: 'admin-1',
      dateTraitement: new Date(),
    });

    // Credit user account
    const user = users.find(u => u.id === transaction.userId);
    if (user) {
      updateUser({
        ...user,
        solde: user.solde + transaction.montant,
      });
    }

    // Notify user
    addNotification({
      destinataireId: transaction.userId,
      type: 'depot_approuve',
      titre: 'Dépôt approuvé',
      message: `Votre dépôt de ${formatCurrency(transaction.montant)} a été approuvé.`,
      referenceType: 'transaction',
      referenceId: transaction.id,
      lue: false,
    });
  };

  const handleRejectDeposit = (transaction: typeof transactions[0]) => {
    updateTransaction({
      ...transaction,
      statut: 'rejete',
      adminId: 'admin-1',
      dateTraitement: new Date(),
    });

    addNotification({
      destinataireId: transaction.userId,
      type: 'depot_rejete',
      titre: 'Dépôt rejeté',
      message: `Votre dépôt de ${formatCurrency(transaction.montant)} a été rejeté.`,
      referenceType: 'transaction',
      referenceId: transaction.id,
      lue: false,
    });
  };

  const handleApproveWithdrawal = (transaction: typeof transactions[0]) => {
    updateTransaction({
      ...transaction,
      statut: 'approuve',
      adminId: 'admin-1',
      dateTraitement: new Date(),
    });

    // Deduct from user account
    const user = users.find(u => u.id === transaction.userId);
    if (user) {
      updateUser({
        ...user,
        solde: user.solde - transaction.montant,
      });
    }

    addNotification({
      destinataireId: transaction.userId,
      type: 'retrait_approuve',
      titre: 'Retrait approuvé',
      message: `Votre retrait de ${formatCurrency(transaction.montant)} a été traité.`,
      referenceType: 'transaction',
      referenceId: transaction.id,
      lue: false,
    });
  };

  const handleRejectWithdrawal = (transaction: typeof transactions[0]) => {
    updateTransaction({
      ...transaction,
      statut: 'rejete',
      adminId: 'admin-1',
      dateTraitement: new Date(),
    });

    addNotification({
      destinataireId: transaction.userId,
      type: 'retrait_rejete',
      titre: 'Retrait rejeté',
      message: `Votre retrait de ${formatCurrency(transaction.montant)} a été rejeté.`,
      referenceType: 'transaction',
      referenceId: transaction.id,
      lue: false,
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-800">Tableau de bord Admin</h1>
        <div className="flex items-center gap-2 text-sm text-gray-500">
          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
          Mise à jour automatique (5s)
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Utilisateurs"
          value={totalUsers}
          icon={Users}
          color="blue"
          subtitle={`${totalWorkers} workers, ${totalAdvertisers} annonceurs`}
        />
        <StatCard
          title="Tâches Actives"
          value={activeTasks}
          icon={Briefcase}
          color="green"
        />
        <StatCard
          title="Dépôts en attente"
          value={pendingDeposits}
          icon={Clock}
          color="orange"
        />
        <StatCard
          title="Retraits en attente"
          value={pendingWithdrawals}
          icon={DollarSign}
          color="purple"
        />
      </div>

      {/* Revenue */}
      <div className="bg-gradient-to-r from-green-500 to-emerald-600 rounded-xl p-6 text-white">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-green-100">Revenus de la plateforme</p>
            <p className="text-3xl font-bold mt-1">{formatCurrency(totalPlatformRevenue)}</p>
            <p className="text-sm text-green-100 mt-2">Commission de 10% sur les dépôts</p>
          </div>
          <TrendingUp size={48} className="text-green-200" />
        </div>
      </div>

      {/* Pending Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pending Deposits */}
        <div className="bg-white rounded-xl shadow-sm">
          <div className="p-4 border-b flex items-center justify-between">
            <h2 className="font-semibold text-gray-800">Dépôts en attente</h2>
            <span className="px-2 py-1 bg-orange-100 text-orange-700 text-sm rounded-full">
              {pendingDepositTransactions.length}
            </span>
          </div>
          <div className="divide-y max-h-96 overflow-y-auto">
            {pendingDepositTransactions.length === 0 ? (
              <div className="p-8 text-center text-gray-500">
                <CheckCircle size={48} className="mx-auto mb-2 text-green-300" />
                Aucun dépôt en attente
              </div>
            ) : (
              pendingDepositTransactions.map((trans) => (
                <div key={trans.id} className="p-4 hover:bg-gray-50">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      {trans.methodePaiement === 'MVola' ? (
                        <Smartphone className="text-yellow-500" size={20} />
                      ) : (
                        <Bitcoin className="text-orange-500" size={20} />
                      )}
                      <div>
                        <p className="font-medium text-gray-800">{trans.userNom}</p>
                        <p className="text-sm text-gray-500">
                          {trans.methodePaiement} - {trans.numeroPaiement}
                        </p>
                      </div>
                    </div>
                    <p className="font-bold text-green-600">{formatCurrency(trans.montant)}</p>
                  </div>
                  <p className="text-xs text-gray-400 mb-2">
                    Réf: {trans.reference} • {new Date(trans.dateDemande).toLocaleDateString('fr-FR')}
                  </p>
                  
                  {/* Preuve de paiement */}
                  {trans.preuvePaiement && (
                    <div className="mb-3">
                      <p className="text-xs text-gray-500 mb-1">📸 Preuve de paiement:</p>
                      <img
                        src={trans.preuvePaiement}
                        alt="Preuve"
                        className="max-h-32 rounded-lg border cursor-pointer hover:opacity-90"
                        onClick={() => window.open(trans.preuvePaiement, '_blank')}
                      />
                    </div>
                  )}
                  
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleApproveDeposit(trans)}
                      className="flex-1 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors flex items-center justify-center gap-1"
                    >
                      <CheckCircle size={16} />
                      Approuver
                    </button>
                    <button
                      onClick={() => handleRejectDeposit(trans)}
                      className="flex-1 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors flex items-center justify-center gap-1"
                    >
                      <XCircle size={16} />
                      Rejeter
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Pending Withdrawals */}
        <div className="bg-white rounded-xl shadow-sm">
          <div className="p-4 border-b flex items-center justify-between">
            <h2 className="font-semibold text-gray-800">Retraits en attente</h2>
            <span className="px-2 py-1 bg-purple-100 text-purple-700 text-sm rounded-full">
              {pendingWithdrawalTransactions.length}
            </span>
          </div>
          <div className="divide-y max-h-96 overflow-y-auto">
            {pendingWithdrawalTransactions.length === 0 ? (
              <div className="p-8 text-center text-gray-500">
                <CheckCircle size={48} className="mx-auto mb-2 text-green-300" />
                Aucun retrait en attente
              </div>
            ) : (
              pendingWithdrawalTransactions.map((trans) => (
                <div key={trans.id} className="p-4 hover:bg-gray-50">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      {trans.methodePaiement === 'MVola' ? (
                        <Smartphone className="text-yellow-500" size={20} />
                      ) : (
                        <Bitcoin className="text-orange-500" size={20} />
                      )}
                      <div>
                        <p className="font-medium text-gray-800">{trans.userNom}</p>
                        <p className="text-sm text-gray-500">
                          {trans.methodePaiement}: {trans.numeroPaiement}
                        </p>
                      </div>
                    </div>
                    <p className="font-bold text-purple-600">{formatCurrency(trans.montant)}</p>
                  </div>
                  <p className="text-xs text-gray-400 mb-3">
                    Réf: {trans.reference} • {new Date(trans.dateDemande).toLocaleDateString('fr-FR')}
                  </p>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleApproveWithdrawal(trans)}
                      className="flex-1 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors flex items-center justify-center gap-1"
                    >
                      <CheckCircle size={16} />
                      Approuver
                    </button>
                    <button
                      onClick={() => handleRejectWithdrawal(trans)}
                      className="flex-1 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors flex items-center justify-center gap-1"
                    >
                      <XCircle size={16} />
                      Rejeter
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-white rounded-xl shadow-sm">
        <div className="p-4 border-b">
          <h2 className="font-semibold text-gray-800">Activité récente</h2>
        </div>
        <div className="divide-y">
          {transactions.slice(0, 10).map((trans) => (
            <div key={trans.id} className="p-4 flex items-center justify-between hover:bg-gray-50">
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-lg ${
                  trans.type === 'depot' ? 'bg-green-100 text-green-600' : 'bg-purple-100 text-purple-600'
                }`}>
                  {trans.type === 'depot' ? <DollarSign size={20} /> : <TrendingUp size={20} />}
                </div>
                <div>
                  <p className="font-medium text-gray-800">
                    {trans.type === 'depot' ? 'Dépôt' : 'Retrait'} - {trans.userNom}
                  </p>
                  <p className="text-sm text-gray-500">{trans.reference}</p>
                </div>
              </div>
              <div className="text-right">
                <p className={`font-bold ${trans.type === 'depot' ? 'text-green-600' : 'text-purple-600'}`}>
                  {trans.type === 'depot' ? '+' : '-'}{formatCurrency(trans.montant)}
                </p>
                <span className={`text-xs px-2 py-1 rounded-full ${
                  trans.statut === 'approuve' ? 'bg-green-100 text-green-700' :
                  trans.statut === 'en_attente' ? 'bg-yellow-100 text-yellow-700' :
                  'bg-red-100 text-red-700'
                }`}>
                  {trans.statut === 'approuve' ? 'Approuvé' :
                   trans.statut === 'en_attente' ? 'En attente' : 'Rejeté'}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
