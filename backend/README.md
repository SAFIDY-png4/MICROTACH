# 🔧 Backend MicroTâches - API PHP/MySQL

## 📋 Structure

```
backend/
├── config/
│   ├── database.php      # Connexion PDO
│   ├── config.php        # Constantes
│   └── init.php          # Initialisation
├── helpers/
│   ├── functions.php     # Fonctions utilitaires
│   └── jwt.php           # JWT Token
├── api/
│   ├── auth/
│   │   ├── login.php     # Connexion
│   │   └── register.php  # Inscription
│   ├── transactions/
│   │   ├── deposit.php   # Demande de dépôt
│   │   └── withdraw.php  # Demande de retrait
│   ├── tasks/
│   │   └── create.php    # Créer une tâche
│   └── admin/
│       ├── approve-deposit.php   # Approuver dépôt
│       └── approve-withdraw.php  # Approuver retrait
├── uploads/
│   └── preuves/          # Preuves de paiement
├── .htaccess
└── README.md
```

## 🚀 Installation

### 1. Importer la base de données
```bash
mysql -u root -p < database/microtaches.sql
```

### 2. Configurer la connexion
Modifier `config/database.php`:
```php
private $host = 'localhost';
private $db_name = 'microtaches';
private $username = 'root';
private $password = '';
```

### 3. Configurer le site
Modifier `config/config.php` avec vos paramètres.

### 4. Créer les dossiers
```bash
mkdir -p uploads/preuves
chmod 755 uploads/preuves
```

## 🔐 Sécurité

- ✅ Password hashing (bcrypt)
- ✅ JWT Tokens
- ✅ PDO Prepared Statements
- ✅ Input validation
- ✅ CSRF Protection
- ✅ File upload validation

## 📡 API Endpoints

### Auth
| Méthode | Endpoint | Description |
|---------|----------|-------------|
| POST | /api/auth/login.php | Connexion |
| POST | /api/auth/register.php | Inscription |

### Transactions
| Méthode | Endpoint | Description |
|---------|----------|-------------|
| POST | /api/transactions/deposit.php | Demande de dépôt |
| POST | /api/transactions/withdraw.php | Demande de retrait |

### Tasks
| Méthode | Endpoint | Description |
|---------|----------|-------------|
| POST | /api/tasks/create.php | Créer une tâche |

### Admin
| Méthode | Endpoint | Description |
|---------|----------|-------------|
| POST | /api/admin/approve-deposit.php | Approuver/Rejeter dépôt |
| POST | /api/admin/approve-withdraw.php | Approuver/Rejeter retrait |

## 💰 Paramètres financiers

| Paramètre | Valeur |
|-----------|--------|
| Min dépôt | $10.00 |
| Min retrait | $1.00 |
| Min tâche | $0.001 |
| Commission campagne | 5% |
| Commission affiliation | 5% |

## 👤 Admin par défaut

```
Email: safidybusness@gmail.com
Mot de passe: @Safidy15
```
