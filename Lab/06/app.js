// 1. Chave de armazenamento e constantes de regras de negócio
const CHAVE_STORAGE = "lista_compras_itens";
const LIMITE_ORCAMENTO = 100;
const LIMITE_DESCONTO = 150;
const TAXA_DESCONTO = 0.10;

// 2. Função de leitura e desserialização
function carregarItens() {
  try {
    const dadosSalvos = localStorage.getItem(CHAVE_STORAGE);

    if (!dadosSalvos) {
      return [];
    }

    const dadosConvertidos = JSON.parse(dadosSalvos);

    if (!Array.isArray(dadosConvertidos)) {
      return [];
    }

    return dadosConvertidos;
  } catch (erro) {
    console.error("Erro ao carregar itens do localStorage:", erro);
    return [];
  }
}

// 3. Função de serialização e escrita
function salvarItens() {
  try {
    const dadosSerializados = JSON.stringify(itens);
    localStorage.setItem(CHAVE_STORAGE, dadosSerializados);
  } catch (erro) {
    console.error("Erro ao salvar itens no localStorage:", erro);
  }
}

// 4. Inicialização do estado com os itens recuperados
let itens = carregarItens();

// Referências do DOM
const inputNome = document.querySelector("#nome");
const inputPreco = document.querySelector("#preco");
const inputQuantidade = document.querySelector("#quantidade");
const btnAdicionar = document.querySelector("#btn-adicionar");
const btnDesfazer = document.querySelector("#btn-desfazer");
const btnLimpar = document.querySelector("#btn-limpar");

const mensagemEl = document.querySelector("#mensagem");
const qtdItensEl = document.querySelector("#qtd-itens");
const totalEl = document.querySelector("#total");
const saldoEl = document.querySelector("#saldo");
const descontoEl = document.querySelector("#desconto");
const statusEl = document.querySelector("#status-orcamento");
const listaEl = document.querySelector("#lista");

// Renderização da lista e atualização dos indicadores
function atualizarTela() {
  listaEl.innerHTML = "";

  let totalBruto = 0;

  for (const item of itens) {
    const subtotal = item.preco * item.quantidade;
    totalBruto += subtotal;

    const li = document.createElement("li");
    li.textContent = `${item.nome} (${item.quantidade}x) - R$ ${subtotal.toFixed(2)}`;
    listaEl.appendChild(li);
  }

  // Regra de desconto: 10% acima de R$ 150,00
  const temDesconto = totalBruto > LIMITE_DESCONTO;
  const valorDesconto = temDesconto ? totalBruto * TAXA_DESCONTO : 0;
  const totalFinal = totalBruto - valorDesconto;
  const saldo = LIMITE_ORCAMENTO - totalFinal;
  const estourou = totalFinal > LIMITE_ORCAMENTO;

  qtdItensEl.textContent = itens.length;
  totalEl.textContent = `R$ ${totalFinal.toFixed(2)}`;
  saldoEl.textContent = `R$ ${saldo.toFixed(2)}`;

  if (temDesconto) {
    descontoEl.textContent = `Desconto de 10% aplicado (-R$ ${valorDesconto.toFixed(2)})! Valor final: R$ ${totalFinal.toFixed(2)}`;
  } else {
    descontoEl.textContent = "";
  }

  if (estourou) {
    statusEl.textContent = "Orçamento estourado!";
    statusEl.classList.add("alerta");
  } else {
    statusEl.textContent = "Dentro do orçamento";
    statusEl.classList.remove("alerta");
  }
}

// Adicionar item com validação por guard clauses
btnAdicionar.addEventListener("click", () => {
  const nome = inputNome.value.trim();
  const preco = Number(inputPreco.value);
  const quantidade = Number(inputQuantidade.value);

  if (nome === "") {
    mensagemEl.textContent = "Informe o nome do item.";
    inputNome.focus();
    return;
  }

  if (Number.isNaN(preco) || preco <= 0) {
    mensagemEl.textContent = "Informe um preço válido maior que zero.";
    inputPreco.focus();
    return;
  }

  if (Number.isNaN(quantidade) || quantidade <= 0) {
    mensagemEl.textContent = "Informe uma quantidade válida maior que zero.";
    inputQuantidade.focus();
    return;
  }

  mensagemEl.textContent = "";

  itens.push({ nome, preco, quantidade });
  salvarItens();

  inputNome.value = "";
  inputPreco.value = "";
  inputQuantidade.value = "1";
  inputNome.focus();

  atualizarTela();
});

// Desfazer último item
btnDesfazer.addEventListener("click", () => {
  if (itens.length === 0) {
    return;
  }

  itens.pop();
  salvarItens();
  mensagemEl.textContent = "";
  atualizarTela();
});

// Limpar toda a lista
btnLimpar.addEventListener("click", () => {
  itens = [];
  salvarItens();
  mensagemEl.textContent = "";
  atualizarTela();
});

// Renderiza imediatamente os itens recuperados ao carregar a página
atualizarTela();
