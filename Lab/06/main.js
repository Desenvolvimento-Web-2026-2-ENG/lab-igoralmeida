import { ItemCompra, ControleOrcamento } from './models.js';

// 1. Chave centralizada para o localStorage
const CHAVE_STORAGE = "lista_compras_itens";

// 2. Leitura, desserialização e reconstrução das instâncias de ItemCompra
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

    return dadosConvertidos
      .filter(
        (item) =>
          item &&
          typeof item === "object" &&
          typeof item.nome === "string" &&
          item.nome.trim() !== "" &&
          !Number.isNaN(Number(item.preco)) &&
          Number(item.preco) > 0 &&
          !Number.isNaN(Number(item.quantidade)) &&
          Number(item.quantidade) > 0
      )
      .map(
        (item) =>
          new ItemCompra(
            item.nome,
            item.preco,
            item.quantidade,
            item.categoria || "Geral",
            item.id || null
          )
      );
  } catch (erro) {
    console.error("Erro ao carregar itens do localStorage:", erro);
    return [];
  }
}

// 3. Serialização e escrita no localStorage
function salvarItens() {
  try {
    const dadosSerializados = JSON.stringify(controle.itens);
    localStorage.setItem(CHAVE_STORAGE, dadosSerializados);
  } catch (erro) {
    console.error("Erro ao salvar itens no localStorage:", erro);
  }
}

// 4. Estado inicial (Limite: 100, Desconto a partir de 150, 10%)
const controle = new ControleOrcamento(100, 150, 10);
controle.itens = carregarItens();

// Captura das referências do DOM
const inputNome = document.querySelector("#nome");
const inputPreco = document.querySelector("#preco");
const inputQuantidade = document.querySelector("#quantidade");
const inputCategoria = document.querySelector("#categoria");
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

// Renderização da lista usando os métodos das classes
function atualizarTela() {
  listaEl.innerHTML = "";

  for (const item of controle.itens) {
    const li = document.createElement("li");
    li.textContent = item.formatarTexto();
    listaEl.appendChild(li);
  }

  const resumo = controle.calcularResumo();

  // Atualização dos indicadores
  qtdItensEl.textContent = resumo.quantidadeItens;
  totalEl.textContent = "R$ " + resumo.totalFinal.toFixed(2);
  saldoEl.textContent = "R$ " + resumo.saldo.toFixed(2);

  // Regra orçamentária
  statusEl.textContent = resumo.status;
  if (resumo.estourou) {
    statusEl.classList.add("alerta");
  } else {
    statusEl.classList.remove("alerta");
  }

  // Exibição do desconto
  if (resumo.temDesconto) {
    descontoEl.textContent = `Desconto de ${controle.percentualDesconto}% aplicado! Valor final: R$ ${resumo.totalFinal.toFixed(2)}`;
  } else {
    descontoEl.textContent = "";
  }
}

// Leitura de entrada, validação e persistência
btnAdicionar.addEventListener("click", () => {
  const nome = inputNome.value.trim();
  const preco = Number(inputPreco.value);
  const quantidade = Number(inputQuantidade.value);
  const categoria = inputCategoria.value.trim() || "Geral";

  if (
    nome === "" ||
    preco <= 0 ||
    Number.isNaN(preco) ||
    quantidade <= 0 ||
    Number.isNaN(quantidade)
  ) {
    mensagemEl.textContent = "Informe nome válido, preço e quantidade maiores que zero.";
    return;
  }

  mensagemEl.textContent = "";

  const novoItem = new ItemCompra(nome, preco, quantidade, categoria);
  controle.adicionarItem(novoItem);
  salvarItens();

  inputNome.value = "";
  inputPreco.value = "";
  inputQuantidade.value = "1";
  inputCategoria.value = "Geral";
  inputNome.focus();

  atualizarTela();
});

// Desfazer último item e persistir alteração
btnDesfazer.addEventListener("click", () => {
  if (controle.itens.length > 0) {
    controle.itens.pop();
    salvarItens();
    mensagemEl.textContent = "";
    atualizarTela();
  }
});

// Reset de estado e persistência da lista vazia
btnLimpar.addEventListener("click", () => {
  controle.itens = [];
  salvarItens();
  mensagemEl.textContent = "";
  atualizarTela();
});

// Renderiza imediatamente os itens recuperados ao carregar a página
atualizarTela();
