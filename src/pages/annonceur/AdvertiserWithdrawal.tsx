import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { paymentMethods } from '../../data/mockData';
import { Wallet, CheckCircle, Loader2, AlertCircle, Info } from 'lucide-react';

const AdvertiserWithdrawal: React.FC = () => {
  const { auth, addTransaction, addNotification, formatCurrency, settings, transactions } = useApp();
  const user = auth.user;

  const [amount, setAmount] = useState<number>(1); // $1 minimum
  const [paymentMethod, setPaymentMethod] = useState(paymentMethods[0]);
  const [phoneNumber, setPhoneNumber] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  if (!user) return null;

  // Check pending withdrawals
  const pendingWithdrawal = transactions.find(
    t => t.userId === user.id && t.type === 'retrait' && t.statut === 'en_attente'
  );

  // Available balance = total balance - frozen balance
  const availableBalance = user.solde;
  const quickAmounts = [10, 25, 50, 100]; // $10, $25, $50, $100
  const availableAmounts = quickAmounts.filter(a => a <= availableBalance);
  const fee = Math.round(amount * settings.fraisRetrait / 100);
  const netAmount = amount - fee;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (amount < settings.minRetrait) {
      setError(`Le montant minimum est de ${formatCurrency(settings.minRetrait)}`);
      return;
    }

    if (amount > availableBalance) {
      setError('Solde disponible insuffisant');
      return;
    }

    if (!phoneNumber.trim()) {
      setError('Veuillez entrer votre numéro de téléphone');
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
        numeroPaiement: phoneNumber,
        description: `Retrait annonceur vers ${paymentMethod} (frais: ${formatCurrency(fee)})`,
      });

      // Notify admin
      addNotification({
        destinataireId: 'admin-1',
        type: 'retrait_demande',
        titre: 'Nouvelle demande de retrait annonceur',
        message: `${user.prenom} ${user.nom} (Annonceur) a demandé un retrait de ${formatCurrency(amount)}`,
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
        <h1 className="text-2xl font-bold text-gray-800 mb-6">Retrait de fonds</h1>
        <div className="bg-white rounded-xl shadow-sm p-8 text-center">
          <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Wallet className="text-yellow-600" size={32} />
          </div>
          <h2 className="text-xl font-semibold text-gray-800 mb-2">Retrait en cours</h2>
          <p className="text-gray-500 mb-4">
            Vous avez déjà une demande de retrait en attente de validation par l'administrateur.
          </p>
          <div className="bg-gray-50 p-4 rounded-lg mb-6 text-left">
            <div className="flex justify-between mb-2">
              <span className="text-gray-500">Montant:</span>
              <span className="font-bold">{formatCurrency(pendingWithdrawal.montant)}</span>
            </div>
            <div className="flex justify-between mb-2">
              <span className="text-gray-500">Méthode:</span>
              <span>{pendingWithdrawal.methodePaiement}</span>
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
          </p>
          <div className="bg-blue-50 p-4 rounded-lg mb-6">
            <p className="text-sm text-blue-700">
              <strong>Montant net:</strong> {formatCurrency(netAmount)}
            </p>
            <p className="text-sm text-blue-700">
              <strong>Frais:</strong> {formatCurrency(fee)} ({settings.fraisRetrait}%)
            </p>
          </div>
          <button
            onClick={() => setSuccess(false)}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Nouvelle demande
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Retirer des fonds</h1>

      {/* Balance info */}
      <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
        <div className="grid grid-cols-2 gap-4">
          <div className="p-4 bg-gray-50 rounded-lg">
            <p className="text-sm text-gray-500">Solde total</p>
            <p className="text-2xl font-bold text-gray-800">{formatCurrency(user.solde)}</p>
          </div>
          <div className="p-4 bg-orange-50 rounded-lg">
            <p className="text-sm text-gray-500">Solde gelé</p>
            <p className="text-2xl font-bold text-orange-600">{formatCurrency(user.soldeGele)}</p>
            <p className="text-xs text-gray-400 mt-1">Tâches en cours</p>
          </div>
        </div>
        <div className="mt-4 p-4 bg-green-50 rounded-lg">
          <p className="text-sm text-gray-500">Disponible pour retrait</p>
          <p className="text-2xl font-bold text-green-600">{formatCurrency(availableBalance)}</p>
        </div>
      </div>

      {availableBalance < settings.minRetrait ? (
        <div className="bg-white rounded-xl shadow-sm p-8 text-center">
          <AlertCircle className="mx-auto mb-4 text-orange-500" size={48} />
          <h2 className="text-xl font-semibold text-gray-800 mb-2">Solde insuffisant</h2>
          <p className="text-gray-500">
            Vous devez avoir au moins {formatCurrency(settings.minRetrait)} disponible pour effectuer un retrait.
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

          {/* Amount */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Montant du retrait (Ar)
            </label>
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(Number(e.target.value))}
              min={settings.minRetrait}
              max={availableBalance}
              step={1000}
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
                  {formatCurrency(amt)}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setAmount(availableBalance)}
                className={`px-4 py-2 rounded-lg transition-colors ${
                  amount === availableBalance
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                Tout retirer
              </button>
            </div>
          </div>

          {/* Fee calculation */}
          <div className="bg-gray-50 rounded-lg p-4">
            <div className="flex justify-between mb-2">
              <span className="text-gray-600">Montant demandé:</span>
              <span className="font-medium">{formatCurrency(amount)}</span>
            </div>
            <div className="flex justify-between mb-2 text-red-600">
              <span>Frais ({settings.fraisRetrait}%):</span>
              <span>-{formatCurrency(fee)}</span>
            </div>
            <div className="flex justify-between pt-2 border-t border-gray-200">
              <span className="font-semibold text-gray-800">Vous recevrez:</span>
              <span className="font-bold text-green-600">{formatCurrency(netAmount)}</span>
            </div>
          </div>

          {/* Payment Method */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Méthode de retrait
            </label>
            <div className="grid grid-cols-2 gap-3">
              {paymentMethods.slice(0, 4).map(method => (
                <button
                  key={method}
                  type="button"
                  onClick={() => setPaymentMethod(method)}
                  className={`p-4 rounded-lg border-2 transition-all text-left ${
                    paymentMethod === method
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="font-medium text-gray-800">{method}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Phone Number */}
          <div>
            <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-2">
              Numéro {paymentMethod} pour recevoir
            </label>
            <input
              id="phone"
              type="tel"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="+261 34 00 00 00"
              required
            />
          </div>

          {/* Info */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <Info className="text-blue-600 flex-shrink-0 mt-0.5" size={20} />
              <div className="text-sm text-blue-800">
                <p>
                  Les retraits des annonceurs sont traités sous 48h maximum.
                  Le montant sera envoyé au numéro indiqué après validation par l'administrateur.
                </p>
              </div>
            </div>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={loading || amount > availableBalance || amount < settings.minRetrait}
            className="w-full py-3 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <Loader2 className="animate-spin" size={20} />
                Envoi en cours...
              </>
            ) : (
              <>
                <Wallet size={20} />
                Demander {formatCurrency(netAmount)}
              </>
            )}
          </button>
        </form>
      )}
    </div>
  );
};

export default AdvertiserWithdrawal;
