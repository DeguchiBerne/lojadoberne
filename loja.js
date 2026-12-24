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
