/** Item do kit como o formulário de venda recebe. */
export interface ItemDoKit {
  categoria_id: number;
  quantidade: number;
  rendimento: number; // canecas que cada unidade atende (papel de sublimação: 2 por folha)
}

/**
 * Quantidade de cada categoria que os kits da venda pedem. Item com rendimento > 1 arredonda para cima, e
 * kits com o mesmo rendimento dividem: papel (1 folha a cada 2 canecas) com 2 canecas = 1 folha, 3 = 2,
 * 5 = 3; 1 branca + 1 preta = 1 folha. Squeeze (rendimento 1) = 1 folha cada.
 */
export function quantidadesDosKits(
  kits: { id: number; itens: ItemDoKit[] }[],
  qtdPorKit: Record<number, number>,
): Map<number, number> {
  // (categoria, rendimento) -> unidades antes de dividir
  const grupos = new Map<string, { categoria_id: number; rendimento: number; total: number }>();
  for (const kit of kits) {
    const canecas = qtdPorKit[kit.id] ?? 0;
    if (canecas <= 0) continue;
    for (const item of kit.itens) {
      const rendimento = Math.max(1, item.rendimento || 1);
      const chave = `${item.categoria_id}:${rendimento}`;
      const g = grupos.get(chave) ?? { categoria_id: item.categoria_id, rendimento, total: 0 };
      g.total += canecas * item.quantidade;
      grupos.set(chave, g);
    }
  }
  const resultado = new Map<number, number>();
  for (const g of grupos.values()) {
    resultado.set(g.categoria_id, (resultado.get(g.categoria_id) ?? 0) + Math.ceil(g.total / g.rendimento));
  }
  return resultado;
}
