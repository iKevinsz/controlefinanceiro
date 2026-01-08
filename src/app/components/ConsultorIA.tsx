// src/app/components/ConsultorIA.tsx
'use client'

import { useState, useRef, useEffect } from "react";
import { Bot, Send, X, Sparkles, Loader2 } from "lucide-react";
import { perguntarAoConsultor } from "../actions/consultoria";

// 1. Definição da nova estrutura de dados detalhada
interface DadosFinanceiros {
  ano: number;
  meses: string[];
  kpis: {
    totalReceitas: number;
    totalDespesas: number;
    saldoGeral: number;
  };
  receitasDetalhadas: { categoria: string; valores: number[] }[];
  despesasDetalhadas: { categoria: string; valores: number[] }[];
}

interface ConsultorProps {
  dados: DadosFinanceiros; // Mudou de 'resumo' para 'dados'
}

interface Message {
  role: 'user' | 'ai';
  text: string;
}

export function ConsultorIA({ dados }: ConsultorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  
  // 2. Ajuste na leitura do saldo inicial (agora vem de dados.kpis)
  const [messages, setMessages] = useState<Message[]>([
    { 
      role: 'ai', 
      text: `Olá! Estou analisando seu ano de ${dados.ano}. Vi que seu saldo acumulado é de R$ ${dados.kpis.saldoGeral.toLocaleString('pt-BR', {minimumFractionDigits: 2})}. Posso analisar categorias específicas ou meses detalhados agora. Como posso ajudar?` 
    }
  ]);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll para a última mensagem
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isOpen]);

  async function handleSend() {
    if (!input.trim() || loading) return;

    const userMsg = input;
    setInput("");
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setLoading(true);

    try {
        // 3. Chama a Server Action passando o contexto COMPLETO (detalhado)
        // Nota: Você precisará atualizar a tipagem na sua server action também para receber 'any' ou essa interface
        const respostaIA = await perguntarAoConsultor(userMsg, dados);

        setMessages(prev => [...prev, { role: 'ai', text: respostaIA }]);
    } catch (error) {
        setMessages(prev => [...prev, { role: 'ai', text: "Desculpe, tive um erro ao processar os dados detalhados." }]);
    } finally {
        setLoading(false);
    }
  }

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-4">
      
      {/* Janela do Chat */}
      {isOpen && (
        <div className="w-[350px] h-[450px] bg-white rounded-2xl shadow-2xl border border-gray-200 flex flex-col overflow-hidden animate-in slide-in-from-bottom-10 fade-in duration-300">
          
          {/* Header */}
          <div className="bg-slate-900 p-4 flex justify-between items-center text-white">
            <div className="flex items-center gap-2">
              <div className="p-1.5 bg-blue-600 rounded-lg">
                <Bot size={18} className="text-white" />
              </div>
              <div>
                <h3 className="font-bold text-sm">Consultor AI</h3>
                <p className="text-[10px] text-slate-400">Análise Profunda</p>
              </div>
            </div>
            <button onClick={() => setIsOpen(false)} className="hover:bg-slate-700 p-1 rounded transition">
              <X size={16} />
            </button>
          </div>

          {/* Mensagens */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50">
            {messages.map((msg, idx) => (
              <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[85%] p-3 rounded-2xl text-sm leading-relaxed shadow-sm ${
                  msg.role === 'user' 
                    ? 'bg-blue-600 text-white rounded-tr-none' 
                    : 'bg-white text-slate-700 border border-gray-100 rounded-tl-none'
                }`}>
                  {msg.text}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                 <div className="bg-white p-3 rounded-2xl rounded-tl-none border border-gray-100 shadow-sm flex items-center gap-2 text-xs text-slate-500">
                    <Loader2 size={14} className="animate-spin text-blue-600"/>
                    Analisando meses e categorias...
                 </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="p-3 bg-white border-t border-gray-100 flex gap-2">
            <input 
              className="flex-1 bg-gray-50 border border-gray-200 rounded-full px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
              placeholder="Ex: Qual mês gastei mais em Mercado?"
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSend()}
            />
            <button 
              onClick={handleSend}
              disabled={loading || !input.trim()}
              className="p-2 bg-blue-600 text-white rounded-full hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <Send size={18} />
            </button>
          </div>
        </div>
      )}

      {/* Botão Flutuante (FAB) */}
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="group relative flex items-center justify-center w-14 h-14 bg-slate-900 text-white rounded-full shadow-lg hover:scale-105 active:scale-95 transition-all duration-300"
      >
        <span className="absolute inset-0 rounded-full bg-blue-500 opacity-20 group-hover:animate-ping"></span>
        {isOpen ? <X size={24} /> : <Sparkles size={24} className="text-blue-400" />}
      </button>
    </div>
  );
}