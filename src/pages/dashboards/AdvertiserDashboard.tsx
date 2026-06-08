import React from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import StatCard from '../../components/StatCard';
import { Briefcase, DollarSign, CheckSquare, Clock, PlusCircle, Eye, Pause, Play } from 'lucide-react';

const AdvertiserDashboard: React.FC = () => {
  const { auth, tasks, submissions, formatCurrency, updateTask } = useApp();
  const user = auth.user;

  if (!user) return null;

  // Stats
  const myTasks = tasks.filter(t => t.annonceurId === user.id);
  const activeTasks = myTasks.filter(t => t.statut === 'active');
  const pendingSubmissions = submissions.filter(s => {
    const task = tasks.find(t => t.id === s.tacheId);
    return task?.annonceurId === user.id && s.statut === 'en_attente';
  });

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

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-800">Dashboard Annonceur</h1>
        {user.solde >= 10 ? (
          <Link
            to="/dashboard/creer-tache"
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <PlusCircle size={20} />
            Créer une tâche
          </Link>
        ) : (
          <Link
            to="/dashboard/depot"
            className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
          >
            <DollarSign size={20} />
            Déposer pour créer
          </Link>
        )}
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Solde disponible"
          value={formatCurrency(user.solde)}
          icon={DollarSign}
          color="green"
        />
        <StatCard
          title="Solde gelé"
          value={formatCurrency(user.soldeGele)}
          icon={Clock}
          color="orange"
          subtitle="Tâches en cours"
        />
        <StatCard
          title="Tâches actives"
          value={activeTasks.length}
          icon={Briefcase}
          color="blue"
        />
        <StatCard
          title="Soumissions en attente"
          value={pendingSubmissions.length}
          icon={CheckSquare}
          color="purple"
        />
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Link
          to="/dashboard/depot"
          className="bg-white rounded-xl shadow-sm p-6 hover:shadow-md transition-shadow flex items-center gap-4"
        >
          <div className="p-3 bg-green-100 rounded-xl">
            <DollarSign className="text-green-600" size={24} />
          </div>
          <div>
            <h3 className="font-semibold text-gray-800">Faire un dépôt</h3>
            <p className="text-sm text-gray-500">Alimenter votre compte (MVola ou Binance)</p>
          </div>
        </Link>
        <Link
          to="/dashboard/soumissions"
          className="bg-white rounded-xl shadow-sm p-6 hover:shadow-md transition-shadow flex items-center gap-4"
        >
          <div className="p-3 bg-purple-100 rounded-xl">
            <CheckSquare className="text-purple-600" size={24} />
          </div>
          <div>
            <h3 className="font-semibold text-gray-800">Valider les soumissions</h3>
            <p className="text-sm text-gray-500">{pendingSubmissions.length} en attente</p>
          </div>
        </Link>
      </div>

      {/* Info */}
      <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
        <p className="text-sm text-blue-800">
          ℹ️ <strong>Information:</strong> Le solde de votre compte est uniquement utilisable pour créer des campagnes de tâches. 
          Les retraits ne sont pas disponibles pour les annonceurs.
        </p>
      </div>

      {/* My Tasks */}
      <div className="bg-white rounded-xl shadow-sm">
        <div className="p-4 border-b flex items-center justify-between">
          <h2 className="font-semibold text-gray-800">Mes tâches</h2>
          <Link to="/dashboard/mes-taches" className="text-blue-600 hover:underline text-sm">
            Voir tout
          </Link>
        </div>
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
              {myTasks.slice(0, 5).map((task) => (
                <tr key={task.id} className="hover:bg-gray-50">
                  <td className="py-3 px-4">
                    <p className="font-medium text-gray-800">{task.titre}</p>
                    <p className="text-sm text-gray-500">{task.categorie}</p>
                  </td>
                  <td className="py-3 px-4 font-medium text-gray-800">
                    {formatCurrency(task.prixUnitaire)}
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-blue-500 rounded-full"
                          style={{
                            width: `${((task.quantiteTotale - task.quantiteRestante) / task.quantiteTotale) * 100}%`,
                          }}
                        />
                      </div>
                      <span className="text-sm text-gray-600">
                        {task.quantiteTotale - task.quantiteRestante}/{task.quantiteTotale}
                      </span>
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <span className={`px-2 py-1 text-xs rounded-full ${
                      task.statut === 'active' ? 'bg-green-100 text-green-700' :
                      task.statut === 'pausee' ? 'bg-yellow-100 text-yellow-700' :
                      task.statut === 'terminee' ? 'bg-blue-100 text-blue-700' :
                      'bg-gray-100 text-gray-700'
                    }`}>
                      {task.statut === 'active' ? 'Active' :
                       task.statut === 'pausee' ? 'En pause' :
                       task.statut === 'terminee' ? 'Terminée' : task.statut}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2">
                      <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                        <Eye size={18} className="text-gray-600" />
                      </button>
                      {task.statut === 'active' && (
                        <button
                          onClick={() => handlePauseTask(task.id)}
                          className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                        >
                          <Pause size={18} className="text-yellow-600" />
                        </button>
                      )}
                      {task.statut === 'pausee' && (
                        <button
                          onClick={() => handleResumeTask(task.id)}
                          className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                        >
                          <Play size={18} className="text-green-600" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {myTasks.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-gray-500">
                    {user.solde >= 10 ? (
                      <>
                        Vous n'avez pas encore créé de tâches.
                        <Link to="/dashboard/creer-tache" className="text-blue-600 hover:underline ml-1">
                          Créer votre première tâche
                        </Link>
                      </>
                    ) : (
                      <>
                        <p className="mb-2">Solde insuffisant pour créer des tâches.</p>
                        <p className="text-sm">Déposez au moins <strong className="text-green-600">$10</strong> pour commencer.</p>
                        <Link to="/dashboard/depot" className="text-green-600 hover:underline ml-1 font-medium">
                          Faire un dépôt →
                        </Link>
                      </>
                    )}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Recent Submissions */}
      <div className="bg-white rounded-xl shadow-sm">
        <div className="p-4 border-b flex items-center justify-between">
          <h2 className="font-semibold text-gray-800">Soumissions récentes</h2>
          <Link to="/dashboard/soumissions" className="text-blue-600 hover:underline text-sm">
            Voir tout
          </Link>
        </div>
        <div className="divide-y">
          {submissions
            .filter(s => {
              const task = tasks.find(t => t.id === s.tacheId);
              return task?.annonceurId === user.id;
            })
            .slice(0, 5)
            .map((sub) => (
              <div key={sub.id} className="p-4 flex items-center justify-between hover:bg-gray-50">
                <div>
                  <p className="font-medium text-gray-800">{sub.utilisateurNom}</p>
                  <p className="text-sm text-gray-500">{sub.tacheTitre}</p>
                </div>
                <div className="text-right">
                  <p className="font-medium text-gray-800">{formatCurrency(sub.montant)}</p>
                  <span className={`text-xs px-2 py-1 rounded-full ${
                    sub.statut === 'validee' ? 'bg-green-100 text-green-700' :
                    sub.statut === 'en_attente' ? 'bg-yellow-100 text-yellow-700' :
                    'bg-red-100 text-red-700'
                  }`}>
                    {sub.statut === 'validee' ? 'Validée' :
                     sub.statut === 'en_attente' ? 'En attente' : 'Rejetée'}
                  </span>
                </div>
              </div>
            ))}
          {submissions.filter(s => {
            const task = tasks.find(t => t.id === s.tacheId);
            return task?.annonceurId === user.id;
          }).length === 0 && (
            <div className="p-8 text-center text-gray-500">
              Aucune soumission pour le moment
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdvertiserDashboard;
