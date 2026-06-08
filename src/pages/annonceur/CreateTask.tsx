import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { taskCategories } from '../../data/mockData';
import { AlertCircle, CheckCircle, Loader2 } from 'lucide-react';

const CreateTask: React.FC = () => {
  const { auth, addTask, updateUser, formatCurrency, settings } = useApp();
  const navigate = useNavigate();
  const user = auth.user;

  const [formData, setFormData] = useState({
    titre: '',
    description: '',
    instructions: '',
    categorie: taskCategories[0],
    prixUnitaire: 0.01, // $0.01 par défaut
    quantiteTotale: 10,
    urlCible: '',
    dureeEstimee: 5,
    preuvesRequises: ['screenshot'] as string[],
    dateExpiration: '',
  });

  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const MIN_BALANCE_TO_CREATE = 10; // $10 minimum pour créer une campagne
  
  const totalCost = formData.prixUnitaire * formData.quantiteTotale;
  const commission = totalCost * (settings.commissionCampagne / 100);
  const totalWithCommission = totalCost + commission;
  const canAfford = user && user.solde >= totalWithCommission;
  const hasMinBalance = user && user.solde >= MIN_BALANCE_TO_CREATE;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'prixUnitaire' || name === 'quantiteTotale' || name === 'dureeEstimee' 
        ? Number(value) 
        : value,
    }));
  };

  const handleProofTypeChange = (type: string) => {
    setFormData(prev => ({
      ...prev,
      preuvesRequises: prev.preuvesRequises.includes(type)
        ? prev.preuvesRequises.filter(p => p !== type)
        : [...prev.preuvesRequises, type],
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (!user) {
      setError('Vous devez être connecté');
      setLoading(false);
      return;
    }

    if (!canAfford) {
      setError('Solde insuffisant. Veuillez faire un dépôt.');
      setLoading(false);
      return;
    }

    if (formData.preuvesRequises.length === 0) {
      setError('Veuillez sélectionner au moins un type de preuve');
      setLoading(false);
      return;
    }

    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));

    try {
      // Create task
      addTask({
        annonceurId: user.id,
        annonceurNom: `${user.prenom} ${user.nom}`,
        titre: formData.titre,
        description: formData.description,
        instructions: formData.instructions,
        categorie: formData.categorie,
        prixUnitaire: formData.prixUnitaire,
        quantiteTotale: formData.quantiteTotale,
        quantiteRestante: formData.quantiteTotale,
        quantiteValidee: 0,
        urlCible: formData.urlCible || undefined,
        dureeEstimee: formData.dureeEstimee,
        preuvesRequises: formData.preuvesRequises,
        statut: 'active',
        dateExpiration: formData.dateExpiration ? new Date(formData.dateExpiration) : undefined,
      });

      // Deduct total with commission (commission is not refundable)
      updateUser({
        ...user,
        solde: user.solde - totalWithCommission,
        soldeGele: user.soldeGele + totalCost, // Only task cost is frozen
      });

      setSuccess(true);
      setTimeout(() => {
        navigate('/dashboard/mes-taches');
      }, 2000);
    } catch {
      setError('Une erreur est survenue');
    } finally {
      setLoading(false);
    }
  };

  if (!user) return null;

  // Vérifier si le solde est suffisant ($10 minimum)
  if (!hasMinBalance) {
    return (
      <div className="max-w-3xl mx-auto">
        <h1 className="text-2xl font-bold text-gray-800 mb-6">Créer une nouvelle tâche</h1>
        
        <div className="bg-white rounded-xl shadow-sm p-8 text-center">
          <div className="w-20 h-20 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <AlertCircle className="text-orange-600" size={40} />
          </div>
          <h2 className="text-xl font-semibold text-gray-800 mb-2">Solde insuffisant</h2>
          <p className="text-gray-500 mb-4">
            Vous devez avoir un solde minimum de <strong className="text-green-600">$10.00</strong> pour créer une campagne.
          </p>
          
          <div className="bg-gray-50 rounded-lg p-4 mb-6 max-w-xs mx-auto">
            <div className="flex justify-between mb-2">
              <span className="text-gray-600">Votre solde actuel:</span>
              <span className="font-bold text-gray-800">{formatCurrency(user.solde)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Minimum requis:</span>
              <span className="font-bold text-green-600">{formatCurrency(MIN_BALANCE_TO_CREATE)}</span>
            </div>
            <div className="border-t mt-2 pt-2 flex justify-between">
              <span className="text-gray-600">Il vous manque:</span>
              <span className="font-bold text-red-600">{formatCurrency(MIN_BALANCE_TO_CREATE - user.solde)}</span>
            </div>
          </div>

          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6 text-left">
            <p className="text-sm text-yellow-800">
              <strong>💡 Astuce:</strong> Faites un dépôt via <strong>MVola</strong> (0342140947) ou <strong>Binance</strong> (1157096429) pour alimenter votre compte.
            </p>
          </div>

          <button
            onClick={() => navigate('/dashboard/depot')}
            className="px-8 py-3 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 transition-colors"
          >
            Faire un dépôt maintenant
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Créer une nouvelle tâche</h1>

      {success ? (
        <div className="bg-white rounded-xl shadow-sm p-8 text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="text-green-600" size={32} />
          </div>
          <h2 className="text-xl font-semibold text-gray-800 mb-2">Campagne créée avec succès !</h2>
          <div className="bg-gray-50 rounded-lg p-4 mb-4 text-left max-w-xs mx-auto">
            <div className="flex justify-between text-sm">
              <span>Coût tâches:</span>
              <span>{formatCurrency(totalCost)}</span>
            </div>
            <div className="flex justify-between text-sm text-orange-600">
              <span>Commission (5%):</span>
              <span>{formatCurrency(commission)}</span>
            </div>
            <div className="flex justify-between font-bold border-t mt-2 pt-2">
              <span>Total débité:</span>
              <span>{formatCurrency(totalWithCommission)}</span>
            </div>
          </div>
          <p className="text-sm text-gray-400">Redirection en cours...</p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm p-6 space-y-6">
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2 text-red-700">
              <AlertCircle size={20} />
              <span>{error}</span>
            </div>
          )}

          {/* Solde info */}
          <div className="p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center justify-between">
              <span className="text-gray-600">Votre solde disponible:</span>
              <span className="font-bold text-green-600">{formatCurrency(user.solde)}</span>
            </div>
            <div className="flex items-center justify-between mt-2">
              <span className="text-gray-600">Coût des tâches ({formData.quantiteTotale} × {formatCurrency(formData.prixUnitaire)}):</span>
              <span className="font-medium">{formatCurrency(totalCost)}</span>
            </div>
            <div className="flex items-center justify-between mt-1">
              <span className="text-gray-600">Commission plateforme ({settings.commissionCampagne}%):</span>
              <span className="font-medium text-orange-600">+{formatCurrency(commission)}</span>
            </div>
            <div className="flex items-center justify-between mt-2 pt-2 border-t border-gray-300">
              <span className="text-gray-800 font-semibold">Total à payer:</span>
              <span className={`font-bold text-lg ${canAfford ? 'text-blue-600' : 'text-red-600'}`}>
                {formatCurrency(totalWithCommission)}
              </span>
            </div>
            {!canAfford && (
              <p className="text-red-600 text-sm mt-2">
                Solde insuffisant. Vous devez déposer au moins {formatCurrency(totalWithCommission - user.solde)}.
              </p>
            )}
          </div>

          {/* Basic Info */}
          <div>
            <label htmlFor="titre" className="block text-sm font-medium text-gray-700 mb-1">
              Titre de la tâche *
            </label>
            <input
              id="titre"
              name="titre"
              type="text"
              value={formData.titre}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Ex: Visitez notre site web"
              required
            />
          </div>

          <div>
            <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
              Description courte *
            </label>
            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows={2}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Décrivez brièvement ce que les travailleurs doivent faire"
              required
            />
          </div>

          <div>
            <label htmlFor="instructions" className="block text-sm font-medium text-gray-700 mb-1">
              Instructions détaillées *
            </label>
            <textarea
              id="instructions"
              name="instructions"
              value={formData.instructions}
              onChange={handleChange}
              rows={4}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="1. Cliquez sur le lien&#10;2. Parcourez le site&#10;3. Prenez une capture d'écran"
              required
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="categorie" className="block text-sm font-medium text-gray-700 mb-1">
                Catégorie *
              </label>
              <select
                id="categorie"
                name="categorie"
                value={formData.categorie}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                {taskCategories.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="urlCible" className="block text-sm font-medium text-gray-700 mb-1">
                URL cible (optionnel)
              </label>
              <input
                id="urlCible"
                name="urlCible"
                type="url"
                value={formData.urlCible}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="https://example.com"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label htmlFor="prixUnitaire" className="block text-sm font-medium text-gray-700 mb-1">
                Prix par tâche ($) *
              </label>
              <input
                id="prixUnitaire"
                name="prixUnitaire"
                type="number"
                min="0.001"
                step="0.001"
                value={formData.prixUnitaire}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
              <p className="text-xs text-gray-500 mt-1">Minimum: $0.001</p>
            </div>

            <div>
              <label htmlFor="quantiteTotale" className="block text-sm font-medium text-gray-700 mb-1">
                Nombre de tâches *
              </label>
              <input
                id="quantiteTotale"
                name="quantiteTotale"
                type="number"
                min="1"
                value={formData.quantiteTotale}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>

            <div>
              <label htmlFor="dureeEstimee" className="block text-sm font-medium text-gray-700 mb-1">
                Durée estimée (min) *
              </label>
              <input
                id="dureeEstimee"
                name="dureeEstimee"
                type="number"
                min="1"
                value={formData.dureeEstimee}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>
          </div>

          <div>
            <label htmlFor="dateExpiration" className="block text-sm font-medium text-gray-700 mb-1">
              Date d'expiration (optionnel)
            </label>
            <input
              id="dateExpiration"
              name="dateExpiration"
              type="date"
              value={formData.dateExpiration}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          {/* Proof types */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Types de preuves requises *
            </label>
            <div className="flex flex-wrap gap-3">
              {['screenshot', 'description', 'url'].map(type => (
                <button
                  key={type}
                  type="button"
                  onClick={() => handleProofTypeChange(type)}
                  className={`px-4 py-2 rounded-lg border-2 transition-all ${
                    formData.preuvesRequises.includes(type)
                      ? 'border-blue-500 bg-blue-50 text-blue-700'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  {type === 'screenshot' && '📸 Capture d\'écran'}
                  {type === 'description' && '✍️ Description'}
                  {type === 'url' && '🔗 URL'}
                </button>
              ))}
            </div>
          </div>

          {/* Submit */}
          <div className="flex gap-4 pt-4">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={loading || !canAfford}
              className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <Loader2 className="animate-spin" size={20} />
                  Création...
                </>
              ) : (
                <>
                  Créer la tâche ({formatCurrency(totalCost)})
                </>
              )}
            </button>
          </div>
        </form>
      )}
    </div>
  );
};

export default CreateTask;
