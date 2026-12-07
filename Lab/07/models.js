export class ItemCompra {
  constructor({ id, nome, title, preco, quantidade, detalhes, categoria } = {}) {
    this.id = id ?? Date.now();
    this.nome = nome ?? title ?? "Item sem nome";
    this.preco = Number(preco ?? 10);
    this.quantidade = Number(quantidade ?? 1);
    this.categoria = detalhes?.categoria ?? categoria ?? "Geral";
  }

  calcularSubtotal() {
    return this.preco * this.quantidade;
  }

  formatarTexto() {
    return `${this.nome} (${this.categoria}) — ${this.quantidade}x R$ ${this.preco.toFixed(2)} = R$ ${this.calcularSubtotal().toFixed(2)}`;
  }

  toJSON() {
    return {
      id: this.id,
      nome: this.nome,
      preco: this.preco,
      quantidade: this.quantidade,
      detalhes: {
        categoria: this.categoria
      }
    };
  }
}

export class ControleOrcamento {
  constructor(limite = 100, limiteDesconto = 150, percentualDesconto = 10) {
    this.limite = Number(limite);
    this.limiteDesconto = Number(limiteDesconto);
    this.percentualDesconto = Number(percentualDesconto);
  }

  calcularResumo(itens = []) {
    const total = itens.reduce(
      (acumulador, item) => acumulador + item.calcularSubtotal(),
      0
    );
    const saldo = this.limite - total;
    const estourado = total > this.limite;
    const valorComDesconto =
      total > this.limiteDesconto
        ? total * (1 - this.percentualDesconto / 100)
        : null;

    return {
      quantidadeItens: itens.length,
      total,
      saldo,
      estourado,
      valorComDesconto
    };
  }
}
