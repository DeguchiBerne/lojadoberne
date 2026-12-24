// Tela de abertura: roda uma vez por sessão (o <head> do index.html liga a classe "abrindo"). Qualquer clique, Esc ou "Pular" encerra.
(function () {
    const html = document.documentElement;
    if (!html.classList.contains('abrindo')) return;
    try { sessionStorage.setItem('abriu', '1'); } catch (e) { /* sem armazenamento: abre de novo na próxima visita */ }

    let tema = 'win98';
    try { const t = localStorage.getItem('berne_theme'); if (t === 'theme-neon') tema = 'neon'; else if (t === 'theme-locadora') tema = 'locadora'; } catch (e) { /* usa o padrão */ }

    const tela = document.createElement('div');
    tela.className = 'abertura abertura-' + tema;
    tela.setAttribute('role', 'dialog');
    tela.setAttribute('aria-modal', 'true');
    tela.setAttribute('aria-label', 'Abrindo a Loja do Berne');
    tela.innerHTML = `
        <div class="abertura-janela">
            <div class="abertura-titulo">${{ neon: '*** INICIANDO ***', locadora: '▶ PLAY' }[tema] || 'Iniciando Loja do Berne'}</div>
            <div class="abertura-corpo">
                <img src="berninho-vendedor.webp" alt="">
                <h1>LOJA DO BERNE</h1>
                <div class="abertura-linhas" aria-live="polite"></div>
                <div class="abertura-barra" role="progressbar" aria-label="Carregando" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><i></i></div>
                <button type="button" class="abertura-pular">Pular</button>
            </div>
        </div>`;
    document.body.append(tela);

    // Esconde o resto da página de teclado e leitor de tela enquanto a abertura está de pé
    const fundo = [...document.body.children].filter(e => e !== tela && e.tagName !== 'SCRIPT' && !e.inert);
    fundo.forEach(e => { e.inert = true; });
    const pular = tela.querySelector('.abertura-pular');
    pular.focus();

    const linhas = tela.querySelector('.abertura-linhas'), barra = tela.querySelector('.abertura-barra');
    const passos = ['Verificando as prateleiras... OK', 'Espanando as relíquias... OK', 'Acordando o Berninho... OK'];
    let n = 0, fim = false;
    const andar = setInterval(() => {
        n++;
        if (n <= passos.length) { const p = document.createElement('p'); p.textContent = passos[n - 1]; linhas.append(p); }
        const pct = Math.min(100, Math.round(n / (passos.length + 1) * 100));
        barra.firstElementChild.style.width = pct + '%';
        barra.setAttribute('aria-valuenow', pct);
        if (n > passos.length) encerrar();
    }, 550);

    function encerrar() {
        if (fim) return;
        fim = true;
        clearInterval(andar);
        html.classList.remove('abrindo');
        fundo.forEach(e => { e.inert = false; });
        tela.classList.add('saindo');
        setTimeout(() => tela.remove(), 450);
    }
    tela.addEventListener('click', encerrar);
    document.addEventListener('keydown', e => { if (e.key === 'Escape') encerrar(); });
})();
