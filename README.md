# 💰 MicroTâches - Plateforme de Micro-Tâches Rémunérées

## 📋 Description

MicroTâches est une plateforme complète de micro-tâches permettant aux annonceurs de publier des tâches rémunérées et aux travailleurs de gagner de l'argent en ligne.

## 🚀 Fonctionnalités

### 👥 3 Types d'utilisateurs

#### 1. Annonceur
- ✅ Créer des campagnes de tâches
- ✅ Définir la rémunération par tâche
- ✅ Faire des dépôts (MVola ou Binance)
- ✅ Valider/rejeter les soumissions
- ✅ Voir les statistiques de ses campagnes
- ⚠️ Pas de retrait (solde uniquement pour créer des campagnes)

#### 2. Travailleur (Worker)
- ✅ Voir les tâches disponibles
- ✅ Exécuter les tâches et soumettre des preuves (avec capture d'écran)
- ✅ Voir son solde et gains
- ✅ Faire des retraits via **MVola** ou **Binance Pay**
- ✅ Programme d'affiliation (5% des gains des filleuls)

#### 3. Administrateur
- ✅ Valider les dépôts des annonceurs
- ✅ Valider les retraits
- ✅ Gérer tous les utilisateurs
- ✅ Voir toutes les transactions
- ✅ Statistiques globales de la plateforme
- ✅ Notifications en temps réel (auto-refresh 5s)

## 💰 Monnaie

**Tous les montants sont en USD (Dollars américains)**

### Montants minimums
| Action | Minimum |
|--------|---------|
| Prix par tâche | $0.001 |
| Dépôt | $10.00 |
| Retrait | $1.00 |

## 💳 Méthodes de Paiement

### Dépôt (Annonceurs)
| Méthode | Détails |
|---------|---------|
| **MVola** | Numéro: **0342140947** |
| **Binance Pay** | ID: **1157096429** |

### Retrait (Workers uniquement)
| Méthode | Détails |
|---------|---------|
| **MVola** | Numéro MVola du worker |
| **Binance Pay** | ID Binance du worker |

- **Frais:** Aucun
- **Délai:** 24-48h

### 💰 Commission Plateforme
- **5% de commission** sur chaque campagne créée
- Exemple: Campagne de $10 → $10.50 débités ($0.50 commission)
- Les workers reçoivent **100%** de leurs gains

## 🎯 Programme d'affiliation

Partagez votre lien d'affiliation et gagnez **5% des gains** de chaque personne que vous invitez !

### Comment ça marche ?
1. Partagez votre lien d'affiliation unique
2. Vos filleuls s'inscrivent et travaillent
3. Vous recevez 5% de leurs gains automatiquement

## 🔐 Comptes de démonstration

| Rôle | Email | Mot de passe |
|------|-------|--------------|
| Admin | admin@microtaches.com | admin123 |
| Annonceur | jean@annonceur.com | annonceur123 |
| Travailleur | paul@worker.com | worker123 |

## 🛠️ Technologies

- **Frontend:** React 18 + TypeScript
- **Styling:** Tailwind CSS
- **Routing:** React Router v6
- **Icons:** Lucide React
- **Build:** Vite

## 📱 Design

- Responsive (mobile, tablette, desktop)
- Interface moderne et intuitive
- Transitions fluides
- Notifications en temps réel

## 🔄 Workflow Complet

### Dépôt (Annonceur)
1. Annonceur fait une demande de dépôt
2. Upload preuve de paiement (MVola/Binance)
3. Admin reçoit notification
4. Admin approuve → Solde crédité
5. Admin rejette → Notification envoyée

### Création de Tâche
1. Annonceur crée tâche (prix × quantité)
2. Montant gelé du solde annonceur
3. Tâche publiée si solde suffisant

### Exécution de Tâche
1. Worker soumet la tâche avec preuve (capture d'écran)
2. Annonceur voit la preuve et valide/rejette
3. Si validé → Argent transféré au worker
4. Si rejeté → Argent retourne à l'annonceur

### Retrait
1. Worker/Annonceur demande retrait
2. Admin reçoit notification
3. Admin approuve → Paiement effectué
4. Admin rejette → Argent reste dans le compte

## 📊 Base de Données (Structure)

Le site utilise un state management React simulant une base de données avec:
- Utilisateurs (users)
- Tâches (tasks)
- Soumissions (submissions)
- Transactions
- Notifications
- Affiliations

## 🚀 Installation

```bash
# Installer les dépendances
npm install

# Lancer en mode développement
npm run dev

# Build pour la production
npm run build
```

## 📞 Support

Pour toute question ou problème, contactez l'administrateur.

---

**© 2024 MicroTâches - Tous droits réservés**
