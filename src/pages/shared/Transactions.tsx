import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { FileText, ArrowUpRight, ArrowDownLeft, Filter, Download } from 'lucide-react';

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

const Transactions: React.FC = () => {
  const { auth, transactions, formatCurrency } = useApp();
  const user = auth.user;

  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  if (!user) return null;

  const myTransactions = transactions
    .filter(t => t.userId === user.id)
    .sort((a, b) => new Date(b.dateDemande).getTime() - new Date(a.dateDemande).getTime());

  const filteredTransactions = myTransactions.filter(t => {
    if (typeFilter !== 'all' && t.type !== typeFilter) return false;
    if (statusFilter !== 'all' && t.statut !== statusFilter) return false;
    return true;
  });

  // Stats
  const totalDeposits = myTransactions
    .filter(t => t.type === 'depot' && (t.statut === 'approuve' || t.statut === 'complete'))
    .reduce((sum, t) => sum + t.montant, 0);
  const totalWithdrawals = myTransactions
    .filter(t => t.type === 'retrait' && (t.statut === 'approuve' || t.statut === 'complete'))
    .reduce((sum, t) => sum + t.montant, 0);
  const totalGains = myTransactions
    .filter(t => t.type === 'gain_tache' && t.statut === 'complete')
    .reduce((sum, t) => sum + t.montant, 0);

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'depot': return 'Dépôt';
      case 'retrait': return 'Retrait';
      case 'gain_tache': return 'Gain tâche';
      case 'paiement_tache': return 'Paiement tâche';
      case 'remboursement': return 'Remboursement';
      default: return type;
    }
  };

  const getTypeIcon = (type: string) => {
    if (type === 'depot' || type === 'gain_tache' || type === 'remboursement') {
      return <ArrowDownLeft className="text-green-500" size={20} />;
    }
    return <ArrowUpRight className="text-red-500" size={20} />;
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'approuve':
      case 'complete':
        return <span className="px-2 py-1 text-xs rounded-full bg-green-100 text-green-700">Complété</span>;
      case 'en_attente':
        return <span className="px-2 py-1 text-xs rounded-full bg-yellow-100 text-yellow-700">En attente</span>;
      case 'rejete':
        return <span className="px-2 py-1 text-xs rounded-full bg-red-100 text-red-700">Rejeté</span>;
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-800">Historique des transactions</h1>
        <button className="flex items-center gap-2 px-4 py-2 bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow text-gray-600">
          <Download size={20} />
          Exporter
        </button>
      </div>

      {/* Publicité in-article */}
      <InArticleAd />

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl shadow-sm p-5">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-green-100 rounded-xl">
              <ArrowDownLeft className="text-green-600" size={24} />
            </div>
            <div>
              <p className="text-sm text-gray-500">Total entrées</p>
              <p className="text-xl font-bold text-green-600">{formatCurrency(totalDeposits + totalGains)}</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-5">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-red-100 rounded-xl">
              <ArrowUpRight className="text-red-600" size={24} />
            </div>
            <div>
              <p className="text-sm text-gray-500">Total sorties</p>
              <p className="text-xl font-bold text-red-600">{formatCurrency(totalWithdrawals)}</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-5">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-blue-100 rounded-xl">
              <FileText className="text-blue-600" size={24} />
            </div>
            <div>
              <p className="text-sm text-gray-500">Total transactions</p>
              <p className="text-xl font-bold text-blue-600">{myTransactions.length}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-sm p-4">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex items-center gap-2">
            <Filter size={20} className="text-gray-400" />
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="all">Tous les types</option>
              <option value="depot">Dépôts</option>
              <option value="retrait">Retraits</option>
              <option value="gain_tache">Gains</option>
            </select>
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="all">Tous les statuts</option>
            <option value="en_attente">En attente</option>
            <option value="approuve">Complété</option>
            <option value="rejete">Rejeté</option>
          </select>
        </div>
      </div>

      {/* Transactions List */}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Type</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Description</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Date</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Montant</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Statut</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Référence</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {filteredTransactions.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-gray-500">
                    <FileText size={48} className="mx-auto mb-2 text-gray-300" />
                    Aucune transaction trouvée
                  </td>
                </tr>
              ) : (
                filteredTransactions.map((trans) => (
                  <tr key={trans.id} className="hover:bg-gray-50">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        {getTypeIcon(trans.type)}
                        <span className="font-medium text-gray-800">{getTypeLabel(trans.type)}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <p className="text-sm text-gray-600 max-w-xs truncate">{trans.description}</p>
                    </td>
                    <td className="py-3 px-4 text-sm text-gray-600">
                      {new Date(trans.dateDemande).toLocaleDateString('fr-FR', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </td>
                    <td className="py-3 px-4">
                      <span className={`font-bold ${
                        trans.type === 'depot' || trans.type === 'gain_tache' 
                          ? 'text-green-600' 
                          : 'text-red-600'
                      }`}>
                        {trans.type === 'depot' || trans.type === 'gain_tache' ? '+' : '-'}
                        {formatCurrency(trans.montant)}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      {getStatusBadge(trans.statut)}
                    </td>
                    <td className="py-3 px-4">
                      <code className="text-xs bg-gray-100 px-2 py-1 rounded">{trans.reference}</code>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Transactions;
