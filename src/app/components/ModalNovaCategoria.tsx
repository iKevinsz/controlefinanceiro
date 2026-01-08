"use client";

import { useState } from "react";
import { Plus, X, Tag } from "lucide-react";
import { criarCategoria } from "../actions";

interface Props {
  tipo: "RECEITA" | "DESPESA";
}

export function ModalNovaCategoria({ tipo }: Props) {
  const [isOpen, setIsOpen] = useState(false);
  const isReceita = tipo === "RECEITA";

  return (
    <>
      {/* Botão Gatilho (Pequeno +) */}
      <button
        onClick={() => setIsOpen(true)}
        className={`p-1.5 rounded-lg transition-colors border border-dashed ${
          isReceita 
            ? "bg-emerald-50 text-emerald-600 border-emerald-200 hover:bg-emerald-100" 
            : "bg-rose-50 text-rose-600 border-rose-200 hover:bg-rose-100"
        }`}
        title={`Nova Categoria de ${isReceita ? 'Receita' : 'Despesa'}`}
      >
        <Plus size={14} strokeWidth={3} />
      </button>

      {/* Modal */}
      {isOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden animate-in zoom-in-95 duration-200">
            
            {/* Header */}
            <div className={`px-6 py-4 border-b flex justify-between items-center ${
                isReceita ? 'bg-emerald-50 border-emerald-100' : 'bg-rose-50 border-rose-100'
            }`}>
              <h3 className={`font-bold flex items-center gap-2 ${
                  isReceita ? 'text-emerald-800' : 'text-rose-800'
              }`}>
                <Tag size={18} />
                Nova {isReceita ? "Receita" : "Despesa"}
              </h3>
              <button 
                onClick={() => setIsOpen(false)}
                className="text-slate-400 hover:text-slate-600 transition"
              >
                <X size={20} />
              </button>
            </div>

            {/* Form */}
            <form 
              action={async (formData) => {
                await criarCategoria(formData);
                setIsOpen(false);
              }} 
              className="p-6 space-y-4"
            >
              <input type="hidden" name="tipo" value={tipo} />
              
              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase mb-1.5 block">
                    Nome da Categoria
                </label>
                <input 
                  name="nome" 
                  autoFocus
                  placeholder={isReceita ? "Ex: Salário, Freelance..." : "Ex: Mercado, Aluguel, Lazer..."}
                  className="w-full p-3.5 border border-slate-200 rounded-xl bg-slate-50 outline-none focus:ring-2 focus:bg-white transition text-sm font-bold text-slate-700"
                  style={{ 
                      // Cor dinâmica do anel de foco
                      borderColor: 'transparent',
                      boxShadow: 'none'
                   }}
                   // Pequeno truque para aplicar classes condicionais de focus via style ou className dinâmico:
                   className={`w-full p-3.5 border border-slate-200 rounded-xl bg-slate-50 outline-none focus:ring-2 transition text-sm font-bold text-slate-700 ${
                       isReceita ? 'focus:ring-emerald-500' : 'focus:ring-rose-500'
                   }`}
                  required 
                />
              </div>

              <div className="pt-2">
                <button 
                    type="submit"
                    className={`w-full py-3.5 rounded-xl font-bold text-white text-sm tracking-wide shadow-lg transition active:scale-95 ${
                        isReceita 
                            ? 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-200' 
                            : 'bg-rose-600 hover:bg-rose-700 shadow-rose-200'
                    }`}
                >
                    SALVAR CATEGORIA
                </button>
              </div>
            </form>

          </div>
        </div>
      )}
    </>
  );
}