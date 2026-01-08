"use client";

import { useState, useEffect } from "react";
import { createPortal } from "react-dom"; // <--- Importante para resolver o problema visual
import { Plus, X, Loader2 } from "lucide-react";
import { criarNovaCategoria } from "../actions";

interface Props {
  tipo: "RECEITA" | "DESPESA";
}

export function ModalNovaCategoria({ tipo }: Props) {
  const [isOpen, setIsOpen] = useState(false);
  const [nome, setNome] = useState("");
  const [loading, setLoading] = useState(false);
  const [mounted, setMounted] = useState(false);

  // Evita erro de hidratação no Next.js ao usar document.body
  useEffect(() => {
    setMounted(true);
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!nome.trim()) return;

    setLoading(true);
    try {
      await criarNovaCategoria(nome, tipo);
      setNome("");
      setIsOpen(false);
    } catch (error) {
      console.error("Erro ao criar categoria:", error);
      alert("Erro ao criar categoria.");
    } finally {
      setLoading(false);
    }
  }

  // O conteúdo do modal (janela)
  const modalContent = (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-200">
      {/* Overlay clicável para fechar */}
      <div className="absolute inset-0" onClick={() => setIsOpen(false)} />

      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-200 relative z-10">
        
        {/* Cabeçalho */}
        <div className="bg-slate-50 px-6 py-4 border-b border-gray-100 flex justify-between items-center">
          <h3 className="font-bold text-slate-700">Nova {tipo === 'DESPESA' ? 'Saída' : 'Entrada'}</h3>
          <button 
            onClick={() => setIsOpen(false)}
            className="text-gray-400 hover:text-gray-600 transition-colors p-1"
          >
            <X size={20} />
          </button>
        </div>

        {/* Formulário */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
              Nome da Categoria
            </label>
            <input 
              autoFocus
              type="text" 
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              placeholder="Ex: Mercado, Assinaturas, Lazer..."
              className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all text-slate-800"
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="flex-1 px-4 py-3 rounded-xl border border-gray-200 text-slate-600 font-semibold hover:bg-gray-50 transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading || !nome.trim()}
              className="flex-1 px-4 py-3 rounded-xl bg-blue-600 text-white font-bold hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
            >
              {loading ? <Loader2 size={18} className="animate-spin" /> : "Salvar"}
            </button>
          </div>
        </form>

      </div>
    </div>
  );

  return (
    <>
      {/* BOTÃO (Fica na tabela) */}
      <button
        type="button" // Importante para não submeter forms externos
        onClick={(e) => {
            e.stopPropagation(); // Evita cliques indesejados na linha da tabela
            setIsOpen(true);
        }}
        className="h-8 w-8 bg-white border border-rose-100 rounded-full flex items-center justify-center text-rose-500 hover:bg-rose-50 hover:border-rose-300 hover:scale-110 transition-all shadow-sm cursor-pointer"
        title="Adicionar Nova Categoria"
      >
        <Plus size={16} strokeWidth={3} />
      </button>

      {/* MODAL (Renderizado direto no body via Portal) */}
      {isOpen && mounted && createPortal(modalContent, document.body)}
    </>
  );
}