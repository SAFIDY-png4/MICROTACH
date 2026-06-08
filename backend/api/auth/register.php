<?php
/**
 * API: Inscription
 * POST /api/auth/register.php
 */

define('MICROTACHES', true);
require_once __DIR__ . '/../../config/init.php';

// Vérifier la méthode
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    jsonError('Méthode non autorisée', 405);
}

// Récupérer les données
$data = getJsonInput();

if (!$data) {
    jsonError('Données manquantes');
}

// Valider les champs obligatoires
$required = ['nom', 'prenom', 'email', 'telephone', 'password', 'role'];
foreach ($required as $field) {
    if (empty($data[$field])) {
        jsonError("Le champ {$field} est requis");
    }
}

// Nettoyer les entrées
$nom = cleanInput($data['nom']);
$prenom = cleanInput($data['prenom']);
$email = cleanInput($data['email']);
$telephone = cleanInput($data['telephone']);
$password = $data['password'];
$role = cleanInput($data['role']);
$referralCode = !empty($data['referralCode']) ? cleanInput($data['referralCode']) : null;

// Valider l'email
if (!validateEmail($email)) {
    jsonError('Format d\'email invalide');
}

// Valider le mot de passe
if (!validatePassword($password)) {
    jsonError('Le mot de passe doit contenir au moins 6 caractères');
}

// Valider le rôle
if (!in_array($role, ['annonceur', 'utilisateur'])) {
    jsonError('Rôle invalide');
}

try {
    // Vérifier si l'email existe déjà
    $checkQuery = "SELECT id FROM users WHERE email = :email LIMIT 1";
    $checkStmt = $db->prepare($checkQuery);
    $checkStmt->execute([':email' => $email]);
    
    if ($checkStmt->fetch()) {
        jsonError('Cet email est déjà utilisé');
    }
    
    // Hasher le mot de passe
    $hashedPassword = hashPassword($password);
    
    // Générer un code de parrainage unique
    $newReferralCode = generateReferralCode();
    while (true) {
        $checkCode = "SELECT id FROM users WHERE referral_code = :code LIMIT 1";
        $checkCodeStmt = $db->prepare($checkCode);
        $checkCodeStmt->execute([':code' => $newReferralCode]);
        if (!$checkCodeStmt->fetch()) break;
        $newReferralCode = generateReferralCode();
    }
    
    // Trouver le parrain si code fourni
    $parentId = null;
    if ($referralCode) {
        $parentQuery = "SELECT id FROM users WHERE referral_code = :code AND role = 'utilisateur' LIMIT 1";
        $parentStmt = $db->prepare($parentQuery);
        $parentStmt->execute([':code' => $referralCode]);
        $parent = $parentStmt->fetch();
        if ($parent) {
            $parentId = $parent['id'];
        }
    }
    
    // Insérer l'utilisateur
    $query = "INSERT INTO users (nom, prenom, email, telephone, password, role, referral_code, referred_by) 
              VALUES (:nom, :prenom, :email, :telephone, :password, :role, :referral_code, :referred_by)";
    $stmt = $db->prepare($query);
    $stmt->execute([
        ':nom' => $nom,
        ':prenom' => $prenom,
        ':email' => $email,
        ':telephone' => $telephone,
        ':password' => $hashedPassword,
        ':role' => $role,
        ':referral_code' => $newReferralCode,
        ':referred_by' => $parentId
    ]);
    
    $userId = $db->lastInsertId();
    
    // Créer l'affiliation si parrain trouvé
    if ($parentId) {
        $affQuery = "INSERT INTO affiliations (user_id, parent_id) VALUES (:user_id, :parent_id)";
        $affStmt = $db->prepare($affQuery);
        $affStmt->execute([':user_id' => $userId, ':parent_id' => $parentId]);
    }
    
    // Générer le token JWT
    $token = encodeJwt([
        'user_id' => $userId,
        'email' => $email,
        'role' => $role
    ]);
    
    // Logger l'action
    logAction($db, $userId, 'register', "Inscription en tant que {$role}");
    
    // Réponse
    jsonSuccess([
        'token' => $token,
        'user' => [
            'id' => (int)$userId,
            'nom' => $nom,
            'prenom' => $prenom,
            'email' => $email,
            'telephone' => $telephone,
            'role' => $role,
            'solde' => 0,
            'soldeGele' => 0,
            'status' => 'actif',
            'referralCode' => $newReferralCode,
        ]
    ], 'Inscription réussie');
    
} catch (PDOException $e) {
    error_log("Erreur register: " . $e->getMessage());
    jsonError('Erreur serveur', 500);
}
