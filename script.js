document.addEventListener("DOMContentLoaded", () => {
    // 1. Variáveis Globais e Elementos
    const carrinhoElemento = document.getElementById('contador-carrinho');
    const botoesAdicionar = document.querySelectorAll('.btn-adicionar-carrinho');
    const listaCarrinhoElemento = document.getElementById('lista-carrinho');
    const subtotalElemento = document.getElementById('subtotal-carrinho');
    const totalGeralElemento = document.getElementById('total-geral');
    const carrinhoVazioElemento = document.getElementById('carrinho-vazio');

    // Inicializa o carrinho com dados do LocalStorage ou array vazio
    let carrinho = JSON.parse(localStorage.getItem('carrinhoCarlaModas')) || [];
    
    // Função utilitária para formatar moeda
    const formatarMoeda = (valor) => valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });


    // ===========================================
    // FUNÇÕES DE EXIBIÇÃO E CÁLCULO (carrinho.html)
    // ===========================================

    function exibirCarrinho() {
        // 1. Atualiza o contador de itens em ambas as páginas
        if (carrinhoElemento) {
            carrinhoElemento.textContent = `🛒 Carrinho (${carrinho.length})`;
        }

        // Se não estamos na página carrinho.html, terminamos a função aqui.
        if (!listaCarrinhoElemento) return; 

        // 2. Limpa e reinicializa a exibição (apenas se estivermos no carrinho.html)
        listaCarrinhoElemento.innerHTML = ''; 
        let subtotal = 0;

        if (carrinho.length === 0) {
            carrinhoVazioElemento.style.display = 'block'; // Mostra a mensagem de vazio
            subtotalElemento.textContent = formatarMoeda(0);
            totalGeralElemento.textContent = formatarMoeda(0);
            return;
        }

        carrinhoVazioElemento.style.display = 'none'; // Esconde a mensagem de vazio

        // 3. Renderiza cada item
        carrinho.forEach(produto => {
            const itemElemento = document.createElement('div');
            itemElemento.classList.add('carrinho-item');
            
            const itemSubtotal = produto.preco * produto.quantidade;
            subtotal += itemSubtotal;

            // OBS: O caminho da imagem é construído com base no nome do produto.
            const nomeArquivoImagem = produto.nome.toLowerCase().replace(/\s/g, '-');

            itemElemento.innerHTML = `
                <img src="img/${nomeArquivoImagem}.png" alt="${produto.nome}" class="carrinho-item-imagem">
                <div class="carrinho-item-info">
                    <div class="carrinho-item-nome">${produto.nome}</div>
                    <div class="carrinho-item-preco">${formatarMoeda(produto.preco)} x ${produto.quantidade}</div>
                </div>
                <div class="carrinho-item-subtotal">${formatarMoeda(itemSubtotal)}</div>
                <button class="btn-remover" data-id="${produto.id}">X</button>
            `;
            listaCarrinhoElemento.appendChild(itemElemento);
        });
        
        // 4. Atualiza os totais no resumo
        subtotalElemento.textContent = formatarMoeda(subtotal);
        totalGeralElemento.textContent = formatarMoeda(subtotal);
        
        // 5. Associa a função de remoção aos novos botões "X"
        document.querySelectorAll('.btn-remover').forEach(botao => {
            botao.addEventListener('click', (e) => {
                const produtoId = parseInt(e.target.dataset.id);
                removerItem(produtoId);
            });
        });
    }

    // ===========================================
    // FUNÇÃO DE REMOÇÃO (NOVIDADE CRUCIAL)
    // ===========================================
    function removerItem(id) {
        // Filtra o array, mantendo apenas os produtos cujo ID é diferente do ID a ser removido
        carrinho = carrinho.filter(produto => produto.id !== id);
        
        // Salva, recalcula e reexibe o carrinho
        atualizarCarrinho();
    }


    // ===========================================
    // FUNÇÕES DE GESTÃO DO CARRINHO (Comum a ambas as páginas)
    // ===========================================

    // Função para salvar o carrinho e atualizar a interface
    function atualizarCarrinho() {
        // Salva os dados no armazenamento local
        localStorage.setItem('carrinhoCarlaModas', JSON.stringify(carrinho));

        // Chama a função de exibição para atualizar o contador e a lista
        exibirCarrinho(); 
    }

    // Função principal de adição de produto (home.html)
    function adicionarAoCarrinho(evento) {
        evento.preventDefault(); 
        
        const cardProduto = evento.target.closest('.produto-card');
        const produto = {
            id: Date.now(), // ID único baseado no timestamp
            nome: cardProduto.dataset.nome,
            preco: parseFloat(cardProduto.dataset.preco),
            quantidade: 1,
        };

        carrinho.push(produto);
        atualizarCarrinho();

        // Feedback visual (simples toast/notificação)
        const feedback = document.createElement('div');
        feedback.textContent = `${produto.nome} adicionado! Total: ${carrinho.length}`;
        feedback.style.cssText = 'position: fixed; bottom: 20px; right: 20px; background-color: #C66; color: white; padding: 10px 15px; border-radius: 5px; z-index: 1000; transition: opacity 0.5s;';
        document.body.appendChild(feedback);

        setTimeout(() => {
            feedback.style.opacity = '0';
            setTimeout(() => feedback.remove(), 500);
        }, 2000);
    }

    // Associa a função de clique a todos os botões de adição (se existirem na página)
    if (botoesAdicionar.length > 0) { 
        botoesAdicionar.forEach(botao => {
            botao.addEventListener('click', adicionarAoCarrinho);
        });
    }
    
    // Carrega o estado inicial do carrinho
    atualizarCarrinho();
});







