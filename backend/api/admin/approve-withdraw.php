<?php
/**
 * API: Approuver un retrait (Admin)
 * POST /api/admin/approve-withdraw.php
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
$action = cleanInput($data['action'] ?? 'approve');

try {
    // Récupérer la transaction
    $query = "SELECT * FROM transactions WHERE id = :id AND type = 'retrait' AND statut = 'en_attente'";
    $stmt = $db->prepare($query);
    $stmt->execute([':id' => $transactionId]);
    $transaction = $stmt->fetch();
    
    if (!$transaction) {
        jsonError('Transaction introuvable ou déjà traitée');
    }
    
    $db->beginTransaction();
    
    if ($action === 'approve') {
        // Approuver le retrait
        $updateQuery = "UPDATE transactions SET statut = 'approuve', admin_id = :admin_id, date_traitement = NOW() WHERE id = :id";
        $updateStmt = $db->prepare($updateQuery);
        $updateStmt->execute([':admin_id' => $admin['id'], ':id' => $transactionId]);
        
        // Débiter le compte (le solde est déjà réservé)
        $debitQuery = "UPDATE users SET solde = solde - :montant WHERE id = :user_id";
        $debitStmt = $db->prepare($debitQuery);
        $debitStmt->execute([':montant' => $transaction['montant'], ':user_id' => $transaction['user_id']]);
        
        // Notifier l'utilisateur
        createNotification(
            $db,
            $transaction['user_id'],
            'retrait_approuve',
            'Retrait approuvé',
            "Votre retrait de " . formatCurrency($transaction['montant']) . " vers {$transaction['methode_paiement']} a été traité.",
            'transaction',
            $transactionId
        );
        
        logAction($db, $admin['id'], 'retrait_approuve', "Retrait #{$transactionId} approuvé");
        
        jsonSuccess(null, 'Retrait approuvé');
        
    } elseif ($action === 'reject') {
        $raison = cleanInput($data['raison'] ?? 'Non spécifiée');
        
        // Rejeter le retrait
        $updateQuery = "UPDATE transactions SET statut = 'rejete', admin_id = :admin_id, date_traitement = NOW() WHERE id = :id";
        $updateStmt = $db->prepare($updateQuery);
        $updateStmt->execute([':admin_id' => $admin['id'], ':id' => $transactionId]);
        
        // Notifier l'utilisateur
        createNotification(
            $db,
            $transaction['user_id'],
            'retrait_rejete',
            'Retrait rejeté',
            "Votre retrait de " . formatCurrency($transaction['montant']) . " a été rejeté. Raison: {$raison}",
            'transaction',
            $transactionId
        );
        
        logAction($db, $admin['id'], 'retrait_rejete', "Retrait #{$transactionId} rejeté");
        
        jsonSuccess(null, 'Retrait rejeté');
    }
    
    $db->commit();
    
} catch (PDOException $e) {
    $db->rollBack();
    error_log("Erreur approbation retrait: " . $e->getMessage());
    jsonError('Erreur serveur', 500);
}
