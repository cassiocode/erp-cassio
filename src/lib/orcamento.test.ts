import { describe, expect, it } from "vitest";
import { nomeNoOrcamento, textoOrcamento } from "./orcamento";

const branca = { nome: "Caneca branca", preco_unitario_centavos: 2990 };
const preta = { nome: "Caneca preta", preco_unitario_centavos: 3490 };

describe("orçamento", () => {
  it("nome no plural e com iniciais maiúsculas", () => {
    expect(nomeNoOrcamento("Caneca branca", 3)).toBe("Canecas Brancas");
    expect(nomeNoOrcamento("Caneca preta", 1)).toBe("Caneca Preta");
    expect(nomeNoOrcamento("Squeeze Branca", 2)).toBe("Squeezes Brancas");
  });

  it("brancas e pretas com desconto: desconto, subtotal e valor final", () => {
    const texto = textoOrcamento(
      [
        { ...branca, quantidade: 4 },
        { ...preta, quantidade: 2 },
      ],
      10,
    );
    expect(texto).toBe(
      [
        "4 Canecas Brancas: R$ 119,60",
        "2 Canecas Pretas: R$ 69,80",
        "",
        "Total desconto: R$ 18,94",
        "",
        "Subtotal: R$ 189,40",
        "",
        "Valor Final: R$ 170,46",
        "",
        "Garantia do pedido (50% do valor): R$ 85,23",
        "",
        "CHAVE PIX CNPJ: 69794994000161",
      ].join("\n"),
    );
  });

  it("sem pretas e sem desconto: só a linha das brancas e o valor final", () => {
    const texto = textoOrcamento(
      [
        { ...branca, quantidade: 2 },
        { ...preta, quantidade: 0 },
      ],
      0,
    );
    expect(texto).toBe("2 Canecas Brancas: R$ 59,80\n\nValor Final: R$ 59,80\n\nCHAVE PIX CNPJ: 69794994000161");
  });

  it("valor final digitado: o desconto vira a diferença para o subtotal", () => {
    // 2 brancas = 59,80; com 5% daria 56,81; arredondado para 55,00
    const texto = textoOrcamento([{ ...branca, quantidade: 2 }], 5, 5500);
    expect(texto).toBe(
      "2 Canecas Brancas: R$ 59,80\n\nTotal desconto: R$ 4,80\n\nSubtotal: R$ 59,80\n\nValor Final: R$ 55,00\n\nCHAVE PIX CNPJ: 69794994000161",
    );
  });

  it("com 6 itens ou mais pede 50% do valor final como garantia; com 5, não", () => {
    const seis = textoOrcamento([{ ...branca, quantidade: 6 }], 10, 16000);
    expect(seis).toContain("Valor Final: R$ 160,00\n\nGarantia do pedido (50% do valor): R$ 80,00\n\nCHAVE PIX");
    expect(textoOrcamento([{ ...branca, quantidade: 5 }], 5)).not.toContain("Garantia");
  });

  it("valor final igual ao subtotal: sem linhas de desconto", () => {
    expect(textoOrcamento([{ ...branca, quantidade: 2 }], 5, 5980)).toBe(
      "2 Canecas Brancas: R$ 59,80\n\nValor Final: R$ 59,80\n\nCHAVE PIX CNPJ: 69794994000161",
    );
  });
});
