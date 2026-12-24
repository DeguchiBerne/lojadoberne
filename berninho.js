// Berninho vendedor: o ajudante no canto da tela. Para mudar o que ele diz, edite FALAS.
// Usa allProducts, cart, openModal e toggleCartMinimize do index.html.
const FALAS = {
    ola: 'Olá! Eu sou o Berninho, o vendedor daqui. Quer uma ajuda para achar alguma relíquia?',
    menu: 'Pois não! Em que posso ajudar?',
    comoComprar: 'É simples: clique em "Adicionar ao Carrinho" nos itens que quiser. No carrinho, o botão verde envia a lista pelo WhatsApp e a gente combina o resto!',
    carrinhoVazio: 'Seu carrinho está vazio por enquanto. Que tal dar uma olhada nas categorias?',
    fatos: [
        'O Game Boy foi lançado em 1989 e vinha com o jogo Tetris.',
        'O Walkman, da Sony, é de 1979. Foi o pai de todos os tocadores de música portáteis!',
        'O Superman estreou em 1938, na revista Action Comics nº 1.',
        'A primeira revista da Mônica chegou às bancas em 1970.',
        'O Tamagotchi foi lançado em 1996 e virou febre no mundo todo.'
    ]
};

(function iniciarBerninho() {
    const lembrar = (chave, valor) => { try { localStorage.setItem(chave, valor); } catch (e) { /* sem espaço: só não lembra */ } };
    const semMovimento = matchMedia('(prefers-reduced-motion: reduce)');

    const raiz = document.createElement('aside');
    raiz.className = 'berninho';
    raiz.setAttribute('aria-label', 'Berninho, o vendedor');
    raiz.innerHTML = `
        <div class="berninho-balao" hidden>
            <button type="button" class="berninho-fechar" aria-label="Fechar o balão">✕</button>
            <p role="status"></p>
            <div class="berninho-opcoes"></div>
        </div>
        <button type="button" class="berninho-corpo" aria-expanded="false"><img src="berninho-vendedor.webp" alt="" width="108" height="170"></button>`;
    document.body.append(raiz);
    const balao = raiz.querySelector('.berninho-balao'), texto = raiz.querySelector('p');
    const opcoes = raiz.querySelector('.berninho-opcoes'), corpo = raiz.querySelector('.berninho-corpo');
    const escondido = () => raiz.classList.contains('berninho-escondido');

    // botoes: [[rótulo, ação], ...]
    function falar(mensagem, botoes = []) {
        const tinhaFoco = opcoes.contains(document.activeElement);
        texto.textContent = mensagem;
        opcoes.replaceChildren(...botoes.map(([rotulo, acao]) => {
            const b = document.createElement('button');
            b.type = 'button';
            b.className = 'btn-retro';
            b.textContent = rotulo;
            b.addEventListener('click', acao);
            return b;
        }));
        balao.hidden = false;
        corpo.setAttribute('aria-expanded', 'true');
        raiz.classList.remove('berninho-falando');
        void raiz.offsetWidth; // reinicia a animação
        raiz.classList.add('berninho-falando');
        if (tinhaFoco) (opcoes.querySelector('button') || corpo).focus({ preventScroll: true });
    }
    function calar() {
        const tinhaFoco = balao.contains(document.activeElement);
        balao.hidden = true;
        corpo.setAttribute('aria-expanded', 'false');
        raiz.classList.remove('berninho-falando');
        if (tinhaFoco) corpo.focus({ preventScroll: true });
    }

    const VOLTAR = ['Outra ajuda', () => menu()];
    function mostrar(alvo, mensagem) {
        falar(mensagem, [VOLTAR]);
        if (!alvo) return;
        alvo.scrollIntoView({ block: 'center', behavior: semMovimento.matches ? 'auto' : 'smooth' });
        alvo.classList.add('berninho-alvo');
        setTimeout(() => alvo.classList.remove('berninho-alvo'), 4000);
    }

    let contados = [];
    function curiosidade() {
        const categorias = new Set(allProducts.map(i => i.categoria || 'Geral')).size;
        const todos = [...FALAS.fatos];
        if (allProducts.length) todos.push(`Tenho ${allProducts.length} itens na loja, espalhados em ${categorias} categorias.`);
        let novos = todos.filter(f => !contados.includes(f));
        if (!novos.length) { contados = []; novos = todos; }
        const fato = novos[Math.floor(Math.random() * novos.length)];
        contados.push(fato);
        falar(fato, [['Conte outra', curiosidade], VOLTAR]);
    }

    function surpreender() {
        if (!allProducts.length) return falar('Ainda estou arrumando as prateleiras. Tente de novo em instantes!', [VOLTAR]);
        const item = allProducts[Math.floor(Math.random() * allProducts.length)];
        falar(`Que tal "${item.nome}"? Separei esse para você.`, [['Ver o item', () => { calar(); openModal(item); }], ['Outro', surpreender], VOLTAR]);
    }

    function verCarrinho() {
        if (!cart.length) return falar(FALAS.carrinhoVazio, [VOLTAR]);
        if (isCartMinimized) toggleCartMinimize();
        mostrar(document.getElementById('floating-cart'), `Você tem ${cart.length} item(ns) no carrinho. Quando estiver pronto, é só tocar no botão verde!`);
    }

    function menu() {
        falar(FALAS.menu, [
            ['Como compro?', () => mostrar(document.getElementById('floating-cart'), FALAS.comoComprar)],
            ['Como busco?', () => mostrar(document.getElementById('busca-input'), 'Digite o nome, a categoria ou uma palavra da descrição. Pode escrever sem acento! Logo abaixo dá para filtrar por preço.')],
            ['Quais categorias?', () => mostrar(document.getElementById('category-guide'), 'Toque em uma categoria para ver só aquele tipo de item. Dá para marcar mais de uma!')],
            ['Me surpreenda', surpreender],
            ['Ver meu carrinho', verCarrinho],
            ['Conte uma curiosidade', curiosidade],
            ['Esconder o Berninho', esconder]
        ]);
    }

    function pintarCorpo() {
        corpo.setAttribute('aria-label', escondido() ? 'Chamar o Berninho' : 'Berninho: pedir ajuda');
        corpo.title = corpo.getAttribute('aria-label');
    }
    function esconder() {
        calar();
        raiz.classList.add('berninho-escondido');
        lembrar('berninhoEscondido', '1');
        pintarCorpo();
    }

    corpo.addEventListener('click', () => {
        if (escondido()) {
            raiz.classList.remove('berninho-escondido');
            lembrar('berninhoEscondido', '');
            pintarCorpo();
            menu();
        } else if (balao.hidden) menu(); else calar();
    });
    raiz.querySelector('.berninho-fechar').addEventListener('click', calar);
    raiz.addEventListener('keydown', e => { if (e.key === 'Escape' && !balao.hidden) calar(); });

    // Comenta o carrinho, uma vez por sessão cada fala, sem interromper conversa nem modal aberto
    function reagir(chave, msg) {
        if (escondido() || !balao.hidden || document.getElementById('product-modal').style.display === 'flex') return;
        try { if (sessionStorage.getItem('bn_' + chave)) return; sessionStorage.setItem('bn_' + chave, '1'); } catch (e) { /* sem armazenamento: comenta sempre */ }
        setTimeout(() => { // espera a foto chegar ao carrinho
            falar(msg, [['Ver carrinho', verCarrinho], ['Ok', calar]]);
            setTimeout(() => { if (texto.textContent === msg) calar(); }, 7000);
        }, 700);
    }
    document.addEventListener('carrinho', e => {
        const { tipo } = e.detail;
        if (tipo === 'add' && cart.length === 1) reagir('primeiro', 'Boa escolha! Seu primeiro item já está no carrinho.');
        else if (tipo === 'add' && cart.length === 3) reagir('tres', 'Já são 3 itens! Quando quiser fechar, é só tocar no botão verde do carrinho.');
        else if (tipo === 'remove' && cart.length === 0) reagir('vazio', 'Carrinho vazio de novo. Sem problema, a vitrine continua aqui!');
    });

    let visto = '';
    try { visto = localStorage.getItem('berninhoVisto'); if (localStorage.getItem('berninhoEscondido')) raiz.classList.add('berninho-escondido'); } catch (e) { /* sem armazenamento: trata como primeira visita */ }
    pintarCorpo();
    // Só puxa conversa sozinho na primeira visita; depois espera ser chamado
    setTimeout(() => {
        if (visto || escondido() || !balao.hidden || document.getElementById('product-modal').style.display === 'flex') return;
        lembrar('berninhoVisto', '1');
        falar(FALAS.ola, [['Quero ajuda', menu], ['Agora não', calar]]);
    }, 3400);
})();
