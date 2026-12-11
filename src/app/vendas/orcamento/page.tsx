import Link from "next/link";
import { dadosDoFormulario } from "../dadosFormulario";
import FormOrcamento from "./FormOrcamento";

export const dynamic = "force-dynamic";

export default function OrcamentoPage() {
  const { kits } = dadosDoFormulario();
  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Gerar orçamento</h1>
          <p className="text-sm text-gray-500">Escolha as canecas e copie a mensagem para o cliente. Não grava nada.</p>
        </div>
        <Link href="/vendas" className="text-sm text-gray-600 hover:underline">
          Voltar para vendas
        </Link>
      </div>
      <FormOrcamento kits={kits.map(({ id, nome, preco_venda_centavos }) => ({ id, nome, preco_venda_centavos }))} />
    </div>
  );
}
