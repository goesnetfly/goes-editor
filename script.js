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
  let pos = 50, demo = false;
  const dica = Object.assign(document.createElement('span'), { className: 'dica', textContent: '← Arraste →' });
  c.append(dica);
  const set = v => {
    pos = Math.min(100, Math.max(0, v));
    c.style.setProperty('--p', pos + '%');
    c.setAttribute('aria-valuenow', Math.round(pos));
  };
  const move = e => { const r = c.getBoundingClientRect(); set((e.clientX - r.left) / r.width * 100); };
  const usou = () => { demo = false; c.classList.add('usou'); };
  c.addEventListener('pointerdown', e => {
    usou(); c.classList.add('arrasta', 'suave'); c.setPointerCapture(e.pointerId); move(e);
    setTimeout(() => c.classList.remove('suave'), 320);
  });
  c.addEventListener('pointermove', e => { if (c.hasPointerCapture(e.pointerId)) { c.classList.remove('suave'); move(e); } });
  ['pointerup', 'pointercancel'].forEach(n => c.addEventListener(n, () => c.classList.remove('arrasta')));
  c.addEventListener('keydown', e => {
    const d = { ArrowLeft: -5, ArrowRight: 5 }[e.key];
    if (d) { e.preventDefault(); usou(); set(pos + d); }
  });
  // demonstração: ao aparecer, o divisor passeia pela imagem uma vez
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window) {
    const o = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      o.disconnect(); demo = true;
      const t0 = performance.now(), ease = k => k * k * (3 - 2 * k);
      const passo = t => {
        if (!demo) return;
        const k = Math.min(1, (t - t0) / 2600);
        set(50 + 38 * Math.sin(ease(k) * Math.PI * 2));
        if (k < 1) requestAnimationFrame(passo); else demo = false;
      };
      setTimeout(() => requestAnimationFrame(passo), 500);
    }, { threshold: .6 });
    o.observe(c);
  }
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

// ---------- Música ----------
const audio = $('#audio'), play = $('#play'), mudo = $('#mudo'), vol = $('#vol'), msg = $('#msg'), player = $('.player');
let tempo, pausadoPeloVisitante = false, retomar = false;
const aviso = t => { clearTimeout(tempo); msg.textContent = t; if (t) tempo = setTimeout(() => msg.textContent = '', 3500); };
const pintar = () => {
  const on = !audio.paused;
  player.classList.toggle('on', on);
  play.textContent = on ? '❚❚' : '▶';
  play.setAttribute('aria-label', on ? 'Pausar música' : 'Tocar música');
  play.setAttribute('aria-pressed', on);
  mudo.textContent = audio.muted ? '🔇' : '🔊';
  mudo.setAttribute('aria-label', audio.muted ? 'Ativar som' : 'Silenciar música');
  mudo.setAttribute('aria-pressed', audio.muted);
};
const tocar = () => {
  if (audio.error) audio.load();
  audio.volume = vol.value;
  const p = audio.play();
  if (p) p.catch(e => {
    if (e.name === 'NotAllowedError') aviso('Toque na tela para ativar o som');
    else if (e.name !== 'AbortError') aviso('Música indisponível');
    pintar();
  });
};
play.addEventListener('click', () => {
  pausadoPeloVisitante = !audio.paused;
  audio.paused ? tocar() : audio.pause();
});
mudo.addEventListener('click', () => {
  if (audio.paused) { audio.muted = false; pausadoPeloVisitante = false; tocar(); }
  else audio.muted = !audio.muted;
  pintar();
});
vol.addEventListener('input', () => { audio.volume = vol.value; audio.muted = false; });
['play', 'pause', 'volumechange'].forEach(n => audio.addEventListener(n, pintar));
audio.addEventListener('waiting', () => player.classList.add('carregando'));
['playing', 'pause', 'canplay', 'error'].forEach(n => audio.addEventListener(n, () => player.classList.remove('carregando')));
audio.addEventListener('error', () => aviso('Música indisponível'));

// Início automático; se o navegador bloquear, começa no primeiro toque
const gestos = ['click', 'touchend', 'keydown'];
const iniciar = e => {
  if (pausadoPeloVisitante || !audio.paused || (e && player.contains(e.target))) return;
  tocar();
};
gestos.forEach(g => document.addEventListener(g, iniciar));
audio.addEventListener('playing', () => { aviso(''); gestos.forEach(g => document.removeEventListener(g, iniciar)); }, { once: true });
iniciar();
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { retomar = !audio.paused; audio.pause(); }
  else if (retomar) tocar();
});

// ---------- Animações que repetem ao rolar ----------
if ('IntersectionObserver' in window) {
  const itens = $$('h2, .grid > *, .cmp, .item, .atalhos a');
  const ver = new IntersectionObserver(es => es.forEach(e => {
    if (e.intersectionRatio >= .12) e.target.classList.add('in');
    else if (!e.isIntersecting) e.target.classList.remove('in');
  }), { threshold: [0, .12] });
  itens.forEach(el => {
    const i = [...el.parentElement.children].indexOf(el) % 3;
    el.classList.add('rv');
    el.style.setProperty('--d', i * .1 + 's');
    el.style.setProperty('--x', i % 2 ? '28px' : '-28px');
    ver.observe(el);
  });
  new IntersectionObserver(([e]) => e.target.classList.toggle('fora', !e.isIntersecting)).observe($('.hero'));
}

// Barra de progresso e destaque do menu
const links = [...$$('header nav a')];
const rolagem = () => {
  const max = document.documentElement.scrollHeight - innerHeight;
  $('#progresso').style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
  links.forEach(a => {
    const r = $(a.getAttribute('href')).getBoundingClientRect();
    a.classList.toggle('ativo', r.top <= innerHeight / 2 && r.bottom > innerHeight / 2);
  });
};
addEventListener('scroll', rolagem, { passive: true });
rolagem();
addEventListener('scroll', () => $('#topo-btn').classList.toggle('ver', scrollY > 600), { passive: true });

// ---------- Montador de pedido ----------
const PRECOS = { 20: { clean: 5, basica: 3.5, avancado: 8 }, 30: { clean: 6.5, basica: 4, avancado: 12 }, 60: { clean: 11, basica: 7.5, avancado: 19.9 } };
const NOMES = { 20: '20 segundos', 30: '30 segundos', 60: '1 minuto', clean: 'Clean', basica: 'Básica', avancado: 'Avançado' };
const reais = n => 'R$ ' + n.toFixed(2).replace('.', ',');
let animado;
const atualizar = () => {
  const dur = $('input[name=dur]:checked').value, est = $('input[name=est]:checked').value, v = PRECOS[dur][est];
  const el = $('#valor'), de = parseFloat(el.dataset.v ?? v), t0 = performance.now();
  cancelAnimationFrame(animado);
  const passo = t => { const k = Math.min(1, (t - t0) / 400); el.textContent = reais(de + (v - de) * k); if (k < 1) animado = requestAnimationFrame(passo); };
  passo(t0); el.dataset.v = v;
  el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump');
  $('#resumo').textContent = `Edição de ${NOMES[dur]} · ${NOMES[est]}`;
  const txt = `Oi, quero fazer um pedido de edição de vídeo de ${NOMES[dur]} no estilo ${NOMES[est]} (${reais(v)}). Gostaria de confirmar os detalhes!`;
  $('#pedido').href = 'https://wa.me/5575981606013?text=' + encodeURIComponent(txt);
};
$$('.montador input').forEach(i => i.addEventListener('change', () => { navigator.vibrate?.(8); atualizar(); }));
atualizar();

// ---------- Efeito de toque nos botões ----------
document.addEventListener('pointerdown', e => {
  const b = e.target.closest('.btn, .op span, .atalhos a, header nav a');
  if (!b || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const r = b.getBoundingClientRect(), o = document.createElement('i'), t = Math.max(r.width, r.height) * 2.2;
  o.className = 'rpl'; o.style.cssText = `left:${e.clientX - r.left}px;top:${e.clientY - r.top}px;width:${t}px;height:${t}px`;
  if (getComputedStyle(b).position === 'static') b.style.position = 'relative';
  b.style.overflow = 'hidden'; b.append(o); setTimeout(() => o.remove(), 650);
});
