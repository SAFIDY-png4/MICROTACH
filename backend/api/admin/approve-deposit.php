<?php
/**
 * API: Approuver un dépôt (Admin)
 * POST /api/admin/approve-deposit.php
 */

define('MICROTACHES', true);
require_once __DIR__ . '/../../config/init.php';

// Vérifier la méthode
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    jsonError('Méthode non autorisée', 405);
}

// Authentifier l'utilisateur
$admin = authenticate($db);

// Vérifier le rôle (admin uniquement)
requireRole($admin, ['admin']);

// Récupérer les données
$data = getJsonInput();

if (!$data || empty($data['transaction_id'])) {
    jsonError('ID de transaction requis');
}

$transactionId = (int)$data['transaction_id'];
$action = cleanInput($data['action'] ?? 'approve'); // 'approve' ou 'reject'

try {
    // Récupérer la transaction
    $query = "SELECT * FROM transactions WHERE id = :id AND type = 'depot' AND statut = 'en_attente'";
    $stmt = $db->prepare($query);
    $stmt->execute([':id' => $transactionId]);
    $transaction = $stmt->fetch();
    
    if (!$transaction) {
        jsonError('Transaction introuvable ou déjà traitée');
    }
    
    // Commencer la transaction SQL
    $db->beginTransaction();
    
    if ($action === 'approve') {
        // Approuver le dépôt
        $updateQuery = "UPDATE transactions SET statut = 'approuve', admin_id = :admin_id, date_traitement = NOW() WHERE id = :id";
        $updateStmt = $db->prepare($updateQuery);
        $updateStmt->execute([':admin_id' => $admin['id'], ':id' => $transactionId]);
        
        // Créditer le compte de l'utilisateur
        $creditQuery = "UPDATE users SET solde = solde + :montant WHERE id = :user_id";
        $creditStmt = $db->prepare($creditQuery);
        $creditStmt->execute([':montant' => $transaction['montant'], ':user_id' => $transaction['user_id']]);
        
        // Notifier l'utilisateur
        createNotification(
            $db,
            $transaction['user_id'],
            'depot_approuve',
            'Dépôt approuvé',
            "Votre dépôt de " . formatCurrency($transaction['montant']) . " a été approuvé. Réf: {$transaction['reference']}",
            'transaction',
            $transactionId
        );
        
        // Logger
        logAction($db, $admin['id'], 'depot_approuve', "Dépôt #{$transactionId} approuvé (" . formatCurrency($transaction['montant']) . ")");
        
        jsonSuccess(null, 'Dépôt approuvé avec succès');
        
    } elseif ($action === 'reject') {
        $raison = cleanInput($data['raison'] ?? 'Non spécifiée');
        
        // Rejeter le dépôt
        $updateQuery = "UPDATE transactions SET statut = 'rejete', admin_id = :admin_id, date_traitement = NOW(), description = CONCAT(description, ' - Raison: ', :raison) WHERE id = :id";
        $updateStmt = $db->prepare($updateQuery);
        $updateStmt->execute([':admin_id' => $admin['id'], ':raison' => $raison, ':id' => $transactionId]);
        
        // Notifier l'utilisateur
        createNotification(
            $db,
            $transaction['user_id'],
            'depot_rejete',
            'Dépôt rejeté',
            "Votre dépôt de " . formatCurrency($transaction['montant']) . " a été rejeté. Raison: {$raison}",
            'transaction',
            $transactionId
        );
        
        // Logger
        logAction($db, $admin['id'], 'depot_rejete', "Dépôt #{$transactionId} rejeté");
        
        jsonSuccess(null, 'Dépôt rejeté');
        
    } else {
        jsonError('Action invalide');
    }
    
    $db->commit();
    
} catch (PDOException $e) {
    $db->rollBack();
    error_log("Erreur approbation dépôt: " . $e->getMessage());
    jsonError('Erreur serveur', 500);
}
