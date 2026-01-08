"use client";

import { useState } from "react";
import { CreditCard, LayoutGrid, Plus, Calendar, X, Wallet, CheckCircle2, Edit2, Trash2, Search, AlertCircle } from "lucide-react";
import { criarCartao, criarCompraCartao, deletarTransacaoPorId, editarTransacao } from "../actions";

export function TabsGerenciador({ children, cartoes = [], categorias = [], transacoes = [] }: any) {
  const [activeTab, setActiveTab] = useState<"PLANILHA" | "CARTOES">("PLANILHA");
  
  // Modais de Criação
  const [showModalCartao, setShowModalCartao] = useState(false);
  const [showModalDespesa, setShowModalDespesa] = useState(false);
  
  // Modais de Edição
  const [editingTransacao, setEditingTransacao] = useState<any | null>(null);

  // Filtra apenas transações que pertencem a um cartão
  const comprasCartao = transacoes.filter((t: any) => t.cartaoId !== null);

  // Função auxiliar para encontrar nome do cartão e cor
  const getCartaoInfo = (id: string) => cartoes.find((c: any) => c.id === id) || { nome: 'Desconhecido', cor: '#cbd5e1' };

  return (
    <div className="w-full">
      
      {/* NAVEGAÇÃO SUPERIOR */}
      <div className="flex justify-center mb-8">
        <div className="bg-white p-1.5 rounded-2xl shadow-sm border border-gray-200 inline-flex gap-2">
            <button
                onClick={() => setActiveTab("PLANILHA")}
                className={`flex items-center gap-2 px-6 py-2.5 text-sm font-bold rounded-xl transition-all ${
                activeTab === "PLANILHA" 
                    ? "bg-slate-900 text-white shadow-md" 
                    : "text-slate-500 hover:bg-slate-50 hover:text-slate-700"
                }`}
            >
                <LayoutGrid size={16} />
                Visão Geral
            </button>
            <button
                onClick={() => setActiveTab("CARTOES")}
                className={`flex items-center gap-2 px-6 py-2.5 text-sm font-bold rounded-xl transition-all ${
                activeTab === "CARTOES" 
                    ? "bg-purple-600 text-white shadow-md" 
                    : "text-slate-500 hover:bg-slate-50 hover:text-slate-700"
                }`}
            >
                <CreditCard size={16} />
                Cartões e Compras
            </button>
        </div>
      </div>

      {/* --- CONTEÚDO: ABA PLANILHA --- */}
      <div className={activeTab === "PLANILHA" ? "block animate-in fade-in duration-500" : "hidden"}>
        {children}
      </div>

      {/* --- CONTEÚDO: ABA CARTÕES --- */}
      <div className={activeTab === "CARTOES" ? "block animate-in fade-in slide-in-from-right-4 duration-500" : "hidden"}>
        
        {/* HEADER E AÇÕES */}
        <div className="flex flex-col md:flex-row justify-between items-end gap-4 mb-8">
            <div>
                <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
                    <CreditCard className="text-purple-600" />
                    Gerenciamento de Cartões
                </h2>
                <p className="text-slate-500 text-sm mt-1">Gerencie seus limites e lance compras parceladas.</p>
            </div>
            
            <div className="flex gap-3 w-full md:w-auto">
                <button 
                  onClick={() => setShowModalCartao(true)}
                  className="flex-1 md:flex-none bg-white border border-slate-200 text-slate-700 px-5 py-3 rounded-xl text-sm font-bold flex items-center justify-center gap-2 hover:bg-slate-50 transition shadow-sm"
                >
                    <Plus size={16} /> Novo Cartão
                </button>
                <button 
                  onClick={() => setShowModalDespesa(true)}
                  className="flex-1 md:flex-none bg-purple-600 text-white px-6 py-3 rounded-xl text-sm font-bold flex items-center justify-center gap-2 hover:bg-purple-700 transition shadow-lg shadow-purple-200 hover:-translate-y-0.5"
                >
                    <CreditCard size={16} /> Lançar Compra
                </button>
            </div>
        </div>

        {/* CARDS DOS CARTÕES */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
            {cartoes.length === 0 && (
                <div className="col-span-full py-12 flex flex-col items-center justify-center bg-white rounded-3xl border-2 border-dashed border-slate-200">
                    <CreditCard size={40} className="text-slate-300 mb-4" />
                    <p className="text-slate-500 font-medium">Nenhum cartão cadastrado.</p>
                </div>
            )}
            {cartoes.map((c: any) => (
                <div key={c.id} className="group relative h-48 rounded-3xl p-6 text-white shadow-xl shadow-slate-200 flex flex-col justify-between overflow-hidden hover:-translate-y-1 transition-all"
                     style={{ background: `linear-gradient(135deg, ${c.cor}, #111827)` }}>
                    <div className="absolute top-0 right-0 w-64 h-64 bg-white opacity-5 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl pointer-events-none"></div>
                    <div className="relative z-10 flex justify-between items-start">
                        <span className="font-bold text-xl tracking-wide">{c.nome}</span>
                        <CreditCard className="opacity-80" size={24} />
                    </div>
                    <div className="relative z-10">
                        <p className="text-[10px] opacity-60 uppercase font-bold tracking-wider mb-1">Vencimento</p>
                        <span className="text-2xl font-mono font-bold">Dia {c.vencimento}</span>
                    </div>
                </div>
            ))}
        </div>

        {/* LISTA DE LANÇAMENTOS */}
        <div className="bg-white rounded-3xl shadow-xl shadow-slate-200/50 border border-slate-100 overflow-hidden">
            <div className="px-8 py-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                <h3 className="font-bold text-slate-800 flex items-center gap-2">
                    <Wallet className="text-slate-400" size={20} />
                    Histórico de Lançamentos
                </h3>
                <span className="text-xs font-bold text-slate-400 bg-white px-3 py-1 rounded-full border border-slate-200">
                    {comprasCartao.length} registros
                </span>
            </div>

            {comprasCartao.length === 0 ? (
                <div className="p-12 text-center text-slate-400">
                    Nenhuma compra lançada nos cartões este ano.
                </div>
            ) : (
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-white text-slate-400 font-bold text-[10px] uppercase tracking-widest border-b border-slate-100">
                            <tr>
                                <th className="px-8 py-4">Cartão</th>
                                <th className="px-4 py-4">Descrição / Parcela</th>
                                <th className="px-4 py-4">Mês Ref.</th>
                                <th className="px-4 py-4 text-right">Valor</th>
                                <th className="px-8 py-4 text-right">Ações</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                            {comprasCartao.map((t: any) => {
                                const cartao = getCartaoInfo(t.cartaoId);
                                return (
                                    <tr key={t.id} className="hover:bg-slate-50/80 transition-colors group">
                                        <td className="px-8 py-4">
                                            <div className="flex items-center gap-2">
                                                <div className="w-3 h-3 rounded-full shadow-sm" style={{ backgroundColor: cartao.cor }}></div>
                                                <span className="font-bold text-slate-700">{cartao.nome}</span>
                                            </div>
                                        </td>
                                        <td className="px-4 py-4 font-medium text-slate-600">
                                            {t.descricao}
                                        </td>
                                        <td className="px-4 py-4 text-slate-500 font-mono text-xs">
                                            {new Date(0, t.mes - 1).toLocaleString('pt-BR', { month: 'short' }).toUpperCase()}/{t.ano}
                                        </td>
                                        <td className="px-4 py-4 text-right font-bold text-slate-800">
                                            {t.valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                                        </td>
                                        <td className="px-8 py-4 text-right">
                                            <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <button 
                                                    onClick={() => setEditingTransacao(t)}
                                                    className="p-2 bg-white border border-slate-200 text-blue-600 rounded-lg hover:bg-blue-50 transition shadow-sm" 
                                                    title="Editar"
                                                >
                                                    <Edit2 size={14} />
                                                </button>
                                                <form action={async () => {
                                                    if(confirm("Tem certeza que deseja excluir este lançamento?")) {
                                                        await deletarTransacaoPorId(t.id);
                                                    }
                                                }}>
                                                    <button className="p-2 bg-white border border-slate-200 text-red-600 rounded-lg hover:bg-red-50 transition shadow-sm" title="Excluir">
                                                        <Trash2 size={14} />
                                                    </button>
                                                </form>
                                            </div>
                                        </td>
                                    </tr>
                                )
                            })}
                        </tbody>
                    </table>
                </div>
            )}
        </div>

      </div>

      {/* --- MODAL: CRIAR CARTÃO --- */}
      {showModalCartao && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden animate-in zoom-in-95">
                <div className="bg-slate-50 px-6 py-4 border-b border-slate-100 flex justify-between items-center">
                    <h3 className="font-bold text-slate-800">Novo Cartão</h3>
                    <button onClick={() => setShowModalCartao(false)}><X size={20} className="text-slate-400 hover:text-slate-600"/></button>
                </div>
                <form action={async (formData) => {
                    await criarCartao(formData.get('nome') as string, formData.get('cor') as string, parseInt(formData.get('vencimento') as string));
                    setShowModalCartao(false);
                }} className="p-6 space-y-4">
                    <input name="nome" placeholder="Nome do Cartão" className="w-full p-3 border rounded-xl bg-slate-50 text-sm font-bold" required />
                    <div className="grid grid-cols-2 gap-4">
                        <input name="vencimento" type="number" placeholder="Dia Venc." className="w-full p-3 border rounded-xl bg-slate-50 text-sm font-bold" required />
                        <input name="cor" type="color" className="w-full h-11 cursor-pointer rounded-xl border-0 p-0" defaultValue="#7c3aed" />
                    </div>
                    <button className="w-full bg-slate-900 text-white py-3 rounded-xl font-bold text-sm">SALVAR</button>
                </form>
            </div>
        </div>
      )}

      {/* --- MODAL: LANÇAR COMPRA --- */}
      {showModalDespesa && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in">
             <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md animate-in zoom-in-95 overflow-hidden">
                <div className="bg-purple-600 px-6 py-6 text-white flex justify-between items-start">
                    <div>
                        <h3 className="text-xl font-bold">Nova Compra</h3>
                        <p className="text-purple-100 text-xs mt-1">Lançamento Parcelado</p>
                    </div>
                    <button onClick={() => setShowModalDespesa(false)} className="bg-white/10 p-1.5 rounded-full hover:bg-white/20"><X size={20}/></button>
                </div>
                <form action={async (formData) => {
                    await criarCompraCartao(formData);
                    setShowModalDespesa(false);
                }} className="p-6 space-y-4">
                    <div>
                        <label className="text-[10px] font-bold text-slate-500 uppercase">Descrição</label>
                        <input name="descricao" placeholder="Ex: iPhone 15" className="w-full p-3 border rounded-xl bg-slate-50 text-sm font-bold" required />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="text-[10px] font-bold text-slate-500 uppercase">Valor Total</label>
                            <input name="valor" type="number" step="0.01" placeholder="0,00" className="w-full p-3 border rounded-xl bg-slate-50 text-sm font-bold" required />
                        </div>
                        <div>
                            <label className="text-[10px] font-bold text-slate-500 uppercase">Parcelas</label>
                            <select name="parcelas" className="w-full p-3 border rounded-xl bg-slate-50 text-sm font-bold">
                                <option value="1">À Vista (1x)</option>
                                {[2,3,4,5,6,10,12,18,24].map(n => <option key={n} value={n}>{n}x</option>)}
                            </select>
                        </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                             <label className="text-[10px] font-bold text-slate-500 uppercase">Cartão</label>
                             <select name="cartaoId" className="w-full p-3 border rounded-xl bg-slate-50 text-sm font-bold">
                                {cartoes.map((c: any) => <option key={c.id} value={c.id}>{c.nome}</option>)}
                             </select>
                        </div>
                        <div>
                             <label className="text-[10px] font-bold text-slate-500 uppercase">Categoria</label>
                             <select name="categoriaId" className="w-full p-3 border rounded-xl bg-slate-50 text-sm font-bold" defaultValue="">
                                <option value="" disabled>Selecione...</option>
                                {categorias.map((c: any) => <option key={c.id} value={c.id}>{c.nome}</option>)}
                             </select>
                        </div>
                    </div>
                    <div className="bg-blue-50 p-3 rounded-xl flex items-center gap-3">
                         <Calendar className="text-blue-500" size={18}/>
                         <div>
                            <span className="text-xs font-bold text-blue-700 block">Mês Inicial</span>
                            <select name="mes" className="bg-transparent text-sm font-bold text-slate-700 outline-none" defaultValue={new Date().getMonth() + 1}>
                                {Array.from({length: 12}, (_, i) => <option key={i} value={i+1}>{new Date(0, i).toLocaleString('pt-BR', {month:'long'}).toUpperCase()}</option>)}
                            </select>
                            <input type="hidden" name="ano" value={new Date().getFullYear()} />
                         </div>
                    </div>
                    <button className="w-full bg-purple-600 text-white py-4 rounded-xl font-bold text-sm tracking-widest uppercase shadow-lg shadow-purple-200">Lançar</button>
                </form>
            </div>
        </div>
      )}

      {/* --- MODAL: EDITAR TRANSAÇÃO (NOVO) --- */}
      {editingTransacao && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in">
             <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm animate-in zoom-in-95 overflow-hidden">
                <div className="bg-blue-600 px-6 py-4 text-white flex justify-between items-center">
                    <h3 className="font-bold">Editar Lançamento</h3>
                    <button onClick={() => setEditingTransacao(null)} className="hover:text-blue-200"><X size={20}/></button>
                </div>
                
                <form action={async (formData) => {
                    await editarTransacao(editingTransacao.id, formData);
                    setEditingTransacao(null);
                }} className="p-6 space-y-4">
                    
                    <div className="bg-blue-50 p-3 rounded-lg mb-4 text-xs text-blue-800">
                        <span className="font-bold">Nota:</span> Você está editando apenas esta parcela específica deste mês ({new Date(0, editingTransacao.mes - 1).toLocaleString('pt-BR', { month: 'short' })}).
                    </div>

                    <div>
                        <label className="text-[10px] font-bold text-slate-500 uppercase mb-1 block">Descrição</label>
                        <input 
                            name="descricao" 
                            defaultValue={editingTransacao.descricao} 
                            className="w-full p-3 border border-slate-200 rounded-xl bg-slate-50 text-sm font-bold outline-none focus:ring-2 focus:ring-blue-500" 
                            required 
                        />
                    </div>
                    <div>
                        <label className="text-[10px] font-bold text-slate-500 uppercase mb-1 block">Valor</label>
                        <input 
                            name="valor" 
                            type="number" 
                            step="0.01" 
                            defaultValue={editingTransacao.valor} 
                            className="w-full p-3 border border-slate-200 rounded-xl bg-slate-50 text-sm font-bold outline-none focus:ring-2 focus:ring-blue-500" 
                            required 
                        />
                    </div>

                    <button className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-xl font-bold text-sm shadow-lg shadow-blue-200 transition">
                        SALVAR ALTERAÇÕES
                    </button>
                </form>
            </div>
        </div>
      )}

    </div>
  );
}