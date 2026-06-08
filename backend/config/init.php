<?php
/**
 * Fichier d'initialisation
 * Fichier: config/init.php
 */

define('MICROTACHES', true);

// Inclure les configurations
require_once __DIR__ . '/database.php';
require_once __DIR__ . '/config.php';
require_once __DIR__ . '/../helpers/functions.php';
require_once __DIR__ . '/../helpers/jwt.php';

// Démarrer la session
if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

// Initialiser la base de données
$database = new Database();
$db = $database->getConnection();
