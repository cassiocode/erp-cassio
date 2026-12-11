import { describe, expect, it } from "vitest";
import { quantidadesDosKits } from "./kits";

const CANECA_BRANCA = 1;
const CANECA_PRETA = 2;
const CAIXA = 3;
const PAPEL = 5;
const SQUEEZE = 11;

const kits = [
  {
    id: 1, // caneca branca
    itens: [
      { categoria_id: CANECA_BRANCA, quantidade: 1, rendimento: 1 },
      { categoria_id: CAIXA, quantidade: 1, rendimento: 1 },
      { categoria_id: PAPEL, quantidade: 1, rendimento: 2 },
    ],
  },
  {
    id: 2, // caneca preta
    itens: [
      { categoria_id: CANECA_PRETA, quantidade: 1, rendimento: 1 },
      { categoria_id: CAIXA, quantidade: 1, rendimento: 1 },
      { categoria_id: PAPEL, quantidade: 1, rendimento: 2 },
    ],
  },
  {
    id: 3, // squeeze
    itens: [
      { categoria_id: SQUEEZE, quantidade: 1, rendimento: 1 },
      { categoria_id: PAPEL, quantidade: 1, rendimento: 1 },
    ],
  },
];

const papel = (qtd: Record<number, number>) => quantidadesDosKits(kits, qtd).get(PAPEL) ?? 0;

describe("quantidades dos kits", () => {
  it("papel: 1 folha a cada 2 canecas, arredondando para cima", () => {
    expect([1, 2, 3, 4, 5, 6].map((n) => papel({ 1: n }))).toEqual([1, 1, 2, 2, 3, 3]);
  });

  it("canecas brancas e pretas dividem a folha", () => {
    expect(papel({ 1: 1, 2: 1 })).toBe(1);
    expect(papel({ 1: 2, 2: 1 })).toBe(2);
  });

  it("squeeze usa 1 folha cada, somando às das canecas", () => {
    expect(papel({ 3: 2 })).toBe(2);
    expect(papel({ 1: 3, 3: 1 })).toBe(3); // 2 folhas das canecas + 1 da squeeze
  });

  it("itens de rendimento 1 seguem 1 por caneca", () => {
    const q = quantidadesDosKits(kits, { 1: 3, 2: 2 });
    expect(q.get(CAIXA)).toBe(5);
    expect(q.get(CANECA_BRANCA)).toBe(3);
    expect(q.get(CANECA_PRETA)).toBe(2);
  });
});
