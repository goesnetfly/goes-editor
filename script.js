const $ = s => document.querySelector(s), $$ = s => document.querySelectorAll(s);
$('#ano').textContent = new Date().getFullYear();

if ('IntersectionObserver' in window) {
  document.documentElement.classList.add('js');
  const obs = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('visto'); obs.unobserve(e.target); }
  }));
  $$('section:not(.hero)').forEach(s => obs.observe(s));
}

$$('.cmp').forEach(c => {
  let pos = 50;
  const set = v => {
    pos = Math.min(100, Math.max(0, v));
    c.style.setProperty('--p', pos + '%');
    c.setAttribute('aria-valuenow', Math.round(pos));
  };
  const move = e => { const r = c.getBoundingClientRect(); set((e.clientX - r.left) / r.width * 100); };
  c.addEventListener('pointerdown', e => { c.setPointerCapture(e.pointerId); move(e); });
  c.addEventListener('pointermove', e => { if (c.hasPointerCapture(e.pointerId)) move(e); });
  c.addEventListener('keydown', e => {
    const d = { ArrowLeft: -5, ArrowRight: 5 }[e.key];
    if (d) { e.preventDefault(); set(pos + d); }
  });
});

const zoom = $('#zoom');
$$('.item').forEach(b => b.addEventListener('click', () => {
  const img = b.querySelector('img');
  Object.assign(zoom.querySelector('img'), { src: img.src, alt: img.alt });
  zoom.showModal ? zoom.showModal() : window.open(img.src);
}));
zoom.addEventListener('click', e => { if (e.target.tagName !== 'IMG') zoom.close(); });

const tabela = $('.tabela img');
const semTabela = () => tabela.parentElement.hidden = true;
tabela.addEventListener('error', semTabela);
if (tabela.complete && !tabela.naturalWidth) semTabela();

const audio = $('#audio'), play = $('#play'), msg = $('#msg');
const estado = on => {
  $('.player').classList.toggle('on', on);
  play.textContent = on ? '❚❚' : '▶';
  play.setAttribute('aria-pressed', on);
  play.setAttribute('aria-label', on ? 'Pausar música' : 'Tocar música');
};
const falha = () => { estado(false); msg.textContent = 'Música indisponível'; setTimeout(() => msg.textContent = '', 3000); };
play.addEventListener('click', () => {
  if (!audio.paused) return audio.pause();
  if (audio.error) audio.load();
  audio.volume = $('#vol').value;
  audio.play().catch(falha);
});
audio.addEventListener('playing', () => estado(true));
audio.addEventListener('pause', () => estado(false));
audio.addEventListener('error', falha);
$('#vol').addEventListener('input', e => audio.volume = e.target.value);

// Início automático: tenta ao abrir; se o navegador bloquear, começa no primeiro toque
const mudo = $('#mudo');
const gestos = ['click', 'touchend', 'keydown'];
const iniciar = e => {
  if (e && e.target.closest && e.target.closest('.player')) return;
  audio.volume = $('#vol').value;
  audio.play().catch(() => { if (!audio.error) msg.textContent = 'Toque na tela para ativar o som'; });
};
gestos.forEach(g => document.addEventListener(g, iniciar));
audio.addEventListener('playing', () => {
  msg.textContent = '';
  gestos.forEach(g => document.removeEventListener(g, iniciar));
});
iniciar();

mudo.addEventListener('click', () => {
  audio.muted = !audio.paused && !audio.muted;
  if (audio.paused) play.click();
  mudo.textContent = audio.muted ? '🔇' : '🔊';
  mudo.setAttribute('aria-pressed', audio.muted);
  mudo.setAttribute('aria-label', audio.muted ? 'Ativar som' : 'Silenciar música');
});

// Pausa ao sair da página (ex.: abrir o WhatsApp) e retoma ao voltar
let retomar = false;
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { retomar = !audio.paused; audio.pause(); }
  else if (retomar) audio.play().catch(() => {});
});
