-- =====================================================
-- BASE DE DONNÉES MICROTÂCHES
-- =====================================================

CREATE DATABASE IF NOT EXISTS microtaches 
CHARACTER SET utf8mb4 
COLLATE utf8mb4_unicode_ci;

USE microtaches;

-- =====================================================
-- TABLE: UTILISATEURS
-- =====================================================
CREATE TABLE users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    nom VARCHAR(100) NOT NULL,
    prenom VARCHAR(100) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    telephone VARCHAR(20) NOT NULL,
    password VARCHAR(255) NOT NULL,
    role ENUM('admin', 'annonceur', 'utilisateur') NOT NULL DEFAULT 'utilisateur',
    solde DECIMAL(15,4) DEFAULT 0.0000,
    solde_gele DECIMAL(15,4) DEFAULT 0.0000,
    status ENUM('actif', 'suspendu', 'banni') DEFAULT 'actif',
    photo_profil VARCHAR(255) DEFAULT NULL,
    referral_code VARCHAR(50) UNIQUE DEFAULT NULL,
    referred_by INT DEFAULT NULL,
    date_inscription TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    derniere_connexion TIMESTAMP NULL,
    INDEX idx_email (email),
    INDEX idx_role (role),
    INDEX idx_status (status),
    INDEX idx_referral (referral_code),
    FOREIGN KEY (referred_by) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- =====================================================
-- TABLE: TÂCHES
-- =====================================================
CREATE TABLE taches (
    id INT PRIMARY KEY AUTO_INCREMENT,
    annonceur_id INT NOT NULL,
    titre VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    instructions TEXT NOT NULL,
    categorie VARCHAR(100) NOT NULL,
    prix_unitaire DECIMAL(15,6) NOT NULL,
    quantite_totale INT NOT NULL,
    quantite_restante INT NOT NULL,
    quantite_validee INT DEFAULT 0,
    url_cible VARCHAR(500) DEFAULT NULL,
    duree_estimee INT DEFAULT 5,
    preuves_requises JSON DEFAULT NULL,
    statut ENUM('brouillon', 'active', 'pausee', 'terminee', 'annulee') DEFAULT 'brouillon',
    date_creation TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    date_expiration TIMESTAMP NULL,
    INDEX idx_annonceur (annonceur_id),
    INDEX idx_statut (statut),
    INDEX idx_categorie (categorie),
    INDEX idx_statut_quantite (statut, quantite_restante),
    FOREIGN KEY (annonceur_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- =====================================================
-- TABLE: SOUMISSIONS DE TÂCHES
-- =====================================================
CREATE TABLE soumissions_taches (
    id INT PRIMARY KEY AUTO_INCREMENT,
    tache_id INT NOT NULL,
    utilisateur_id INT NOT NULL,
    preuve_screenshot VARCHAR(500) DEFAULT NULL,
    commentaire TEXT DEFAULT NULL,
    statut ENUM('en_attente', 'validee', 'rejetee') DEFAULT 'en_attente',
    montant DECIMAL(15,6) NOT NULL,
    raison_rejet TEXT DEFAULT NULL,
    date_soumission TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    date_traitement TIMESTAMP NULL,
    INDEX idx_utilisateur (utilisateur_id, statut),
    INDEX idx_tache (tache_id, statut),
    UNIQUE KEY unique_soumission (tache_id, utilisateur_id),
    FOREIGN KEY (tache_id) REFERENCES taches(id) ON DELETE CASCADE,
    FOREIGN KEY (utilisateur_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- =====================================================
-- TABLE: TRANSACTIONS
-- =====================================================
CREATE TABLE transactions (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    type ENUM('depot', 'retrait', 'gain_tache', 'paiement_tache', 'remboursement', 'commission') NOT NULL,
    montant DECIMAL(15,4) NOT NULL,
    statut ENUM('en_attente', 'approuve', 'rejete', 'complete') DEFAULT 'en_attente',
    methode_paiement VARCHAR(50) DEFAULT NULL,
    numero_paiement VARCHAR(100) DEFAULT NULL,
    preuve_paiement VARCHAR(500) DEFAULT NULL,
    admin_id INT DEFAULT NULL,
    reference VARCHAR(50) UNIQUE NOT NULL,
    description TEXT DEFAULT NULL,
    date_demande TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    date_traitement TIMESTAMP NULL,
    INDEX idx_user (user_id, type, statut),
    INDEX idx_statut (statut, date_demande),
    INDEX idx_reference (reference),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (admin_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- =====================================================
-- TABLE: NOTIFICATIONS
-- =====================================================
CREATE TABLE notifications (
    id INT PRIMARY KEY AUTO_INCREMENT,
    destinataire_id INT NOT NULL,
    type VARCHAR(50) NOT NULL,
    titre VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    reference_type VARCHAR(50) DEFAULT NULL,
    reference_id INT DEFAULT NULL,
    lue TINYINT(1) DEFAULT 0,
    date_creation TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_destinataire (destinataire_id, lue),
    INDEX idx_date (date_creation),
    FOREIGN KEY (destinataire_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- =====================================================
-- TABLE: AFFILIATIONS
-- =====================================================
CREATE TABLE affiliations (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    parent_id INT NOT NULL,
    commission_percent DECIMAL(5,2) DEFAULT 5.00,
    total_gains DECIMAL(15,4) DEFAULT 0.0000,
    commission_gained DECIMAL(15,4) DEFAULT 0.0000,
    date_inscription TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_user (user_id),
    INDEX idx_parent (parent_id),
    UNIQUE KEY unique_affiliation (user_id, parent_id),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (parent_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- =====================================================
-- TABLE: PARAMÈTRES DU SITE
-- =====================================================
CREATE TABLE parametres_site (
    id INT PRIMARY KEY AUTO_INCREMENT,
    cle VARCHAR(100) UNIQUE NOT NULL,
    valeur TEXT NOT NULL,
    description TEXT DEFAULT NULL,
    derniere_modification TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- =====================================================
-- INSERTION: ADMIN PAR DÉFAUT
-- =====================================================
INSERT INTO users (nom, prenom, email, telephone, password, role, status) VALUES 
('Admin', 'Safidy', 'safidybusness@gmail.com', '+261 00 00 00 00', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'admin', 'actif');
-- Mot de passe: @Safidy15

-- =====================================================
-- INSERTION: PARAMÈTRES PAR DÉFAUT
-- =====================================================
INSERT INTO parametres_site (cle, valeur, description) VALUES
('min_depot', '10.00', 'Montant minimum de dépôt en USD'),
('min_retrait', '1.00', 'Montant minimum de retrait en USD'),
('min_tache', '0.001', 'Prix minimum par tâche en USD'),
('commission_campagne', '5', 'Commission sur création de campagne en %'),
('commission_affiliation', '5', 'Commission pour le parrain en %'),
('frais_retrait', '0', 'Frais de retrait en %'),
('mvola_number', '0342140947', 'Numéro MVola pour les dépôts'),
('binance_id', '1157096429', 'ID Binance pour les dépôts'),
('site_name', 'MicroTâches', 'Nom du site'),
('site_currency', 'USD', 'Devise du site');

-- =====================================================
-- TABLE: LOGS (pour audit trail)
-- =====================================================
CREATE TABLE logs (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT DEFAULT NULL,
    action VARCHAR(100) NOT NULL,
    details TEXT DEFAULT NULL,
    ip_address VARCHAR(45) DEFAULT NULL,
    date_creation TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_user (user_id),
    INDEX idx_action (action),
    INDEX idx_date (date_creation),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB;
