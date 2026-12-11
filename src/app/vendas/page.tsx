import Link from "next/link";
import { descreverDono, type Falta } from "@/lib/alertas";
import { formatarData, hojeISO } from "@/lib/datas";
import { buscarVenda, calcularFaltas, listarVendas, type Venda } from "@/lib/db/repositories/vendas";
import { formatarReais } from "@/lib/dinheiro";
import AcoesVenda from "./AcoesVenda";

export const dynamic = "force-dynamic";

const ROTULO_STATUS: Record<Venda["status"], { texto: string; classe: string }> = {
  pre_venda: { texto: "Pré-venda", classe: "bg-amber-100 text-amber-800" },
  rascunho: { texto: "Rascunho", classe: "bg-gray-200 text-gray-700" },
  concluida: { texto: "Venda", classe: "bg-green-100 text-green-800" },
};

const FILTROS: { valor: Venda["status"] | null; rotulo: string }[] = [
  { valor: null, rotulo: "Todas" },
  { valor: "pre_venda", rotulo: "Pré-vendas" },
  { valor: "rascunho", rotulo: "Rascunhos" },
  { valor: "concluida", rotulo: "Vendas" },
];

export default async function VendasPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const { status } = await searchParams;
  const filtro = FILTROS.find((f) => f.valor !== null && f.valor === status)?.valor ?? null;

  // Pré-vendas primeiro (entrega mais próxima no topo), depois rascunhos, depois vendas concluídas
  const todas = listarVendas();
  const vendas = filtro ? todas.filter((v) => v.status === filtro) : todas;
  const contagem = (s: Venda["status"] | null) => (s ? todas.filter((v) => v.status === s).length : todas.length);
  const concluidas = todas.filter((v) => v.status === "concluida");
  const preVendas = todas.filter((v) => v.status === "pre_venda");
  const faturamento = concluidas.reduce((s, v) => s + v.preco_venda_centavos, 0);
  const custo = concluidas.reduce((s, v) => s + v.custo_total_centavos, 0);
  const lucro = faturamento - custo;
  // Em aberto = preço das pré-vendas menos o que o cliente já pagou (sinal)
  const aReceber = preVendas.reduce((s, v) => s + v.preco_venda_centavos - (v.valor_pago_centavos ?? 0), 0);
  const jaPago = preVendas.reduce((s, v) => s + (v.valor_pago_centavos ?? 0), 0);
  const hoje = hojeISO();

  const faltasPorVenda = new Map<number, Falta[]>();
  for (const f of calcularFaltas()) {
    if (f.venda_id !== null) faltasPorVenda.set(f.venda_id, [...(faltasPorVenda.get(f.venda_id) ?? []), f]);
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Vendas</h1>
          <p className="text-sm text-gray-500">
            Pré-vendas no topo, pela entrega mais próxima. Venda e pré-venda tiram do estoque; rascunho não.
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            href="/vendas/orcamento"
            className="rounded border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-800 hover:bg-gray-50"
          >
            Gerar Orçamento
          </Link>
          <Link
            href="/vendas/nova"
            className="rounded bg-blue-700 px-4 py-2 text-sm font-medium text-white hover:bg-blue-800"
          >
            Nova venda
          </Link>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-4">
        <Resumo titulo={`Faturamento (${concluidas.length} vendas)`} valor={formatarReais(faturamento)} />
        <Resumo titulo="Custo (insumos + energia)" valor={formatarReais(custo)} />
        <Resumo titulo={lucro < 0 ? "Prejuízo" : "Lucro"} valor={formatarReais(lucro)} cor={lucro < 0 ? "text-red-600" : "text-green-700"} />
        <Resumo
          titulo={`Pré-vendas em aberto (${preVendas.length})`}
          valor={formatarReais(aReceber)}
          cor="text-amber-700"
          detalhe={jaPago > 0 ? `já recebido de sinal: ${formatarReais(jaPago)}` : undefined}
        />
      </div>

      <nav className="flex flex-wrap gap-2" aria-label="Filtrar por status">
        {FILTROS.map((f) => {
          const ativo = f.valor === filtro;
          return (
            <Link
              key={f.rotulo}
              href={f.valor ? `/vendas?status=${f.valor}` : "/vendas"}
              className={`rounded-full border px-3 py-1 text-sm ${
                ativo ? "border-blue-600 bg-blue-600 text-white" : "border-gray-300 bg-white hover:bg-gray-50"
              }`}
            >
              {f.rotulo} ({contagem(f.valor)})
            </Link>
          );
        })}
      </nav>

      <div className="overflow-x-auto rounded border border-gray-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-gray-200 bg-gray-100 text-gray-600">
            <tr>
              <th className="px-3 py-2">Status</th>
              <th className="px-3 py-2">Entrega</th>
              <th className="px-3 py-2">Data</th>
              <th className="px-3 py-2">Cliente</th>
              <th className="px-3 py-2">Canecas</th>
              <th className="px-3 py-2 text-right">Preço</th>
              <th className="px-3 py-2 text-right">Custo</th>
              <th className="px-3 py-2 text-right">Lucro</th>
              <th className="px-3 py-2 text-right">Ações</th>
            </tr>
          </thead>
          <tbody>
            {vendas.length === 0 && (
              <tr>
                <td colSpan={9} className="px-3 py-6 text-center text-gray-500">
                  {filtro ? "Nada com este status." : "Nenhuma venda registrada."}
                </td>
              </tr>
            )}
            {vendas.map((v) => {
              const rotulo = ROTULO_STATUS[v.status];
              const faltas = faltasPorVenda.get(v.id) ?? [];
              const atrasada = v.status !== "concluida" && v.data_prevista !== null && v.data_prevista < hoje;
              const itens = v.status === "rascunho" ? (buscarVenda(v.id)?.itens ?? []) : [];
              const descricao = `${v.status === "pre_venda" ? "pré-venda" : v.status === "rascunho" ? "rascunho" : "venda"} #${v.id}${v.cliente ? ` (${v.cliente})` : ""}`;
              return (
                <tr key={v.id} className={`border-b border-gray-100 ${v.status === "pre_venda" ? "bg-amber-50/40" : ""}`}>
                  <td className="px-3 py-2">
                    <div className="flex flex-wrap gap-1">
                      <span className={`rounded px-2 py-0.5 text-xs ${rotulo.classe}`}>{rotulo.texto}</span>
                      {faltas.length > 0 && (
                        <span className="rounded bg-red-600 px-2 py-0.5 text-xs font-medium text-white">Sem material</span>
                      )}
                    </div>
                    {faltas.length > 0 && (
                      <div className="mt-1 text-xs font-medium text-red-600" title={faltas.map((f) => `${f.falta}× ${f.material_nome} para ${descreverDono(f)}`).join("\n")}>
                        Falta: {faltas.map((f) => `${f.falta}× ${f.material_nome}`).join(", ")}
                      </div>
                    )}
                  </td>
                  <td className={`px-3 py-2 whitespace-nowrap ${atrasada ? "font-medium text-red-600" : ""}`}>
                    {v.data_prevista ? formatarData(v.data_prevista) : <span className="text-gray-400">—</span>}
                    {atrasada && <div className="text-xs">atrasada</div>}
                  </td>
                  <td className="px-3 py-2 whitespace-nowrap">{formatarData(v.data_venda)}</td>
                  {/* Texto longo corta em 200px com "..."; o texto completo aparece ao passar o mouse */}
                  <td className="max-w-[200px] px-3 py-2">
                    <div className="truncate" title={v.cliente ?? undefined}>
                      {v.cliente ?? <span className="text-gray-400">—</span>}
                    </div>
                    {v.observacao && (
                      <div className="truncate text-xs text-gray-500" title={v.observacao}>
                        {v.observacao}
                      </div>
                    )}
                  </td>
                  <td className="px-3 py-2">{v.kits_resumo ?? "Avulsa"}</td>
                  <td className="px-3 py-2 text-right whitespace-nowrap">
                    {formatarReais(v.preco_venda_centavos)}
                    {v.desconto_centavos > 0 && (
                      <div className="text-xs text-red-600">
                        desc. {String(v.desconto_percentual).replace(".", ",")}% (− {formatarReais(v.desconto_centavos)})
                      </div>
                    )}
                    {/* Só quando o cliente já pagou algo (sinal): mostra o pago e quanto falta */}
                    {v.status === "pre_venda" && (v.valor_pago_centavos ?? 0) > 0 && (
                      <div className="text-xs">
                        <span className="text-green-700">pago {formatarReais(v.valor_pago_centavos)}</span>
                        {v.preco_venda_centavos > v.valor_pago_centavos && (
                          <>
                            {" · "}
                            <span className="font-medium text-amber-800">
                              falta {formatarReais(v.preco_venda_centavos - v.valor_pago_centavos)}
                            </span>
                          </>
                        )}
                      </div>
                    )}
                  </td>
                  <td className="px-3 py-2 text-right">{formatarReais(v.custo_total_centavos)}</td>
                  <td className={`px-3 py-2 text-right font-medium ${v.lucro_centavos < 0 ? "text-red-600" : "text-green-700"}`}>
                    {formatarReais(v.lucro_centavos)}
                  </td>
                  <td className="px-3 py-2 text-right">
                    <AcoesVenda
                      id={v.id}
                      status={v.status}
                      descricao={descricao}
                      faltas={faltas}
                      itens={itens.map(({ insumo_id, quantidade }) => ({ insumo_id, quantidade }))}
                    />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Resumo({ titulo, valor, cor = "", detalhe }: { titulo: string; valor: string; cor?: string; detalhe?: string }) {
  return (
    <div className="rounded border border-gray-200 bg-white px-4 py-3">
      <div className="text-xs text-gray-500">{titulo}</div>
      <div className={`text-lg font-semibold ${cor}`}>{valor}</div>
      {detalhe && <div className="text-xs text-gray-500">{detalhe}</div>}
    </div>
  );
}
