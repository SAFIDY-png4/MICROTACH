<?php
/**
 * Configuration générale du site
 * Fichier: config/config.php
 */

// Sécurité - Empêcher l'accès direct
if (!defined('MICROTACHES')) {
    die('Accès direct non autorisé');
}

// Fuseau horaire
date_default_timezone_set('Indian/Antananarivo');

// Configuration du site
define('SITE_NAME', 'MicroTâches');
define('SITE_URL', 'http://localhost:8000');
define('SITE_CURRENCY', 'USD');

// Clé secrète JWT
define('JWT_SECRET', 'votre_cle_secrete_tres_longue_et_complexe_2024');
define('JWT_EXPIRY', 86400); // 24 heures

// Upload
define('UPLOAD_DIR', __DIR__ . '/../uploads/');
define('MAX_FILE_SIZE', 2 * 1024 * 1024); // 2MB
define('ALLOWED_EXTENSIONS', ['jpg', 'jpeg', 'png', 'gif']);

// Paramètres financiers
define('MIN_DEPOT', 10.00);
define('MIN_RETRAIT', 1.00);
define('MIN_TACHE', 0.001);
define('COMMISSION_CAMPAGNE', 5); // 5%
define('COMMISSION_AFFILIATION', 5); // 5%
define('FRAIS_RETRAIT', 0); // 0%

// Numéros de paiement
define('MVOLA_NUMBER', '0342140947');
define('BINANCE_ID', '1157096429');

// Headers CORS
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
header('Content-Type: application/json; charset=UTF-8');
header('Cache-Control: no-cache, no-store, must-revalidate');

// Gérer les requêtes OPTIONS
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}
