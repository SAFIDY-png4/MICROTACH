import React, { useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import StatCard from '../../components/StatCard';
import { Users, Briefcase, DollarSign, TrendingUp, ArrowUpRight, ArrowDownLeft } from 'lucide-react';

// In-Article Ad Component
const InArticleAd: React.FC<{ className?: string }> = ({ className = '' }) => {
  useEffect(() => {
    try {
      (window as any).adsbygoogle = (window as any).adsbygoogle || [];
      (window as any).adsbygoogle.push({});
    } catch (e) {
      // AdSense not loaded yet
    }
  }, []);

  return (
    <div className={`in-article-ad my-6 ${className}`}>
      <p className="text-xs text-gray-400 text-center mb-2">Publicité</p>
      <ins
        className="adsbygoogle"
        style={{ display: 'block', textAlign: 'center' }}
        data-ad-layout="in-article"
        data-ad-format="fluid"
        data-ad-client="ca-pub-3050836304844413"
        data-ad-slot="1354173797"
      />
    </div>
  );
};

const Statistics: React.FC = () => {
  const { users, tasks, submissions, transactions, formatCurrency } = useApp();

  // User stats
  const totalUsers = users.filter(u => u.role !== 'admin').length;
  const totalWorkers = users.filter(u => u.role === 'utilisateur').length;
  const totalAdvertisers = users.filter(u => u.role === 'annonceur').length;
  const activeUsers = users.filter(u => u.status === 'actif' && u.role !== 'admin').length;

  // Task stats
  const totalTasks = tasks.length;
  const activeTasks = tasks.filter(t => t.statut === 'active').length;
  const completedTasks = tasks.filter(t => t.statut === 'terminee').length;
  const totalSubmissions = submissions.length;
  const validatedSubmissions = submissions.filter(s => s.statut === 'validee').length;
  const pendingSubmissions = submissions.filter(s => s.statut === 'en_attente').length;

  // Financial stats
  const totalDeposits = transactions
    .filter(t => t.type === 'depot' && (t.statut === 'approuve' || t.statut === 'complete'))
    .reduce((sum, t) => sum + t.montant, 0);
  const totalWithdrawals = transactions
    .filter(t => t.type === 'retrait' && (t.statut === 'approuve' || t.statut === 'complete'))
    .reduce((sum, t) => sum + t.montant, 0);
  const pendingDeposits = transactions
    .filter(t => t.type === 'depot' && t.statut === 'en_attente')
    .reduce((sum, t) => sum + t.montant, 0);
  const pendingWithdrawals = transactions
    .filter(t => t.type === 'retrait' && t.statut === 'en_attente')
    .reduce((sum, t) => sum + t.montant, 0);
  
  // Commission sur campagnes (5% sur chaque création de tâche)
  const totalCampaignSpent = tasks.reduce((sum, t) => sum + (t.prixUnitaire * t.quantiteTotale), 0);
  const platformRevenue = totalCampaignSpent * 0.05; // 5% commission

  // User balances
  const totalUserBalance = users
    .filter(u => u.role !== 'admin')
    .reduce((sum, u) => sum + u.solde, 0);
  const totalFrozenBalance = users
    .filter(u => u.role !== 'admin')
    .reduce((sum, u) => sum + u.soldeGele, 0);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-800">Statistiques de la plateforme</h1>

      {/* Main Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Revenus plateforme"
          value={formatCurrency(platformRevenue)}
          icon={TrendingUp}
          color="green"
          subtitle="5% commission campagnes"
        />
        <StatCard
          title="Total dépôts"
          value={formatCurrency(totalDeposits)}
          icon={ArrowDownLeft}
          color="blue"
        />
        <StatCard
          title="Total retraits (Binance)"
          value={formatCurrency(totalWithdrawals)}
          icon={ArrowUpRight}
          color="purple"
        />
        <StatCard
          title="Utilisateurs actifs"
          value={activeUsers}
          icon={Users}
          color="orange"
        />
      </div>

      {/* Publicité in-article */}
      <InArticleAd />

      {/* Detailed Sections */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* User Statistics */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <Users className="text-blue-500" size={24} />
            Statistiques utilisateurs
          </h2>
          <div className="space-y-4">
            <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
              <span className="text-gray-600">Total utilisateurs</span>
              <span className="font-bold text-gray-800">{totalUsers}</span>
            </div>
            <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
              <span className="text-gray-600">Travailleurs</span>
              <span className="font-bold text-green-600">{totalWorkers}</span>
            </div>
            <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
              <span className="text-gray-600">Annonceurs</span>
              <span className="font-bold text-blue-600">{totalAdvertisers}</span>
            </div>
            <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
              <span className="text-gray-600">Total soldes utilisateurs</span>
              <span className="font-bold text-gray-800">{formatCurrency(totalUserBalance)}</span>
            </div>
            <div className="flex justify-between items-center p-3 bg-orange-50 rounded-lg">
              <span className="text-gray-600">Total soldes gelés</span>
              <span className="font-bold text-orange-600">{formatCurrency(totalFrozenBalance)}</span>
            </div>
          </div>
        </div>

        {/* Task Statistics */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <Briefcase className="text-purple-500" size={24} />
            Statistiques tâches
          </h2>
          <div className="space-y-4">
            <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
              <span className="text-gray-600">Total tâches</span>
              <span className="font-bold text-gray-800">{totalTasks}</span>
            </div>
            <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
              <span className="text-gray-600">Tâches actives</span>
              <span className="font-bold text-green-600">{activeTasks}</span>
            </div>
            <div className="flex justify-between items-center p-3 bg-blue-50 rounded-lg">
              <span className="text-gray-600">Tâches terminées</span>
              <span className="font-bold text-blue-600">{completedTasks}</span>
            </div>
            <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
              <span className="text-gray-600">Total soumissions</span>
              <span className="font-bold text-gray-800">{totalSubmissions}</span>
            </div>
            <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
              <span className="text-gray-600">Soumissions validées</span>
              <span className="font-bold text-green-600">{validatedSubmissions}</span>
            </div>
            <div className="flex justify-between items-center p-3 bg-yellow-50 rounded-lg">
              <span className="text-gray-600">Soumissions en attente</span>
              <span className="font-bold text-yellow-600">{pendingSubmissions}</span>
            </div>
          </div>
        </div>

        {/* Financial Statistics */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <DollarSign className="text-green-500" size={24} />
            Statistiques financières
          </h2>
          <div className="space-y-4">
            <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
              <span className="text-gray-600">Total dépôts (MVola/Binance)</span>
              <span className="font-bold text-green-600">{formatCurrency(totalDeposits)}</span>
            </div>
            <div className="flex justify-between items-center p-3 bg-purple-50 rounded-lg">
              <span className="text-gray-600">Total retraits (Binance)</span>
              <span className="font-bold text-purple-600">{formatCurrency(totalWithdrawals)}</span>
            </div>
            <div className="flex justify-between items-center p-3 bg-yellow-50 rounded-lg">
              <span className="text-gray-600">Dépôts en attente</span>
              <span className="font-bold text-yellow-600">{formatCurrency(pendingDeposits)}</span>
            </div>
            <div className="flex justify-between items-center p-3 bg-orange-50 rounded-lg">
              <span className="text-gray-600">Retraits en attente</span>
              <span className="font-bold text-orange-600">{formatCurrency(pendingWithdrawals)}</span>
            </div>
            <div className="flex justify-between items-center p-3 bg-emerald-50 rounded-lg">
              <span className="text-gray-600">Commission campagnes (5%)</span>
              <span className="font-bold text-emerald-600">{formatCurrency(platformRevenue)}</span>
            </div>
            <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
              <span className="text-gray-600">Volume campagnes créé</span>
              <span className="font-bold text-gray-600">{formatCurrency(totalCampaignSpent)}</span>
            </div>
          </div>
        </div>

        {/* Quick Summary */}
        <div className="bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl shadow-sm p-6 text-white">
          <h2 className="text-lg font-semibold mb-4">Résumé rapide</h2>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-blue-100">Flux net (dépôts - retraits)</span>
              <span className="font-bold">{formatCurrency(totalDeposits - totalWithdrawals)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-blue-100">Argent en circulation</span>
              <span className="font-bold">{formatCurrency(totalUserBalance)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-blue-100">Argent gelé (tâches)</span>
              <span className="font-bold">{formatCurrency(totalFrozenBalance)}</span>
            </div>
            <div className="border-t border-blue-400 pt-3 mt-3">
              <div className="flex justify-between">
                <span className="text-blue-100">Taux de validation</span>
                <span className="font-bold">
                  {totalSubmissions > 0 
                    ? `${Math.round((validatedSubmissions / totalSubmissions) * 100)}%`
                    : 'N/A'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Statistics;
