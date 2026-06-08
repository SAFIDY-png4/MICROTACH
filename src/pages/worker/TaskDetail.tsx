import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { Clock, DollarSign, ExternalLink, CheckCircle, AlertCircle, ArrowLeft, Upload, Loader2 } from 'lucide-react';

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

const TaskDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { getTaskById, auth, addSubmission, addNotification, formatCurrency, submissions } = useApp();
  const user = auth.user;

  const task = getTaskById(id || '');
  
  const [comment, setComment] = useState('');
  const [proofUrl, setProofUrl] = useState('');
  const [screenshotPreview, setScreenshotPreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  if (!task || !user) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Tâche introuvable</p>
        <button onClick={() => navigate(-1)} className="text-blue-600 hover:underline mt-2">
          Retour
        </button>
      </div>
    );
  }

  // Check if already submitted
  const hasSubmitted = submissions.some(
    s => s.tacheId === task.id && s.utilisateurId === user.id
  );

  if (hasSubmitted && !success) {
    return (
      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-xl shadow-sm p-8 text-center">
          <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="text-yellow-600" size={32} />
          </div>
          <h2 className="text-xl font-semibold text-gray-800 mb-2">Déjà soumis</h2>
          <p className="text-gray-500 mb-4">
            Vous avez déjà soumis une réponse pour cette tâche.
          </p>
          <button
            onClick={() => navigate('/dashboard/mes-soumissions')}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Voir mes soumissions
          </button>
        </div>
      </div>
    );
  }

  const handleScreenshotChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setScreenshotPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    // Validation
    if (task.preuvesRequises.includes('description') && !comment.trim()) {
      setError('Veuillez fournir une description');
      setLoading(false);
      return;
    }

    if (task.preuvesRequises.includes('screenshot') && !screenshotPreview) {
      setError('Veuillez fournir une capture d\'écran');
      setLoading(false);
      return;
    }

    if (task.preuvesRequises.includes('url') && !proofUrl.trim()) {
      setError('Veuillez fournir l\'URL de preuve');
      setLoading(false);
      return;
    }

    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1500));

    try {
      addSubmission({
        tacheId: task.id,
        tacheTitre: task.titre,
        utilisateurId: user.id,
        utilisateurNom: `${user.prenom} ${user.nom}`,
        preuveScreenshot: screenshotPreview || undefined,
        commentaire: comment + (proofUrl ? `\nURL: ${proofUrl}` : ''),
        statut: 'en_attente',
        montant: task.prixUnitaire,
      });

      // Notify advertiser
      addNotification({
        destinataireId: task.annonceurId,
        type: 'tache_soumise',
        titre: 'Nouvelle soumission',
        message: `${user.prenom} ${user.nom} a soumis une preuve pour "${task.titre}"`,
        referenceType: 'submission',
        referenceId: task.id,
        lue: false,
      });

      setSuccess(true);
    } catch {
      setError('Une erreur est survenue');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-xl shadow-sm p-8 text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="text-green-600" size={32} />
          </div>
          <h2 className="text-xl font-semibold text-gray-800 mb-2">Soumission envoyée !</h2>
          <p className="text-gray-500 mb-4">
            Votre soumission a été envoyée à l'annonceur pour validation.
            Vous recevrez une notification une fois validée.
          </p>
          <p className="text-2xl font-bold text-green-600 mb-6">
            +{formatCurrency(task.prixUnitaire)} (en attente)
          </p>
          <div className="flex gap-4 justify-center">
            <button
              onClick={() => navigate('/dashboard/taches')}
              className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Autres tâches
            </button>
            <button
              onClick={() => navigate('/dashboard/mes-soumissions')}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Mes soumissions
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto">
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-gray-600 hover:text-gray-800 mb-4"
      >
        <ArrowLeft size={20} />
        Retour aux tâches
      </button>

      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        {/* Task Header */}
        <div className="p-6 bg-gradient-to-r from-blue-500 to-indigo-600 text-white">
          <div className="flex items-start justify-between">
            <div>
              <span className="px-2 py-1 bg-white/20 text-sm rounded-full">
                {task.categorie}
              </span>
              <h1 className="text-2xl font-bold mt-3">{task.titre}</h1>
              <p className="text-blue-100 mt-2">Par {task.annonceurNom}</p>
            </div>
            <div className="text-right">
              <div className="text-3xl font-bold">{formatCurrency(task.prixUnitaire)}</div>
              <div className="text-blue-100">par tâche</div>
            </div>
          </div>
        </div>

        {/* Task Details */}
        <div className="p-6 space-y-6">
          <div className="flex items-center gap-6 text-gray-600">
            <span className="flex items-center gap-2">
              <Clock size={20} />
              ~{task.dureeEstimee} minutes
            </span>
            <span className="flex items-center gap-2">
              <DollarSign size={20} />
              {task.quantiteRestante} places restantes
            </span>
          </div>

          <div>
            <h3 className="font-semibold text-gray-800 mb-2">Description</h3>
            <p className="text-gray-600">{task.description}</p>
          </div>

          <div>
            <h3 className="font-semibold text-gray-800 mb-2">Instructions</h3>
            <div className="bg-gray-50 rounded-lg p-4 whitespace-pre-line text-gray-600">
              {task.instructions}
            </div>
          </div>

          {task.urlCible && (
            <div>
              <h3 className="font-semibold text-gray-800 mb-2">Lien à visiter</h3>
              <a
                href={task.urlCible}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-blue-600 hover:underline"
              >
                {task.urlCible}
                <ExternalLink size={16} />
              </a>
            </div>
          )}

          {/* Publicité in-article */}
          <InArticleAd />

          {/* Proof requirements */}
          <div>
            <h3 className="font-semibold text-gray-800 mb-2">Preuves requises</h3>
            <div className="flex flex-wrap gap-2">
              {task.preuvesRequises.map(proof => (
                <span key={proof} className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm">
                  {proof === 'screenshot' && '📸 Capture d\'écran'}
                  {proof === 'description' && '✍️ Description'}
                  {proof === 'url' && '🔗 URL'}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Submission Form */}
        <div className="p-6 border-t bg-gray-50">
          <h3 className="font-semibold text-gray-800 mb-4">Soumettre votre travail</h3>

          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2 text-red-700">
              <AlertCircle size={20} />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {task.preuvesRequises.includes('screenshot') && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Capture d'écran *
                </label>
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-blue-400 transition-colors">
                  {screenshotPreview ? (
                    <div className="space-y-4">
                      <img
                        src={screenshotPreview}
                        alt="Preview"
                        className="max-h-48 mx-auto rounded-lg"
                      />
                      <button
                        type="button"
                        onClick={() => setScreenshotPreview(null)}
                        className="text-red-600 hover:underline text-sm"
                      >
                        Supprimer
                      </button>
                    </div>
                  ) : (
                    <label className="cursor-pointer">
                      <Upload className="mx-auto mb-2 text-gray-400" size={32} />
                      <p className="text-gray-600">Cliquez pour uploader</p>
                      <p className="text-sm text-gray-400">PNG, JPG jusqu'à 2MB</p>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleScreenshotChange}
                        className="hidden"
                      />
                    </label>
                  )}
                </div>
              </div>
            )}

            {task.preuvesRequises.includes('description') && (
              <div>
                <label htmlFor="comment" className="block text-sm font-medium text-gray-700 mb-2">
                  Description de votre travail *
                </label>
                <textarea
                  id="comment"
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  rows={4}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Décrivez ce que vous avez fait..."
                  required={task.preuvesRequises.includes('description')}
                />
              </div>
            )}

            {task.preuvesRequises.includes('url') && (
              <div>
                <label htmlFor="proofUrl" className="block text-sm font-medium text-gray-700 mb-2">
                  URL de preuve *
                </label>
                <input
                  id="proofUrl"
                  type="url"
                  value={proofUrl}
                  onChange={(e) => setProofUrl(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="https://..."
                  required={task.preuvesRequises.includes('url')}
                />
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <Loader2 className="animate-spin" size={20} />
                  Envoi en cours...
                </>
              ) : (
                <>
                  <CheckCircle size={20} />
                  Soumettre et gagner {formatCurrency(task.prixUnitaire)}
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default TaskDetail;
