(() => {
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const state = {
    shape: 'ballgown', color: '#c97078', fabric: 'Rosewater silk', texture: 'plain', print: 'none',
    neckline: 'sweetheart', sleeves: 'none', bow: true, lace: false,
    skinTone: 'warm', hairStyle: 'waves', customPattern: null,
  };
  const shapeData = {
    ballgown: { hem: 470, left: 105, right: 295, bend: 146, name: 'Ballgown' },
    aline: { hem: 438, left: 119, right: 281, bend: 157, name: 'A-line' },
    column: { hem: 444, left: 151, right: 249, bend: 158, name: 'Column' },
    mini: { hem: 369, left: 130, right: 270, bend: 161, name: 'Mini' },
  };
  const patternMap = { plain: null, print: 'print', stripes: 'stripes', gingham: 'gingham', floral: 'petals', lace: 'lace' };
  const garment = $('#garment');
  const saved = (() => { try { return JSON.parse(localStorage.getItem('maison-mabel-look')); } catch { return null; } })();
  let toastTimer;
  let soundOn = false;
  let audioContext;

  function necklinePath(type) {
    if (type === 'square') return 'M174 185 L174 197 Q200 202 226 197 L226 185';
    if (type === 'vneck') return 'M174 185 Q185 197 200 211 Q215 197 226 185';
    if (type === 'high') return 'M174 185 Q200 191 226 185';
    return 'M174 185 C178 194 185 198 191 198 Q200 194 200 202 Q200 194 209 198 C215 198 222 194 226 185';
  }
  function sleeveMarkup() {
    if (state.sleeves === 'none') return '';
    let left, right;
    if (state.sleeves === 'puff') {
      left = 'M153 181 Q137 175 131 189 Q129 202 149 211 L166 192 Z';
      right = 'M247 181 Q263 175 269 189 Q271 202 251 211 L234 192 Z';
    } else if (state.sleeves === 'cap') {
      left = 'M153 181 Q139 177 137 188 Q145 191 161 195 Z';
      right = 'M247 181 Q261 177 263 188 Q255 191 239 195 Z';
    } else {
      left = 'M153 181 Q137 177 134 190 L120 264 Q119 273 127 274 L145 215 L166 193 Z';
      right = 'M247 181 Q263 177 266 190 L280 264 Q281 273 273 274 L255 215 L234 193 Z';
    }
    const sleevePrint = state.texture === 'lace' ? patternMap.lace : null;
    const print = state.print !== 'none' ? state.print : sleevePrint;
    return `<path d="${left}" fill="${state.color}" stroke="#754e4c" stroke-opacity=".25" stroke-width="1.2"/><path d="${right}" fill="${state.color}" stroke="#754e4c" stroke-opacity=".25" stroke-width="1.2"/>${print ? `<path d="${left}" fill="url(#${print})"/><path d="${right}" fill="url(#${print})"/>` : ''}<path d="M153 181 Q139 178 135 190 M247 181 Q261 178 265 190" fill="none" stroke="#fff" stroke-opacity=".34" stroke-width="1.4"/>`;
  }
  function render() {
    const s = shapeData[state.shape];
    const d = `M151 180 Q163 179 174 185 ${necklinePath(state.neckline).replace(/^M174 185 /, '')} Q237 179 249 180 L257 271 Q250 293 237 310 L240 326 Q${s.right} 357 ${s.right} ${s.hem} Q200 ${s.hem + 8} ${s.left} ${s.hem} Q${s.left} 357 160 326 L163 310 Q150 293 143 271 Z`;
    // The bodice and skirt are one fitted, continuous pattern so every fabric drapes over the complete silhouette.
    let texture = state.print !== 'none' ? state.print : (state.texture === 'lace' ? patternMap.lace : null);
    if (state.print === 'custom' && state.customPattern) {
      let customPattern = $('#customDressPattern');
      if (!customPattern) {
        customPattern = document.createElementNS('http://www.w3.org/2000/svg', 'pattern');
        customPattern.setAttribute('id', 'customDressPattern');
        customPattern.setAttribute('patternUnits', 'userSpaceOnUse');
        customPattern.setAttribute('width', '320');
        customPattern.setAttribute('height', '180');
        $('#doll defs').appendChild(customPattern);
      }
      customPattern.innerHTML = `<image href="${state.customPattern}" width="320" height="180" preserveAspectRatio="none"/>`;
      texture = 'customDressPattern';
    }
    const skirtStart = 326;
    const waist = `<path d="M161 316 Q200 330 239 316 L241 330 Q200 345 159 330 Z" fill="${shade(state.color, -13)}" opacity=".84"/>`;
    const bow = state.bow ? `<g class="dress-detail"><path d="M195 328 C186 315 177 317 179 325 Q185 333 197 331 M205 328 C214 315 223 317 221 325 Q215 333 203 331" fill="${shade(state.color, 14)}" stroke="#744c4b" stroke-opacity=".24" stroke-width="1"/><circle cx="200" cy="329" r="4" fill="${shade(state.color, -10)}"/><path d="M198 332l-3 12m7-12 3 12" stroke="${shade(state.color, 8)}" stroke-width="2" stroke-linecap="round"/></g>` : '';
    const lace = state.lace ? `<path d="M${s.left} ${s.hem - 13} Q200 ${s.hem - 5} ${s.right} ${s.hem - 13} L${s.right} ${s.hem} Q200 ${s.hem + 8} ${s.left} ${s.hem} Z" fill="url(#lace)" opacity=".96"/><path d="M${s.left} ${s.hem - 13} Q200 ${s.hem - 5} ${s.right} ${s.hem - 13}" fill="none" stroke="#fff" stroke-width="2" opacity=".8"/>` : '';
    const buttons = state.neckline === 'high' ? `<path d="M200 217v84" stroke="#fff" stroke-opacity=".36" stroke-width="1.2"/>${[229,245,261,277,293].map(y => `<circle cx="200" cy="${y}" r="1.8" fill="#f9ead6"/>`).join('')}` : '';
    garment.innerHTML = `${sleeveMarkup()}<path d="${d}" fill="${state.color}" stroke="#704b49" stroke-opacity=".35" stroke-width="1.6" stroke-linejoin="round"/><path d="${d}" fill="url(#cloth)"/><path d="${d}" fill="${texture ? `url(#${texture})` : 'transparent'}" opacity="${state.texture === 'lace' && state.print === 'none' ? '.7' : '.84'}"/><path d="${necklinePath(state.neckline)}" fill="none" stroke="${shade(state.color, -28)}" stroke-opacity=".7" stroke-width="1.25" stroke-linecap="round"/>${waist}${buttons}${bow}${lace}<path d="M${s.left} ${s.hem} Q200 ${s.hem + 8} ${s.right} ${s.hem}" fill="none" stroke="${shade(state.color, -18)}" stroke-width="1.6" stroke-linecap="round"/><path d="M${s.left + 7} ${skirtStart + 35} Q200 ${skirtStart + 55} ${s.right - 7} ${skirtStart + 35}" fill="none" stroke="#fff" stroke-opacity=".13" stroke-width="1"/>`;
    $('#fabricName').textContent = state.fabric;
    $('#miniSwatch').style.backgroundColor = state.color;
    $$('.silhouette-card').forEach(button => button.classList.toggle('selected', button.dataset.shape === state.shape));
    $$('.swatch').forEach(button => button.classList.toggle('selected', button.dataset.name === state.fabric));
    $$('.pattern-button').forEach(button => button.classList.toggle('active', button.dataset.print === state.print));
    $('#neckline').value = state.neckline;
    $('#sleeves').value = state.sleeves;
    $('#bowToggle').classList.toggle('active', state.bow);
    $('#laceToggle').classList.toggle('active', state.lace);
    const shapeIndex = Object.keys(shapeData).indexOf(state.shape);
    $('#lookNumber').textContent = String(shapeIndex + 1).padStart(2, '0');
    try { localStorage.setItem('maison-mabel-look', JSON.stringify(state)); } catch { /* private browsing */ }
  }
  function shade(hex, amount) {
    const value = hex.replace('#', '');
    const channels = [0, 2, 4].map(offset => parseInt(value.slice(offset, offset + 2), 16));
    return `#${channels.map(channel => Math.max(0, Math.min(255, channel + amount)).toString(16).padStart(2, '0')).join('')}`;
  }
  function notify(message) {
    const toast = $('#toast'); toast.textContent = message; toast.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => toast.classList.remove('show'), 2400);
  }
  function chirp(frequency = 580) {
    if (!soundOn) return;
    try {
      audioContext ||= new (window.AudioContext || window.webkitAudioContext)();
      const oscillator = audioContext.createOscillator(), gain = audioContext.createGain();
      oscillator.type = 'sine'; oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(.035, audioContext.currentTime); gain.gain.exponentialRampToValueAtTime(.001, audioContext.currentTime + .12);
      oscillator.connect(gain); gain.connect(audioContext.destination); oscillator.start(); oscillator.stop(audioContext.currentTime + .12);
    } catch { /* audio is an optional little flourish */ }
  }

  if (saved && saved.shape && shapeData[saved.shape]) Object.assign(state, saved);
  renderModel();
  render();
  $$('.silhouette-card').forEach(button => button.addEventListener('click', () => { state.shape = button.dataset.shape; chirp(570); render(); }));
  $$('.swatch').forEach(button => button.addEventListener('click', () => {
    state.color = button.dataset.color; state.fabric = button.dataset.name; state.texture = button.dataset.texture;
    state.print = ({ floral: 'petals', gingham: 'gingham', stripes: 'stripes' })[state.texture] || 'none'; chirp(670); render();
  }));
  $$('.pattern-button').forEach(button => button.addEventListener('click', () => {
    if (button.id === 'openPatternStudio') {
      $('#patternStudio').hidden = false;
      setupPatternCanvas();
      chirp(620);
      return;
    }
    state.print = button.dataset.print;
    state.customPattern = null;
    chirp(620); render();
  }));
  $('#customColor').addEventListener('input', event => {
    state.color = event.target.value;
    state.fabric = 'Your custom color';
    state.texture = 'plain';
    $$('.swatch').forEach(button => button.classList.remove('selected'));
    render();
  });
  $('#neckline').addEventListener('change', event => { state.neckline = event.target.value; chirp(530); render(); });
  $('#sleeves').addEventListener('change', event => { state.sleeves = event.target.value; chirp(530); render(); });
  $('#bowToggle').addEventListener('click', () => { state.bow = !state.bow; chirp(620); render(); });
  $('#laceToggle').addEventListener('click', () => { state.lace = !state.lace; chirp(620); render(); });
  $('#skinTone').addEventListener('change', event => { state.skinTone = event.target.value; chirp(530); renderModel(); render(); });
  $('#hairStyle').addEventListener('change', event => { state.hairStyle = event.target.value; chirp(530); renderModel(); render(); });
  $('#soundBtn').addEventListener('click', () => {
    soundOn = !soundOn; $('#soundIcon').textContent = soundOn ? '♫' : '♪';
    $('#soundBtn').setAttribute('aria-label', soundOn ? 'Turn studio sounds off' : 'Turn studio sounds on'); chirp(780);
    notify(soundOn ? 'Studio sounds are on ♫' : 'Studio sounds are off');
  });
  $('#surpriseBtn').addEventListener('click', () => {
    const shapes = Object.keys(shapeData), swatches = $$('.swatch'), patterns = ['none', 'none', 'print', 'stripes', 'petals'];
    const fabric = swatches[Math.floor(Math.random() * swatches.length)];
    state.shape = shapes[Math.floor(Math.random() * shapes.length)]; state.color = fabric.dataset.color;
    state.fabric = fabric.dataset.name; state.texture = fabric.dataset.texture; state.print = patterns[Math.floor(Math.random() * patterns.length)];
    state.neckline = ['sweetheart', 'square', 'vneck', 'high'][Math.floor(Math.random() * 4)];
    state.sleeves = ['none', 'puff', 'cap', 'long'][Math.floor(Math.random() * 4)];
    state.bow = Math.random() > .3; state.lace = Math.random() > .55; chirp(750); render(); notify('A fresh little daydream, just for you ✦');
  });
  $('#resetBtn').addEventListener('click', () => {
    Object.assign(state, { shape: 'ballgown', color: '#c97078', fabric: 'Rosewater silk', texture: 'plain', print: 'none', neckline: 'sweetheart', sleeves: 'none', bow: true, lace: false, skinTone: 'warm', hairStyle: 'waves', customPattern: null });
    renderModel(); render(); chirp(470); notify('A fresh page in your sketchbook ✿');
  });
  let patternDrawing = false;
  function setupPatternCanvas() {
    const canvas = $('#patternCanvas');
    if (canvas.dataset.ready) return;
    canvas.dataset.ready = 'true';
    const context = canvas.getContext('2d');
    const paintPatternGround = () => {
      context.fillStyle = state.color;
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.lineWidth = 1;
      for (let x = 20; x < canvas.width; x += 20) {
        context.strokeStyle = x % 80 === 0 ? 'rgba(63, 48, 38, .16)' : 'rgba(63, 48, 38, .09)';
        context.beginPath(); context.moveTo(x + .5, 0); context.lineTo(x + .5, canvas.height); context.stroke();
      }
      for (let y = 20; y < canvas.height; y += 20) {
        context.strokeStyle = y % 80 === 0 ? 'rgba(63, 48, 38, .16)' : 'rgba(63, 48, 38, .09)';
        context.beginPath(); context.moveTo(0, y + .5); context.lineTo(canvas.width, y + .5); context.stroke();
      }
    };
    paintPatternGround();

    const point = event => {
      const rect = canvas.getBoundingClientRect();
      const pointer = event.touches ? event.touches[0] : event;
      return { x: (pointer.clientX - rect.left) * canvas.width / rect.width, y: (pointer.clientY - rect.top) * canvas.height / rect.height };
    };
    const start = event => { event.preventDefault(); patternDrawing = true; const p = point(event); context.beginPath(); context.moveTo(p.x, p.y); };
    const move = event => {
      if (!patternDrawing) return;
      event.preventDefault(); const p = point(event);
      context.lineTo(p.x, p.y); context.lineWidth = $('#patternSize').value; context.lineCap = 'round'; context.lineJoin = 'round'; context.strokeStyle = $('#patternInk').value; context.stroke();
    };
    canvas.addEventListener('pointerdown', start);
    canvas.addEventListener('pointermove', move);
    window.addEventListener('pointerup', () => { patternDrawing = false; });
    $('#clearPattern').addEventListener('click', paintPatternGround);
    $('#applyPattern').addEventListener('click', () => {
      state.customPattern = canvas.toDataURL('image/png');
      state.print = 'custom';
      $('#patternStudio').hidden = true;
      $$('.pattern-button').forEach(button => button.classList.toggle('active', button.dataset.print === 'custom'));
      chirp(710); render(); notify('Your own pattern is on the dress ✦');
    });
  }

  function renderModel() {
    const skin = { warm: ['#d7a582', '#f0c8a5', '#c88e6d'], golden: ['#c99566', '#e8b88a', '#ad7855'], olive: ['#ad8060', '#d4ab87', '#98694f'], deep: ['#704839', '#95654f', '#5b3529'] }[state.skinTone];
    const skinGradient = $('#skin');
    if (skinGradient) {
      skinGradient.querySelectorAll('stop').forEach((stop, index) => stop.setAttribute('stop-color', skin[index]));
    }
    const hair = $('#doll').querySelectorAll('[data-hair]');
    hair.forEach(element => element.setAttribute('display', element.dataset.hair === state.hairStyle ? 'inline' : 'none'));
    $('#skinTone').value = state.skinTone;
    $('#hairStyle').value = state.hairStyle;
  }

  const modal = $('#modal');
  function closeModal() { modal.classList.remove('open'); modal.setAttribute('aria-hidden', 'true'); }
  $('#finishBtn').addEventListener('click', () => { modal.classList.add('open'); modal.setAttribute('aria-hidden', 'false'); chirp(760); $('#dressName').focus(); });
  $('#closeModal').addEventListener('click', closeModal); $('#closeModal2').addEventListener('click', closeModal);
  modal.addEventListener('click', event => { if (event.target === modal) closeModal(); });
  document.addEventListener('keydown', event => { if (event.key === 'Escape') closeModal(); });
  $('#saveBtn').addEventListener('click', () => {
    const svg = $('#doll').cloneNode(true);
    svg.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); svg.setAttribute('width', '800'); svg.setAttribute('height', '1240');
    svg.insertAdjacentHTML('afterbegin', '<rect width="400" height="620" fill="#f3ecdf"/>');
    const markup = new XMLSerializer().serializeToString(svg);
    const blob = new Blob([markup], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob); const image = new Image();
    image.onload = () => {
      const canvas = document.createElement('canvas'); canvas.width = 800; canvas.height = 1240;
      const context = canvas.getContext('2d'); context.fillStyle = '#f3ecdf'; context.fillRect(0, 0, canvas.width, canvas.height); context.drawImage(image, 0, 0, 800, 1240);
      canvas.toBlob(file => {
        const link = document.createElement('a'); link.download = `${($('#dressName').value.trim() || 'my-dress').toLowerCase().replace(/[^a-z0-9]+/g, '-')}.png`;
        link.href = URL.createObjectURL(file); link.click(); setTimeout(() => URL.revokeObjectURL(link.href), 1000);
        URL.revokeObjectURL(url); closeModal(); notify('Your dress keepsake is ready to treasure ✦');
      }, 'image/png');
    };
    image.onerror = () => { URL.revokeObjectURL(url); notify('Your design is saved here in the atelier.'); };
    image.src = url;
  });
})();
