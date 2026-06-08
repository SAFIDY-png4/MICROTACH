import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Users as UsersIcon, Search, UserCheck, Shield } from 'lucide-react';

const Users: React.FC = () => {
  const { users, updateUser, formatCurrency } = useApp();

  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const filteredUsers = users.filter(u => {
    if (u.role === 'admin') return false;
    if (searchTerm && !`${u.prenom} ${u.nom} ${u.email}`.toLowerCase().includes(searchTerm.toLowerCase())) return false;
    if (roleFilter !== 'all' && u.role !== roleFilter) return false;
    if (statusFilter !== 'all' && u.status !== statusFilter) return false;
    return true;
  });

  const handleStatusChange = (userId: string, newStatus: 'actif' | 'suspendu' | 'banni') => {
    const user = users.find(u => u.id === userId);
    if (user) {
      updateUser({ ...user, status: newStatus });
    }
  };

  const getRoleLabel = (role: string) => {
    switch (role) {
      case 'annonceur': return 'Annonceur';
      case 'utilisateur': return 'Travailleur';
      default: return role;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'actif':
        return <span className="px-2 py-1 text-xs rounded-full bg-green-100 text-green-700">Actif</span>;
      case 'suspendu':
        return <span className="px-2 py-1 text-xs rounded-full bg-yellow-100 text-yellow-700">Suspendu</span>;
      case 'banni':
        return <span className="px-2 py-1 text-xs rounded-full bg-red-100 text-red-700">Banni</span>;
      default:
        return null;
    }
  };

  // Stats
  const totalWorkers = users.filter(u => u.role === 'utilisateur').length;
  const totalAdvertisers = users.filter(u => u.role === 'annonceur').length;
  const activeUsers = users.filter(u => u.status === 'actif' && u.role !== 'admin').length;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-800">Gestion des utilisateurs</h1>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl shadow-sm p-5">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-blue-100 rounded-xl">
              <UsersIcon className="text-blue-600" size={24} />
            </div>
            <div>
              <p className="text-sm text-gray-500">Total</p>
              <p className="text-xl font-bold text-gray-800">{users.filter(u => u.role !== 'admin').length}</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-5">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-green-100 rounded-xl">
              <UserCheck className="text-green-600" size={24} />
            </div>
            <div>
              <p className="text-sm text-gray-500">Travailleurs</p>
              <p className="text-xl font-bold text-gray-800">{totalWorkers}</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-5">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-purple-100 rounded-xl">
              <Shield className="text-purple-600" size={24} />
            </div>
            <div>
              <p className="text-sm text-gray-500">Annonceurs</p>
              <p className="text-xl font-bold text-gray-800">{totalAdvertisers}</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-5">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-yellow-100 rounded-xl">
              <UserCheck className="text-yellow-600" size={24} />
            </div>
            <div>
              <p className="text-sm text-gray-500">Actifs</p>
              <p className="text-xl font-bold text-gray-800">{activeUsers}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-sm p-4">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Rechercher par nom ou email..."
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="all">Tous les rôles</option>
            <option value="utilisateur">Travailleurs</option>
            <option value="annonceur">Annonceurs</option>
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="all">Tous les statuts</option>
            <option value="actif">Actif</option>
            <option value="suspendu">Suspendu</option>
            <option value="banni">Banni</option>
          </select>
        </div>
      </div>

      {/* Users Table */}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Utilisateur</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Contact</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Rôle</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Solde</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Inscription</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Statut</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-gray-500">
                    Aucun utilisateur trouvé
                  </td>
                </tr>
              ) : (
                filteredUsers.map((user) => (
                  <tr key={user.id} className="hover:bg-gray-50">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-bold text-sm">
                          {user.prenom.charAt(0)}{user.nom.charAt(0)}
                        </div>
                        <div>
                          <p className="font-medium text-gray-800">{user.prenom} {user.nom}</p>
                          <p className="text-sm text-gray-500">ID: {user.id}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <p className="text-sm text-gray-800">{user.email}</p>
                      <p className="text-sm text-gray-500">{user.telephone}</p>
                    </td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-1 text-xs rounded-full ${
                        user.role === 'annonceur' ? 'bg-blue-100 text-blue-700' : 'bg-green-100 text-green-700'
                      }`}>
                        {getRoleLabel(user.role)}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <p className="font-medium text-gray-800">{formatCurrency(user.solde)}</p>
                      {user.soldeGele > 0 && (
                        <p className="text-xs text-orange-600">Gelé: {formatCurrency(user.soldeGele)}</p>
                      )}
                    </td>
                    <td className="py-3 px-4 text-sm text-gray-600">
                      {new Date(user.dateInscription).toLocaleDateString('fr-FR')}
                    </td>
                    <td className="py-3 px-4">
                      {getStatusBadge(user.status)}
                    </td>
                    <td className="py-3 px-4">
                      <select
                        value={user.status}
                        onChange={(e) => handleStatusChange(user.id, e.target.value as 'actif' | 'suspendu' | 'banni')}
                        className="text-sm px-2 py-1 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      >
                        <option value="actif">Actif</option>
                        <option value="suspendu">Suspendu</option>
                        <option value="banni">Banni</option>
                      </select>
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

export default Users;
