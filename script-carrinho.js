// --- CONFIGURAÇÃO ---
const LS_KEY = 'carlaModasCarrinho';
// ⚠️ SUBSTITUA PELO SEU NÚMERO DE WHATSAPP AQUI (Ex: "5511987654321")
const SEU_NUMERO_WHATSAPP = "SEU_NUMERO_WHATSAPP"; 

// --- REGRAS DE FRETE ---
const CUSTO_FIXO_FRETE = 10.00;     // R$ 10,00 fixo
const LIMITE_FRETE_GRATIS = 100.00; // Frete grátis a partir de R$ 100,00

// --- ELEMENTOS GLOBAIS ---
const contadorCarrinhoEl = document.getElementById('contador-carrinho');
const modalEl = document.getElementById('carrinho-modal');
const listaModalEl = document.getElementById('lista-carrinho-modal');

// Elementos do modal (Subtotal, Frete e Total Final)
const subtotalModalEl = document.getElementById('valor-subtotal-modal');
const freteModalEl = document.getElementById('valor-frete-modal');
const totalFinalModalEl = document.getElementById('valor-total-final-modal');
const btnFinalizarModal = document.getElementById('btn-finalizar-whatsapp');

// --- FUNÇÕES BÁSICAS DE GERENCIAMENTO ---

/** Carrega o carrinho do Local Storage. */
function carregarCarrinho() {
    const carrinhoJson = localStorage.getItem(LS_KEY);
    return carrinhoJson ? JSON.parse(carrinhoJson) : [];
}

/** Salva o carrinho no Local Storage. */
function salvarCarrinho(carrinho) {
    localStorage.setItem(LS_KEY, JSON.stringify(carrinho));
}

/** Atualiza o texto do contador no cabeçalho. */
function atualizarContador(carrinho) {
    const totalItens = carrinho.reduce((total, item) => total + item.quantidade, 0);
    if (contadorCarrinhoEl) {
        contadorCarrinhoEl.textContent = `🛒 Carrinho (${totalItens})`;
    }
}

/** Formata um número para a moeda brasileira R$ 10,00 */
function formatarMoeda(valor) {
    return `R$ ${valor.toFixed(2).replace('.', ',')}`;
}


// --- FUNÇÕES DE AÇÃO (ADICIONAR/REMOVER) ---

/** Adiciona um produto ao carrinho e aplica animação visual. */
function adicionarAoCarrinho(nome, preco, imagemUrl, cardElement) {
    const carrinho = carregarCarrinho();
    const precoFloat = parseFloat(preco);

    const itemExistente = carrinho.find(item => item.nome === nome);

    if (itemExistente) {
        itemExistente.quantidade += 1;
    } else {
        carrinho.push({ nome, preco: precoFloat, quantidade: 1, imagemUrl }); 
    }

    salvarCarrinho(carrinho);
    atualizarContador(carregarCarrinho());
    
    // Feedback visual (animação/destaque)
    if (cardElement) {
        cardElement.classList.add('produto-adicionado');
        setTimeout(() => {
            cardElement.classList.remove('produto-adicionado');
        }, 500); 
    }
}

/** Remove uma unidade de um produto ou o remove totalmente se a quantidade for 1. */
function removerItemDoCarrinho(nomeProduto) {
    let carrinho = carregarCarrinho();
    
    const index = carrinho.findIndex(item => item.nome === nomeProduto);

    if (index !== -1) {
        if (carrinho[index].quantidade > 1) {
            carrinho[index].quantidade -= 1;
        } else {
            carrinho.splice(index, 1);
        }
    }
    
    salvarCarrinho(carrinho);
    atualizarContador(carrinho);
    renderizarModalCarrinho(); 
}


// --- FUNÇÕES DA PÁGINA INICIAL (index.html) ---

/** Lógica para filtrar a exibição dos produtos com base na Categoria. */
function configurarFiltroCategoria() {
    const selectFiltro = document.getElementById('filtroCategoria');
    if (!selectFiltro) return;

    const cardsProdutos = document.querySelectorAll('.produto-card');

    selectFiltro.addEventListener('change', (evento) => {
        const categoriaSelecionada = evento.target.value;

        cardsProdutos.forEach(card => {
            const categoriaProduto = card.getAttribute('data-categoria');

            if (categoriaSelecionada === 'todos' || categoriaProduto === categoriaSelecionada) {
                card.style.display = 'flex'; 
            } else {
                card.style.display = 'none'; 
            }
        });
    });
}


// --- LÓGICA DO MODAL (Com Lixeira e FRETE) ---

/** Renderiza o conteúdo do carrinho DENTRO do modal. */
function renderizarModalCarrinho() {
    const carrinho = carregarCarrinho();
    listaModalEl.innerHTML = ''; 
    let totalGeral = 0; // Este é o subtotal dos produtos
    
    if (carrinho.length === 0) {
        listaModalEl.innerHTML = '<p style="text-align: center; color: #888; margin-top: 20px;">Seu carrinho está vazio!</p>';
        
        subtotalModalEl.textContent = formatarMoeda(0);
        freteModalEl.textContent = formatarMoeda(0);
        totalFinalModalEl.textContent = formatarMoeda(0);
        
        btnFinalizarModal.disabled = true;
        btnFinalizarModal.innerHTML = 'Carrinho Vazio';
        return;
    }

    carrinho.forEach(item => {
        const subtotal = item.preco * item.quantidade;
        totalGeral += subtotal; // Soma o subtotal dos produtos

        const itemHTML = `
            <div class="item-carrinho" data-nome="${item.nome}">
                <img src="${item.imagemUrl}" alt="${item.nome}" class="item-carrinho-img">
                <div class="item-carrinho-info">
                    ${item.nome} (x${item.quantidade})
                </div>
                <span class="item-carrinho-preco">${formatarMoeda(subtotal)}</span>
                <button data-nome="${item.nome}" class="btn-remover-modal" title="Remover 1 unidade">
                    <i class="fas fa-trash-alt"></i>
                </button>
            </div>
        `;
        listaModalEl.innerHTML += itemHTML;
    });

    // --- CÁLCULO DO FRETE ---
    let frete = 0;
    if (totalGeral < LIMITE_FRETE_GRATIS) {
        frete = CUSTO_FIXO_FRETE;
    }
    const totalFinal = totalGeral + frete;
    
    const freteFormatado = frete === 0 ? 'GRÁTIS' : formatarMoeda(frete);

    // --- ATUALIZAÇÃO DO MODAL ---
    subtotalModalEl.textContent = formatarMoeda(totalGeral);
    freteModalEl.textContent = freteFormatado;
    totalFinalModalEl.textContent = formatarMoeda(totalFinal);

    btnFinalizarModal.disabled = false;
    btnFinalizarModal.innerHTML = '<i class="fab fa-whatsapp"></i> Finalizar Pedido';

    // Configura os botões de remoção recém-criados
    document.querySelectorAll('.btn-remover-modal').forEach(botao => {
        botao.addEventListener('click', (e) => {
            const nomeProduto = e.currentTarget.getAttribute('data-nome');
            removerItemDoCarrinho(nomeProduto);
        });
    });
}


/** Abre o modal e configura a finalização via WhatsApp. */
function abrirModalCarrinho() {
    renderizarModalCarrinho();
    modalEl.style.display = 'block';

    btnFinalizarModal.removeEventListener('click', enviarPedidoWhatsApp); 
    btnFinalizarModal.addEventListener('click', enviarPedidoWhatsApp);
}

/** Fecha o modal. */
function fecharModalCarrinho() {
    modalEl.style.display = 'none';
}


// --- FUNÇÃO DE WHATSAPP FINAL (Incluindo Frete, SEM FORMULÁRIO) ---
function enviarPedidoWhatsApp() {
    const carrinho = carregarCarrinho();
    
    if (carrinho.length === 0) return; 

    let totalGeral = 0;
    // Removida a lógica de captura dos campos do formulário (nome, rua, etc.)
    let mensagemWhatsapp = "Olá, Carla Modas! Gostaria de fazer o seguinte pedido:\n\n";

    carrinho.forEach(item => {
        const subtotal = item.preco * item.quantidade;
        totalGeral += subtotal;
        mensagemWhatsapp += `* ${item.nome} (x${item.quantidade}) - ${formatarMoeda(subtotal)}\n`;
    });
    
    // CÁLCULO DO FRETE
    const frete = (totalGeral < LIMITE_FRETE_GRATIS) ? CUSTO_FIXO_FRETE : 0;
    const totalFinal = totalGeral + frete;
    const freteFormatado = frete === 0 ? 'GRÁTIS' : formatarMoeda(frete);
    
    // ADICIONA FRETE E TOTAL FINAL À MENSAGEM
    mensagemWhatsapp += `\n--- RESUMO DO PEDIDO ---\n`;
    mensagemWhatsapp += `Subtotal dos Produtos: ${formatarMoeda(totalGeral)}\n`;
    mensagemWhatsapp += `Frete: ${freteFormatado}\n`;
    mensagemWhatsapp += `*TOTAL A PAGAR: ${formatarMoeda(totalFinal)}*`;
    mensagemWhatsapp += "\n\nPor favor, confirme o endereço de entrega, opções de pagamento e o valor total. Obrigado(a)!";

    const mensagemCodificada = encodeURIComponent(mensagemWhatsapp);
    const linkWhatsapp = `https://wa.me/${SEU_NUMERO_WHATSAPP}?text=${mensagemCodificada}`;
    
    window.open(linkWhatsapp, '_blank'); 
    fecharModalCarrinho();
}


// --- INICIALIZAÇÃO DA APLICAÇÃO ---

function init() {
    atualizarContador(carregarCarrinho());
    configurarFiltroCategoria(); 

    const btnFinalizar = document.getElementById('btn-finalizar-index');
    if (btnFinalizar) {
        btnFinalizar.addEventListener('click', abrirModalCarrinho);
    }
    
    if (contadorCarrinhoEl) {
        contadorCarrinhoEl.style.cursor = 'pointer'; 
        contadorCarrinhoEl.addEventListener('click', abrirModalCarrinho);
    }
    
    const fecharBtn = document.querySelector('.fechar-modal');
    if (fecharBtn) {
        fecharBtn.addEventListener('click', fecharModalCarrinho);
    }

    window.addEventListener('click', (event) => {
        if (event.target === modalEl) {
            fecharModalCarrinho();
        }
    });

    // Esta é a parte CRÍTICA que garante que os produtos sejam adicionados:
    const botoesComprar = document.querySelectorAll('.btn-adicionar-carrinho');
        
    botoesComprar.forEach(botao => {
        botao.addEventListener('click', (evento) => {
            const card = evento.target.closest('.produto-card');
            
            const nomeProduto = card.getAttribute('data-nome');
            const precoProduto = card.getAttribute('data-preco');
            const imagemUrl = card.getAttribute('data-imagem');
            
            if (nomeProduto && precoProduto && imagemUrl) {
                adicionarAoCarrinho(nomeProduto, precoProduto, imagemUrl, card);
            }
        });
    });
}

document.addEventListener('DOMContentLoaded', init);