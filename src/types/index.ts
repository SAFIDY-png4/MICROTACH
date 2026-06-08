// Types pour la plateforme de micro-tâches

export type UserRole = 'admin' | 'annonceur' | 'utilisateur';
export type UserStatus = 'actif' | 'suspendu' | 'banni';

export interface User {
  id: string;
  nom: string;
  prenom: string;
  email: string;
  telephone: string;
  role: UserRole;
  solde: number;
  soldeGele: number;
  status: UserStatus;
  dateInscription: Date;
  derniereConnexion: Date;
}

export type TaskStatus = 'brouillon' | 'active' | 'pausee' | 'terminee' | 'annulee';

export interface Task {
  id: string;
  annonceurId: string;
  annonceurNom: string;
  titre: string;
  description: string;
  instructions: string;
  categorie: string;
  prixUnitaire: number;
  quantiteTotale: number;
  quantiteRestante: number;
  quantiteValidee: number;
  urlCible?: string;
  dureeEstimee: number;
  preuvesRequises: string[];
  statut: TaskStatus;
  dateCreation: Date;
  dateExpiration?: Date;
}

export type SubmissionStatus = 'en_attente' | 'validee' | 'rejetee';

export interface TaskSubmission {
  id: string;
  tacheId: string;
  tacheTitre: string;
  utilisateurId: string;
  utilisateurNom: string;
  preuveScreenshot?: string;
  commentaire: string;
  statut: SubmissionStatus;
  montant: number;
  raisonRejet?: string;
  dateSoumission: Date;
  dateTraitement?: Date;
}

export type TransactionType = 'depot' | 'retrait' | 'gain_tache' | 'paiement_tache' | 'remboursement';
export type TransactionStatus = 'en_attente' | 'approuve' | 'rejete' | 'complete';

export interface Transaction {
  id: string;
  userId: string;
  userNom: string;
  type: TransactionType;
  montant: number;
  statut: TransactionStatus;
  methodePaiement: string;
  numeroPaiement?: string;
  preuvePaiement?: string;
  adminId?: string;
  reference: string;
  description: string;
  dateDemande: Date;
  dateTraitement?: Date;
}

export type NotificationType = 'nouveau_depot' | 'retrait_demande' | 'tache_soumise' | 'soumission_validee' | 'soumission_rejetee' | 'depot_approuve' | 'depot_rejete' | 'retrait_approuve' | 'retrait_rejete' | 'nouvelle_tache';

export interface Notification {
  id: string;
  destinataireId: string;
  type: NotificationType;
  titre: string;
  message: string;
  referenceType: string;
  referenceId: string;
  lue: boolean;
  dateCreation: Date;
}

export interface SiteSettings {
  fraisRetrait: number;
  minRetrait: number;
  minDepot: number;
  minTache: number;
  commissionPlateforme: number;
  commissionCampagne: number;
  mvolaNumber: string;
  binanceId: string;
  affiliationPercent: number;
}

export interface Affiliation {
  id: string;
  userId: string;
  userName: string;
  parentId: string;
  parentName: string;
  dateInscription: Date;
  totalGains: number;
  commissionGained: number;
}

export interface AuthState {
  isAuthenticated: boolean;
  user: User | null;
}
