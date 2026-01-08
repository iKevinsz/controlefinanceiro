"use client";

import { useChat } from 'ai/react';
import { Send, Bot, User, LifeBuoy } from 'lucide-react';
import { useEffect, useRef } from 'react';

export default function AjudaPage() {
  const { messages, input, handleInputChange, handleSubmit, isLoading } = useChat();
  const scrollRef = useRef<HTMLDivElement>(null);

  // Auto-scroll para o final
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  return (
    <main className="min-h-screen bg-[#F0F2F5] p-4 md:p-8 font-sans flex flex-col items-center">
      <div className="w-full max-w-3xl bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden flex flex-col h-[80vh]">
        
        {/* Header do Chat */}
        <div className="bg-blue-600 p-6 flex items-center gap-4">
          <div className="bg-white/20 p-3 rounded-full">
            <LifeBuoy class="text-white w-8 h-8" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white">Datacaixa IA</h1>
            <p className="text-blue-100 text-sm">Tire suas dúvidas sobre o sistema 24h.</p>
          </div>
        </div>

        {/* Área de Mensagens */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-6 bg-gray-50">
          {messages.length === 0 && (
            <div className="text-center text-gray-400 mt-10">
              <Bot size={48} className="mx-auto mb-4 opacity-20" />
              <p>Olá! Sou a IA do Datacaixa. <br/>Pergunte sobre notas fiscais, cadastro ou backup.</p>
            </div>
          )}

          {messages.map(m => (
            <div key={m.id} className={`flex gap-3 ${m.role === 'user' ? 'flex-row-reverse' : ''}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${m.role === 'user' ? 'bg-blue-600' : 'bg-emerald-600'}`}>
                {m.role === 'user' ? <User size={14} className="text-white" /> : <Bot size={14} className="text-white" />}
              </div>
              <div className={`p-4 rounded-2xl max-w-[80%] text-sm leading-relaxed shadow-sm ${
                m.role === 'user' 
                  ? 'bg-blue-600 text-white rounded-tr-none' 
                  : 'bg-white text-gray-700 border border-gray-200 rounded-tl-none'
              }`}>
                {m.content}
              </div>
            </div>
          ))}
          
          {isLoading && (
            <div className="flex gap-3">
               <div className="w-8 h-8 rounded-full bg-emerald-600 flex items-center justify-center"><Bot size={14} className="text-white"/></div>
               <div className="bg-white p-4 rounded-2xl rounded-tl-none border border-gray-200">
                 <span className="animate-pulse">Digitando...</span>
               </div>
            </div>
          )}
        </div>

        {/* Input */}
        <div className="p-4 bg-white border-t border-gray-100">
          <form onSubmit={handleSubmit} className="relative">
            <input
              className="w-full p-4 pr-12 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
              value={input}
              onChange={handleInputChange}
              placeholder="Ex: Como faço para emitir nota fiscal?"
            />
            <button 
              type="submit"
              disabled={isLoading || !input}
              className="absolute right-2 top-2 p-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <Send size={18} />
            </button>
          </form>
        </div>

      </div>
    </main>
  );
}