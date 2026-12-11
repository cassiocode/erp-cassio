import { valorDesconto } from "./descontos";
import { formatarReais } from "./dinheiro";

/** Vai no fim de todo orçamento, abaixo do valor final. */
export const CHAVE_PIX = "CHAVE PIX CNPJ: 69794994000161";

/** Pedido a partir dessa quantidade de itens pede 50% do valor final como garantia (sinal). */
export const ITENS_PARA_GARANTIA = 6;

export interface LinhaOrcamento {
  nome: string; // nome do kit, ex.: "Caneca branca"
  quantidade: number;
  preco_unitario_centavos: number;
}

/** Plural simples em pt-BR: vogal ganha "s"; r, s, z ganham "es"; o resto fica igual. */
function pluralizar(palavra: string): string {
  if (/[aeiouáéíóúâêôãõ]$/i.test(palavra)) return `${palavra}s`;
  if (/[rsz]$/i.test(palavra)) return `${palavra}es`;
  return palavra;
}

/** R$ com espaço comum (o Intl usa espaço não separável), para colar em qualquer lugar. */
const reais = (centavos: number) => formatarReais(centavos).replace(/\s/g, " ");

const maiuscula = (palavra: string) => palavra.charAt(0).toLocaleUpperCase("pt-BR") + palavra.slice(1);

/** "Caneca branca" com 3 -> "Canecas Brancas"; com 1 -> "Caneca Branca". */
export function nomeNoOrcamento(nome: string, quantidade: number): string {
  return nome
    .trim()
    .split(/\s+/)
    .map((p) => maiuscula(quantidade > 1 ? pluralizar(p) : p))
    .join(" ");
}

/**
 * Texto do orçamento para mandar ao cliente. Só entram os produtos com quantidade; desconto e subtotal só
 * aparecem quando há desconto. Com `valorFinalCentavos` (arredondamento à mão, ex.: R$ 55,20 -> R$ 55,00),
 * o desconto passa a ser a diferença entre o subtotal e esse valor. Com 6 itens ou mais, pede 50% de garantia.
 */
export function textoOrcamento(
  linhas: LinhaOrcamento[],
  descontoPercentual: number,
  valorFinalCentavos: number | null = null,
): string {
  const comQtd = linhas.filter((l) => l.quantidade > 0);
  const subtotal = comQtd.reduce((s, l) => s + l.quantidade * l.preco_unitario_centavos, 0);
  const desconto = valorFinalCentavos === null ? valorDesconto(subtotal, descontoPercentual) : subtotal - valorFinalCentavos;

  const partes = [
    comQtd
      .map((l) => `${l.quantidade} ${nomeNoOrcamento(l.nome, l.quantidade)}: ${reais(l.quantidade * l.preco_unitario_centavos)}`)
      .join("\n"),
  ];
  if (desconto > 0) {
    partes.push(`Total desconto: ${reais(desconto)}`);
    partes.push(`Subtotal: ${reais(subtotal)}`);
  }
  const final = subtotal - desconto;
  partes.push(`Valor Final: ${reais(final)}`);
  const itens = comQtd.reduce((s, l) => s + l.quantidade, 0);
  if (itens >= ITENS_PARA_GARANTIA) {
    partes.push(`Garantia do pedido (50% do valor): ${reais(Math.round(final / 2))}`);
  }
  partes.push(CHAVE_PIX);
  return partes.join("\n\n");
}
