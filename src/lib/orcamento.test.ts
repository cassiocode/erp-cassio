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
    expect(texto).toBe("2 Canecas Brancas: R$ 59,80\n\nValor Final: R$ 59,80");
  });
});
