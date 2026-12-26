/*
 * LIBERTAG Room Experience
 * Room themes, chat bubble appearance, shared Plus decorations and accent color.
 * Kept outside index.html so the room experience can be maintained independently.
 */
(function (global) {
  'use strict';

  const ROOM_SPACE_THEMES = [
    { id: 'space-night', name: 'Yıldızlı Gece' },
    { id: 'space-nebula', name: 'Nebula' },
    { id: 'space-galaxy', name: 'Galaksi' },
    { id: 'space-mars', name: 'Mars' },
    { id: 'space-deep', name: 'Derin Uzay' },
    { id: 'space-aurora', name: 'Kutup Işıkları' },
    { id: 'space-ocean', name: 'Okyanus' },
    { id: 'space-sunset', name: 'Gün Batımı' },
    { id: 'space-sakura', name: 'Sakura' },
    { id: 'space-emerald', name: 'Zümrüt' },
    { id: 'space-cyber', name: 'Cyber Neon' },
    { id: 'space-candy', name: 'Şeker Bulutu' },
    { id: 'space-volcano', name: 'Volkan' },
    { id: 'space-cloud', name: 'Bulutların Üstü' },
    { id: 'space-midnight', name: 'Gece Mavisi' },
    { id: 'space-prism', name: 'Prizma' },
    { id: 'space-royal', name: 'Kraliyet', plusOnly: true },
    { id: 'space-crystal', name: 'Kristal', plusOnly: true },
    { id: 'space-dream', name: 'Rüya', plusOnly: true },
    { id: 'space-starlight', name: 'Yıldız Işığı', plusOnly: true },
    { id: 'space-lavender', name: 'Lavanta', plusOnly: true },
    { id: 'space-solar', name: 'Solar', plusOnly: true },
    { id: 'space-aurum', name: 'Aurum', plusOnly: true },
    { id: 'space-celestial', name: 'Göksel', plusOnly: true },
    { id: 'space-ruby', name: 'Yakut Galaksisi', plusOnly: true },
    { id: 'space-sapphire', name: 'Safir Derinliği', plusOnly: true },
    { id: 'space-rose-gold', name: 'Rose Gold', plusOnly: true },
    { id: 'space-moonlight', name: 'Ay Işığı', plusOnly: true },
    { id: 'space-rainbow', name: 'Gökkuşağı', plusOnly: true },
    { id: 'space-forest', name: 'Büyülü Orman', plusOnly: true },
    { id: 'space-iceberg', name: 'Buzdağı', plusOnly: true },
    { id: 'space-neon-pink', name: 'Neon Pembe', plusOnly: true },
    { id: 'space-cosmic-purple', name: 'Kozmik Mor', plusOnly: true },
    { id: 'space-tropical', name: 'Tropik', plusOnly: true },
    { id: 'space-velvet', name: 'Kadife', plusOnly: true },
    { id: 'space-opal', name: 'Opal', plusOnly: true }
  ];

  const ROOM_DARK_BUBBLES = [
    '#1f2937', '#312e81', '#4c1d95', '#7c2d12', '#134e4a', '#1e3a5f',
    '#4a044e', '#172554', '#3f1d2e', '#3f3f46', '#064e3b', '#3b0764',
    '#7f1d1d', '#164e63', '#713f12', '#111827', '#365314', '#701a75',
    '#1d4ed8', '#9d174d', '#0f766e', '#6b21a8', '#9a3412', '#374151'
  ];
  const ROOM_LIGHT_BUBBLES = [
    '#f8fafc', '#fde68a', '#bfdbfe', '#fbcfe8', '#bbf7d0', '#e9d5ff',
    '#fecdd3', '#bae6fd', '#ddd6fe', '#fed7aa', '#a7f3d0', '#c7d2fe',
    '#fef3c7', '#f5d0fe', '#cffafe', '#dcfce7', '#fce7f3', '#e0f2fe',
    '#fae8ff', '#ffedd5', '#d1fae5', '#e0e7ff', '#f3f4f6', '#fef9c3',
    '#f5d0fe', '#e0f2fe', '#fce7f3', '#dbeafe', '#fef08a', '#ccfbf1'
  ];
  const ROOM_BUBBLE_SHAPES = ['pill', 'square', 'cloud', 'soft', 'wave', 'jelly', 'ticket', 'comic', 'capsule', 'petal'];
  const ROOM_AMBIENCE = ['off', 'aurora', 'sparkle'];
  const ROOM_MESSAGE_FONTS = Object.freeze({
    default: "'Calibri', Arial, sans-serif",
    system: 'system-ui, -apple-system, BlinkMacSystemFont, sans-serif',
    arial: 'Arial, sans-serif',
    verdana: 'Verdana, sans-serif',
    tahoma: 'Tahoma, sans-serif',
    trebuchet: "'Trebuchet MS', sans-serif",
    georgia: 'Georgia, serif',
    courier: "'Courier New', monospace"
  });
  const DESKTOP_THEME_MEDIA = global.matchMedia ? global.matchMedia('(min-width: 901px)') : null;

  function hasPlus() {
    return typeof isPlusMember === 'function' && isPlusMember();
  }
  function activeUsername() {
    try { return typeof currentUser !== 'undefined' && currentUser ? String(currentUser) : 'guest'; }
    catch (_) { return 'guest'; }
  }
  function roomThemeKey() {
    return `aurax_room_theme_${encodeURIComponent(activeUsername())}`;
  }
  function defaultRoomTheme() {
    return { space: null, transparent: false, bubble: null, shape: 'rounded', ambience: 'off', font: 'default' };
  }
  function getRoomTheme() {
    try {
      const saved = JSON.parse(global.localStorage.getItem(roomThemeKey()) || 'null');
      if (!saved || typeof saved !== 'object') return defaultRoomTheme();
      const selectedTheme = ROOM_SPACE_THEMES.find(theme => theme.id === saved.space);
      const space = selectedTheme && (!selectedTheme.plusOnly || hasPlus()) ? selectedTheme.id : null;
      const bubble = /^#[0-9a-f]{6}$/i.test(String(saved.bubble || '')) ? saved.bubble : null;
      const shape = hasPlus() && (saved.shape === 'rounded' || ROOM_BUBBLE_SHAPES.includes(saved.shape)) ? saved.shape : 'rounded';
      const ambience = ROOM_AMBIENCE.includes(saved.ambience) ? saved.ambience : 'off';
      const font = Object.prototype.hasOwnProperty.call(ROOM_MESSAGE_FONTS, saved.font) ? saved.font : 'default';
      return { space, transparent: saved.transparent === true, bubble, shape, ambience, font };
    } catch (_) {
      return defaultRoomTheme();
    }
  }
  function saveRoomTheme(theme) {
    const previous = getRoomTheme();
    const next = { ...previous, ...theme };
    try { global.localStorage.setItem(roomThemeKey(), JSON.stringify(next)); }
    catch (error) { console.warn('Oda teması bu cihazda saklanamadı:', error); }
    applyRoomTheme();
    return next;
  }
  function isDarkColor(hex) {
    const value = parseInt(String(hex || '').replace('#', ''), 16);
    if (!Number.isFinite(value)) return false;
    const r = (value >> 16) & 255, g = (value >> 8) & 255, b = value & 255;
    return (0.299 * r + 0.587 * g + 0.114 * b) < 150;
  }
  function applyRoomTheme() {
    const chat = document.getElementById('chatContainer');
    applyLibertagAccent();
    applyRoomDecoration();
    if (!chat) return;

    const theme = getRoomTheme();
    chat.style.setProperty('--room-message-font', ROOM_MESSAGE_FONTS[theme.font] || ROOM_MESSAGE_FONTS.default);
    const classes = [
      ...ROOM_SPACE_THEMES.map(item => item.id),
      'bubble-transparent', 'bubble-custom',
      ...ROOM_BUBBLE_SHAPES.map(shape => `bubble-shape-${shape}`),
      'room-ambience-aurora', 'room-ambience-sparkle'
    ];
    chat.classList.remove(...classes);

    if (theme.space) chat.classList.add(theme.space);
    if (theme.transparent) {
      chat.classList.add('bubble-transparent');
    } else if (theme.bubble) {
      chat.classList.add('bubble-custom');
      chat.style.setProperty('--bubble-bg', theme.bubble);
      chat.style.setProperty('--bubble-text', isDarkColor(theme.bubble) ? '#ffffff' : '#102b42');
    } else {
      chat.style.removeProperty('--bubble-bg');
      chat.style.removeProperty('--bubble-text');
    }
    if (hasPlus() && ROOM_BUBBLE_SHAPES.includes(theme.shape)) {
      chat.classList.add(`bubble-shape-${theme.shape}`);
    }
    if (theme.ambience !== 'off') chat.classList.add(`room-ambience-${theme.ambience}`);
  }

  function applyRoomDecoration() {
    const chat = document.getElementById('chatContainer');
    if (!chat) return;
    chat.classList.remove('room-decor-party', 'room-decor-grass', 'room-decor-neon');
    let decoration = '';
    try { decoration = typeof activeRoomData !== 'undefined' ? String(activeRoomData?.decoration || '') : ''; }
    catch (_) { decoration = ''; }
    if (['party', 'grass', 'neon'].includes(decoration)) chat.classList.add(`room-decor-${decoration}`);
  }
  function setRoomMessageFont(font) {
    if (!Object.prototype.hasOwnProperty.call(ROOM_MESSAGE_FONTS, font)) return;
    saveRoomTheme({ font });
    renderRoomThemePanel();
    showToast('Oda yazı tipi güncellendi.', 'success');
  }

  function desktopThemeStorageKey() {
    return 'libertag_desktop_theme';
  }
  function getDesktopTheme() {
    try { return global.localStorage.getItem(desktopThemeStorageKey()) === 'light' ? 'light' : 'dark'; }
    catch (_) { return 'dark'; }
  }
  function closeDesktopThemeMenu() {
    const menu = document.getElementById('desktopThemeMenu');
    const button = document.getElementById('desktopThemeToggle');
    if (menu) menu.classList.remove('show');
    if (button) button.setAttribute('aria-expanded', 'false');
  }
  function toggleDesktopThemeMenu(event) {
    if (event) event.stopPropagation();
    if (DESKTOP_THEME_MEDIA && !DESKTOP_THEME_MEDIA.matches) return;
    const menu = document.getElementById('desktopThemeMenu');
    const button = document.getElementById('desktopThemeToggle');
    if (!menu || !button) return;
    const opening = !menu.classList.contains('show');
    menu.classList.toggle('show', opening);
    button.setAttribute('aria-expanded', String(opening));
  }
  function applyDesktopTheme() {
    const root = document.documentElement;
    const isDesktop = DESKTOP_THEME_MEDIA ? DESKTOP_THEME_MEDIA.matches : Number(global.innerWidth || 0) >= 901;
    if (!isDesktop) {
      root.removeAttribute('data-desktop-theme');
      closeDesktopThemeMenu();
      return;
    }
    root.setAttribute('data-desktop-theme', getDesktopTheme());
    const button = document.getElementById('desktopThemeToggle');
    if (button) {
      const light = getDesktopTheme() === 'light';
      button.innerHTML = `<i class="fa-solid ${light ? 'fa-sun' : 'fa-moon'}" aria-hidden="true"></i><span>${light ? 'Açık tema' : 'Koyu tema'}</span><i class="fa-solid fa-chevron-down room-control-chevron" aria-hidden="true"></i>`;
    }
  }
  function setDesktopTheme(theme) {
    if (!['light', 'dark'].includes(theme)) return;
    if (DESKTOP_THEME_MEDIA && !DESKTOP_THEME_MEDIA.matches) return;
    try { global.localStorage.setItem(desktopThemeStorageKey(), theme); }
    catch (error) { console.warn('Masaüstü tema tercihi saklanamadı:', error); }
    applyDesktopTheme();
    closeDesktopThemeMenu();
  }
  function toggleRoomHeaderTools() {
    const area = document.getElementById('roomChatArea');
    const button = document.getElementById('roomHeaderToolsToggle');
    if (!area || !button) return;
    const expanded = area.classList.toggle('room-tools-expanded');
    button.setAttribute('aria-expanded', String(expanded));
    button.innerHTML = `<i class="fa-solid fa-sliders" aria-hidden="true"></i><span>${expanded ? 'Araçları gizle' : 'Oda araçları'}</span><i class="fa-solid fa-chevron-${expanded ? 'up' : 'down'} room-control-chevron" aria-hidden="true"></i>`;
  }

  async function setRoomDecoration(kind) {
    if (!hasPlus()) return showToast('Oda süslemeleri LIBERTAG Plus üyelerine özeldir.', 'error');
    if (!['', 'party', 'grass', 'neon'].includes(kind) || typeof activeRoom === 'undefined' || !activeRoom) return;
    try {
      const { data, error } = await supabaseClient.rpc('aurax_set_room_decoration', { p_room: activeRoom, p_decoration: kind });
      if (error) throw error;
      if (data !== true) throw new Error('Oda dekoru kaydedilemedi');
      if (typeof activeRoomData !== 'undefined' && activeRoomData) activeRoomData.decoration = kind;
      applyRoomDecoration();
      showToast('Oda süslemesi tüm üyeler için güncellendi.', 'success');
    } catch (error) {
      console.error('Oda süslemesi güncellenemedi:', error);
      showToast('Oda süslemesi kaydedilemedi. Oda izinleri ve ROOM_INVITE_ACCESS.sql kurulumunu kontrol edin.', 'error');
    }
  }
  function setLibertagAccent(color) {
    if (!hasPlus()) return showToast('Özel uygulama renkleri LIBERTAG Plus üyelerine özeldir.', 'error');
    if (!/^#[0-9a-f]{6}$/i.test(color)) return;
    document.documentElement.style.setProperty('--primary', color, 'important');
    document.documentElement.style.setProperty('--primary-hover', color, 'important');
    try { global.localStorage.setItem(`libertag_plus_accent_${encodeURIComponent(activeUsername())}`, color); } catch (_) {}
  }
  function applyLibertagAccent() {
    let color = '#247fc8';
    if (hasPlus()) {
      try {
        const saved = global.localStorage.getItem(`libertag_plus_accent_${encodeURIComponent(activeUsername())}`);
        if (/^#[0-9a-f]{6}$/i.test(saved || '')) color = saved;
      } catch (_) {}
    }
    document.documentElement.style.setProperty('--primary', color, 'important');
    document.documentElement.style.setProperty('--primary-hover', color, 'important');
  }

  function setActiveThemePreview(theme) {
    const preview = document.getElementById('rtThemePreview');
    const title = document.getElementById('rtPreviewThemeName');
    const hint = document.getElementById('rtPreviewThemeHint');
    if (preview) {
      preview.classList.remove(...ROOM_SPACE_THEMES.map(item => item.id));
      if (theme.space) preview.classList.add(theme.space);
      preview.classList.toggle('is-animated', theme.ambience !== 'off');
    }
    if (title) title.textContent = ROOM_SPACE_THEMES.find(item => item.id === theme.space)?.name || 'Mavi Cam';
    if (hint) hint.textContent = theme.ambience === 'aurora'
      ? 'Aurora ışıkları yumuşakça hareket ediyor.'
      : theme.ambience === 'sparkle'
        ? 'Sohbet alanında hafif parıltılar var.'
        : 'Seçimin odada anında uygulanır.';
    document.querySelectorAll('.rt-preview-bubble').forEach(bubble => {
      bubble.style.background = theme.transparent ? 'rgba(255,255,255,.16)' : (theme.bubble || '');
      bubble.style.color = theme.bubble ? (isDarkColor(theme.bubble) ? '#fff' : '#102b42') : '';
      bubble.style.borderRadius = hasPlus() && theme.shape === 'pill' ? '999px' : '';
      bubble.style.fontFamily = ROOM_MESSAGE_FONTS[theme.font] || ROOM_MESSAGE_FONTS.default;
    });
  }
  let roomThemeReturnFocus = null;
  function openRoomThemePanel() {
    roomThemeReturnFocus = document.activeElement;
    renderRoomThemePanel();
    document.getElementById('roomThemeOverlay')?.classList.add('show');
    document.body.classList.add('room-theme-open');
    global.requestAnimationFrame(() => document.getElementById('rtThemeCloseButton')?.focus());
  }
  function closeRoomThemePanel() {
    document.getElementById('roomThemeOverlay')?.classList.remove('show');
    document.body.classList.remove('room-theme-open');
    if (roomThemeReturnFocus && typeof roomThemeReturnFocus.focus === 'function') roomThemeReturnFocus.focus();
    roomThemeReturnFocus = null;
  }
  function renderRoomThemePanel() {
    const theme = getRoomTheme();
    const grid = document.getElementById('rtSpaceGrid');
    const count = document.getElementById('rtThemeCount');
    if (count) count.innerHTML = `<i class="fa-solid fa-layer-group"></i> ${hasPlus() ? ROOM_SPACE_THEMES.length : ROOM_SPACE_THEMES.filter(item => !item.plusOnly).length} tema`;
    if (grid) {
      grid.innerHTML = ROOM_SPACE_THEMES
        .filter(item => !item.plusOnly || hasPlus())
        .map(item => `<button type="button" class="rt-space-btn ${item.id}${theme.space === item.id ? ' active' : ''}" onclick="pickRoomSpace('${item.id}')" aria-pressed="${theme.space === item.id}"><span class="rt-space-preview"></span><span class="rt-space-name">${item.name}</span></button>`)
        .join('');
    }
    const transparency = document.getElementById('rtTransparent');
    if (transparency) transparency.checked = theme.transparent;
    const bubbleBox = document.getElementById('rtBubbleBox');
    if (bubbleBox) bubbleBox.hidden = theme.transparent;
    const swatches = list => list.map(color => `<button type="button" class="rt-swatch${theme.bubble === color ? ' active' : ''}" style="--swatch:${color};background:${color}" onclick="pickRoomBubble('${color}')" aria-label="Baloncuk rengi ${color}" aria-pressed="${theme.bubble === color}"></button>`).join('');
    const dark = document.getElementById('rtDarkColors');
    const light = document.getElementById('rtLightColors');
    if (dark) dark.innerHTML = swatches(hasPlus() ? [...ROOM_DARK_BUBBLES, '#7c3aed', '#0891b2', '#be185d', '#b45309', '#0f766e', '#4338ca'] : ROOM_DARK_BUBBLES);
    if (light) light.innerHTML = swatches(hasPlus() ? ROOM_LIGHT_BUBBLES : ROOM_LIGHT_BUBBLES.slice(0, 24));
    const shapeControls = document.getElementById('rtPlusShapeControls');
    if (shapeControls) shapeControls.hidden = !hasPlus();
    const shape = document.getElementById('rtBubbleShape');
    if (shape) shape.value = hasPlus() ? theme.shape : 'rounded';
    const messageFont = document.getElementById('rtMessageFont');
    if (messageFont) messageFont.value = theme.font;
    document.querySelectorAll('[data-room-ambience]').forEach(button => {
      const selected = button.dataset.roomAmbience === theme.ambience;
      button.classList.toggle('active', selected);
      button.setAttribute('aria-pressed', String(selected));
    });
    setActiveThemePreview(theme);
  }
  function pickRoomSpace(id) {
    const item = ROOM_SPACE_THEMES.find(theme => theme.id === id);
    if (!item) return;
    if (item.plusOnly && !hasPlus()) return showToast('Bu oda teması LIBERTAG Plus üyelerine özeldir.', 'error');
    const theme = getRoomTheme();
    theme.space = theme.space === id ? null : id;
    saveRoomTheme(theme);
    renderRoomThemePanel();
  }
  function pickRoomAmbience(ambience) {
    if (!ROOM_AMBIENCE.includes(ambience)) return;
    const theme = getRoomTheme();
    theme.ambience = ambience;
    saveRoomTheme(theme);
    renderRoomThemePanel();
  }
  function setRoomThemeTransparent(enabled) {
    const theme = getRoomTheme();
    theme.transparent = enabled === true;
    saveRoomTheme(theme);
    renderRoomThemePanel();
  }
  function pickRoomBubble(color) {
    if (!/^#[0-9a-f]{6}$/i.test(color)) return;
    const theme = getRoomTheme();
    theme.bubble = theme.bubble === color ? null : color;
    saveRoomTheme(theme);
    renderRoomThemePanel();
  }
  function pickRoomBubbleShape(shape) {
    if (!hasPlus()) return showToast('Baloncuk şekilleri LIBERTAG Plus üyelerine özeldir.', 'error');
    if (shape !== 'rounded' && !ROOM_BUBBLE_SHAPES.includes(shape)) return;
    const theme = getRoomTheme();
    theme.shape = shape;
    saveRoomTheme(theme);
    renderRoomThemePanel();
  }
  function resetRoomTheme() {
    saveRoomTheme(defaultRoomTheme());
    renderRoomThemePanel();
    showToast('Oda görünümü varsayılan ayarlara döndürüldü.', 'success');
  }

  Object.assign(global, {
    applyRoomTheme,
    applyRoomDecoration,
    setRoomDecoration,
    setLibertagAccent,
    applyLibertagAccent,
    openRoomThemePanel,
    closeRoomThemePanel,
    renderRoomThemePanel,
    pickRoomSpace,
    pickRoomAmbience,
    setRoomThemeTransparent,
    pickRoomBubble,
    pickRoomBubbleShape,
    setRoomMessageFont,
    toggleDesktopThemeMenu,
    setDesktopTheme,
    toggleRoomHeaderTools,
    resetRoomTheme
  });

  global.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') {
      closeDesktopThemeMenu();
      if (document.getElementById('roomThemeOverlay')?.classList.contains('show')) closeRoomThemePanel();
    }
  });

  global.addEventListener('DOMContentLoaded', function () {
    try {
      const room = new URLSearchParams(global.location.search).get('room');
      const input = document.getElementById('joinRoomInvite');
      if (room && input) input.value = room;
    } catch (_) {}
    applyDesktopTheme();
    if (DESKTOP_THEME_MEDIA) {
      const onViewportChange = () => applyDesktopTheme();
      if (typeof DESKTOP_THEME_MEDIA.addEventListener === 'function') DESKTOP_THEME_MEDIA.addEventListener('change', onViewportChange);
      else if (typeof DESKTOP_THEME_MEDIA.addListener === 'function') DESKTOP_THEME_MEDIA.addListener(onViewportChange);
    }
    document.addEventListener('click', function (event) {
      if (!event.target.closest?.('.desktop-theme-control')) closeDesktopThemeMenu();
    });
  });

  global.LIBERTAG_ROOM_EXPERIENCE = Object.freeze({
    getTheme: getRoomTheme,
    themeCount: ROOM_SPACE_THEMES.length,
    freeThemeCount: ROOM_SPACE_THEMES.filter(item => !item.plusOnly).length
  });
})(window);
