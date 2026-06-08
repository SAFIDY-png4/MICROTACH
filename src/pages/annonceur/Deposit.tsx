import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { DollarSign, Upload, CheckCircle, Loader2, AlertCircle, Copy, Smartphone, Bitcoin } from 'lucide-react';

const Deposit: React.FC = () => {
  const { auth, addTransaction, addNotification, formatCurrency, settings } = useApp();
  const user = auth.user;

  const [amount, setAmount] = useState<number>(10); // $10 minimum
  const [paymentMethod, setPaymentMethod] = useState('MVola');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [screenshot, setScreenshot] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState<string | null>(null);

  if (!user) return null;

  const copyToClipboard = (text: string, type: string) => {
    navigator.clipboard.writeText(text);
    setCopied(type);
    setTimeout(() => setCopied(null), 2000);
  };

  const quickAmounts = [10, 25, 50, 100, 200]; // $10, $25, $50, $100, $200

  const handleScreenshotChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setScreenshot(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (amount < settings.minDepot) {
      setError(`Le montant minimum est de ${formatCurrency(settings.minDepot)}`);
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
        type: 'depot',
        montant: amount,
        statut: 'en_attente',
        methodePaiement: paymentMethod,
        numeroPaiement: phoneNumber,
        preuvePaiement: screenshot || undefined,
        description: `Dépôt via ${paymentMethod}`,
      });

      // Notify admin
      addNotification({
        destinataireId: 'admin-1',
        type: 'nouveau_depot',
        titre: 'Nouvelle demande de dépôt',
        message: `${user.prenom} ${user.nom} a demandé un dépôt de ${formatCurrency(amount)}`,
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

  if (success) {
    return (
      <div className="max-w-xl mx-auto">
        <div className="bg-white rounded-xl shadow-sm p-8 text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="text-green-600" size={32} />
          </div>
          <h2 className="text-xl font-semibold text-gray-800 mb-2">Demande envoyée !</h2>
          <p className="text-gray-500 mb-4">
            Votre demande de dépôt de <strong>{formatCurrency(amount)}</strong> a été envoyée.
            Un administrateur va la valider sous peu.
          </p>
          <div className="bg-blue-50 p-4 rounded-lg mb-6">
            <p className="text-sm text-blue-700">
              <strong>Référence:</strong> En attente de génération
            </p>
            <p className="text-sm text-blue-700">
              <strong>Méthode:</strong> {paymentMethod}
            </p>
          </div>
          <button
            onClick={() => {
              setSuccess(false);
              setAmount(10);
              setScreenshot(null);
            }}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Nouveau dépôt
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Faire un dépôt</h1>

      {/* Current balance */}
      <div className="bg-gradient-to-r from-green-500 to-emerald-600 rounded-xl p-6 text-white mb-6">
        <p className="text-green-100">Votre solde actuel</p>
        <p className="text-3xl font-bold">{formatCurrency(user.solde)}</p>
        {user.soldeGele > 0 && (
          <p className="text-sm text-green-100 mt-2">
            (dont {formatCurrency(user.soldeGele)} gelé pour les tâches en cours)
          </p>
        )}
      </div>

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
            Montant du dépôt (USD)
          </label>
          <input
            type="number"
            value={amount}
            onChange={(e) => setAmount(Number(e.target.value))}
            min={settings.minDepot}
            step={1}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-xl font-bold"
            placeholder="Entrez le montant (min. $10)"
          />
          <div className="flex flex-wrap gap-2 mt-3">
            {quickAmounts.map(amt => (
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
          </div>
          <p className="text-sm text-gray-500 mt-2">
            Minimum: ${settings.minDepot}.00 | Vous pouvez entrer n'importe quel montant (ex: $12, $15, $25, $100...)
          </p>
        </div>

        {/* Payment Method */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Méthode de paiement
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
              <div className="flex items-center gap-2">
                <Smartphone className="text-yellow-600" size={24} />
                <div className="text-left">
                  <div className="font-medium text-gray-800">MVola</div>
                  <div className="text-xs text-gray-500">Mobile Money</div>
                </div>
              </div>
            </button>
            <button
              type="button"
              onClick={() => setPaymentMethod('Binance')}
              className={`p-4 rounded-lg border-2 transition-all ${
                paymentMethod === 'Binance'
                  ? 'border-yellow-500 bg-yellow-50'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <div className="flex items-center gap-2">
                <Bitcoin className="text-yellow-600" size={24} />
                <div className="text-left">
                  <div className="font-medium text-gray-800">Binance Pay</div>
                  <div className="text-xs text-gray-500">Crypto</div>
                </div>
              </div>
            </button>
          </div>
        </div>

        {/* Phone Number */}
        <div>
          <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-2">
            {paymentMethod === 'MVola' ? 'Votre numéro MVola' : 'Votre ID Binance'}
          </label>
          <input
            id="phone"
            type={paymentMethod === 'MVola' ? 'tel' : 'text'}
            value={phoneNumber}
            onChange={(e) => setPhoneNumber(e.target.value)}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder={paymentMethod === 'MVola' ? '+261 34 XX XXX XX' : 'ID Binance'}
            required
          />
        </div>

        {/* Payment Instructions */}
        {paymentMethod === 'MVola' ? (
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <Smartphone className="text-yellow-600 flex-shrink-0 mt-0.5" size={24} />
              <div className="text-sm text-yellow-800 flex-1">
                <p className="font-medium mb-2">📱 Instructions de paiement MVola:</p>
                <ol className="list-decimal ml-4 space-y-2">
                  <li>Envoyez <strong className="text-lg">{formatCurrency(amount)}</strong> via MVola</li>
                  <li>Numéro MVola à utiliser:</li>
                </ol>
                <div className="mt-3 p-3 bg-white rounded-lg border-2 border-yellow-400 flex items-center justify-between">
                  <span className="text-2xl font-bold text-yellow-600">{settings.mvolaNumber}</span>
                  <button
                    type="button"
                    onClick={() => copyToClipboard(settings.mvolaNumber, 'mvola')}
                    className="p-2 hover:bg-yellow-100 rounded-lg transition-colors"
                  >
                    {copied === 'mvola' ? (
                      <CheckCircle className="text-green-500" size={24} />
                    ) : (
                      <Copy className="text-gray-500" size={24} />
                    )}
                  </button>
                </div>
                <ol start={3} className="list-decimal ml-4 space-y-2 mt-3">
                  <li>Prenez une <strong>capture d'écran</strong> de la confirmation</li>
                  <li>Uploadez la capture ci-dessous</li>
                  <li>Soumettez la demande</li>
                </ol>
                <p className="mt-3 text-xs text-yellow-600">
                  ⚠️ Votre dépôt sera validé par l'administrateur sous peu.
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <Bitcoin className="text-orange-600 flex-shrink-0 mt-0.5" size={24} />
              <div className="text-sm text-orange-800 flex-1">
                <p className="font-medium mb-2">💰 Instructions de paiement Binance Pay:</p>
                <ol className="list-decimal ml-4 space-y-2">
                  <li>Envoyez <strong className="text-lg">{formatCurrency(amount)}</strong> (en USDT ou équivalent)</li>
                  <li>ID Binance Pay à utiliser:</li>
                </ol>
                <div className="mt-3 p-3 bg-white rounded-lg border-2 border-orange-400 flex items-center justify-between">
                  <span className="text-2xl font-bold text-orange-600">{settings.binanceId}</span>
                  <button
                    type="button"
                    onClick={() => copyToClipboard(settings.binanceId, 'binance')}
                    className="p-2 hover:bg-orange-100 rounded-lg transition-colors"
                  >
                    {copied === 'binance' ? (
                      <CheckCircle className="text-green-500" size={24} />
                    ) : (
                      <Copy className="text-gray-500" size={24} />
                    )}
                  </button>
                </div>
                <ol start={3} className="list-decimal ml-4 space-y-2 mt-3">
                  <li>Prenez une <strong>capture d'écran</strong> de la confirmation Binance</li>
                  <li>Uploadez la capture ci-dessous</li>
                  <li>Soumettez la demande</li>
                </ol>
                <p className="mt-3 text-xs text-orange-600">
                  ⚠️ Assurez-vous d'envoyer le bon montant en USDT.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Screenshot Upload */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Preuve de paiement (capture d'écran)
          </label>
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-blue-400 transition-colors">
            {screenshot ? (
              <div className="space-y-4">
                <img
                  src={screenshot}
                  alt="Preuve"
                  className="max-h-48 mx-auto rounded-lg"
                />
                <button
                  type="button"
                  onClick={() => setScreenshot(null)}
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

        {/* Submit */}
        <button
          type="submit"
          disabled={loading || amount < settings.minDepot}
          className="w-full py-3 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {loading ? (
            <>
              <Loader2 className="animate-spin" size={20} />
              Envoi en cours...
            </>
          ) : (
            <>
              <DollarSign size={20} />
              Demander un dépôt de {formatCurrency(amount)}
            </>
          )}
        </button>
      </form>
    </div>
  );
};

export default Deposit;
