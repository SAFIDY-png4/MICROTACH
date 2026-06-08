import { User, Task, TaskSubmission, Transaction, Notification, SiteSettings, Affiliation } from '../types';

// Utilisateurs (site propre - pas de démo)
export const mockUsers: User[] = [
  {
    id: 'admin-1',
    nom: 'Admin',
    prenom: 'Safidy',
    email: 'safidybusness@gmail.com',
    telephone: '+261 00 00 00 00',
    role: 'admin',
    solde: 0,
    soldeGele: 0,
    status: 'actif',
    dateInscription: new Date(),
    derniereConnexion: new Date(),
  },
];

// Tâches (vide - pas de démo)
export const mockTasks: Task[] = [];

// Soumissions (vide - pas de démo)
export const mockSubmissions: TaskSubmission[] = [];

// Transactions (vide - pas de démo)
export const mockTransactions: Transaction[] = [];

// Notifications (vide - pas de démo)
export const mockNotifications: Notification[] = [];

// Paramètres du site
export const mockSettings: SiteSettings = {
  fraisRetrait: 0, // Pas de frais de retrait
  minRetrait: 1, // $1 minimum
  minDepot: 10, // $10 minimum
  minTache: 0.001, // $0.001 minimum par tâche
  commissionPlateforme: 5, // 5% commission sur chaque campagne
  commissionCampagne: 5, // 5% sur création de campagne
  mvolaNumber: '0342140947',
  binanceId: '1157096429',
  affiliationPercent: 5, // 5% pour le parrain
};

// Affiliations (vide - pas de démo)
export const mockAffiliations: Affiliation[] = [];

// Catégories de tâches
export const taskCategories = [
  'Visite de site',
  'Application mobile',
  'Réseaux sociaux',
  'Sondage',
  'Inscription',
  'Vidéo',
  'Commentaire',
  'Partage',
  'Autre',
];

// Méthodes de paiement
export const paymentMethods = [
  'Mobile Money',
  'MVola',
  'Airtel Money',
  'Orange Money',
  'Virement bancaire',
];
