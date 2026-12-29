/*
 * Modo Daltónico para MantisBT - lógica del cliente (CSP-compliant).
 *
 * Configuración: atributo data-config del propio <script>, expuesto como
 * window.ModoDaltonicoConfig = {
 *   initialActive, contrastType, toggleUrl, tokenName, token,
 *   activeLabel, inactiveLabel, strings
 * }
 * Persistencia: localStorage ('md_active' = '1'|'0', 'md_mode' = modo).
 */
(function modoDaltonico() {
	'use strict';

	const KEY_ACTIVE = 'md_active';
	const KEY_MODE = 'md_mode';
	const MODES = ['protanopia', 'deuteranopia', 'tritanopia'];
	const SVG_NS = 'http://www.w3.org/2000/svg';

	// Matrices de corrección (daltonización) en linearRGB.
	const MATRICES = {
		protanopia: '1 0 0 0 0  0.4789 0.4769 0.0442 0 0  0.5973 -0.6887 1.0914 0 0  0 0 0 1 0',
		deuteranopia: '1 0 0 0 0  0.1628 0.7250 0.1122 0 0  0.4547 -0.6454 1.1907 0 0  0 0 0 1 0',
		tritanopia: '0.7412 -0.4072 0.6660 0 0  0.0751 0.5852 0.3397 0 0  0 0 1 0 0  0 0 0 1 0',
	};

	const root = document.documentElement;
	const script = document.currentScript;

	// ---------- Configuración ----------
	if (!window.ModoDaltonicoConfig) {
		let parsed = {};
		try {
			parsed = JSON.parse((script && script.getAttribute('data-config')) || '{}');
		} catch (e) {
			parsed = {};
		}
		window.ModoDaltonicoConfig = parsed;
	}

	const config = window.ModoDaltonicoConfig;
	const strings = config.strings || {};
	const text = (key, fallback) => (typeof strings[key] === 'string' ? strings[key] : fallback);

	// ---------- localStorage seguro (Safari privado, cuotas, etc.) ----------
	const storage = {
		get(key) {
			try {
				return window.localStorage.getItem(key);
			} catch (e) {
				return null;
			}
		},
		set(key, value) {
			try {
				window.localStorage.setItem(key, value);
			} catch (e) {
				// Sin persistencia: el modo sigue funcionando en la página actual.
			}
		},
	};

	const normalizeMode = (mode) => (MODES.indexOf(mode) !== -1 ? mode : 'protanopia');

	// Estado inicial: si no hay 'md_active' se usa initialActive y se guarda.
	if (storage.get(KEY_ACTIVE) === null) {
		storage.set(KEY_ACTIVE, config.initialActive ? '1' : '0');
	}
	if (storage.get(KEY_MODE) === null) {
		storage.set(KEY_MODE, normalizeMode(config.contrastType));
	}

	const state = {
		active: storage.get(KEY_ACTIVE) === '1',
		mode: normalizeMode(storage.get(KEY_MODE) || config.contrastType),
	};

	const ui = {
		widget: null,
		toggle: null,
		toggleText: null,
		select: null,
		badge: null,
	};

	// ---------- Render ----------
	function applyState() {
		root.setAttribute('data-md-mode', state.mode);
		root.classList.toggle('md-active', state.active);

		if (!ui.widget) {
			return;
		}

		const label = state.active ? config.activeLabel : config.inactiveLabel;
		ui.toggle.setAttribute('aria-pressed', state.active ? 'true' : 'false');
		ui.toggle.title = `${label} - ${text('ayuda_boton', '')}`;
		ui.toggleText.textContent = state.active ? text('desactivar', 'Off') : text('activar', 'On');
		ui.select.value = state.mode;
		ui.badge.hidden = !state.active;
		ui.badge.textContent = `${text('indicador_activo', '')}: ${text(state.mode, state.mode)}`;
	}

	function persist() {
		storage.set(KEY_ACTIVE, state.active ? '1' : '0');
		storage.set(KEY_MODE, state.mode);
	}

	// Aviso al servidor (CSRF) sin persistencia; no bloquea ni afecta a la UI.
	function notifyServer() {
		if (!config.toggleUrl || !config.token || !window.fetch) {
			return;
		}
		const body = new FormData();
		body.append('activo', state.active ? 'on' : 'off');
		body.append(config.tokenName, config.token);
		config.token = '';

		window.fetch(config.toggleUrl, { method: 'POST', body, credentials: 'same-origin' })
			.then((response) => response.json())
			.then((data) => {
				if (data && typeof data.token === 'string') {
					config.token = data.token;
				}
			})
			.catch(() => {
				// Fallo de red o de token: el estado local ya está aplicado.
			});
	}

	function toggleActive() {
		state.active = !state.active;
		persist();
		applyState();
		notifyServer();
	}

	function changeMode(mode) {
		state.mode = normalizeMode(mode);
		// Al elegir un modo se refleja en el momento (RF3).
		if (!state.active) {
			state.active = true;
			notifyServer();
		}
		persist();
		applyState();
	}

	window.ModoDaltonico = { toggleActive, changeMode };

	// ---------- Construcción del DOM ----------
	function buildFilters() {
		const svg = document.createElementNS(SVG_NS, 'svg');
		svg.setAttribute('class', 'md-svg-filters');
		svg.setAttribute('aria-hidden', 'true');
		svg.setAttribute('focusable', 'false');

		MODES.forEach((mode) => {
			const filter = document.createElementNS(SVG_NS, 'filter');
			filter.setAttribute('id', `md-filter-${mode}`);
			filter.setAttribute('color-interpolation-filters', 'linearRGB');
			const matrix = document.createElementNS(SVG_NS, 'feColorMatrix');
			matrix.setAttribute('type', 'matrix');
			matrix.setAttribute('values', MATRICES[mode]);
			filter.appendChild(matrix);
			svg.appendChild(filter);
		});

		document.body.appendChild(svg);
	}

	function buildWidget() {
		const widget = document.createElement('div');
		widget.className = 'md-widget';
		widget.setAttribute('role', 'region');
		widget.setAttribute('aria-label', text('region', text('nombre', '')));

		const badge = document.createElement('span');
		badge.className = 'md-badge';
		badge.setAttribute('role', 'status');
		badge.setAttribute('aria-live', 'polite');

		const selectLabel = document.createElement('label');
		selectLabel.className = 'md-sr-only';
		selectLabel.setAttribute('for', 'md-mode-select');
		selectLabel.textContent = text('selector_modo', '');

		const select = document.createElement('select');
		select.id = 'md-mode-select';
		select.className = 'md-select';
		select.title = text('ayuda_selector', '');
		MODES.forEach((mode) => {
			const option = document.createElement('option');
			option.value = mode;
			option.textContent = text(mode, mode);
			select.appendChild(option);
		});

		const toggle = document.createElement('button');
		toggle.type = 'button';
		toggle.className = 'md-toggle';
		const icon = document.createElement('i');
		icon.className = 'fa fa-eye';
		icon.setAttribute('aria-hidden', 'true');
		const toggleText = document.createElement('span');
		toggle.appendChild(icon);
		toggle.appendChild(toggleText);
		toggle.setAttribute('aria-label', text('nombre', ''));

		widget.appendChild(badge);
		widget.appendChild(selectLabel);
		widget.appendChild(select);
		widget.appendChild(toggle);

		toggle.addEventListener('click', toggleActive);
		select.addEventListener('change', (event) => changeMode(event.target.value));

		ui.widget = widget;
		ui.toggle = toggle;
		ui.toggleText = toggleText;
		ui.select = select;
		ui.badge = badge;

		document.body.appendChild(widget);
		document.body.classList.add('md-has-widget');
	}

	// Fallback seguro: sin la hoja de estilos no se aplica nada.
	function stylesLoaded() {
		return window.getComputedStyle(root).getPropertyValue('--md-loaded').trim() === '1';
	}

	function init() {
		if (!stylesLoaded()) {
			root.classList.remove('md-active');
			return;
		}
		try {
			buildFilters();
			buildWidget();
			applyState();
		} catch (e) {
			// Cualquier error deja la página en su estado original.
			root.classList.remove('md-active');
			if (ui.widget && ui.widget.parentNode) {
				ui.widget.parentNode.removeChild(ui.widget);
			}
			document.body.classList.remove('md-has-widget');
		}
	}

	// Sincronización entre pestañas (RF8).
	window.addEventListener('storage', (event) => {
		if (event.key !== KEY_ACTIVE && event.key !== KEY_MODE) {
			return;
		}
		state.active = storage.get(KEY_ACTIVE) === '1';
		state.mode = normalizeMode(storage.get(KEY_MODE));
		applyState();
	});

	if (document.readyState === 'loading') {
		document.addEventListener('DOMContentLoaded', init);
	} else {
		init();
	}
}());
