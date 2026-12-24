// Ícone de cada categoria (usado em data-ico; o CSS desenha). Categoria nova cai no 📦.
const ICONES = [['action', '🤖'], ['miniatura', '🤖'], ['acess', '👓'], ['decora', '🖼️'], ['hq', '💥'], ['jogo', '🎮'], ['livro', '📚'], ['papelaria', '✏️'], ['pin', '📍'], ['vest', '👕'], ['outro', '🎁']];
function iconeDe(cat) {
    const c = String(cat).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
    const achou = ICONES.find(([chave]) => c.includes(chave));
    return achou ? achou[1] : '📦';
}

// Brilho e inclinação do cartão seguem o mouse (só em telas com mouse; o CSS liga o efeito no :hover)
let quadro = 0;
document.addEventListener('pointermove', e => {
    const card = e.target.closest && e.target.closest('.card');
    if (!card || e.pointerType !== 'mouse') return;
    cancelAnimationFrame(quadro);
    quadro = requestAnimationFrame(() => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        card.style.setProperty('--mx', x * 100 + '%');
        card.style.setProperty('--my', y * 100 + '%');
        card.style.setProperty('--rx', (0.5 - y) * 8 + 'deg');
        card.style.setProperty('--ry', (x - 0.5) * 8 + 'deg');
    });
});

// Avisa o resto da página que o carrinho mudou (a animação abaixo e o Berninho escutam)
function avisarCarrinho(tipo, item, origem) {
    document.dispatchEvent(new CustomEvent('carrinho', { detail: { tipo, item, origem } }));
}

// A foto do item voa até o cabeçalho do carrinho, que dá uma pulsada
document.addEventListener('carrinho', e => {
    const { tipo, origem } = e.detail;
    const alvo = document.querySelector('#floating-cart .fc-header');
    if (tipo !== 'add' || !origem || !alvo || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const a = origem.getBoundingClientRect(), b = alvo.getBoundingClientRect();
    if (!a.width) return;
    const voo = document.createElement('img');
    voo.src = origem.currentSrc || origem.src;
    voo.alt = '';
    voo.setAttribute('aria-hidden', 'true');
    voo.className = 'voo-carrinho';
    Object.assign(voo.style, { left: a.left + 'px', top: a.top + 'px', width: a.width + 'px', height: a.height + 'px' });
    document.body.append(voo);
    const dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2);
    voo.animate([
        { transform: 'translate(0, 0) scale(1)', opacity: 1 },
        { transform: `translate(${dx}px, ${dy}px) scale(.08)`, opacity: .4 }
    ], { duration: 650, easing: 'cubic-bezier(.5, 0, .8, .4)' }).onfinish = () => {
        voo.remove();
        alvo.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.07)', filter: 'brightness(1.6)' }, { transform: 'scale(1)' }], 350);
    };
});

// Aviso rápido no topo da tela (leitores de tela leem por causa do role="status")
function mostrarAviso(texto) {
    const el = document.createElement('div');
    el.className = 'aviso-loja';
    el.setAttribute('role', 'status');
    el.textContent = texto;
    document.body.append(el);
    setTimeout(() => { el.classList.add('saindo'); setTimeout(() => el.remove(), 400); }, 2800);
}
