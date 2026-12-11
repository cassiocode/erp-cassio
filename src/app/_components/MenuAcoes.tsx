"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Ações da linha num menu: ícone de três pontos que abre a lista (links e botões passados como filhos).
 * O menu usa posição fixa para não ser cortado pela rolagem da tabela. Fecha ao escolher uma opção, clicar
 * fora, rolar a tela ou apertar Esc. As opções ficam sempre montadas (só escondidas), para que confirmações
 * e chamadas à API que começaram no clique terminem normalmente.
 */
export default function MenuAcoes({ children, rotulo = "Ações" }: { children: React.ReactNode; rotulo?: string }) {
  const [posicao, setPosicao] = useState<{ top: number; right: number } | null>(null);
  const botaoRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const aberto = posicao !== null;

  useEffect(() => {
    if (!aberto) return;
    const fechar = () => setPosicao(null);
    const cliqueFora = (e: MouseEvent) => {
      const alvo = e.target as Node;
      if (!menuRef.current?.contains(alvo) && !botaoRef.current?.contains(alvo)) fechar();
    };
    const tecla = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        fechar();
        botaoRef.current?.focus();
      }
    };
    document.addEventListener("mousedown", cliqueFora);
    document.addEventListener("keydown", tecla);
    window.addEventListener("scroll", fechar, true);
    window.addEventListener("resize", fechar);
    return () => {
      document.removeEventListener("mousedown", cliqueFora);
      document.removeEventListener("keydown", tecla);
      window.removeEventListener("scroll", fechar, true);
      window.removeEventListener("resize", fechar);
    };
  }, [aberto]);

  function alternar() {
    if (aberto) return setPosicao(null);
    const r = botaoRef.current!.getBoundingClientRect();
    setPosicao({ top: r.bottom + 4, right: window.innerWidth - r.right });
  }

  return (
    <div className="inline-block text-left">
      <button
        ref={botaoRef}
        type="button"
        onClick={alternar}
        aria-label={rotulo}
        aria-haspopup="menu"
        aria-expanded={aberto}
        title={rotulo}
        className={`rounded p-1 text-gray-600 hover:bg-gray-100 hover:text-gray-900 ${aberto ? "bg-gray-100 text-gray-900" : ""}`}
      >
        <svg width="18" height="18" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
          <circle cx="10" cy="4" r="1.7" />
          <circle cx="10" cy="10" r="1.7" />
          <circle cx="10" cy="16" r="1.7" />
        </svg>
      </button>
      <div
        ref={menuRef}
        role="menu"
        style={posicao ?? undefined}
        // Escolheu uma opção (link ou botão): fecha
        onClick={(e) => {
          if ((e.target as HTMLElement).closest("a, button")) setPosicao(null);
        }}
        className={`fixed z-50 min-w-40 rounded border border-gray-200 bg-white py-1 text-sm shadow-lg ${aberto ? "" : "hidden"} [&_a]:block [&_a]:w-full [&_a]:whitespace-nowrap [&_a]:px-3 [&_a]:py-1.5 [&_a]:text-left [&_a:hover]:bg-gray-100 [&_a:hover]:no-underline [&_button]:block [&_button]:w-full [&_button]:whitespace-nowrap [&_button]:px-3 [&_button]:py-1.5 [&_button]:text-left [&_button:hover]:bg-gray-100 [&_button:hover]:no-underline`}
      >
        {children}
      </div>
    </div>
  );
}
