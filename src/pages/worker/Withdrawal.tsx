import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Wallet, CheckCircle, Loader2, AlertCircle, Info, Smartphone, Bitcoin } from 'lucide-react';

const Withdrawal: React.FC = () => {
  const { auth, addTransaction, addNotification, formatCurrency, settings, transactions } = useApp();
  const user = auth.user;

  const [amount, setAmount] = useState<number>(1);
  const [paymentMethod, setPaymentMethod] = useState<'MVola' | 'Binance'>('MVola');
  const [accountInfo, setAccountInfo] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  if (!user) return null;

  // Check pending withdrawals
  const pendingWithdrawal = transactions.find(
    t => t.userId === user.id && t.type === 'retrait' && t.statut === 'en_attente'
  );

  const quickAmounts = [1, 5, 10, 20, 50];
  const availableAmounts = quickAmounts.filter(a => a <= user.solde);
  const netAmount = amount; // Pas de frais

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (amount < settings.minRetrait) {
      setError(`Le montant minimum est de ${formatCurrency(settings.minRetrait)}`);
      return;
    }

    if (amount > user.solde) {
      setError('Solde insuffisant');
      return;
    }

    if (!accountInfo.trim()) {
      setError(paymentMethod === 'MVola' 
        ? 'Veuillez entrer votre numéro MVola' 
        : 'Veuillez entrer votre ID Binance Pay');
      return;
    }

    setLoading(true);
    await new Promise(resolve => setTimeout(resolve, 1000));

    try {
      addTransaction({
        userId: user.id,
        userNom: `${user.prenom} ${user.nom}`,
        type: 'retrait',
        montant: amount,
        statut: 'en_attente',
        methodePaiement: paymentMethod,
        numeroPaiement: accountInfo,
        description: `Retrait vers ${paymentMethod} (${accountInfo})`,
      });

      // Notify admin
      addNotification({
        destinataireId: 'admin-1',
        type: 'retrait_demande',
        titre: `Nouvelle demande de retrait ${paymentMethod}`,
        message: `${user.prenom} ${user.nom} demande ${formatCurrency(amount)} vers ${paymentMethod}: ${accountInfo}`,
        referenceType: 'transaction',
        referenceId: user.id,
        lue: false,
      });

      setSuccess(true);
    } catch {
      setError('Une erreur est survenue');
    } finally {
      setLoading(false);
    }
  };

  if (pendingWithdrawal) {
    return (
      <div className="max-w-xl mx-auto">
        <h1 className="text-2xl font-bold text-gray-800 mb-6">Demander un retrait</h1>
        <div className="bg-white rounded-xl shadow-sm p-8 text-center">
          <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Wallet className="text-yellow-600" size={32} />
          </div>
          <h2 className="text-xl font-semibold text-gray-800 mb-2">Retrait en cours</h2>
          <p className="text-gray-500 mb-4">
            Vous avez déjà une demande de retrait en attente de validation.
          </p>
          <div className="bg-gray-50 p-4 rounded-lg mb-6 text-left">
            <div className="flex justify-between mb-2">
              <span className="text-gray-500">Montant:</span>
              <span className="font-bold">{formatCurrency(pendingWithdrawal.montant)}</span>
            </div>
            <div className="flex justify-between mb-2">
              <span className="text-gray-500">Méthode:</span>
              <span className="flex items-center gap-1">
                {pendingWithdrawal.methodePaiement === 'MVola' ? (
                  <>
                    <Smartphone size={16} className="text-yellow-500" />
                    MVola
                  </>
                ) : (
                  <>
                    <Bitcoin size={16} className="text-orange-500" />
                    Binance Pay
                  </>
                )}
              </span>
            </div>
            <div className="flex justify-between mb-2">
              <span className="text-gray-500">
                {pendingWithdrawal.methodePaiement === 'MVola' ? 'Numéro MVola:' : 'ID Binance:'}
              </span>
              <span className="font-mono">{pendingWithdrawal.numeroPaiement}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Référence:</span>
              <span className="font-mono text-sm">{pendingWithdrawal.reference}</span>
            </div>
          </div>
          <p className="text-sm text-gray-400">
            Demande faite le {new Date(pendingWithdrawal.dateDemande).toLocaleDateString('fr-FR')}
          </p>
        </div>
      </div>
    );
  }

  if (success) {
    return (
      <div className="max-w-xl mx-auto">
        <div className="bg-white rounded-xl shadow-sm p-8 text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="text-green-600" size={32} />
          </div>
          <h2 className="text-xl font-semibold text-gray-800 mb-2">Demande envoyée !</h2>
          <p className="text-gray-500 mb-4">
            Votre demande de retrait de <strong>{formatCurrency(amount)}</strong> a été envoyée.
            L'administrateur traitera votre demande sous 24h.
          </p>
          <div className={`${paymentMethod === 'MVola' ? 'bg-yellow-50' : 'bg-orange-50'} p-4 rounded-lg mb-6`}>
            <div className={`flex items-center justify-center gap-2 ${paymentMethod === 'MVola' ? 'text-yellow-700' : 'text-orange-700'}`}>
              {paymentMethod === 'MVola' ? <Smartphone size={20} /> : <Bitcoin size={20} />}
              <span>Paiement vers {paymentMethod}: {accountInfo}</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Demander un retrait</h1>

      {/* Current balance */}
      <div className="bg-gradient-to-r from-green-500 to-emerald-600 rounded-xl p-6 text-white mb-6">
        <p className="text-green-100">Solde disponible</p>
        <p className="text-3xl font-bold">{formatCurrency(user.solde)}</p>
        <p className="text-sm text-green-100 mt-2">
          Minimum de retrait: {formatCurrency(settings.minRetrait)}
        </p>
      </div>

      {user.solde < settings.minRetrait ? (
        <div className="bg-white rounded-xl shadow-sm p-8 text-center">
          <AlertCircle className="mx-auto mb-4 text-orange-500" size={48} />
          <h2 className="text-xl font-semibold text-gray-800 mb-2">Solde insuffisant</h2>
          <p className="text-gray-500">
            Vous devez avoir au moins {formatCurrency(settings.minRetrait)} pour effectuer un retrait.
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm p-6 space-y-6">
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2 text-red-700">
              <AlertCircle size={20} />
              <span>{error}</span>
            </div>
          )}

          {/* Payment Method Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Méthode de retrait
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setPaymentMethod('MVola')}
                className={`p-4 rounded-lg border-2 transition-all ${
                  paymentMethod === 'MVola'
                    ? 'border-yellow-500 bg-yellow-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className="flex flex-col items-center gap-2">
                  <Smartphone className="text-yellow-600" size={32} />
                  <div className="font-medium text-gray-800">MVola</div>
                  <div className="text-xs text-gray-500">Mobile Money</div>
                </div>
              </button>
              <button
                type="button"
                onClick={() => setPaymentMethod('Binance')}
                className={`p-4 rounded-lg border-2 transition-all ${
                  paymentMethod === 'Binance'
                    ? 'border-orange-500 bg-orange-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className="flex flex-col items-center gap-2">
                  <Bitcoin className="text-orange-600" size={32} />
                  <div className="font-medium text-gray-800">Binance Pay</div>
                  <div className="text-xs text-gray-500">Crypto (USDT)</div>
                </div>
              </button>
            </div>
          </div>

          {/* Amount */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Montant du retrait (USD)
            </label>
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(Number(e.target.value))}
              min={settings.minRetrait}
              max={user.solde}
              step={0.01}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-xl font-bold"
            />
            <div className="flex flex-wrap gap-2 mt-3">
              {availableAmounts.map(amt => (
                <button
                  key={amt}
                  type="button"
                  onClick={() => setAmount(amt)}
                  className={`px-4 py-2 rounded-lg transition-colors ${
                    amount === amt
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  ${amt}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setAmount(user.solde)}
                className={`px-4 py-2 rounded-lg transition-colors ${
                  amount === user.solde
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                Tout (${user.solde.toFixed(2)})
              </button>
            </div>
          </div>

          {/* Account Info */}
          <div>
            <label htmlFor="accountInfo" className="block text-sm font-medium text-gray-700 mb-2">
              <span className="flex items-center gap-2">
                {paymentMethod === 'MVola' ? (
                  <>
                    <Smartphone size={18} className="text-yellow-500" />
                    Votre numéro MVola
                  </>
                ) : (
                  <>
                    <Bitcoin size={18} className="text-orange-500" />
                    Votre ID Binance Pay
                  </>
                )}
              </span>
            </label>
            <input
              id="accountInfo"
              type={paymentMethod === 'MVola' ? 'tel' : 'text'}
              value={accountInfo}
              onChange={(e) => setAccountInfo(e.target.value)}
              className={`w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 ${
                paymentMethod === 'MVola' 
                  ? 'focus:ring-yellow-500' 
                  : 'focus:ring-orange-500'
              } focus:border-transparent`}
              placeholder={paymentMethod === 'MVola' ? '034 XX XXX XX' : 'ID Binance Pay'}
              required
            />
            <p className="text-xs text-gray-500 mt-1">
              {paymentMethod === 'MVola' 
                ? 'Le paiement sera envoyé à ce numéro MVola'
                : 'Le paiement sera envoyé en USDT à votre compte Binance'}
            </p>
          </div>

          {/* Summary */}
          <div className={`${paymentMethod === 'MVola' ? 'bg-yellow-50' : 'bg-orange-50'} rounded-lg p-4`}>
            <div className="flex justify-between mb-2">
              <span className="text-gray-600">Montant:</span>
              <span className="font-medium">{formatCurrency(amount)}</span>
            </div>
            <div className="flex justify-between mb-2 text-green-600">
              <span>Frais:</span>
              <span>$0.00 (gratuit)</span>
            </div>
            <div className={`flex justify-between pt-2 border-t ${
              paymentMethod === 'MVola' ? 'border-yellow-200' : 'border-orange-200'
            }`}>
              <span className="font-semibold text-gray-800">Vous recevrez:</span>
              <span className={`font-bold ${paymentMethod === 'MVola' ? 'text-yellow-600' : 'text-orange-600'}`}>
                {formatCurrency(netAmount)}
              </span>
            </div>
          </div>

          {/* Info */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <Info className="text-blue-600 flex-shrink-0 mt-0.5" size={20} />
              <div className="text-sm text-blue-800">
                <p className="font-medium mb-1">ℹ️ Information importante:</p>
                <ul className="list-disc ml-4 space-y-1">
                  <li>Les retraits sont disponibles via <strong>MVola</strong> ou <strong>Binance Pay</strong></li>
                  {paymentMethod === 'MVola' ? (
                    <li>Vérifiez bien votre numéro MVola avant de soumettre</li>
                  ) : (
                    <li>Le paiement sera envoyé en <strong>USDT</strong></li>
                  )}
                  <li>Délai de traitement: <strong>24-48h</strong></li>
                  <li>Aucun frais de retrait</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={loading || amount > user.solde || amount < settings.minRetrait}
            className={`w-full py-3 ${
              paymentMethod === 'MVola' 
                ? 'bg-yellow-500 hover:bg-yellow-600' 
                : 'bg-orange-500 hover:bg-orange-600'
            } text-white rounded-lg font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2`}
          >
            {loading ? (
              <>
                <Loader2 className="animate-spin" size={20} />
                Envoi en cours...
              </>
            ) : (
              <>
                {paymentMethod === 'MVola' ? <Smartphone size={20} /> : <Bitcoin size={20} />}
                Retirer {formatCurrency(amount)} vers {paymentMethod}
              </>
            )}
          </button>
        </form>
      )}
    </div>
  );
};

export default Withdrawal;
