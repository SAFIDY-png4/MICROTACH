<?php
/**
 * API: Créer une tâche
 * POST /api/tasks/create.php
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

if (!$data) {
    jsonError('Données manquantes');
}

// Valider les champs obligatoires
$required = ['titre', 'description', 'instructions', 'categorie', 'prix_unitaire', 'quantite_totale'];
foreach ($required as $field) {
    if (empty($data[$field])) {
        jsonError("Le champ {$field} est requis");
    }
}

// Nettoyer et valider
$titre = cleanInput($data['titre']);
$description = cleanInput($data['description']);
$instructions = cleanInput($data['instructions']);
$categorie = cleanInput($data['categorie']);
$prixUnitaire = (float)$data['prix_unitaire'];
$quantiteTotale = (int)$data['quantite_totale'];
$urlCible = !empty($data['url_cible']) ? cleanInput($data['url_cible']) : null;
$dureeEstimee = (int)($data['duree_estimee'] ?? 5);
$preuvesRequises = !empty($data['preuves_requises']) ? json_encode($data['preuves_requises']) : json_encode(['screenshot']);
$dateExpiration = !empty($data['date_expiration']) ? $data['date_expiration'] : null;

// Valider le prix
if ($prixUnitaire < MIN_TACHE) {
    jsonError('Le prix minimum est de ' . formatCurrency(MIN_TACHE));
}

// Valider la quantité
if ($quantiteTotale < 1) {
    jsonError('La quantité doit être au moins de 1');
}

// Calculer le coût total
$totalCost = $prixUnitaire * $quantiteTotale;
$commission = $totalCost * (COMMISSION_CAMPAGNE / 100);
$totalWithCommission = $totalCost + $commission;

// Vérifier le solde minimum ($10)
if ($user['solde'] < 10) {
    jsonError('Solde insuffisant. Vous devez avoir au moins $10.00 pour créer une campagne');
}

// Vérifier si le solde est suffisant
if ($user['solde'] < $totalWithCommission) {
    jsonError('Solde insuffisant. Coût total: ' . formatCurrency($totalWithCommission));
}

try {
    // Commencer la transaction
    $db->beginTransaction();
    
    // Créer la tâche
    $query = "INSERT INTO taches (annonceur_id, titre, description, instructions, categorie, prix_unitaire, quantite_totale, quantite_restante, url_cible, duree_estimee, preuves_requises, statut, date_expiration) 
              VALUES (:annonceur_id, :titre, :description, :instructions, :categorie, :prix_unitaire, :quantite_totale, :quantite_restante, :url_cible, :duree_estimee, :preuves_requises, 'active', :date_expiration)";
    $stmt = $db->prepare($query);
    $stmt->execute([
        ':annonceur_id' => $user['id'],
        ':titre' => $titre,
        ':description' => $description,
        ':instructions' => $instructions,
        ':categorie' => $categorie,
        ':prix_unitaire' => $prixUnitaire,
        ':quantite_totale' => $quantiteTotale,
        ':quantite_restante' => $quantiteTotale,
        ':url_cible' => $urlCible,
        ':duree_estimee' => $dureeEstimee,
        ':preuves_requises' => $preuvesRequises,
        ':date_expiration' => $dateExpiration
    ]);
    
    $taskId = $db->lastInsertId();
    
    // Débiter le compte annonceur
    $updateSolde = "UPDATE users SET solde = solde - :total, solde_gele = solde_gele + :cost WHERE id = :id";
    $updateStmt = $db->prepare($updateSolde);
    $updateStmt->execute([
        ':total' => $totalWithCommission,
        ':cost' => $totalCost,
        ':id' => $user['id']
    ]);
    
    // Enregistrer la transaction de commission
    $commissionRef = generateReference();
    $commissionQuery = "INSERT INTO transactions (user_id, type, montant, statut, reference, description, date_traitement) 
                        VALUES (:user_id, 'commission', :montant, 'complete', :ref, :desc, NOW())";
    $commissionStmt = $db->prepare($commissionQuery);
    $commissionStmt->execute([
        ':user_id' => $user['id'],
        ':montant' => $commission,
        ':ref' => $commissionRef,
        ':desc' => "Commission 5% pour création de campagne: {$titre}"
    ]);
    
    // Valider la transaction
    $db->commit();
    
    // Logger
    logAction($db, $user['id'], 'tache_creee', "Tâche créée: {$titre} ({$quantiteTotale} × " . formatCurrency($prixUnitaire) . ")");
    
    jsonSuccess([
        'taskId' => (int)$taskId,
        'totalCost' => $totalCost,
        'commission' => $commission,
        'totalDebited' => $totalWithCommission
    ], 'Campagne créée avec succès');
    
} catch (PDOException $e) {
    $db->rollBack();
    error_log("Erreur création tâche: " . $e->getMessage());
    jsonError('Erreur serveur', 500);
}
