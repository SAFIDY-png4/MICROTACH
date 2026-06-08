import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { taskCategories } from '../../data/mockData';
import { Search, Clock, Briefcase, ChevronDown } from 'lucide-react';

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

const TaskList: React.FC = () => {
  const { tasks, submissions, auth, formatCurrency } = useApp();
  const user = auth.user;

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [sortBy, setSortBy] = useState<'price' | 'date' | 'time'>('date');

  if (!user) return null;

  // Filter tasks
  const mySubmissionTaskIds = submissions
    .filter(s => s.utilisateurId === user.id)
    .map(s => s.tacheId);

  const availableTasks = tasks.filter(t => {
    if (t.statut !== 'active' || t.quantiteRestante <= 0) return false;
    if (mySubmissionTaskIds.includes(t.id)) return false;
    if (searchTerm && !t.titre.toLowerCase().includes(searchTerm.toLowerCase())) return false;
    if (selectedCategory && t.categorie !== selectedCategory) return false;
    return true;
  });

  // Sort tasks
  const sortedTasks = [...availableTasks].sort((a, b) => {
    switch (sortBy) {
      case 'price':
        return b.prixUnitaire - a.prixUnitaire;
      case 'time':
        return a.dureeEstimee - b.dureeEstimee;
      default:
        return new Date(b.dateCreation).getTime() - new Date(a.dateCreation).getTime();
    }
  });

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-800">Tâches disponibles</h1>

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-sm p-4">
        <div className="flex flex-col md:flex-row gap-4">
          {/* Search */}
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Rechercher une tâche..."
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          {/* Category filter */}
          <div className="relative">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="appearance-none pl-4 pr-10 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">Toutes catégories</option>
              {taskCategories.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" size={16} />
          </div>

          {/* Sort */}
          <div className="relative">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'price' | 'date' | 'time')}
              className="appearance-none pl-4 pr-10 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="date">Plus récentes</option>
              <option value="price">Meilleur prix</option>
              <option value="time">Plus rapide</option>
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" size={16} />
          </div>
        </div>
      </div>

      {/* Task count */}
      <p className="text-gray-600">
        {sortedTasks.length} tâche{sortedTasks.length > 1 ? 's' : ''} disponible{sortedTasks.length > 1 ? 's' : ''}
      </p>

      {/* Publicité in-article */}
      <InArticleAd />

      {/* Tasks Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {sortedTasks.map((task) => (
          <div key={task.id} className="bg-white rounded-xl shadow-sm hover:shadow-md transition-all overflow-hidden">
            <div className="p-5">
              <div className="flex items-start justify-between mb-3">
                <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded-full">
                  {task.categorie}
                </span>
                <span className="text-xl font-bold text-green-600">
                  {formatCurrency(task.prixUnitaire)}
                </span>
              </div>
              
              <h3 className="font-semibold text-gray-800 mb-2 line-clamp-2">{task.titre}</h3>
              <p className="text-sm text-gray-500 mb-4 line-clamp-2">{task.description}</p>
              
              <div className="flex items-center gap-4 text-sm text-gray-500 mb-4">
                <span className="flex items-center gap-1">
                  <Clock size={14} />
                  ~{task.dureeEstimee} min
                </span>
                <span className="flex items-center gap-1">
                  <Briefcase size={14} />
                  {task.quantiteRestante} restantes
                </span>
              </div>

              {/* Progress bar */}
              <div className="mb-4">
                <div className="flex justify-between text-xs text-gray-500 mb-1">
                  <span>Progression</span>
                  <span>{task.quantiteTotale - task.quantiteRestante}/{task.quantiteTotale}</span>
                </div>
                <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full transition-all"
                    style={{
                      width: `${((task.quantiteTotale - task.quantiteRestante) / task.quantiteTotale) * 100}%`,
                    }}
                  />
                </div>
              </div>

              {/* Proof types */}
              <div className="flex flex-wrap gap-1 mb-4">
                {task.preuvesRequises.map(proof => (
                  <span key={proof} className="text-xs px-2 py-1 bg-gray-100 text-gray-600 rounded">
                    {proof === 'screenshot' && '📸'}
                    {proof === 'description' && '✍️'}
                    {proof === 'url' && '🔗'}
                    {' '}{proof}
                  </span>
                ))}
              </div>

              <Link
                to={`/dashboard/taches/${task.id}`}
                className="block w-full py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-center rounded-lg hover:from-blue-700 hover:to-indigo-700 transition-all font-medium"
              >
                Voir les détails
              </Link>
            </div>
          </div>
        ))}
      </div>

      {sortedTasks.length === 0 && (
        <div className="bg-white rounded-xl shadow-sm p-12 text-center">
          <Briefcase size={64} className="mx-auto mb-4 text-gray-300" />
          <h3 className="text-xl font-semibold text-gray-800 mb-2">Aucune tâche disponible</h3>
          <p className="text-gray-500">
            {searchTerm || selectedCategory
              ? 'Essayez de modifier vos filtres de recherche'
              : 'Revenez plus tard pour de nouvelles opportunités'}
          </p>
        </div>
      )}
    </div>
  );
};

export default TaskList;
