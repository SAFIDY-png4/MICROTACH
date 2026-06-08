import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { Users, Gift, Copy, CheckCircle, DollarSign, TrendingUp, Share2, Award } from 'lucide-react';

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

const Affiliation: React.FC = () => {
  const { auth, getUserReferrals, formatCurrency, settings } = useApp();
  const user = auth.user;
  const [copied, setCopied] = useState(false);

  if (!user) return null;

  // Get user's referrals
  const myReferrals = getUserReferrals(user.id);
  
  // Calculate total earnings from referrals
  const totalReferralEarnings = myReferrals.reduce((sum, ref) => sum + ref.commissionGained, 0);
  const totalReferralGains = myReferrals.reduce((sum, ref) => sum + ref.totalGains, 0);

  // Generate referral link (simulated)
  const referralLink = `https://microtaches.com/register?ref=${user.id}`;

  const copyToClipboard = () => {
    navigator.clipboard.writeText(referralLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-800">Programme d'affiliation</h1>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl p-6 text-white">
          <div className="flex items-center gap-3 mb-2">
            <Users size={24} />
            <span className="text-green-100">Filleuls</span>
          </div>
          <p className="text-3xl font-bold">{myReferrals.length}</p>
        </div>
        <div className="bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl p-6 text-white">
          <div className="flex items-center gap-3 mb-2">
            <TrendingUp size={24} />
            <span className="text-blue-100">Gains de filleuls</span>
          </div>
          <p className="text-3xl font-bold">{formatCurrency(totalReferralGains)}</p>
        </div>
        <div className="bg-gradient-to-br from-purple-500 to-pink-600 rounded-xl p-6 text-white">
          <div className="flex items-center gap-3 mb-2">
            <DollarSign size={24} />
            <span className="text-purple-100">Vos commissions</span>
          </div>
          <p className="text-3xl font-bold">{formatCurrency(totalReferralEarnings)}</p>
        </div>
      </div>

      {/* How it works */}
      <div className="bg-white rounded-xl shadow-sm p-6">
        <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
          <Award className="text-yellow-500" size={24} />
          Comment ça marche ?
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center">
            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <Share2 className="text-blue-600" size={28} />
            </div>
            <h3 className="font-semibold text-gray-800 mb-2">1. Partagez</h3>
            <p className="text-sm text-gray-500">
              Partagez votre lien d'affiliation avec vos amis et connaissances
            </p>
          </div>
          <div className="text-center">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <Users className="text-green-600" size={28} />
            </div>
            <h3 className="font-semibold text-gray-800 mb-2">2. Ils s'inscrivent</h3>
            <p className="text-sm text-gray-500">
              Vos filleuls s'inscrivent et commencent à travailler
            </p>
          </div>
          <div className="text-center">
            <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <Gift className="text-purple-600" size={28} />
            </div>
            <h3 className="font-semibold text-gray-800 mb-2">3. Gagnez {settings.affiliationPercent}%</h3>
            <p className="text-sm text-gray-500">
              Recevez {settings.affiliationPercent}% des gains de chaque filleul
            </p>
          </div>
        </div>
      </div>

      {/* Referral Link */}
      <div className="bg-white rounded-xl shadow-sm p-6">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">Votre lien d'affiliation</h2>
        <div className="flex items-center gap-3">
          <input
            type="text"
            value={referralLink}
            readOnly
            className="flex-1 px-4 py-3 bg-gray-50 border border-gray-300 rounded-lg text-gray-600"
          />
          <button
            onClick={copyToClipboard}
            className={`px-6 py-3 rounded-lg font-medium transition-all flex items-center gap-2 ${
              copied
                ? 'bg-green-500 text-white'
                : 'bg-blue-600 text-white hover:bg-blue-700'
            }`}
          >
            {copied ? (
              <>
                <CheckCircle size={20} />
                Copié !
              </>
            ) : (
              <>
                <Copy size={20} />
                Copier
              </>
            )}
          </button>
        </div>
        <p className="text-sm text-gray-500 mt-3">
          Partagez ce lien sur les réseaux sociaux, WhatsApp, Telegram, etc.
        </p>
      </div>

      {/* Publicité in-article */}
      <InArticleAd />

      {/* My Referrals */}
      <div className="bg-white rounded-xl shadow-sm">
        <div className="p-4 border-b">
          <h2 className="text-lg font-semibold text-gray-800">Mes filleuls ({myReferrals.length})</h2>
        </div>
        <div className="divide-y">
          {myReferrals.length === 0 ? (
            <div className="p-8 text-center text-gray-500">
              <Users size={48} className="mx-auto mb-3 text-gray-300" />
              <p className="font-medium">Aucun filleul pour le moment</p>
              <p className="text-sm mt-1">Partagez votre lien d'affiliation pour commencer à gagner !</p>
            </div>
          ) : (
            myReferrals.map((ref) => (
              <div key={ref.id} className="p-4 flex items-center justify-between hover:bg-gray-50">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-emerald-600 rounded-full flex items-center justify-center text-white font-bold">
                    {ref.userName.split(' ').map(n => n[0]).join('')}
                  </div>
                  <div>
                    <p className="font-medium text-gray-800">{ref.userName}</p>
                    <p className="text-sm text-gray-500">
                      Inscrit le {new Date(ref.dateInscription).toLocaleDateString('fr-FR')}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-medium text-gray-800">Gains: {formatCurrency(ref.totalGains)}</p>
                  <p className="text-sm text-green-600 font-medium">
                    +{formatCurrency(ref.commissionGained)} commission
                  </p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Tips */}
      <div className="bg-gradient-to-r from-yellow-400 to-orange-500 rounded-xl p-6 text-white">
        <h2 className="text-lg font-semibold mb-3">💡 Conseils pour réussir</h2>
        <ul className="space-y-2 text-yellow-50">
          <li>• Partagez votre lien sur vos réseaux sociaux (Facebook, Instagram, TikTok)</li>
          <li>• Créez des groupes WhatsApp/Telegram pour inviter vos contacts</li>
          <li>• Expliquez à vos filleuls comment gagner de l'argent sur la plateforme</li>
          <li>• Plus vos filleuls gagnent, plus vous gagnez !</li>
        </ul>
      </div>
    </div>
  );
};

export default Affiliation;
