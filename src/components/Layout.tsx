import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import {
  Home, Briefcase, DollarSign, Wallet, Users, Settings, LogOut,
  Bell, Menu, X, ChevronRight, CheckSquare, FileText, BarChart3,
  PlusCircle, List, CreditCard, Gift
} from 'lucide-react';

// AdBlock Component intégré
const AdBlock: React.FC<{ className?: string }> = ({ className = '' }) => {
  useEffect(() => {
    try {
      (window as any).adsbygoogle = (window as any).adsbygoogle || [];
      (window as any).adsbygoogle.push({});
    } catch (e) {
      // AdSense not loaded yet
    }
  }, []);

  return (
    <div className={`ad-block ${className}`}>
      <ins
        className="adsbygoogle"
        style={{ display: 'block' }}
        data-ad-client="ca-pub-3050836304844413"
        data-ad-slot="8967424567"
        data-ad-format="auto"
        data-full-width-responsive="true"
      />
    </div>
  );
};

// In-Article Ad Component
export const InArticleAd: React.FC<{ className?: string }> = ({ className = '' }) => {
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

interface LayoutProps {
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const { auth, logout, getUnreadCount, formatCurrency, getNotificationsByUser, markNotificationAsRead } = useApp();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  const user = auth.user;
  const unreadCount = user ? getUnreadCount(user.id) : 0;
  const userNotifications = user ? getNotificationsByUser(user.id).slice(0, 10) : [];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getMenuItems = () => {
    if (!user) return [];

    switch (user.role) {
      case 'admin':
        return [
          { path: '/dashboard', icon: Home, label: 'Tableau de bord' },
          { path: '/dashboard/depots', icon: CreditCard, label: 'Dépôts en attente' },
          { path: '/dashboard/retraits', icon: Wallet, label: 'Retraits en attente' },
          { path: '/dashboard/utilisateurs', icon: Users, label: 'Utilisateurs' },
          { path: '/dashboard/taches', icon: Briefcase, label: 'Toutes les tâches' },
          { path: '/dashboard/statistiques', icon: BarChart3, label: 'Statistiques' },
          { path: '/dashboard/parametres', icon: Settings, label: 'Paramètres' },
        ];
      case 'annonceur':
        return [
          { path: '/dashboard', icon: Home, label: 'Tableau de bord' },
          { path: '/dashboard/creer-tache', icon: PlusCircle, label: 'Créer une tâche' },
          { path: '/dashboard/mes-taches', icon: List, label: 'Mes tâches' },
          { path: '/dashboard/soumissions', icon: CheckSquare, label: 'Soumissions' },
          { path: '/dashboard/depot', icon: CreditCard, label: 'Faire un dépôt' },
          { path: '/dashboard/transactions', icon: FileText, label: 'Transactions' },
        ];
      case 'utilisateur':
        return [
          { path: '/dashboard', icon: Home, label: 'Tableau de bord' },
          { path: '/dashboard/taches', icon: Briefcase, label: 'Tâches disponibles' },
          { path: '/dashboard/mes-soumissions', icon: CheckSquare, label: 'Mes soumissions' },
          { path: '/dashboard/mes-gains', icon: DollarSign, label: 'Mes gains' },
          { path: '/dashboard/affiliation', icon: Gift, label: 'Affiliation' },
          { path: '/dashboard/retrait', icon: Wallet, label: 'Demander un retrait' },
          { path: '/dashboard/transactions', icon: FileText, label: 'Historique' },
        ];
      default:
        return [];
    }
  };

  const menuItems = getMenuItems();

  const getRoleLabel = () => {
    switch (user?.role) {
      case 'admin': return 'Administrateur';
      case 'annonceur': return 'Annonceur';
      case 'utilisateur': return 'Travailleur';
      default: return '';
    }
  };

  const getRoleBadgeColor = () => {
    switch (user?.role) {
      case 'admin': return 'bg-purple-100 text-purple-700';
      case 'annonceur': return 'bg-blue-100 text-blue-700';
      case 'utilisateur': return 'bg-green-100 text-green-700';
      default: return '';
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Mobile sidebar backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`fixed top-0 left-0 z-50 h-full w-64 bg-white shadow-lg transform transition-transform duration-300 lg:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="flex items-center justify-between p-4 border-b">
            <Link to="/dashboard" className="flex items-center gap-2">
              <span className="text-2xl">💰</span>
              <span className="font-bold text-xl text-gray-800">MicroTâches</span>
            </Link>
            <button onClick={() => setSidebarOpen(false)} className="lg:hidden">
              <X size={24} className="text-gray-500" />
            </button>
          </div>

          {/* User info */}
          <div className="p-4 border-b">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-bold">
                {user?.prenom.charAt(0)}{user?.nom.charAt(0)}
              </div>
              <div>
                <div className="font-semibold text-gray-800">{user?.prenom} {user?.nom}</div>
                <span className={`text-xs px-2 py-0.5 rounded-full ${getRoleBadgeColor()}`}>
                  {getRoleLabel()}
                </span>
              </div>
            </div>
            {user?.role !== 'admin' && (
              <div className="mt-3 p-3 bg-gray-50 rounded-lg">
                <div className="text-sm text-gray-500">Solde disponible</div>
                <div className="text-xl font-bold text-green-600">{formatCurrency(user?.solde || 0)}</div>
                {user?.soldeGele ? (
                  <div className="text-xs text-orange-600 mt-1">
                    Gelé: {formatCurrency(user.soldeGele)}
                  </div>
                ) : null}
              </div>
            )}
          </div>

          {/* Navigation */}
          <nav className="flex-1 overflow-y-auto p-4">
            <ul className="space-y-1">
              {menuItems.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.path;
                return (
                  <li key={item.path}>
                    <Link
                      to={item.path}
                      onClick={() => setSidebarOpen(false)}
                      className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                        isActive
                          ? 'bg-blue-50 text-blue-600 font-medium'
                          : 'text-gray-600 hover:bg-gray-50'
                      }`}
                    >
                      <Icon size={20} />
                      <span>{item.label}</span>
                      {isActive && <ChevronRight size={16} className="ml-auto" />}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          {/* Logout */}
          <div className="p-4 border-t">
            <button
              onClick={handleLogout}
              className="flex items-center gap-3 w-full px-4 py-3 text-red-600 hover:bg-red-50 rounded-lg transition-all"
            >
              <LogOut size={20} />
              <span>Déconnexion</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <div className="lg:ml-64">
        {/* Header */}
        <header className="bg-white shadow-sm sticky top-0 z-30">
          <div className="flex items-center justify-between px-4 py-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 hover:bg-gray-100 rounded-lg"
            >
              <Menu size={24} className="text-gray-600" />
            </button>

            <div className="flex-1 lg:flex-none" />

            {/* Notifications */}
            <div className="relative">
              <button
                onClick={() => setNotificationsOpen(!notificationsOpen)}
                className="relative p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <Bell size={24} className="text-gray-600" />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center font-bold">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </button>

              {/* Notifications dropdown */}
              {notificationsOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-xl border overflow-hidden">
                  <div className="p-4 border-b bg-gray-50">
                    <h3 className="font-semibold text-gray-800">Notifications</h3>
                  </div>
                  <div className="max-h-96 overflow-y-auto">
                    {userNotifications.length === 0 ? (
                      <div className="p-4 text-center text-gray-500">
                        Aucune notification
                      </div>
                    ) : (
                      userNotifications.map((notif) => (
                        <div
                          key={notif.id}
                          onClick={() => markNotificationAsRead(notif.id)}
                          className={`p-4 border-b hover:bg-gray-50 cursor-pointer transition-colors ${
                            !notif.lue ? 'bg-blue-50' : ''
                          }`}
                        >
                          <div className="flex items-start gap-3">
                            <div className={`w-2 h-2 rounded-full mt-2 ${!notif.lue ? 'bg-blue-500' : 'bg-transparent'}`} />
                            <div>
                              <div className="font-medium text-gray-800 text-sm">{notif.titre}</div>
                              <div className="text-gray-600 text-sm mt-1">{notif.message}</div>
                              <div className="text-xs text-gray-400 mt-2">
                                {new Date(notif.dateCreation).toLocaleDateString('fr-FR', {
                                  day: 'numeric',
                                  month: 'short',
                                  hour: '2-digit',
                                  minute: '2-digit',
                                })}
                              </div>
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="p-4 lg:p-6">
          {children}
          
          {/* Ad Banner en bas de page */}
          <div className="mt-8">
            <AdBlock className="bg-gray-50 rounded-lg p-2" />
          </div>
        </main>
      </div>

      {/* Ad Banner flottant (optionnel) */}
      <div className="hidden lg:block fixed bottom-4 right-4 w-72 z-20">
        <div className="bg-white rounded-lg shadow-lg p-2">
          <div className="text-xs text-gray-400 text-center mb-1">Publicité</div>
          <AdBlock />
        </div>
      </div>
    </div>
  );
};

export default Layout;
