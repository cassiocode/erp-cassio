"use client";

import { useState } from "react";
import { descontoProgressivo, lerPercentual } from "@/lib/descontos";
import { formatarReais } from "@/lib/dinheiro";
import { textoOrcamento } from "@/lib/orcamento";

interface KitOrcamento {
  id: number;
  nome: string;
  preco_venda_centavos: number;
}

const textoPercentual = (n: number) => String(n).replace(".", ",");

/**
 * Orçamento: quantidade de cada caneca e desconto (automático como na nova venda: 3+ = 5%, 6+ = 10%,
 * ou digitado). A mensagem é montada na hora, pronta para copiar.
 */
export default function FormOrcamento({ kits }: { kits: KitOrcamento[] }) {
  const [qtd, setQtd] = useState<Record<number, number>>(() => (kits[0] ? { [kits[0].id]: 1 } : {}));
  const [descontoTexto, setDescontoTexto] = useState("0");
  const [descontoManual, setDescontoManual] = useState(false);
  const [copiado, setCopiado] = useState(false);

  const canecas = Object.values(qtd).reduce((s, n) => s + n, 0);
  const descontoAuto = descontoProgressivo(canecas);
  const desconto = descontoManual ? descontoTexto : textoPercentual(descontoAuto);
  const descontoPct = lerPercentual(desconto);

  const texto =
    canecas > 0 && descontoPct !== null
      ? textoOrcamento(
          kits.map((k) => ({ nome: k.nome, quantidade: qtd[k.id] ?? 0, preco_unitario_centavos: k.preco_venda_centavos })),
          descontoPct,
        )
      : "";

  function mudarQtd(kitId: number, valor: number) {
    setQtd({ ...qtd, [kitId]: Math.max(0, Math.floor(valor) || 0) });
    setCopiado(false);
  }

  async function copiar() {
    try {
      await navigator.clipboard.writeText(texto);
    } catch {
      // Sem permissão de área de transferência (ex.: acesso pela rede sem https): seleciona para copiar à mão
      const caixa = document.getElementById("texto-orcamento") as HTMLTextAreaElement | null;
      caixa?.select();
      document.execCommand("copy");
    }
    setCopiado(true);
  }

  return (
    <div className="grid max-w-5xl gap-5 md:grid-cols-2">
      <div className="space-y-5 rounded border border-gray-200 bg-white p-5">
        <div>
          <span className="mb-2 block text-sm font-medium">Canecas</span>
          <div className="space-y-2">
            {kits.map((k) => {
              const n = qtd[k.id] ?? 0;
              return (
                <div
                  key={k.id}
                  className={`flex items-center justify-between gap-3 rounded border px-3 py-2 text-sm ${
                    n > 0 ? "border-blue-600 bg-blue-50" : "border-gray-300"
                  }`}
                >
                  <span className={n > 0 ? "font-medium text-blue-800" : ""}>
                    {k.nome} — {formatarReais(k.preco_venda_centavos)}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => mudarQtd(k.id, n - 1)}
                      disabled={n === 0}
                      aria-label={`Menos ${k.nome}`}
                      className="h-7 w-7 rounded border border-gray-300 bg-white hover:bg-gray-100 disabled:opacity-40"
                    >
                      −
                    </button>
                    <input
                      type="number"
                      min={0}
                      step={1}
                      value={n}
                      onChange={(e) => mudarQtd(k.id, Number(e.target.value))}
                      aria-label={`Quantidade de ${k.nome}`}
                      className="w-14 rounded border border-gray-300 px-2 py-1 text-center"
                    />
                    <button
                      type="button"
                      onClick={() => mudarQtd(k.id, n + 1)}
                      aria-label={`Mais ${k.nome}`}
                      className="h-7 w-7 rounded border border-gray-300 bg-white hover:bg-gray-100"
                    >
                      +
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-end gap-3 text-sm">
          <label className="block">
            <span className="mb-1 block font-medium">Desconto nas canecas (%)</span>
            <input
              value={desconto}
              onChange={(e) => {
                setDescontoManual(true);
                setDescontoTexto(e.target.value);
                setCopiado(false);
              }}
              inputMode="decimal"
              className="w-28 rounded border border-gray-300 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
            />
          </label>
          <button
            type="button"
            onClick={() => setDescontoManual(false)}
            disabled={!descontoManual}
            className="rounded border border-gray-300 px-3 py-2 hover:bg-gray-50 disabled:opacity-40"
          >
            Usar automático ({descontoAuto}%)
          </button>
          <button
            type="button"
            onClick={() => {
              setDescontoManual(true);
              setDescontoTexto("0");
            }}
            disabled={descontoPct === 0}
            className="rounded border border-gray-300 px-3 py-2 hover:bg-gray-50 disabled:opacity-40"
          >
            Tirar desconto
          </button>
        </div>
        {descontoPct === null && <p className="text-xs text-red-600">Use um número de 0 a 100, como 5 ou 20.</p>}
        <p className="text-xs text-gray-500">
          {canecas} caneca{canecas === 1 ? "" : "s"} · automático: 3+ = 5%, 6+ = 10%
          {descontoManual ? " · desconto digitado" : ""}
        </p>
      </div>

      <div className="space-y-3 rounded border border-gray-200 bg-white p-5">
        <span className="block text-sm font-medium">Mensagem</span>
        {texto ? (
          <textarea
            id="texto-orcamento"
            readOnly
            value={texto}
            rows={Math.max(6, texto.split("\n").length + 1)}
            className="w-full rounded border border-gray-300 bg-gray-50 px-3 py-2 font-mono text-sm"
          />
        ) : (
          <p className="text-sm text-gray-500">Escolha pelo menos uma caneca.</p>
        )}
        <button
          type="button"
          onClick={copiar}
          disabled={!texto}
          className="rounded bg-blue-700 px-4 py-2 text-sm font-medium text-white hover:bg-blue-800 disabled:opacity-40"
        >
          {copiado ? "✓ Copiado" : "Copiar mensagem"}
        </button>
      </div>
    </div>
  );
}
