import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { CheckCircle, Clock, XCircle, Eye, DollarSign } from 'lucide-react';

const MySubmissions: React.FC = () => {
  const { auth, submissions, formatCurrency } = useApp();
  const user = auth.user;

  const [selectedStatus, setSelectedStatus] = useState<'all' | 'en_attente' | 'validee' | 'rejetee'>('all');
  const [selectedSubmission, setSelectedSubmission] = useState<string | null>(null);

  if (!user) return null;

  const mySubmissions = submissions
    .filter(s => s.utilisateurId === user.id)
    .sort((a, b) => new Date(b.dateSoumission).getTime() - new Date(a.dateSoumission).getTime());

  const filteredSubmissions = mySubmissions.filter(s =>
    selectedStatus === 'all' || s.statut === selectedStatus
  );

  // Stats
  const totalEarned = mySubmissions
    .filter(s => s.statut === 'validee')
    .reduce((sum, s) => sum + s.montant, 0);
  const pendingAmount = mySubmissions
    .filter(s => s.statut === 'en_attente')
    .reduce((sum, s) => sum + s.montant, 0);
  const rejectedCount = mySubmissions.filter(s => s.statut === 'rejetee').length;

  const selectedSubmissionData = selectedSubmission
    ? submissions.find(s => s.id === selectedSubmission)
    : null;

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'validee': return <CheckCircle className="text-green-500" size={20} />;
      case 'en_attente': return <Clock className="text-yellow-500" size={20} />;
      case 'rejetee': return <XCircle className="text-red-500" size={20} />;
      default: return null;
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-800">Mes soumissions</h1>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl shadow-sm p-5">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-green-100 rounded-xl">
              <DollarSign className="text-green-600" size={24} />
            </div>
            <div>
              <p className="text-sm text-gray-500">Total gagné</p>
              <p className="text-xl font-bold text-green-600">{formatCurrency(totalEarned)}</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-5">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-yellow-100 rounded-xl">
              <Clock className="text-yellow-600" size={24} />
            </div>
            <div>
              <p className="text-sm text-gray-500">En attente</p>
              <p className="text-xl font-bold text-yellow-600">{formatCurrency(pendingAmount)}</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-5">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-red-100 rounded-xl">
              <XCircle className="text-red-600" size={24} />
            </div>
            <div>
              <p className="text-sm text-gray-500">Rejetées</p>
              <p className="text-xl font-bold text-red-600">{rejectedCount}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Filter */}
      <div className="flex gap-2 flex-wrap">
        {[
          { value: 'all', label: 'Toutes', count: mySubmissions.length },
          { value: 'en_attente', label: 'En attente', count: mySubmissions.filter(s => s.statut === 'en_attente').length },
          { value: 'validee', label: 'Validées', count: mySubmissions.filter(s => s.statut === 'validee').length },
          { value: 'rejetee', label: 'Rejetées', count: mySubmissions.filter(s => s.statut === 'rejetee').length },
        ].map(status => (
          <button
            key={status.value}
            onClick={() => setSelectedStatus(status.value as typeof selectedStatus)}
            className={`px-4 py-2 rounded-lg transition-colors ${
              selectedStatus === status.value
                ? 'bg-blue-600 text-white'
                : 'bg-white text-gray-600 hover:bg-gray-50 shadow-sm'
            }`}
          >
            {status.label} ({status.count})
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Submissions List */}
        <div className="lg:col-span-2 bg-white rounded-xl shadow-sm">
          <div className="divide-y max-h-[600px] overflow-y-auto">
            {filteredSubmissions.length === 0 ? (
              <div className="p-8 text-center text-gray-500">
                <CheckCircle size={48} className="mx-auto mb-2 text-gray-300" />
                Aucune soumission {selectedStatus !== 'all' ? 'dans cette catégorie' : ''}
              </div>
            ) : (
              filteredSubmissions.map(sub => (
                <div
                  key={sub.id}
                  onClick={() => setSelectedSubmission(sub.id)}
                  className={`p-4 cursor-pointer hover:bg-gray-50 transition-colors ${
                    selectedSubmission === sub.id ? 'bg-blue-50 border-l-4 border-blue-500' : ''
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-3">
                      {getStatusIcon(sub.statut)}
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
                    </div>
                    <div className="text-right">
                      <p className={`font-bold ${
                        sub.statut === 'validee' ? 'text-green-600' :
                        sub.statut === 'en_attente' ? 'text-yellow-600' : 'text-red-600'
                      }`}>
                        {sub.statut === 'rejetee' ? '-' : '+'}{formatCurrency(sub.montant)}
                      </p>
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
                </div>
              ))
            )}
          </div>
        </div>

        {/* Submission Detail */}
        <div className="bg-white rounded-xl shadow-sm">
          {selectedSubmissionData ? (
            <div className="p-6">
              <h3 className="font-semibold text-gray-800 mb-4">Détails</h3>

              <div className="space-y-4">
                <div>
                  <p className="text-sm text-gray-500">Tâche</p>
                  <p className="font-medium">{selectedSubmissionData.tacheTitre}</p>
                </div>

                <div>
                  <p className="text-sm text-gray-500">Montant</p>
                  <p className={`text-xl font-bold ${
                    selectedSubmissionData.statut === 'validee' ? 'text-green-600' :
                    selectedSubmissionData.statut === 'en_attente' ? 'text-yellow-600' : 'text-red-600'
                  }`}>
                    {formatCurrency(selectedSubmissionData.montant)}
                  </p>
                </div>

                <div>
                  <p className="text-sm text-gray-500">Statut</p>
                  <div className="flex items-center gap-2 mt-1">
                    {getStatusIcon(selectedSubmissionData.statut)}
                    <span className="font-medium">
                      {selectedSubmissionData.statut === 'validee' ? 'Validée' :
                       selectedSubmissionData.statut === 'en_attente' ? 'En attente de validation' : 'Rejetée'}
                    </span>
                  </div>
                </div>

                <div>
                  <p className="text-sm text-gray-500">Date de soumission</p>
                  <p className="font-medium">
                    {new Date(selectedSubmissionData.dateSoumission).toLocaleDateString('fr-FR', {
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </p>
                </div>

                {selectedSubmissionData.commentaire && (
                  <div>
                    <p className="text-sm text-gray-500">Votre commentaire</p>
                    <p className="bg-gray-50 p-3 rounded-lg text-sm">
                      {selectedSubmissionData.commentaire}
                    </p>
                  </div>
                )}

                {selectedSubmissionData.preuveScreenshot && (
                  <div>
                    <p className="text-sm text-gray-500 mb-2">Capture d'écran</p>
                    <img
                      src={selectedSubmissionData.preuveScreenshot}
                      alt="Preuve"
                      className="rounded-lg border max-h-48 object-contain w-full"
                    />
                  </div>
                )}

                {selectedSubmissionData.raisonRejet && (
                  <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                    <p className="text-sm font-medium text-red-800 mb-1">Raison du rejet:</p>
                    <p className="text-sm text-red-700">{selectedSubmissionData.raisonRejet}</p>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="p-8 text-center text-gray-500">
              <Eye size={48} className="mx-auto mb-2 text-gray-300" />
              Sélectionnez une soumission pour voir les détails
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MySubmissions;
