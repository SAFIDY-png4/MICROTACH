<?php
/**
 * Fonctions utilitaires
 * Fichier: helpers/functions.php
 */

/**
 * Réponse JSON
 */
function jsonResponse($data, $code = 200) {
    http_response_code($code);
    echo json_encode($data, JSON_UNESCAPED_UNICODE);
    exit();
}

/**
 * Réponse d'erreur
 */
function jsonError($message, $code = 400) {
    jsonResponse(['success' => false, 'message' => $message], $code);
}

/**
 * Réponse de succès
 */
function jsonSuccess($data = null, $message = 'Opération réussie') {
    $response = ['success' => true, 'message' => $message];
    if ($data !== null) {
        $response['data'] = $data;
    }
    jsonResponse($response);
}

/**
 * Valider l'email
 */
function validateEmail($email) {
    return filter_var($email, FILTER_VALIDATE_EMAIL);
}

/**
 * Valider le mot de passe
 */
function validatePassword($password) {
    return strlen($password) >= 6;
}

/**
 * Hasher le mot de passe
 */
function hashPassword($password) {
    return password_hash($password, PASSWORD_BCRYPT, ['cost' => 10]);
}

/**
 * Vérifier le mot de passe
 */
function verifyPassword($password, $hash) {
    return password_verify($password, $hash);
}

/**
 * Générer une référence unique
 */
function generateReference() {
    $date = date('Ymd');
    $random = strtoupper(substr(md5(uniqid(mt_rand(), true)), 0, 5));
    return "REF-{$date}-{$random}";
}

/**
 * Générer un code de parrainage
 */
function generateReferralCode() {
    return strtoupper(substr(md5(uniqid(mt_rand(), true)), 0, 8));
}

/**
 * Formater le montant en USD
 */
function formatCurrency($amount) {
    return '$' . number_format((float)$amount, 2, '.', '');
}

/**
 * Nettoyer les entrées
 */
function cleanInput($data) {
    $data = trim($data);
    $data = stripslashes($data);
    $data = htmlspecialchars($data, ENT_QUOTES, 'UTF-8');
    return $data;
}

/**
 * Obtenir les données POST en JSON
 */
function getJsonInput() {
    $input = file_get_contents('php://input');
    return json_decode($input, true);
}

/**
 * Logger une action
 */
function logAction($db, $userId, $action, $details = null) {
    try {
        $query = "INSERT INTO logs (user_id, action, details, ip_address) VALUES (:user_id, :action, :details, :ip)";
        $stmt = $db->prepare($query);
        $stmt->execute([
            ':user_id' => $userId,
            ':action' => $action,
            ':details' => $details,
            ':ip' => $_SERVER['REMOTE_ADDR'] ?? 'unknown'
        ]);
    } catch (Exception $e) {
        error_log("Erreur log: " . $e->getMessage());
    }
}

/**
 * Créer une notification
 */
function createNotification($db, $destinataireId, $type, $titre, $message, $referenceType = null, $referenceId = null) {
    try {
        $query = "INSERT INTO notifications (destinataire_id, type, titre, message, reference_type, reference_id) 
                  VALUES (:dest, :type, :titre, :msg, :ref_type, :ref_id)";
        $stmt = $db->prepare($query);
        $stmt->execute([
            ':dest' => $destinataireId,
            ':type' => $type,
            ':titre' => $titre,
            ':msg' => $message,
            ':ref_type' => $referenceType,
            ':ref_id' => $referenceId
        ]);
    } catch (Exception $e) {
        error_log("Erreur notification: " . $e->getMessage());
    }
}

/**
 * Vérifier le token d'authentification
 */
function authenticate($db) {
    $headers = getallheaders();
    $authHeader = $headers['Authorization'] ?? $headers['authorization'] ?? '';
    
    if (empty($authHeader) || !preg_match('/Bearer\s(\S+)/', $authHeader, $matches)) {
        jsonError('Token manquant', 401);
    }
    
    $token = $matches[1];
    $payload = decodeJwt($token);
    
    if (!$payload) {
        jsonError('Token invalide ou expiré', 401);
    }
    
    // Vérifier que l'utilisateur existe toujours
    $query = "SELECT id, nom, prenom, email, role, solde, solde_gele, status FROM users WHERE id = :id";
    $stmt = $db->prepare($query);
    $stmt->execute([':id' => $payload['user_id']]);
    $user = $stmt->fetch();
    
    if (!$user) {
        jsonError('Utilisateur introuvable', 401);
    }
    
    if ($user['status'] !== 'actif') {
        jsonError('Compte suspendu ou banni', 403);
    }
    
    return $user;
}

/**
 * Vérifier le rôle
 */
function requireRole($user, $roles) {
    if (!is_array($roles)) {
        $roles = [$roles];
    }
    
    if (!in_array($user['role'], $roles)) {
        jsonError('Accès non autorisé', 403);
    }
}

/**
 * Upload de fichier sécurisé
 */
function uploadFile($file, $directory = 'preuves') {
    if (!isset($file['tmp_name']) || empty($file['tmp_name'])) {
        return null;
    }
    
    // Vérifier la taille
    if ($file['size'] > MAX_FILE_SIZE) {
        jsonError('Le fichier est trop volumineux (max 2MB)');
    }
    
    // Vérifier l'extension
    $extension = strtolower(pathinfo($file['name'], PATHINFO_EXTENSION));
    if (!in_array($extension, ALLOWED_EXTENSIONS)) {
        jsonError('Type de fichier non autorisé');
    }
    
    // Générer un nom unique
    $newName = uniqid() . '_' . time() . '.' . $extension;
    $uploadPath = UPLOAD_DIR . $directory . '/';
    
    // Créer le dossier s'il n'existe pas
    if (!is_dir($uploadPath)) {
        mkdir($uploadPath, 0755, true);
    }
    
    // Déplacer le fichier
    if (move_uploaded_file($file['tmp_name'], $uploadPath . $newName)) {
        return 'uploads/' . $directory . '/' . $newName;
    }
    
    return null;
}
