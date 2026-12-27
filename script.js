// Variables globals per emmagatzemar la imatge generada
let lastSharedBlob = null;
let lastBlobUrl = null;

// Claus on es desen el text i la signatura al navegador
const CLAU_TEXT = 'cartaalsreis.text';
const CLAU_SIGNATURA = 'cartaalsreis.signatura';

// L'emmagatzematge pot estar desactivat o ple: la pàgina ha de funcionar igualment
function desa(clau, valor) {
  try {
    if (valor) localStorage.setItem(clau, valor);
    else localStorage.removeItem(clau);
  } catch (err) {
    // Sense avís: es repetiria a cada tecla
  }
}

function recupera(clau) {
  try {
    return localStorage.getItem(clau);
  } catch (err) {
    return null;
  }
}

// Variables per SignaturePad
const signatureCanvas = document.getElementById('signatureCanvas');
const clearSignatureBtn = document.getElementById('clearSignature');
let signaturePad = null;

// Esborra el dibuix i el que se n'ha desat, també si signature_pad no s'ha pogut carregar
function esborraSignatura() {
  if (signaturePad) signaturePad.clear();
  if (clearSignatureBtn) clearSignatureBtn.classList.remove('visible');
  desa(CLAU_SIGNATURA, null);
}

// Inicialitzar SignaturePad (si no s'ha pogut carregar, la resta de la pàgina continua funcionant)
if (signatureCanvas && window.SignaturePad) {
  // Ajustar mida del canvas per alta resolució
  function resizeSignatureCanvas() {
    const ratio = Math.max(window.devicePixelRatio || 1, 1);
    const rect = signatureCanvas.getBoundingClientRect();

    // Guardar contingut actual si existeix
    let data = null;
    if (signaturePad && !signaturePad.isEmpty()) {
      data = signaturePad.toData();
    }

    signatureCanvas.width = rect.width * ratio;
    signatureCanvas.height = rect.height * ratio;
    signatureCanvas.getContext('2d').scale(ratio, ratio);

    // Re-dibuixar si hi havia contingut
    if (signaturePad && data) {
      signaturePad.clear();
      signaturePad.fromData(data);
    }
  }

  // Crear instància de SignaturePad
  signaturePad = new SignaturePad(signatureCanvas, {
    backgroundColor: 'rgba(255, 255, 255, 0)', // Transparent
    penColor: '#333', // Color similar a la font Pacifico
    minWidth: 1,
    maxWidth: 3
  });

  // Mostrar/amagar botó d'esborrar
  signaturePad.addEventListener('endStroke', () => {
    if (clearSignatureBtn) {
      clearSignatureBtn.classList.toggle('visible', !signaturePad.isEmpty());
    }
    desa(CLAU_SIGNATURA, JSON.stringify(signaturePad.toData()));
  });

  // Botó per esborrar
  if (clearSignatureBtn) {
    clearSignatureBtn.addEventListener('click', esborraSignatura);
  }

  // Recuperar la signatura desada; si el valor no és vàlid, s'ignora
  function restauraSignatura() {
    const desada = recupera(CLAU_SIGNATURA);
    if (!desada) return;
    try {
      const dibuix = JSON.parse(desada);
      const valida = Array.isArray(dibuix) && dibuix.length > 0 && dibuix.every(t =>
        t && Array.isArray(t.points) && t.points.length > 0 &&
        t.points.every(p => p && Number.isFinite(p.x) && Number.isFinite(p.y)));
      if (!valida) return;
      signaturePad.fromData(dibuix);
      if (clearSignatureBtn) clearSignatureBtn.classList.add('visible');
    } catch (err) {
      console.warn('La signatura desada no és vàlida:', err);
      signaturePad.clear();
    }
  }

  // Ajustar canvas al carregar i redimensionar
  window.addEventListener('load', resizeSignatureCanvas);
  window.addEventListener('resize', resizeSignatureCanvas);

  // Inicialitzar immediatament també
  resizeSignatureCanvas();
  restauraSignatura();
}

const printBtn = document.getElementById('printBtn');
const printOptions = document.getElementById('printOptions');
const shareBtn = document.getElementById('shareBtn');
const shareModal = document.getElementById('shareModal');
const shareBody = document.getElementById('shareBody');
const closeShare = document.getElementById('closeShare');
const copyLinkBtn = document.getElementById('copyLink');
const downloadImageBtn = document.getElementById('downloadImage');
const toggleEditOrderBtn = document.getElementById('toggleEditOrder');
const resetBtn = document.getElementById('resetBtn');

// Emojis de la decoració i color de fons de cadascun
const EMOJIS = {
  '🎄': '#fff0f0',
  '⭐': '#fffaf0',
  '🎁': '#f0fff0',
  '❄️': '#f0f8ff',
  '🎉': '#fff0f6',
  '☃️': '#f0fff4',
  '👑': '#fff7ed',
  '🔔': '#fffaf0',
  '🎊': '#fff0f6',
  '🎆': '#f0f8ff',
  '💝': '#fff0f5'
};

function populateEmojiOverlays() {
  const wrapper = document.getElementById('letterWrapper');
  if (!wrapper) return;
  const top = wrapper.querySelector('.emoji-overlay-top');
  const bottom = wrapper.querySelector('.emoji-overlay-bottom');
  const left = wrapper.querySelector('.emoji-overlay-left');
  const right = wrapper.querySelector('.emoji-overlay-right');
  const emojis = Object.keys(EMOJIS);
  const wrapperRect = wrapper.getBoundingClientRect();
  const emojiSize = 36; // px
  // Amplada del wrapper (inclou carta + padding pels emojis)
  const horizontalCount = Math.max(1, Math.floor(wrapperRect.width / emojiSize));
  // Alçada disponible pels laterals (descomptant top i bottom overlays)
  // Usem ceil per assegurar que cobreix tota l'alçada
  const verticalSpace = wrapperRect.height - 76; // 38px top + 38px bottom aprox
  const verticalCount = Math.max(1, Math.ceil(verticalSpace / emojiSize));

  // Data URI i no fitxer: amb file://, un SVG carregat del disc bloqueja l'exportació del canvas
  function emojiToDataUri(e) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="36" height="36" viewBox="0 0 36 36">
  <rect width="36" height="36" fill="${EMOJIS[e]}"/>
  <text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle">${e}</text>
</svg>`;
    return `data:image/svg+xml,${encodeURIComponent(svg)}`;
  }

  function makeImg(ch) {
    const img = document.createElement('img');
    img.alt = ch;
    img.width = emojiSize;
    img.height = emojiSize;
    img.style.display = 'block';
    img.src = emojiToDataUri(ch);
    return img;
  }

  if (top) {
    top.innerHTML = '';
    for (let i = 0; i < horizontalCount; i++) {
      const ch = emojis[i % emojis.length];
      const img = makeImg(ch);
      img.style.display = 'inline-block';
      top.appendChild(img);
    }
  }

  if (bottom) {
    bottom.innerHTML = '';
    for (let i = 0; i < horizontalCount; i++) {
      const ch = emojis[i % emojis.length];
      const img = makeImg(ch);
      img.style.display = 'inline-block';
      bottom.appendChild(img);
    }
  }

  if (left) {
    left.innerHTML = '';
    for (let i = 0; i < verticalCount; i++) {
      const ch = emojis[i % emojis.length];
      const img = makeImg(ch);
      left.appendChild(img);
    }
  }

  if (right) {
    right.innerHTML = '';
    for (let i = 0; i < verticalCount; i++) {
      const ch = emojis[i % emojis.length];
      const img = makeImg(ch);
      right.appendChild(img);
    }
  }
}
// Restore print button behaviour
if (printBtn && printOptions) {
  printBtn.addEventListener('click', () => {
    printOptions.classList.toggle('hidden');
  });

  // Tancar desplegable quan es perd el focus (clic fora)
  document.addEventListener('click', (e) => {
    if (!printBtn.contains(e.target) && !printOptions.contains(e.target)) {
      printOptions.classList.add('hidden');
    }
  });
}

function printWithDecorations() {
  if (printOptions) printOptions.classList.add('hidden');
  document.body.classList.remove('no-decorations');
  window.print();
}

function printWithoutDecorations() {
  if (printOptions) printOptions.classList.add('hidden');
  document.body.classList.add('no-decorations');
  window.print();
}

// Els adornaments tornen en acabar d'imprimir. No just després de window.print():
// en alguns mòbils retorna abans d'haver imprès
window.addEventListener('afterprint', () => {
  document.body.classList.remove('no-decorations');
});

// ---- Text de la carta ----
// S'escriu en un textarea transparent sobre 10 ratlles fixes: l'edició, el desfer i els
// salts de línia són els del navegador. L'script només fa complir el límit de línies,
// copia cada línia a la seva ratlla (per a la impressió i la imatge) i desa el text.
const LINIES = 10;
const PAS_LINIA = 75; // px, igual que el line-height de .camp-carta
const MIDA_LLETRA = 36; // px, igual que el font-size del body
const MIDA_MINIMA = 12; // px; un text escrit aquí hi cap amb qualsevol tipografia
const MAX_LLETRES = 2000; // molt més del que cap a 10 línies; evita mesurar textos enormes

let campCarta = document.getElementById('textCarta'); // "Començar de nou" el substitueix
const areaCarta = campCarta.parentElement; // escolta els esdeveniments del camp, sigui quin sigui
const mirall = document.createElement('div');
mirall.className = 'camp-carta mirall';
mirall.setAttribute('aria-hidden', 'true');
campCarta.after(mirall);

// Els textos es canvien amb `data` sobre nodes fixos: si s'afegissin o traguessin nodes a cada
// tecla, Chrome partiria l'historial i Ctrl+Z desfaria les lletres d'una en una
const textMirall = mirall.appendChild(document.createTextNode(''));
const textRatlles = Array.from(document.querySelectorAll('.ratlla span'),
  (span) => span.appendChild(document.createTextNode('')));

let darrerText = ''; // darrer contingut que cabia a la carta
let ajustant = false; // cert mentre és l'script qui modifica el camp
let editat = false; // cert quan l'usuari ja ha canviat el text recuperat
const textosValids = new Set(); // tots els que ha tingut la carta; desfer i refer hi poden tornar

function omplaMirall(text) {
  // Una darrera línia buida només ocupa espai si conté alguna cosa
  textMirall.data = !text || text.endsWith('\n') ? `${text}\u200b` : text;
}

function comptaLinies(text) {
  omplaMirall(text);
  return Math.round(mirall.offsetHeight / PAS_LINIA);
}

// Retorna les línies tal com es veuen al camp
function divideixEnLinies(text) {
  omplaMirall(text);
  const linies = [''];
  const dalt = mirall.getBoundingClientRect().top;
  const rang = document.createRange();
  let pos = 0;
  for (const lletra of text) {
    rang.setStart(textMirall, pos);
    pos += lletra.length;
    rang.setEnd(textMirall, pos);
    if (lletra === '\n') {
      linies.push('');
      continue;
    }
    const rect = rang.getBoundingClientRect();
    if (rect.height) {
      const linia = Math.floor((rect.top + rect.height / 2 - dalt) / PAS_LINIA);
      while (linies.length <= linia) linies.push('');
    }
    linies[linies.length - 1] += lletra;
  }
  return linies;
}

// En editar, Chrome només recompon les lletres del voltant i es deixa formes que depenen de més
// lletres, com la «l·l» de Pacifico, que és més estreta: el camp saltaria de línia en un altre
// lloc que el mirall. Alternar una característica tipogràfica inexistent no canvia l'aspecte,
// però obliga a compondre el text sencer de nou. Canviar-ne l'amplada no n'és prou.
function recomponCamp() {
  const { style } = campCarta;
  style.fontFeatureSettings = style.fontFeatureSettings ? '' : '"xxxx" 0';
}

function mostraALesRatlles() {
  recomponCamp();
  const linies = divideixEnLinies(campCarta.value);
  textRatlles.forEach((node, i) => { node.data = (linies[i] || '').trimEnd(); });
}

function textCanviat() {
  darrerText = campCarta.value;
  editat = true;
  textosValids.add(darrerText);
  // Una carta buida torna a la mida normal
  if (!darrerText) ajustaMida('');
  mostraALesRatlles();
  desa(CLAU_TEXT, darrerText);
}

// Comprova si `abans + despres` cap a la carta. Les línies buides de sota del cursor són espai
// lliure: si cal, se'n treuen, començant per la més propera. Retorna el `despres` que hi cap,
// o null si no hi cap de cap manera.
function encaixa(abans, despres) {
  const liniaBuida = /\n *(?=\n|$)/;
  while (comptaLinies(abans + despres) > LINIES) {
    if (!liniaBuida.test(despres)) return null;
    despres = despres.replace(liniaBuida, '');
  }
  return despres;
}

// Busca el tros inicial més llarg de `nou` que cap entre `abans` i `despres`
function partQueHiCap(abans, nou, despres) {
  const lletres = Array.from(nou).slice(0, MAX_LLETRES);
  let millor = null;
  let min = 0;
  let max = lletres.length;
  let n = max;
  while (min <= max) {
    const text = lletres.slice(0, n).join('');
    const resta = encaixa(abans + text, despres);
    if (resta !== null) {
      millor = { text, resta };
      min = n + 1;
    } else {
      max = n - 1;
    }
    n = Math.floor((min + max) / 2);
  }
  return millor;
}

// Substitueix un tros del camp. execCommand conserva l'historial de desfer del navegador;
// assignar `value` l'esborraria, i només es fa si execCommand no ha fet la feina.
function reemplaca(inici, fi, text, cursor) {
  const valor = campCarta.value;
  const resultat = valor.slice(0, inici) + text + valor.slice(fi);
  if (resultat !== valor) {
    ajustant = true;
    campCarta.setSelectionRange(inici, fi);
    document.execCommand(text ? 'insertText' : 'delete', false, text);
    if (campCarta.value !== resultat) campCarta.value = resultat;
    ajustant = false;
  }
  campCarta.setSelectionRange(cursor, cursor);
}

// Després d'una edició que no s'ha pogut comprovar abans (esborrar, teclats mòbils, deixar-hi
// anar text): si no hi cap, en conserva la part que hi cap o torna al darrer text vàlid
function revisaText(tipus = '') {
  if (tipus === 'historyUndo' || tipus === 'historyRedo') {
    // L'historial pot contenir edicions rebutjades (massa llargues o ja refetes): se salten.
    // Un text que ja havia sigut a la carta no se salta mai, encara que ara no hi càpiga
    ajustaMida('');
    const esValid = () => textosValids.has(campCarta.value) || comptaLinies(campCarta.value) <= LINIES;
    ajustant = true;
    const ordre = tipus === 'historyUndo' ? 'undo' : 'redo';
    while (campCarta.value === darrerText || !esValid()) {
      const previ = campCarta.value;
      document.execCommand(ordre);
      if (campCarta.value === previ) break;
    }
    ajustant = false;
    ajustaMida(esValid() ? campCarta.value : darrerText);
  }

  const actual = campCarta.value;
  if (comptaLinies(actual) > LINIES) {
    // Tros canviat respecte al darrer text vàlid, sense partir cap emoji
    const curt = Math.min(actual.length, darrerText.length);
    let inici = 0;
    while (inici < curt && actual[inici] === darrerText[inici]) inici++;
    if (/[\uD800-\uDBFF]/.test(actual[inici - 1])) inici--;
    let cua = 0;
    while (cua < curt - inici && actual[actual.length - 1 - cua] === darrerText[darrerText.length - 1 - cua]) cua++;
    if (cua && /[\uDC00-\uDFFF]/.test(actual[actual.length - cua])) cua--;
    const fi = actual.length - cua;

    const part = partQueHiCap(actual.slice(0, inici), actual.slice(inici, fi), actual.slice(fi));
    if (part) {
      reemplaca(inici, actual.length, part.text + part.resta, inici + part.text.length);
    } else {
      const original = darrerText.slice(inici, darrerText.length - cua);
      reemplaca(inici, fi, original, /Forward/.test(tipus) ? inici : inici + original.length);
    }
  }
  textCanviat();
}

areaCarta.addEventListener('beforeinput', (e) => {
  if (ajustant || e.isComposing || !e.cancelable) return;
  let nou = null;
  if (e.inputType === 'insertText') nou = e.data;
  if (e.inputType === 'insertLineBreak' || e.inputType === 'insertParagraph') nou = '\n';
  if (!nou) return;

  const { selectionStart: inici, selectionEnd: fi, value } = campCarta;
  const despres = value.slice(fi);
  const resta = encaixa(value.slice(0, inici) + nou, despres);
  if (resta === despres) return; // hi cap: ho fa el navegador
  e.preventDefault();
  if (resta !== null) {
    reemplaca(inici, value.length, nou + resta, inici + nou.length);
    textCanviat();
  }
});

areaCarta.addEventListener('input', (e) => {
  if (ajustant) return;
  // Durant una composició no es pot tocar el camp: si no hi cap, es corregeix en acabar
  if (e.isComposing && comptaLinies(campCarta.value) > LINIES) return;
  revisaText(e.inputType);
});
areaCarta.addEventListener('compositionend', () => revisaText());

areaCarta.addEventListener('paste', (e) => {
  if (!e.clipboardData) return;
  e.preventDefault();
  const text = e.clipboardData.getData('text/plain')
    .replace(/\r\n?|[\v\f\u2028\u2029]/g, '\n')
    .replace(/[\t\u00a0]/g, ' ');
  const { selectionStart: inici, selectionEnd: fi, value } = campCarta;
  const part = partQueHiCap(value.slice(0, inici), text, value.slice(fi));
  if (!part || !part.text) return;
  reemplaca(inici, value.length, part.text + part.resta, inici + part.text.length);
  textCanviat();
});

// Clicar una ratlla per sota del text permet començar a escriure allà
areaCarta.addEventListener('click', (e) => {
  const { selectionStart, selectionEnd, value } = campCarta;
  if (selectionStart !== selectionEnd) return;
  const ratlla = Math.floor((e.clientY - campCarta.getBoundingClientRect().top) / PAS_LINIA) + 1;
  const falten = Math.min(ratlla, LINIES) - comptaLinies(value);
  if (falten > 0) {
    const fi = value.length + falten;
    reemplaca(value.length, value.length, '\n'.repeat(falten), fi);
    textCanviat();
  }
});

// Moure text arrossegant-lo són dos passos (esborrar i inserir) i, si el segon no hi cabés, es perdria
areaCarta.addEventListener('dragstart', (e) => e.preventDefault());

// Tot el text és sempre visible: el camp no s'ha de desplaçar mai
// (scroll no puja fins al contenidor: cal escoltar-lo en captura)
areaCarta.addEventListener('scroll', () => {
  campCarta.scrollTop = 0;
  campCarta.scrollLeft = 0;
}, true);

// Un text que hi cabia amb una tipografia pot no cabre-hi amb una altra (Pacifico encara no ha
// arribat o no hi ha connexió). En comptes de retallar-lo, es fa la lletra més petita.
function ajustaMida(text) {
  let mida = MIDA_LLETRA;
  do {
    campCarta.parentElement.style.fontSize = `${mida}px`;
  } while (comptaLinies(text) > LINIES && --mida >= MIDA_MINIMA);
}

// Posa al camp el text desat. Només es retalla si no hi cap ni amb la lletra més petita, cosa
// que vol dir que no s'ha escrit en aquesta pàgina
function posaText(text) {
  const part = partQueHiCap('', text, '');
  darrerText = part ? part.text : '';
  textosValids.add(darrerText);
  // Assignar el mateix valor mouria el cursor
  if (campCarta.value !== darrerText) campCarta.value = darrerText;
}

// Les mides canvien quan es carrega la tipografia: cal tornar a mesurar
function tipografiaCarregada() {
  const text = editat ? campCarta.value : (recupera(CLAU_TEXT) || '').replace(/\r\n?/g, '\n');
  ajustaMida(text.slice(0, MAX_LLETRES));
  if (!editat) posaText(text);
  mostraALesRatlles();
}

tipografiaCarregada();
if (document.fonts) {
  document.fonts.load('36px Pacifico').then(tipografiaCarregada, () => {});
  document.fonts.addEventListener('loadingdone', tipografiaCarregada);
}

// ---- Començar de nou ----
function comencaDeNou() {
  if (!window.confirm('S\'esborraran el text de la carta i la signatura, també els desats en aquest navegador. ' +
    'No es pot desfer. Vols començar de nou?')) return;

  // Un camp nou no té historial: buidant només l'antic, Ctrl+Z recuperaria la carta esborrada
  const campNou = campCarta.cloneNode();
  campNou.value = '';
  campCarta.replaceWith(campNou);
  campCarta = campNou;
  textosValids.clear();
  textCanviat();
  esborraSignatura();

  // La imatge generada abans conté la carta esborrada
  if (lastBlobUrl) URL.revokeObjectURL(lastBlobUrl);
  lastSharedBlob = null;
  lastBlobUrl = null;
  if (shareBody) {
    shareBody.innerHTML = '';
    delete shareBody.dataset.blobUrl;
  }

  campCarta.focus();
}

if (resetBtn) resetBtn.addEventListener('click', comencaDeNou);

// Share button handler: generate image and open modal; fall back to modal with notice on error
if (shareBtn) {
  shareBtn.addEventListener('click', async () => {
    const wrapper = document.getElementById('letterWrapper');
    populateEmojiOverlays();
    const prevNoDecor = document.body.classList.contains('no-decorations');

    // Mostrar indicador de càrrega
    shareBtn.disabled = true;
    // Mentre es genera la imatge no es pot començar de nou: s'obriria amb la carta esborrada
    if (resetBtn) resetBtn.disabled = true;
    const originalText = shareBtn.textContent;
    shareBtn.textContent = 'Generant...';

    try {
      document.body.classList.remove('no-decorations');

      // Esperar recursos
      if (document.fonts && document.fonts.ready) await document.fonts.ready;
      await waitForImages(wrapper, 3000);

      // Generar canvas del wrapper (inclou carta + emojis)
      let canvas = null;
      try {
        canvas = await html2canvas(wrapper, {
          scale: 2,
          useCORS: true,
          allowTaint: true,
          backgroundColor: '#ffffff',
          logging: false,
          // html2canvas no pinta bé els textarea: a la còpia es mostra el text de les ratlles
          onclone: (doc) => doc.body.classList.add('captura')
        });
      } catch (err) {
        console.error('html2canvas failed:', err);
        alert('No s\'ha pogut generar la imatge: ' + err.message);
        return;
      }

      // Verificar que el canvas s'ha generat
      if (!canvas) {
        console.warn('html2canvas returned null');
        alert('No s\'ha pogut generar la imatge. Torna-ho a provar.');
        return;
      }

      // Convertir a blob (ara amb promesa)
      let blob;
      try {
        blob = await canvasToBlob(canvas);
      } catch (err) {
        console.warn('toBlob failed:', err);
        alert('No s\'ha pogut generar la imatge. Torna-ho a provar.');
        return;
      }

      const blobUrl = URL.createObjectURL(blob);
      lastSharedBlob = blob;
      lastBlobUrl = blobUrl;

      // En mòbil, intentar Web Share API primer
      if (isMobileDevice()) {
        const shared = await shareWithNativeAPI(blob);
        if (shared) {
          // L'usuari ha compartit amb èxit, no cal obrir el modal
          return;
        }
        // Si no s'ha pogut compartir amb l'API nativa, mostrar modal
      }

      // Obrir modal amb la imatge ja generada
      openShareModal({ blob, blobUrl, canvas });

    } finally {
      if (prevNoDecor) document.body.classList.add('no-decorations');
      shareBtn.disabled = false;
      if (resetBtn) resetBtn.disabled = false;
      shareBtn.textContent = originalText;
    }
  });
} else {
  console.warn('shareBtn not found; share action unavailable');
}

// Configuration: default order of share targets. Users can edit this array to change order.
const SHARE_TARGETS = [
  { id: 'whatsapp', name: 'WhatsApp', type: 'web', icon: 'icones/whatsapp.svg', mobileOnly: false },
  { id: 'x', name: 'X', type: 'web', icon: 'icones/x.svg', mobileOnly: false },
  { id: 'facebook', name: 'Facebook', type: 'web', icon: 'icones/facebook.svg', mobileOnly: false },
  { id: 'instagram', name: 'Instagram', type: 'web', icon: 'icones/instagram.svg', mobileOnly: true },
  { id: 'bluesky', name: 'Bluesky', type: 'web', icon: 'icones/bluesky.svg', mobileOnly: false },
  { id: 'threads', name: 'Threads', type: 'web', icon: 'icones/threads.svg', mobileOnly: false },
  { id: 'mastodon', name: 'Mastodon', type: 'web', icon: 'icones/mastodon.svg', mobileOnly: false }
];

function openShareModal({ blob, blobUrl, canvas }) {
  if (!shareBody) return;
  shareBody.innerHTML = '';

  // Eliminar avisos dinàmics anteriors (no les instruccions fixes)
  const oldNotices = document.querySelectorAll('.share-panel > .note:not(.share-instructions)');
  oldNotices.forEach(n => n.remove());

  // Store references for copy/download
  if (blob) lastSharedBlob = blob;
  if (blobUrl) {
    lastBlobUrl = blobUrl;
    shareBody.dataset.blobUrl = blobUrl;
  }

  // Filtrar xarxes segons dispositiu
  const isMobile = isMobileDevice();
  const filteredTargets = SHARE_TARGETS.filter(t => !t.mobileOnly || isMobile);

  if (!filteredTargets || filteredTargets.length === 0) {
    const msg = document.createElement('div');
    msg.style.padding = '12px';
    msg.textContent = 'Cap servei configurat.';
    shareBody.appendChild(msg);
  }

  filteredTargets.forEach((target) => {
    const link = document.createElement('a');
    link.className = 'share-button';
    link.href = '#';
    link.dataset.target = target.id;
    link.dataset.blobUrl = blobUrl;
    link.title = target.name;
    link.innerHTML = `<img src="${target.icon}" alt="${target.name}"/><span style="display:none">${target.name}</span>`;
    link.addEventListener('click', (e) => {
      e.preventDefault();
      handleShareTarget(target, { blob, blobUrl, canvas });
    });

    shareBody.appendChild(link);
  });

  // Show modal
  if (shareModal) {
    shareModal.classList.remove('hidden');
    shareModal.setAttribute('aria-hidden', 'false');
    if (closeShare) closeShare.focus();
    inertitzaFons(true);
  }
}


window.addEventListener('load', () => { populateEmojiOverlays(); });
window.addEventListener('resize', () => { populateEmojiOverlays(); });

if (closeShare) {
  closeShare.addEventListener('click', () => { try { closeModal(); } catch (e) { console.warn('closeModal failed', e); } });
}

// Mentre la finestra és oberta, la resta de la pàgina no rep focus, clics ni text
function inertitzaFons(actiu) {
  document.querySelectorAll('.toolbar, #letterWrapper').forEach((el) => { el.inert = actiu; });
}

// Escape tanca la finestra de compartir i el tabulador hi dona la volta
window.addEventListener('keydown', (e) => {
  if (!shareModal || shareModal.classList.contains('hidden')) return;
  if (e.key === 'Escape') closeModal();
  if (e.key !== 'Tab' || e.ctrlKey || e.altKey || e.metaKey) return;
  // El focus es mou des d'aquí: Safari se salta els enllaços i, al final, el navegador sortiria de la pàgina
  e.preventDefault();
  const controls = Array.from(shareModal.querySelectorAll('button, a[href]'));
  const actual = controls.indexOf(document.activeElement);
  const seguent = actual < 0 ? (e.shiftKey ? -1 : 0) : actual + (e.shiftKey ? -1 : 1);
  controls[(seguent + controls.length) % controls.length].focus();
});

if (shareModal) {
  shareModal.addEventListener('click', (e) => {
    try {
      if (e.target.classList && e.target.classList.contains('share-backdrop')) closeModal();
    } catch (err) {
      console.warn('Error handling modal click:', err);
    }
  });
}

function closeModal() {
  if (!shareModal) return;
  inertitzaFons(false); // abans del focus: "Compartir" és a la barra
  // El focus surt abans d'amagar la finestra: aria-hidden no pot cobrir l'element enfocat
  if (shareBtn) shareBtn.focus();
  shareModal.classList.add('hidden');
  shareModal.setAttribute('aria-hidden', 'true');
}

if (copyLinkBtn) {
  copyLinkBtn.addEventListener('click', async () => {
  if (!lastSharedBlob) {
    alert('Cap imatge generada. Torna a prémer "Compartir".');
    return;
  }

  // Try to write the image to the clipboard (most modern Chrome/Edge support this)
  if (navigator.clipboard && window.ClipboardItem) {
    try {
      await navigator.clipboard.write([new ClipboardItem({ [lastSharedBlob.type]: lastSharedBlob })]);
      alert('Imatge copiada al portapapers. Pots enganxar-la a una aplicació que accepti imatges.');
      return;
    } catch (err) {
      console.warn('No s\'ha pogut copiar la imatge al portapapers:', err);
    }
  }

  // Fallback: copy blob URL (note: blob URLs only work in this browser session)
  try {
    await navigator.clipboard.writeText(lastBlobUrl);
    alert('URL temporal copiada al portapapers. Alguns serveis no podran accedir-hi.');
  } catch (err) {
    // Last resort: open the image in a new tab for manual save
    window.open(lastBlobUrl, '_blank');
  }
  });
} else {
  console.warn('copyLinkBtn not found; copy disabled');
}

if (downloadImageBtn) {
  downloadImageBtn.addEventListener('click', () => {
    if (!lastBlobUrl) {
      alert('Cap imatge generada. Torna a prémer "Compartir".');
      return;
    }
    const link = document.createElement('a');
    link.href = lastBlobUrl;
    link.download = 'carta-als-reis.png';
    link.click();
  });
} else {
  console.warn('downloadImageBtn not found; download disabled');
}

// Adreça pública de la pàgina, sense query ni hash. Oberta des del disc no n'hi ha:
// una adreça file:// no serveix a ningú més i revela carpetes de l'ordinador
function adrecaPagina() {
  const { protocol, origin, pathname } = window.location;
  return protocol === 'http:' || protocol === 'https:' ? origin + pathname : '';
}

// Afegeix l'enllaç de la pàgina al text compartit, si n'hi ha
function ambEnllac(text) {
  const url = adrecaPagina();
  return url ? `${text} ${url}` : text;
}

// Handle opening each web target with prefilled compose URL. For desktop, open a new window.
function handleShareTarget(target, { blob, blobUrl, canvas }) {
  const text = encodeURIComponent(ambEnllac('Mira la meva carta als Reis d\'Orient 🎁'));
  // Facebook necessita sempre un enllaç: des del disc s'hi posa el de la web publicada
  const pageUrl = encodeURIComponent(adrecaPagina() || 'https://cartaalsreis.cat/');

  let url;
  switch (target.id) {
    case 'whatsapp':
      // WhatsApp Web o app - no pot adjuntar imatges directament, però podem afegir el text
      url = `https://api.whatsapp.com/send?text=${text}`;
      break;
    case 'x':
      url = `https://x.com/intent/tweet?text=${text}`;
      break;
    case 'facebook':
      // Facebook Sharer - accepta quote per al text
      url = `https://www.facebook.com/sharer/sharer.php?u=${pageUrl}&quote=${text}`;
      break;
    case 'instagram':
      // Instagram no té web composer - obrir l'app o web
      // L'usuari haurà de copiar la imatge i enganxar-la
      url = `https://www.instagram.com/`;
      break;
    case 'bluesky':
      url = `https://bsky.app/intent/compose?text=${text}`;
      break;
    case 'threads':
      url = `https://www.threads.com/intent/post?text=${text}`;
      break;
    case 'mastodon':
      // Mastodon.social per defecte, els usuaris poden canviar-ho
      const instance = 'https://mastodon.social';
      url = `${instance}/share?text=${text}`;
      break;
    default:
      url = `https://x.com/intent/tweet?text=${text}`;
  }

  // Open the compose URL in a new window/tab
  window.open(url, '_blank', 'noopener');

  // Close the modal after opening
  closeModal();
}

// Wait for images inside a container to load, with timeout
function waitForImages(container, timeout = 2000) {
  return new Promise((resolve) => {
    const imgs = Array.from(container.querySelectorAll('img'));
    if (!imgs.length) return resolve();
    let remaining = imgs.length;
    const timer = setTimeout(() => resolve(), timeout);
    imgs.forEach(img => {
      if (img.complete) {
        remaining -= 1;
        if (remaining === 0) { clearTimeout(timer); resolve(); }
      } else {
        img.addEventListener('load', () => {
          remaining -= 1;
          if (remaining === 0) { clearTimeout(timer); resolve(); }
        });
        img.addEventListener('error', () => {
          remaining -= 1;
          if (remaining === 0) { clearTimeout(timer); resolve(); }
        });
      }
    });
  });
}

// Promisifica canvas.toBlob per poder usar await
function canvasToBlob(canvas, type = 'image/png') {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error('No s\'ha pogut generar el blob'));
    }, type);
  });
}

// Detecta si estem en un dispositiu mòbil
function isMobileDevice() {
  return /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
}

// Intenta compartir amb l'API nativa del navegador (mòbils)
async function shareWithNativeAPI(blob) {
  const file = new File([blob], 'carta-als-reis.png', { type: 'image/png' });
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try {
      await navigator.share({
        title: 'La meva carta als Reis d\'Orient',
        text: ambEnllac('Mira la meva carta als Reis d\'Orient! 🎁'),
        files: [file]
      });
      return true;
    } catch (err) {
      // L'usuari ha cancel·lat o hi ha hagut un error
      if (err.name !== 'AbortError') {
        console.warn('Error compartint:', err);
      }
      return false;
    }
  }
  return false;
}
