# Modo Daltónico — Plugin para MantisBT 2.x

## Español

### Instalación
1. Copie la carpeta `ModoDaltonico/` dentro de `plugins/` de su instalación de MantisBT
   (debe quedar `plugins/ModoDaltonico/ModoDaltonico.php`).
2. Inicie sesión como administrador y vaya a **Administración → Complementos** (*Manage → Manage Plugins*).
3. En **Complementos disponibles**, pulse **Instalar** junto a *Modo Daltónico*.

### Configuración
- En **Complementos instalados**, pulse el nombre *Modo Daltónico*; también hay un acceso
  **Modo Daltónico** (icono de ojo) en el menú lateral para administradores.
- Opciones:
  - **Estado del plugin**: *Activar* (por defecto) / *Desactivar*. Desactivado no se carga nada.
  - **Modo activo por defecto**: estado inicial en navegadores sin preferencia guardada.
  - **Tipo de contraste por defecto**: Protanopia, Deuteranopia o Tritanopia.

### Uso
- Abajo a la derecha aparece un panel flotante con:
  - un **selector** del tipo de daltonismo (se aplica al instante y activa el modo);
  - el **botón** con icono de ojo para activar/desactivar (`aria-pressed` indica el estado);
  - el **indicador** "Modo daltónico activo: …" visible solo cuando el modo está encendido.
- La preferencia se guarda en `localStorage` del navegador (`md_active`, `md_mode`), se recuerda
  entre sesiones y se sincroniza entre pestañas abiertas. No usa cookies ni guarda nada en el servidor.
- Los colores se corrigen con un filtro (no se reescriben los colores de los elementos). Además,
  con el modo activo, los enlaces se subrayan y las alertas muestran bordes con patrones distintos
  (sólido = error, discontinuo = advertencia, punteado = éxito).
- Si la hoja de estilos o el script no cargan, la página se muestra sin cambios (fallback seguro).

### Compatibilidad
MantisBT 2.0 o superior. Últimas versiones de Google Chrome, Safari y Microsoft Edge.
Compatible con la Content Security Policy por defecto de MantisBT (sin JavaScript inline).

---

## English

### Installation
1. Copy the `ModoDaltonico/` folder into MantisBT's `plugins/` directory.
2. Log in as administrator and open **Manage → Manage Plugins**.
3. Under **Available Plugins**, click **Install** next to *Color Blind Mode*.

### Configuration
- Under **Installed Plugins**, click the *Color Blind Mode* name, or use the **Color Blind Mode**
  (eye icon) entry in the sidebar (administrators only).
- Options: **Plugin status** (Enable by default / Disable), **Mode on by default**,
  **Default contrast type** (Protanopia, Deuteranopia, Tritanopia).

### Usage
- A floating panel at the bottom right holds the mode **selector** (applies immediately),
  the eye **button** to turn the mode on/off, and the **indicator** shown while active.
- The choice is stored in the browser's `localStorage`, persists across sessions and is
  synchronized across open tabs. No cookies, no server-side storage.
- If the stylesheet or script fails to load, the page is left untouched (safe fallback).

### Compatibility
MantisBT 2.0+. Latest Google Chrome, Safari and Microsoft Edge. CSP-compliant (no inline JavaScript).

---

## Archivos / Files

| Ruta | Contenido |
|---|---|
| `ModoDaltonico.php` | Clase `ModoDaltonicoPlugin`: `register()`, `config()`, `events()`, `hooks()`, `install()`, `uninstall()`; hooks `EVENT_LAYOUT_RESOURCES` (CSS/JS + configuración) y `EVENT_MENU_MAIN` (enlace a configuración). |
| `pages/config.php` | Página de configuración global (CSRF `plugin_ModoDaltonico_config`, PRG). |
| `pages/toggle.php` | Handler AJAX CSRF del botón (`activo` = `on`/`off`) → JSON `{ok, token}`; sin persistencia. |
| `files/modoDaltonico.css` | Filtros por modo, ayudas no cromáticas, widget flotante; todo con variables CSS. |
| `files/modoDaltonico.js` | Lee `window.ModoDaltonicoConfig`, filtros SVG, widget, `toggleActive()`, localStorage, fallback. |
| `lang/strings_spanish.txt` / `lang/strings_english.txt` | Textos con prefijo `$s_plugin_ModoDaltonico_`. |

### Variables

| Variable | Dónde | Por defecto | Valores |
|---|---|---|---|
| `enabled` | `plugin_config` | `ON` | `ON` / `OFF` (RF6) |
| `default_active` | `plugin_config` | `OFF` | `ON` / `OFF` → `initialActive` |
| `contrast_type` | `plugin_config` | `protanopia` | `protanopia`, `deuteranopia`, `tritanopia` |
| `md_active` | `localStorage` | `initialActive` | `'1'` / `'0'` |
| `md_mode` | `localStorage` | `contrast_type` | modo |
| `window.ModoDaltonicoConfig` | JS | — | `initialActive`, `contrastType`, `toggleUrl`, `tokenName`, `token`, `activeLabel`, `inactiveLabel`, `strings` |
