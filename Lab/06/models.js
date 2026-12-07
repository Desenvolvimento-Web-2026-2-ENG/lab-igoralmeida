export class ItemCompra {
  constructor(nome, preco, quantidade = 1, categoria = "Geral", id = null) {
    // Aceita um 'id' existente (útil ao recarregar dados salvos do JSON) ou gera um novo
    this.id = id || crypto.randomUUID();
    this.nome = nome;
    this.preco = Number(preco);
    this.quantidade = Number(quantidade);
    this.categoria = categoria;
  }

  calcularSubtotal() {
    return this.preco * this.quantidade;
  }

  formatarTexto() {
    const subtotal = this.calcularSubtotal().toFixed(2);
    return `${this.nome} (${this.quantidade}x) [${this.categoria}] - R$ ${subtotal}`;
  }

  toJSON() {
    return {
      id: this.id,
      nome: this.nome,
      preco: this.preco,
      quantidade: this.quantidade,
      categoria: this.categoria,
      subtotal: this.calcularSubtotal()
    };
  }
}

export class ControleOrcamento {
  constructor(limite, limiteDesconto = 0, percentualDesconto = 0) {
    this.limite = Number(limite);
    this.limiteDesconto = Number(limiteDesconto);
    this.percentualDesconto = Number(percentualDesconto);
    this.itens = [];
  }

  adicionarItem(item) {
    this.itens.push(item);
  }

  calcularResumo() {
    // 1. Soma o subtotal bruto de todos os itens
    const totalBruto = this.itens.reduce((acumulador, item) => {
      return acumulador + item.calcularSubtotal();
    }, 0);

    // 2. Verifica se tem direito ao desconto
    const temDesconto = this.limiteDesconto > 0 && totalBruto >= this.limiteDesconto;
    const valorDesconto = temDesconto ? totalBruto * (this.percentualDesconto / 100) : 0;

    // 3. Calcula o total final e o saldo restante
    const totalFinal = totalBruto - valorDesconto;
    const saldo = this.limite - totalFinal;
    const estourou = totalFinal > this.limite;

    // 4. Retorna um objeto completo com todos os dados prontos para a tela
    return {
      quantidadeItens: this.itens.length,
      totalBruto,
      temDesconto,
      valorDesconto,
      totalFinal,
      saldo,
      estourou,
      status: estourou ? "Orçamento estourado!" : "Dentro do orçamento"
    };
  }
}
