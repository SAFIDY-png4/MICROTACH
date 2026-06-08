import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { CheckCircle, XCircle, Eye, Loader2 } from 'lucide-react';

const Submissions: React.FC = () => {
  const { auth, tasks, submissions, updateSubmission, updateTask, updateUser, addNotification, formatCurrency } = useApp();
  const user = auth.user;

  const [selectedStatus, setSelectedStatus] = useState<'all' | 'en_attente' | 'validee' | 'rejetee'>('en_attente');
  const [selectedSubmission, setSelectedSubmission] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [loading, setLoading] = useState(false);
  const [showRejectModal, setShowRejectModal] = useState<string | null>(null);

  if (!user) return null;

  // Get submissions for my tasks
  const myTaskIds = tasks.filter(t => t.annonceurId === user.id).map(t => t.id);
  const mySubmissions = submissions.filter(s => myTaskIds.includes(s.tacheId));

  const filteredSubmissions = mySubmissions.filter(s => 
    selectedStatus === 'all' || s.statut === selectedStatus
  );

  const pendingCount = mySubmissions.filter(s => s.statut === 'en_attente').length;

  const handleValidate = async (submission: typeof submissions[0]) => {
    setLoading(true);
    await new Promise(resolve => setTimeout(resolve, 500));

    const task = tasks.find(t => t.id === submission.tacheId);
    if (!task) return;

    // Update submission
    updateSubmission({
      ...submission,
      statut: 'validee',
      dateTraitement: new Date(),
    });

    // Update task stats
    updateTask({
      ...task,
      quantiteRestante: task.quantiteRestante - 1,
      quantiteValidee: task.quantiteValidee + 1,
      statut: task.quantiteRestante - 1 <= 0 ? 'terminee' : task.statut,
    });

    // Transfer funds from frozen to worker
    const worker = submissions.find(s => s.id === submission.id);
    if (worker) {
      // Get advertiser to unfreeze
      updateUser({
        ...user,
        soldeGele: user.soldeGele - submission.montant,
      });

      // Notify worker
      addNotification({
        destinataireId: submission.utilisateurId,
        type: 'soumission_validee',
        titre: 'Soumission validée !',
        message: `Votre soumission pour "${task.titre}" a été validée. +${formatCurrency(submission.montant)}`,
        referenceType: 'submission',
        referenceId: submission.id,
        lue: false,
      });
    }

    setLoading(false);
  };

  const handleReject = async (submission: typeof submissions[0]) => {
    if (!rejectReason.trim()) return;
    
    setLoading(true);
    await new Promise(resolve => setTimeout(resolve, 500));

    const task = tasks.find(t => t.id === submission.tacheId);
    if (!task) return;

    // Update submission
    updateSubmission({
      ...submission,
      statut: 'rejetee',
      raisonRejet: rejectReason,
      dateTraitement: new Date(),
    });

    // Refund to advertiser (unfreeze)
    updateUser({
      ...user,
      solde: user.solde + submission.montant,
      soldeGele: user.soldeGele - submission.montant,
    });

    // Notify worker
    addNotification({
      destinataireId: submission.utilisateurId,
      type: 'soumission_rejetee',
      titre: 'Soumission rejetée',
      message: `Votre soumission pour "${task.titre}" a été rejetée. Raison: ${rejectReason}`,
      referenceType: 'submission',
      referenceId: submission.id,
      lue: false,
    });

    setRejectReason('');
    setShowRejectModal(null);
    setLoading(false);
  };

  const selectedSubmissionData = selectedSubmission 
    ? submissions.find(s => s.id === selectedSubmission)
    : null;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-800">Gestion des soumissions</h1>
        {pendingCount > 0 && (
          <span className="px-3 py-1 bg-orange-100 text-orange-700 rounded-full font-medium">
            {pendingCount} en attente
          </span>
        )}
      </div>

      {/* Status Filter */}
      <div className="flex gap-2 flex-wrap">
        {[
          { value: 'en_attente', label: 'En attente', count: mySubmissions.filter(s => s.statut === 'en_attente').length },
          { value: 'validee', label: 'Validées', count: mySubmissions.filter(s => s.statut === 'validee').length },
          { value: 'rejetee', label: 'Rejetées', count: mySubmissions.filter(s => s.statut === 'rejetee').length },
          { value: 'all', label: 'Toutes', count: mySubmissions.length },
        ].map(status => (
          <button
            key={status.value}
            onClick={() => setSelectedStatus(status.value as typeof selectedStatus)}
            className={`px-4 py-2 rounded-lg transition-colors ${
              selectedStatus === status.value
                ? 'bg-blue-600 text-white'
                : 'bg-white text-gray-600 hover:bg-gray-50'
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
                    <div>
                      <p className="font-medium text-gray-800">{sub.utilisateurNom}</p>
                      <p className="text-sm text-gray-500">{sub.tacheTitre}</p>
                      <p className="text-xs text-gray-400 mt-1">
                        {new Date(sub.dateSoumission).toLocaleDateString('fr-FR', {
                          day: 'numeric',
                          month: 'short',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-green-600">{formatCurrency(sub.montant)}</p>
                      <span className={`text-xs px-2 py-1 rounded-full ${
                        sub.statut === 'validee' ? 'bg-green-100 text-green-700' :
                        sub.statut === 'en_attente' ? 'bg-yellow-100 text-yellow-700' :
                        'bg-red-100 text-red-700'
                      }`}>
                        {sub.statut === 'validee' ? '✓' : sub.statut === 'en_attente' ? '⏳' : '✗'}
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
              <h3 className="font-semibold text-gray-800 mb-4">Détails de la soumission</h3>
              
              <div className="space-y-4">
                <div>
                  <p className="text-sm text-gray-500">Travailleur</p>
                  <p className="font-medium">{selectedSubmissionData.utilisateurNom}</p>
                </div>

                <div>
                  <p className="text-sm text-gray-500">Tâche</p>
                  <p className="font-medium">{selectedSubmissionData.tacheTitre}</p>
                </div>

                <div>
                  <p className="text-sm text-gray-500">Montant</p>
                  <p className="font-bold text-green-600">{formatCurrency(selectedSubmissionData.montant)}</p>
                </div>

                <div>
                  <p className="text-sm text-gray-500">Commentaire</p>
                  <p className="bg-gray-50 p-3 rounded-lg text-sm">
                    {selectedSubmissionData.commentaire || 'Aucun commentaire'}
                  </p>
                </div>

                {selectedSubmissionData.preuveScreenshot && (
                  <div>
                    <p className="text-sm text-gray-500 mb-2">📸 Capture d'écran du travail</p>
                    <a 
                      href={selectedSubmissionData.preuveScreenshot} 
                      target="_blank" 
                      rel="noopener noreferrer"
                    >
                      <img
                        src={selectedSubmissionData.preuveScreenshot}
                        alt="Preuve de travail"
                        className="rounded-lg border-2 border-blue-200 hover:border-blue-400 max-h-64 object-contain w-full cursor-pointer transition-colors"
                      />
                    </a>
                    <p className="text-xs text-gray-400 mt-1">Cliquez pour agrandir</p>
                  </div>
                )}

                {selectedSubmissionData.raisonRejet && (
                  <div>
                    <p className="text-sm text-gray-500">Raison du rejet</p>
                    <p className="bg-red-50 p-3 rounded-lg text-sm text-red-700">
                      {selectedSubmissionData.raisonRejet}
                    </p>
                  </div>
                )}

                {selectedSubmissionData.statut === 'en_attente' && (
                  <div className="flex gap-2 pt-4">
                    <button
                      onClick={() => handleValidate(selectedSubmissionData)}
                      disabled={loading}
                      className="flex-1 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors flex items-center justify-center gap-1 disabled:opacity-50"
                    >
                      {loading ? <Loader2 className="animate-spin" size={16} /> : <CheckCircle size={16} />}
                      Valider
                    </button>
                    <button
                      onClick={() => setShowRejectModal(selectedSubmissionData.id)}
                      disabled={loading}
                      className="flex-1 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors flex items-center justify-center gap-1"
                    >
                      <XCircle size={16} />
                      Rejeter
                    </button>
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

      {/* Reject Modal */}
      {showRejectModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 max-w-md w-full">
            <h3 className="font-semibold text-gray-800 mb-4">Rejeter la soumission</h3>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Raison du rejet *
              </label>
              <textarea
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                rows={3}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                placeholder="Expliquez pourquoi cette soumission est rejetée..."
              />
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => {
                  setShowRejectModal(null);
                  setRejectReason('');
                }}
                className="flex-1 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
              >
                Annuler
              </button>
              <button
                onClick={() => {
                  const sub = submissions.find(s => s.id === showRejectModal);
                  if (sub) handleReject(sub);
                }}
                disabled={!rejectReason.trim() || loading}
                className="flex-1 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 disabled:opacity-50"
              >
                {loading ? 'Envoi...' : 'Confirmer le rejet'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Submissions;
