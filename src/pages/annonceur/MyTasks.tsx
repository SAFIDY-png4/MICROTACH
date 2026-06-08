import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { Briefcase, Eye, Pause, Play, Trash2, DollarSign, CheckCircle } from 'lucide-react';

const MyTasks: React.FC = () => {
  const { auth, tasks, updateTask, updateUser, formatCurrency } = useApp();
  const user = auth.user;

  const [statusFilter, setStatusFilter] = useState<string>('all');

  if (!user) return null;

  const myTasks = tasks.filter(t => t.annonceurId === user.id);
  const filteredTasks = myTasks.filter(t => 
    statusFilter === 'all' || t.statut === statusFilter
  );

  const handlePauseTask = (taskId: string) => {
    const task = tasks.find(t => t.id === taskId);
    if (task) {
      updateTask({ ...task, statut: 'pausee' });
    }
  };

  const handleResumeTask = (taskId: string) => {
    const task = tasks.find(t => t.id === taskId);
    if (task) {
      updateTask({ ...task, statut: 'active' });
    }
  };

  const handleCancelTask = (taskId: string) => {
    const task = tasks.find(t => t.id === taskId);
    if (task) {
      // Refund remaining amount
      const refundAmount = task.prixUnitaire * task.quantiteRestante;
      updateTask({ ...task, statut: 'annulee', quantiteRestante: 0 });
      updateUser({
        ...user,
        solde: user.solde + refundAmount,
        soldeGele: user.soldeGele - (task.prixUnitaire * task.quantiteRestante),
      });
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return <span className="px-2 py-1 text-xs rounded-full bg-green-100 text-green-700">Active</span>;
      case 'pausee':
        return <span className="px-2 py-1 text-xs rounded-full bg-yellow-100 text-yellow-700">En pause</span>;
      case 'terminee':
        return <span className="px-2 py-1 text-xs rounded-full bg-blue-100 text-blue-700">Terminée</span>;
      case 'annulee':
        return <span className="px-2 py-1 text-xs rounded-full bg-red-100 text-red-700">Annulée</span>;
      default:
        return <span className="px-2 py-1 text-xs rounded-full bg-gray-100 text-gray-700">{status}</span>;
    }
  };

  // Stats
  const activeTasks = myTasks.filter(t => t.statut === 'active').length;
  const completedTasks = myTasks.filter(t => t.statut === 'terminee').length;
  const totalSpent = myTasks.reduce((sum, t) => sum + (t.quantiteValidee * t.prixUnitaire), 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-800">Mes tâches</h1>
        <Link
          to="/dashboard/creer-tache"
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Briefcase size={20} />
          Nouvelle tâche
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl shadow-sm p-5">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-blue-100 rounded-xl">
              <Briefcase className="text-blue-600" size={24} />
            </div>
            <div>
              <p className="text-sm text-gray-500">Total tâches</p>
              <p className="text-xl font-bold text-gray-800">{myTasks.length}</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-5">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-green-100 rounded-xl">
              <CheckCircle className="text-green-600" size={24} />
            </div>
            <div>
              <p className="text-sm text-gray-500">Actives</p>
              <p className="text-xl font-bold text-green-600">{activeTasks}</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-5">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-purple-100 rounded-xl">
              <CheckCircle className="text-purple-600" size={24} />
            </div>
            <div>
              <p className="text-sm text-gray-500">Terminées</p>
              <p className="text-xl font-bold text-purple-600">{completedTasks}</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-5">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-orange-100 rounded-xl">
              <DollarSign className="text-orange-600" size={24} />
            </div>
            <div>
              <p className="text-sm text-gray-500">Total dépensé</p>
              <p className="text-xl font-bold text-orange-600">{formatCurrency(totalSpent)}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Filter */}
      <div className="flex gap-2 flex-wrap">
        {['all', 'active', 'pausee', 'terminee', 'annulee'].map(status => (
          <button
            key={status}
            onClick={() => setStatusFilter(status)}
            className={`px-4 py-2 rounded-lg transition-colors ${
              statusFilter === status
                ? 'bg-blue-600 text-white'
                : 'bg-white text-gray-600 hover:bg-gray-50 shadow-sm'
            }`}
          >
            {status === 'all' ? 'Toutes' :
             status === 'active' ? 'Actives' :
             status === 'pausee' ? 'En pause' :
             status === 'terminee' ? 'Terminées' : 'Annulées'}
          </button>
        ))}
      </div>

      {/* Tasks List */}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Tâche</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Prix</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Progression</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Statut</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {filteredTasks.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-gray-500">
                    <Briefcase size={48} className="mx-auto mb-2 text-gray-300" />
                    Aucune tâche trouvée
                  </td>
                </tr>
              ) : (
                filteredTasks.map(task => (
                  <tr key={task.id} className="hover:bg-gray-50">
                    <td className="py-3 px-4">
                      <div>
                        <p className="font-medium text-gray-800">{task.titre}</p>
                        <p className="text-sm text-gray-500">{task.categorie}</p>
                      </div>
                    </td>
                    <td className="py-3 px-4 font-medium text-gray-800">
                      {formatCurrency(task.prixUnitaire)}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden w-24">
                          <div
                            className="h-full bg-blue-500 rounded-full transition-all"
                            style={{
                              width: `${((task.quantiteTotale - task.quantiteRestante) / task.quantiteTotale) * 100}%`,
                            }}
                          />
                        </div>
                        <span className="text-sm text-gray-600 whitespace-nowrap">
                          {task.quantiteValidee}/{task.quantiteTotale}
                        </span>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      {getStatusBadge(task.statut)}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors" title="Voir">
                          <Eye size={18} className="text-gray-600" />
                        </button>
                        {task.statut === 'active' && (
                          <button
                            onClick={() => handlePauseTask(task.id)}
                            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                            title="Mettre en pause"
                          >
                            <Pause size={18} className="text-yellow-600" />
                          </button>
                        )}
                        {task.statut === 'pausee' && (
                          <button
                            onClick={() => handleResumeTask(task.id)}
                            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                            title="Reprendre"
                          >
                            <Play size={18} className="text-green-600" />
                          </button>
                        )}
                        {(task.statut === 'active' || task.statut === 'pausee') && (
                          <button
                            onClick={() => handleCancelTask(task.id)}
                            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                            title="Annuler"
                          >
                            <Trash2 size={18} className="text-red-600" />
                          </button>
                        )}
                      </div>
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

export default MyTasks;
