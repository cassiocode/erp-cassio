import { valorDesconto } from "./descontos";
import { formatarReais } from "./dinheiro";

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
 * aparecem quando há desconto.
 */
export function textoOrcamento(linhas: LinhaOrcamento[], descontoPercentual: number): string {
  const comQtd = linhas.filter((l) => l.quantidade > 0);
  const subtotal = comQtd.reduce((s, l) => s + l.quantidade * l.preco_unitario_centavos, 0);
  const desconto = valorDesconto(subtotal, descontoPercentual);

  const partes = [
    comQtd
      .map((l) => `${l.quantidade} ${nomeNoOrcamento(l.nome, l.quantidade)}: ${reais(l.quantidade * l.preco_unitario_centavos)}`)
      .join("\n"),
  ];
  if (desconto > 0) {
    partes.push(`Total desconto: ${reais(desconto)}`);
    partes.push(`Subtotal: ${reais(subtotal)}`);
  }
  partes.push(`Valor Final: ${reais(subtotal - desconto)}`);
  return partes.join("\n\n");
}
