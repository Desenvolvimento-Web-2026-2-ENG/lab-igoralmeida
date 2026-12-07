import { ItemCompra, ControleOrcamento } from "./models.js";
import { ComprasApi } from "./api.js";
import { carregarItens, salvarItens } from "./storage.js";

// Instâncias de domínio e API
// Para usar json-server local, altere a URL para "http://localhost:3000/itens"
const orcamento = new ControleOrcamento(100, 150, 10);
const api = new ComprasApi("https://jsonplaceholder.typicode.com/posts");

// Estado local da aplicação
let itens = [];

// Referências do DOM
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

// Renderização segura do DOM (sem innerHTML)
function atualizarTela() {
  listaEl.textContent = "";

  for (const item of itens) {
    const li = document.createElement("li");
    li.textContent = item.formatarTexto();
    listaEl.appendChild(li);
  }

  const {
    quantidadeItens,
    total,
    saldo,
    estourado,
    valorComDesconto
  } = orcamento.calcularResumo(itens);

  qtdItensEl.textContent = quantidadeItens;
  totalEl.textContent = `R$ ${total.toFixed(2)}`;
  saldoEl.textContent = `R$ ${saldo.toFixed(2)}`;

  if (estourado) {
    statusEl.textContent = "Orçamento estourado!";
    statusEl.classList.add("alerta");
  } else {
    statusEl.textContent = "Dentro do orçamento";
    statusEl.classList.remove("alerta");
  }

  if (valorComDesconto !== null) {
    descontoEl.textContent = `Desconto de ${orcamento.percentualDesconto}% aplicado! Valor final: R$ ${valorComDesconto.toFixed(2)}`;
  } else {
    descontoEl.textContent = "";
  }
}

// Carregamento inicial assíncrono com fallback offline via storage.js
async function carregarLista() {
  mensagemEl.textContent = "Carregando lista...";

  try {
    const dados = await api.listar(5);
    itens = dados.map((dado) => new ItemCompra(dado));
    salvarItens(itens);

    mensagemEl.textContent =
      itens.length === 0 ? "Nenhum item na lista." : "";
  } catch (erro) {
    const dadosLocais = carregarItens();
    const erroHttp = erro.message.includes("HTTP");

    if (dadosLocais.length > 0 && !erroHttp) {
      itens = dadosLocais.map((dado) => new ItemCompra(dado));
      mensagemEl.textContent = "Modo offline: exibindo dados salvos localmente.";
    } else if (dadosLocais.length > 0) {
      itens = dadosLocais.map((dado) => new ItemCompra(dado));
      mensagemEl.textContent = `${erro.message} — exibindo dados salvos localmente.`;
    } else {
      itens = [];
      mensagemEl.textContent = erro.message || "Erro ao carregar lista.";
    }
  } finally {
    atualizarTela();
  }
}

// Cadastro assíncrono e remoções imutáveis
function eventListeners() {
  btnAdicionar.addEventListener("click", async () => {
    const nome = inputNome.value.trim();
    const preco = Number(inputPreco.value);
    const quantidade = Number(inputQuantidade.value);
    const categoriaValor = inputCategoria.value.trim();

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

    if (Number.isNaN(quantidade) || quantidade < 1) {
      mensagemEl.textContent = "Informe uma quantidade válida (mínimo 1).";
      inputQuantidade.focus();
      return;
    }

    const payload = {
      nome,
      preco,
      quantidade,
      detalhes: categoriaValor ? { categoria: categoriaValor } : null
    };

    mensagemEl.textContent = "Salvando item...";
    btnAdicionar.disabled = true;

    try {
      const itemCriado = await api.criar(payload);

      // Atualização imutável com Spread (...)
      itens = [...itens, new ItemCompra(itemCriado)];
      salvarItens(itens);

      mensagemEl.textContent = "";
      inputNome.value = "";
      inputPreco.value = "";
      inputQuantidade.value = "1";
      inputCategoria.value = "";
      inputNome.focus();

      atualizarTela();
    } catch (erro) {
      mensagemEl.textContent =
        erro.message || "Erro ao salvar item. Verifique sua conexão.";
    } finally {
      btnAdicionar.disabled = false;
    }
  });

  btnDesfazer.addEventListener("click", () => {
    if (itens.length === 0) {
      return;
    }

    // Remoção imutável com .slice(0, -1)
    itens = itens.slice(0, -1);
    salvarItens(itens);
    mensagemEl.textContent =
      itens.length === 0 ? "Nenhum item na lista." : "";
    atualizarTela();
  });

  btnLimpar.addEventListener("click", () => {
    itens = [];
    salvarItens(itens);
    mensagemEl.textContent = "Nenhum item na lista.";
    atualizarTela();
  });
}

eventListeners();
carregarLista();
