import React from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import StatCard from '../../components/StatCard';
import { Briefcase, DollarSign, CheckSquare, Clock, Wallet, ArrowRight, Star } from 'lucide-react';

const WorkerDashboard: React.FC = () => {
  const { auth, tasks, submissions, formatCurrency } = useApp();
  const user = auth.user;

  if (!user) return null;

  // Stats
  const mySubmissions = submissions.filter(s => s.utilisateurId === user.id);
  const validatedSubmissions = mySubmissions.filter(s => s.statut === 'validee');
  const pendingSubmissions = mySubmissions.filter(s => s.statut === 'en_attente');
  const totalEarned = validatedSubmissions.reduce((sum, s) => sum + s.montant, 0);

  // Available tasks
  const availableTasks = tasks.filter(t => 
    t.statut === 'active' && 
    t.quantiteRestante > 0 &&
    !mySubmissions.some(s => s.tacheId === t.id)
  ).slice(0, 6);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-800">Dashboard Travailleur</h1>
        <Link
          to="/dashboard/taches"
          className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
        >
          <Briefcase size={20} />
          Voir les tâches
        </Link>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Solde disponible"
          value={formatCurrency(user.solde)}
          icon={Wallet}
          color="green"
        />
        <StatCard
          title="Total gagné"
          value={formatCurrency(totalEarned)}
          icon={DollarSign}
          color="blue"
        />
        <StatCard
          title="Tâches validées"
          value={validatedSubmissions.length}
          icon={CheckSquare}
          color="purple"
        />
        <StatCard
          title="En attente"
          value={pendingSubmissions.length}
          icon={Clock}
          color="orange"
        />
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Link
          to="/dashboard/taches"
          className="bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl p-6 text-white hover:shadow-lg transition-shadow"
        >
          <Briefcase size={32} className="mb-3" />
          <h3 className="font-semibold text-lg">Tâches disponibles</h3>
          <p className="text-green-100 text-sm mt-1">{availableTasks.length} nouvelles tâches</p>
        </Link>
        <Link
          to="/dashboard/mes-soumissions"
          className="bg-white rounded-xl shadow-sm p-6 hover:shadow-md transition-shadow flex items-center gap-4"
        >
          <div className="p-3 bg-purple-100 rounded-xl">
            <CheckSquare className="text-purple-600" size={24} />
          </div>
          <div>
            <h3 className="font-semibold text-gray-800">Mes soumissions</h3>
            <p className="text-sm text-gray-500">{pendingSubmissions.length} en attente</p>
          </div>
        </Link>
        <Link
          to="/dashboard/retrait"
          className="bg-white rounded-xl shadow-sm p-6 hover:shadow-md transition-shadow flex items-center gap-4"
        >
          <div className="p-3 bg-orange-100 rounded-xl">
            <Wallet className="text-orange-600" size={24} />
          </div>
          <div>
            <h3 className="font-semibold text-gray-800">Demander un retrait</h3>
            <p className="text-sm text-gray-500">Solde: {formatCurrency(user.solde)}</p>
          </div>
        </Link>
      </div>

      {/* Available Tasks */}
      <div className="bg-white rounded-xl shadow-sm">
        <div className="p-4 border-b flex items-center justify-between">
          <h2 className="font-semibold text-gray-800">Tâches disponibles</h2>
          <Link to="/dashboard/taches" className="flex items-center gap-1 text-blue-600 hover:underline text-sm">
            Voir tout <ArrowRight size={16} />
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 p-4">
          {availableTasks.map((task) => (
            <div key={task.id} className="border rounded-xl p-4 hover:border-blue-300 hover:shadow-sm transition-all">
              <div className="flex items-start justify-between mb-3">
                <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded-full">
                  {task.categorie}
                </span>
                <span className="text-lg font-bold text-green-600">
                  {formatCurrency(task.prixUnitaire)}
                </span>
              </div>
              <h3 className="font-semibold text-gray-800 mb-2">{task.titre}</h3>
              <p className="text-sm text-gray-500 mb-3 line-clamp-2">{task.description}</p>
              <div className="flex items-center justify-between text-sm text-gray-500 mb-3">
                <span className="flex items-center gap-1">
                  <Clock size={14} />
                  ~{task.dureeEstimee} min
                </span>
                <span>{task.quantiteRestante} restantes</span>
              </div>
              <Link
                to={`/dashboard/taches/${task.id}`}
                className="block w-full py-2 bg-blue-600 text-white text-center rounded-lg hover:bg-blue-700 transition-colors"
              >
                Voir la tâche
              </Link>
            </div>
          ))}
          {availableTasks.length === 0 && (
            <div className="col-span-full p-8 text-center text-gray-500">
              <Briefcase size={48} className="mx-auto mb-3 text-gray-300" />
              <p>Aucune tâche disponible pour le moment</p>
              <p className="text-sm">Revenez plus tard pour de nouvelles opportunités</p>
            </div>
          )}
        </div>
      </div>

      {/* Recent Submissions */}
      <div className="bg-white rounded-xl shadow-sm">
        <div className="p-4 border-b flex items-center justify-between">
          <h2 className="font-semibold text-gray-800">Mes soumissions récentes</h2>
          <Link to="/dashboard/mes-soumissions" className="text-blue-600 hover:underline text-sm">
            Voir tout
          </Link>
        </div>
        <div className="divide-y">
          {mySubmissions.slice(0, 5).map((sub) => (
            <div key={sub.id} className="p-4 flex items-center justify-between hover:bg-gray-50">
              <div>
                <p className="font-medium text-gray-800">{sub.tacheTitre}</p>
                <p className="text-sm text-gray-500">
                  {new Date(sub.dateSoumission).toLocaleDateString('fr-FR', {
                    day: 'numeric',
                    month: 'short',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </p>
              </div>
              <div className="text-right">
                <p className="font-medium text-green-600">{formatCurrency(sub.montant)}</p>
                <span className={`text-xs px-2 py-1 rounded-full ${
                  sub.statut === 'validee' ? 'bg-green-100 text-green-700' :
                  sub.statut === 'en_attente' ? 'bg-yellow-100 text-yellow-700' :
                  'bg-red-100 text-red-700'
                }`}>
                  {sub.statut === 'validee' ? '✓ Validée' :
                   sub.statut === 'en_attente' ? '⏳ En attente' : '✗ Rejetée'}
                </span>
              </div>
            </div>
          ))}
          {mySubmissions.length === 0 && (
            <div className="p-8 text-center text-gray-500">
              Vous n'avez pas encore soumis de tâches
            </div>
          )}
        </div>
      </div>

      {/* Tips */}
      <div className="bg-gradient-to-r from-blue-500 to-indigo-600 rounded-xl p-6 text-white">
        <div className="flex items-start gap-4">
          <Star size={32} className="flex-shrink-0" />
          <div>
            <h3 className="font-semibold text-lg">Conseil du jour</h3>
            <p className="text-blue-100 mt-1">
              Pour maximiser vos gains, concentrez-vous sur les tâches avec les instructions les plus claires 
              et fournissez des preuves de qualité pour une validation rapide !
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WorkerDashboard;
