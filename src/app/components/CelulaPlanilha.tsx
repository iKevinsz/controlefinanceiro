"use client";

import { useState, useEffect, useRef } from "react";
import { atualizarCelula } from "../actions";

interface Props {
  valorInicial: number;
  categoriaId: string;
  mes: number;
  ano: number;
  tipo: "RECEITA" | "DESPESA";
}

export function CelulaPlanilha({ valorInicial, categoriaId, mes, ano, tipo }: Props) {
  const [isEditing, setIsEditing] = useState(false);
  const [valorDisplay, setValorDisplay] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const formatarMoeda = (valor: number) => {
    if (valor === 0) return "-";
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
      minimumFractionDigits: 2,
    }).format(valor);
  };

  // Sincroniza valor inicial do banco
  useEffect(() => {
    setValorDisplay(formatarMoeda(valorInicial));
  }, [valorInicial]);

  // Foca automaticamente ao entrar no modo de edição
  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      // Opcional: seleciona todo o texto para facilitar a substituição
      // inputRef.current.select(); 
    }
  }, [isEditing]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const valorDigitado = e.target.value;
    // Remove tudo que não é número
    const apenasNumeros = valorDigitado.replace(/\D/g, "");

    if (apenasNumeros === "") {
      setValorDisplay("");
      return;
    }

    // Divide por 100 para criar os centavos (máscara de moeda)
    const valorNumerico = Number(apenasNumeros) / 100;
    setValorDisplay(formatarMoeda(valorNumerico));
  };

  const handleBlur = async () => {
    setIsEditing(false);

    // Se estiver vazio ou for apenas o traço, considera 0
    if (valorDisplay === "" || valorDisplay === "-") {
        if (valorInicial !== 0) await atualizarCelula(0, categoriaId, mes, ano, tipo);
        return;
    }

    // Limpa a formatação (R$, pontos) e troca vírgula por ponto para o banco
    const valorLimpo = valorDisplay.replace(/[^\d,]/g, '').replace(',', '.');
    const valorNumerico = parseFloat(valorLimpo);

    // Só chama o banco se o valor realmente mudou
    if (valorNumerico !== valorInicial) {
      await atualizarCelula(valorNumerico, categoriaId, mes, ano, tipo);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.currentTarget.blur(); // Salva e sai
    }
    if (e.key === "Escape") {
      setIsEditing(false);
      setValorDisplay(formatarMoeda(valorInicial)); // Cancela
    }
  };

  // --- RENDERIZAÇÃO ---

  // Se estiver editando, mostra o Input
  if (isEditing) {
    return (
      <div className="w-full h-full px-2 flex items-center justify-end bg-white relative z-10">
        <input
          ref={inputRef}
          type="text"
          inputMode="numeric"
          className={`w-full h-full text-right outline-none text-xs font-bold bg-transparent
            ${tipo === 'RECEITA' ? 'text-emerald-600' : 'text-rose-600'}
          `}
          value={valorDisplay}
          onChange={handleChange}
          onBlur={handleBlur}
          onKeyDown={handleKeyDown}
        />
      </div>
    );
  }

  // Se não estiver editando, mostra a Div clicável
  return (
    <div 
        onClick={() => setIsEditing(true)}
        className={`w-full h-full px-2 flex items-center justify-end cursor-text hover:bg-gray-50 transition-colors text-xs font-medium select-none
            ${valorInicial === 0 ? 'text-gray-300' : (tipo === 'RECEITA' ? 'text-emerald-600' : 'text-rose-600')}
        `}
    >
        {valorDisplay}
    </div>
  );
}