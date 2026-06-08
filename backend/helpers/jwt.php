<?php
/**
 * JWT Token Helper
 * Fichier: helpers/jwt.php
 */

/**
 * Encoder un JWT
 */
function encodeJwt($payload) {
    $header = base64UrlEncode(json_encode(['typ' => 'JWT', 'alg' => 'HS256']));
    
    $payload['iat'] = time();
    $payload['exp'] = time() + JWT_EXPIRY;
    
    $payloadEncoded = base64UrlEncode(json_encode($payload));
    $signature = base64UrlEncode(hash_hmac('sha256', "$header.$payloadEncoded", JWT_SECRET, true));
    
    return "$header.$payloadEncoded.$signature";
}

/**
 * Décoder un JWT
 */
function decodeJwt($token) {
    $parts = explode('.', $token);
    
    if (count($parts) !== 3) {
        return false;
    }
    
    [$header, $payload, $signature] = $parts;
    
    // Vérifier la signature
    $expectedSignature = base64UrlEncode(hash_hmac('sha256', "$header.$payload", JWT_SECRET, true));
    
    if (!hash_equals($expectedSignature, $signature)) {
        return false;
    }
    
    $payloadData = json_decode(base64UrlDecode($payload), true);
    
    // Vérifier l'expiration
    if (isset($payloadData['exp']) && $payloadData['exp'] < time()) {
        return false;
    }
    
    return $payloadData;
}

/**
 * Base64 URL Encode
 */
function base64UrlEncode($data) {
    return rtrim(strtr(base64_encode($data), '+/', '-_'), '=');
}

/**
 * Base64 URL Decode
 */
function base64UrlDecode($data) {
    return base64_decode(strtr($data, '-_', '+/'));
}
