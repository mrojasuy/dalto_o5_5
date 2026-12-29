<?php
/**
 * Handler CSRF del botón flotante (POST, AJAX).
 * Parámetro: activo = 'on' | 'off'. Responde JSON {ok: bool, token?: string}.
 * No persiste nada en el servidor: el estado vive solo en localStorage.
 */

require_api( 'authentication_api.php' );
require_api( 'form_api.php' );
require_api( 'gpc_api.php' );

auth_ensure_user_authenticated();

header( 'Content-Type: application/json; charset=utf-8' );
header( 'Cache-Control: no-store' );

if( 'POST' !== $_SERVER['REQUEST_METHOD'] ) {
	http_response_code( 405 );
	echo json_encode( array( 'ok' => false ) );
	exit;
}

form_security_validate( 'plugin_ModoDaltonico_toggle' );

$f_activo = gpc_get_string( 'activo', '' );
$t_ok = in_array( $f_activo, array( 'on', 'off' ), true );

form_security_purge( 'plugin_ModoDaltonico_toggle' );

if( !$t_ok ) {
	http_response_code( 400 );
}

// Token nuevo para la siguiente pulsación (el anterior se purgó).
echo json_encode( array(
	'ok' => $t_ok,
	'token' => form_security_token( 'plugin_ModoDaltonico_toggle' ),
) );
