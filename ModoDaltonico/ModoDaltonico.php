<?php
/**
 * Plugin "Modo Daltónico" para MantisBT 2.x
 *
 * Aplica filtros de corrección de color (protanopia, deuteranopia, tritanopia)
 * sobre toda la interfaz sin modificar los colores de los elementos, con un
 * botón flotante para activar/desactivar y un selector de modo.
 *
 * El estado del usuario (activo y modo) se persiste solo en localStorage.
 */

class ModoDaltonicoPlugin extends MantisPlugin
{
	/** Tipos de contraste válidos. */
	public static $contrast_types = array( 'protanopia', 'deuteranopia', 'tritanopia' );

	/**
	 * Metadatos del plugin.
	 */
	public function register()
	{
		$this->name = plugin_lang_get( 'nombre' );
		$this->description = plugin_lang_get( 'descripcion' );
		$this->page = 'config';

		$this->version = '1.0.0';
		$this->requires = array(
			'MantisCore' => '2.0.0',
		);

		$this->author = 'Equipo Modo Daltónico';
		$this->contact = '';
		$this->url = '';
	}

	/**
	 * Valores por defecto de la configuración global.
	 *
	 * - enabled:        ON  -> el plugin inyecta botón y estilos (RF6, "Activar" por defecto).
	 * - default_active: OFF -> estado inicial del modo cuando el navegador aún no tiene 'md_active'.
	 * - contrast_type:  'protanopia' -> modo inicial cuando no hay 'md_mode' en localStorage.
	 */
	public function config()
	{
		return array(
			'enabled' => ON,
			'default_active' => OFF,
			'contrast_type' => 'protanopia',
		);
	}

	/**
	 * Eventos propios declarados por el plugin.
	 */
	public function events()
	{
		return array(
			'EVENT_MODODALTONICO_CONFIG_UPDATED' => EVENT_TYPE_EXECUTE,
		);
	}

	/**
	 * Enganches a eventos del núcleo.
	 */
	public function hooks()
	{
		return array(
			'EVENT_LAYOUT_RESOURCES' => 'resources',
			'EVENT_MENU_MAIN' => 'menu_main',
		);
	}

	/**
	 * Instalación: no requiere tablas; los valores por defecto los aporta config().
	 */
	public function install()
	{
		return true;
	}

	/**
	 * Desinstalación: elimina la configuración guardada del plugin.
	 */
	public function uninstall()
	{
		foreach( array_keys( $this->config() ) as $t_key ) {
			plugin_config_delete( $t_key );
		}
	}

	/**
	 * EVENT_LAYOUT_RESOURCES: imprime CSS y JS del plugin.
	 * La configuración se pasa a JS mediante data-config (CSP-compliant) y el
	 * script la expone como window.ModoDaltonicoConfig.
	 */
	public function resources( $p_event )
	{
		if( ON != plugin_config_get( 'enabled' ) ) {
			return;
		}

		$t_contrast = plugin_config_get( 'contrast_type' );
		if( !in_array( $t_contrast, self::$contrast_types, true ) ) {
			$t_contrast = 'protanopia';
		}

		$t_authenticated = auth_is_user_authenticated();

		$t_config = array(
			'initialActive' => ( ON == plugin_config_get( 'default_active' ) ),
			'contrastType' => $t_contrast,
			'toggleUrl' => $t_authenticated ? plugin_page( 'toggle' ) : '',
			'tokenName' => 'plugin_ModoDaltonico_toggle_token',
			'token' => $t_authenticated ? form_security_token( 'plugin_ModoDaltonico_toggle' ) : '',
			'activeLabel' => plugin_lang_get( 'modo_activo' ),
			'inactiveLabel' => plugin_lang_get( 'modo_inactivo' ),
			'strings' => array(
				'nombre' => plugin_lang_get( 'nombre' ),
				'activar' => plugin_lang_get( 'activar' ),
				'desactivar' => plugin_lang_get( 'desactivar' ),
				'indicador_activo' => plugin_lang_get( 'indicador_activo' ),
				'protanopia' => plugin_lang_get( 'protanopia' ),
				'deuteranopia' => plugin_lang_get( 'deuteranopia' ),
				'tritanopia' => plugin_lang_get( 'tritanopia' ),
				'selector_modo' => plugin_lang_get( 'selector_modo' ),
				'ayuda_boton' => plugin_lang_get( 'ayuda_boton' ),
				'ayuda_selector' => plugin_lang_get( 'ayuda_selector' ),
				'region' => plugin_lang_get( 'region' ),
			),
		);

		echo "\t" . '<link rel="stylesheet" type="text/css" href="'
			. string_attribute( plugin_file( 'modoDaltonico.css' ) ) . '" />' . "\n";
		echo "\t" . '<script type="text/javascript" id="modo-daltonico-script" src="'
			. string_attribute( plugin_file( 'modoDaltonico.js' ) ) . '" data-config="'
			. string_attribute( json_encode( $t_config ) ) . '"></script>' . "\n";
	}

	/**
	 * EVENT_MENU_MAIN: enlace a la página de configuración en el menú principal.
	 */
	public function menu_main( $p_event )
	{
		return array(
			array(
				'title' => plugin_lang_get( 'configuracion' ),
				'access_level' => config_get( 'manage_plugin_threshold' ),
				'url' => plugin_page( 'config' ),
				'icon' => 'fa-eye',
			),
		);
	}
}
