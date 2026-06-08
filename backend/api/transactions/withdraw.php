<?php
/**
 * API: Demande de retrait (Worker uniquement)
 * POST /api/transactions/withdraw.php
 */

define('MICROTACHES', true);
require_once __DIR__ . '/../../config/init.php';

// Vérifier la méthode
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    jsonError('Méthode non autorisée', 405);
}

// Authentifier l'utilisateur
$user = authenticate($db);

// Vérifier le rôle (utilisateur/worker uniquement)
requireRole($user, ['utilisateur']);

// Récupérer les données
$data = getJsonInput();

if (!$data || empty($data['montant']) || empty($data['methode_paiement'])) {
    jsonError('Montant et méthode de paiement requis');
}

$montant = (float)$data['montant'];
$methodePaiement = cleanInput($data['methode_paiement']);
$comptePaiement = cleanInput($data['compte_paiement'] ?? '');

// Valider le montant
if ($montant < MIN_RETRAIT) {
    jsonError('Le montant minimum est de ' . formatCurrency(MIN_RETRAIT));
}

// Vérifier le solde
if ($user['solde'] < $montant) {
    jsonError('Solde insuffisant');
}

// Valider la méthode
if (!in_array($methodePaiement, ['MVola', 'Binance'])) {
    jsonError('Méthode de paiement invalide');
}

// Valider le compte
if (empty($comptePaiement)) {
    jsonError('Numéro de compte requis');
}

try {
    // Vérifier s'il y a déjà un retrait en attente
    $checkQuery = "SELECT id FROM transactions WHERE user_id = :user_id AND type = 'retrait' AND statut = 'en_attente'";
    $checkStmt = $db->prepare($checkQuery);
    $checkStmt->execute([':user_id' => $user['id']]);
    
    if ($checkStmt->fetch()) {
        jsonError('Vous avez déjà une demande de retrait en attente');
    }
    
    // Générer la référence
    $reference = generateReference();
    
    // Créer la transaction
    $query = "INSERT INTO transactions (user_id, type, montant, statut, methode_paiement, numero_paiement, reference, description) 
              VALUES (:user_id, 'retrait', :montant, 'en_attente', :methode, :compte, :reference, :description)";
    $stmt = $db->prepare($query);
    $stmt->execute([
        ':user_id' => $user['id'],
        ':montant' => $montant,
        ':methode' => $methodePaiement,
        ':compte' => $comptePaiement,
        ':reference' => $reference,
        ':description' => "Retrait vers {$methodePaiement} ({$comptePaiement})"
    ]);
    
    // Notifier l'admin
    $admins = $db->query("SELECT id FROM users WHERE role = 'admin'")->fetchAll();
    foreach ($admins as $admin) {
        createNotification(
            $db, 
            $admin['id'], 
            'retrait_demande', 
            'Nouvelle demande de retrait',
            "{$user['prenom']} {$user['nom']} demande " . formatCurrency($montant) . " via {$methodePaiement}",
            'transaction',
            $db->lastInsertId()
        );
    }
    
    // Logger
    logAction($db, $user['id'], 'retrait_demande', "Retrait de " . formatCurrency($montant) . " via {$methodePaiement}");
    
    jsonSuccess([
        'reference' => $reference,
        'montant' => $montant,
        'methode' => $methodePaiement
    ], 'Demande de retrait envoyée');
    
} catch (PDOException $e) {
    error_log("Erreur retrait: " . $e->getMessage());
    jsonError('Erreur serveur', 500);
}
