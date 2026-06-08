<?php
/**
 * API: Demande de dépôt
 * POST /api/transactions/deposit.php
 */

define('MICROTACHES', true);
require_once __DIR__ . '/../../config/init.php';

// Vérifier la méthode
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    jsonError('Méthode non autorisée', 405);
}

// Authentifier l'utilisateur
$user = authenticate($db);

// Vérifier le rôle (annonceur uniquement)
requireRole($user, ['annonceur']);

// Récupérer les données
$data = getJsonInput();

if (!$data || empty($data['montant']) || empty($data['methode_paiement'])) {
    jsonError('Montant et méthode de paiement requis');
}

$montant = (float)$data['montant'];
$methodePaiement = cleanInput($data['methode_paiement']);
$numeroPaiement = cleanInput($data['numero_paiement'] ?? '');

// Valider le montant
if ($montant < MIN_DEPOT) {
    jsonError('Le montant minimum est de ' . formatCurrency(MIN_DEPOT));
}

// Valider la méthode de paiement
if (!in_array($methodePaiement, ['MVola', 'Binance'])) {
    jsonError('Méthode de paiement invalide');
}

try {
    // Upload de la preuve de paiement
    $preuve = null;
    if (isset($_FILES['preuve_paiement'])) {
        $preuve = uploadFile($_FILES['preuve_paiement'], 'preuves');
    }
    
    // Générer la référence
    $reference = generateReference();
    
    // Créer la transaction
    $query = "INSERT INTO transactions (user_id, type, montant, statut, methode_paiement, numero_paiement, preuve_paiement, reference, description) 
              VALUES (:user_id, 'depot', :montant, 'en_attente', :methode, :numero, :preuve, :reference, :description)";
    $stmt = $db->prepare($query);
    $stmt->execute([
        ':user_id' => $user['id'],
        ':montant' => $montant,
        ':methode' => $methodePaiement,
        ':numero' => $numeroPaiement,
        ':preuve' => $preuve,
        ':reference' => $reference,
        ':description' => "Dépôt via {$methodePaiement}"
    ]);
    
    // Notifier l'admin
    $admins = $db->query("SELECT id FROM users WHERE role = 'admin'")->fetchAll();
    foreach ($admins as $admin) {
        createNotification(
            $db, 
            $admin['id'], 
            'nouveau_depot', 
            'Nouvelle demande de dépôt',
            "{$user['prenom']} {$user['nom']} demande un dépôt de " . formatCurrency($montant) . " via {$methodePaiement}",
            'transaction',
            $db->lastInsertId()
        );
    }
    
    // Logger
    logAction($db, $user['id'], 'depot_demande', "Dépôt de " . formatCurrency($montant) . " via {$methodePaiement}");
    
    jsonSuccess([
        'reference' => $reference,
        'montant' => $montant,
        'methode' => $methodePaiement
    ], 'Demande de dépôt envoyée');
    
} catch (PDOException $e) {
    error_log("Erreur dépôt: " . $e->getMessage());
    jsonError('Erreur serveur', 500);
}
