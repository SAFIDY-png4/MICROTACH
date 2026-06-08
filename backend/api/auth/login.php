<?php
/**
 * API: Connexion
 * POST /api/auth/login.php
 */

define('MICROTACHES', true);
require_once __DIR__ . '/../../config/init.php';

// Vérifier la méthode
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    jsonError('Méthode non autorisée', 405);
}

// Récupérer les données
$data = getJsonInput();

if (!$data || empty($data['email']) || empty($data['password'])) {
    jsonError('Email et mot de passe requis');
}

// Nettoyer les entrées
$email = cleanInput($data['email']);
$password = $data['password'];

// Valider l'email
if (!validateEmail($email)) {
    jsonError('Format d\'email invalide');
}

try {
    // Chercher l'utilisateur
    $query = "SELECT id, nom, prenom, email, telephone, role, solde, solde_gele, status, password, referral_code 
              FROM users WHERE email = :email LIMIT 1";
    $stmt = $db->prepare($query);
    $stmt->execute([':email' => $email]);
    $user = $stmt->fetch();
    
    if (!$user) {
        jsonError('Email ou mot de passe incorrect');
    }
    
    // Vérifier le mot de passe
    if (!verifyPassword($password, $user['password'])) {
        jsonError('Email ou mot de passe incorrect');
    }
    
    // Vérifier le statut
    if ($user['status'] !== 'actif') {
        jsonError('Votre compte est suspendu ou banni');
    }
    
    // Mettre à jour la dernière connexion
    $updateQuery = "UPDATE users SET derniere_connexion = NOW() WHERE id = :id";
    $updateStmt = $db->prepare($updateQuery);
    $updateStmt->execute([':id' => $user['id']]);
    
    // Générer le token JWT
    $token = encodeJwt([
        'user_id' => $user['id'],
        'email' => $user['email'],
        'role' => $user['role']
    ]);
    
    // Logger l'action
    logAction($db, $user['id'], 'login', 'Connexion réussie');
    
    // Réponse
    jsonSuccess([
        'token' => $token,
        'user' => [
            'id' => $user['id'],
            'nom' => $user['nom'],
            'prenom' => $user['prenom'],
            'email' => $user['email'],
            'telephone' => $user['telephone'],
            'role' => $user['role'],
            'solde' => (float)$user['solde'],
            'soldeGele' => (float)$user['solde_gele'],
            'status' => $user['status'],
            'referralCode' => $user['referral_code'],
        ]
    ], 'Connexion réussie');
    
} catch (PDOException $e) {
    error_log("Erreur login: " . $e->getMessage());
    jsonError('Erreur serveur', 500);
}
