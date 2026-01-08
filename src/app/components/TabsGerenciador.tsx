"use client";

import { useState, useMemo } from "react";
import { CreditCard, LayoutGrid, Plus, Calendar, X, Wallet, Edit2, Trash2, Filter, ArrowUpDown } from "lucide-react";
import { criarCartao, criarCompraCartao, deletarTransacaoPorId, editarTransacao } from "../actions";

export function TabsGerenciador({ children, cartoes = [], categorias = [], transacoes = [] }: any) {
  const [activeTab, setActiveTab] = useState<"PLANILHA" | "CARTOES">("PLANILHA");
  
  // Estados de Filtro e Ordenação
  const [filtroCartao, setFiltroCartao] = useState<string>("TODOS");
  const [filtroMes, setFiltroMes] = useState<string>("TODOS");
  const [ordenacao, setOrdenacao] = useState<string>("DATA_ASC"); 

  // Modais
  const [showModalCartao, setShowModalCartao] = useState(false);
  const [showModalDespesa, setShowModalDespesa] = useState(false);
  const [editingTransacao, setEditingTransacao] = useState<any | null>(null);

  // 1. LÓGICA PARA ENCONTRAR A CATEGORIA PADRÃO "CARTÃO"
  const categoriaCartaoPadrao = useMemo(() => {
    return categorias.find((c: any) => 
        c.nome.toLowerCase().includes("cartão") || 
        c.nome.toLowerCase().includes("cartao")
    );
  }, [categorias]);

  // 2. Filtra apenas transações que pertencem a um cartão
  const todasComprasCartao = transacoes.filter((t: any) => t.cartaoId !== null);

  // 3. Calcula totais por cartão
  const getTotalGeralPorCartao = (idCartao: string) => {
     return todasComprasCartao
        .filter((t: any) => t.cartaoId === idCartao)
        .reduce((acc: number, t: any) => acc + t.valor, 0);
  };

  // 4. Aplica Filtros e Ordenação
  const transacoesProcessadas = useMemo(() => {
    let dados = [...todasComprasCartao];

    if (filtroMes !== "TODOS") {
        dados = dados.filter((t) => t.mes === Number(filtroMes));
    }

    dados.sort((a, b) => {
        if (ordenacao === "DATA_DESC") { 
            if (a.ano !== b.ano) return b.ano - a.ano;
            return b.mes - a.mes;
        }
        if (ordenacao === "DATA_ASC") { 
            if (a.ano !== b.ano) return a.ano - b.ano;
            return a.mes - b.mes;
        }
        if (ordenacao === "VALOR_DESC") return b.valor - a.valor;
        if (ordenacao === "VALOR_ASC") return a.valor - b.valor;
        return 0;
    });

    return dados;
  }, [todasComprasCartao, filtroMes, ordenacao]);

  const cartoesVisiveis = useMemo(() => {
      if (filtroCartao === "TODOS") return cartoes;
      return cartoes.filter((c: any) => c.id === filtroCartao);
  }, [cartoes, filtroCartao]);

  // Auxiliar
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
                <p className="text-slate-500 text-sm mt-1">Visualize seus limites e gastos por cartão.</p>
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

        {/* CARDS DOS CARTÕES (VISÃO GERAL) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
            {cartoes.length === 0 && (
                <div className="col-span-full py-12 flex flex-col items-center justify-center bg-white rounded-3xl border-2 border-dashed border-slate-200">
                    <CreditCard size={40} className="text-slate-300 mb-4" />
                    <p className="text-slate-500 font-medium">Nenhum cartão cadastrado.</p>
                </div>
            )}
            {cartoes.map((c: any) => {
                const totalGasto = getTotalGeralPorCartao(c.id);
                return (
                <div key={c.id} className="group relative h-48 rounded-3xl p-6 text-white shadow-xl shadow-slate-200 flex flex-col justify-between overflow-hidden hover:-translate-y-1 transition-all"
                     style={{ background: `linear-gradient(135deg, ${c.cor}, #111827)` }}>
                    <div className="absolute top-0 right-0 w-64 h-64 bg-white opacity-5 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl pointer-events-none"></div>
                    <div className="relative z-10 flex justify-between items-start">
                        <span className="font-bold text-xl tracking-wide">{c.nome}</span>
                        <CreditCard className="opacity-80" size={24} />
                    </div>
                    <div className="relative z-10 flex justify-between items-end">
                        <div>
                            <p className="text-[10px] opacity-60 uppercase font-bold tracking-wider mb-1">Vencimento</p>
                            <span className="text-xl font-mono font-bold">Dia {c.vencimento}</span>
                        </div>
                        <div className="text-right">
                             <p className="text-[10px] opacity-60 uppercase font-bold tracking-wider mb-1">Total Acumulado</p>
                             <span className="text-2xl font-black tracking-tight">
                                {totalGasto.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                             </span>
                        </div>
                    </div>
                </div>
            )})}
        </div>

        {/* ÁREA DE FILTROS */}
        <div className="bg-white rounded-3xl shadow-xl shadow-slate-200/50 border border-slate-100 overflow-hidden mb-8">
            <div className="px-6 py-4 flex flex-col lg:flex-row gap-4 justify-between items-center bg-slate-50/50">
                <div className="flex items-center gap-2">
                    <Wallet className="text-slate-400" size={20} />
                    <h3 className="font-bold text-slate-800">Filtros de Visualização</h3>
                </div>

                <div className="flex flex-wrap gap-2 w-full lg:w-auto">
                    {/* Filtro Cartão */}
                    <div className="relative group flex-1 lg:flex-none">
                        <CreditCard className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14}/>
                        <select 
                            value={filtroCartao}
                            onChange={(e) => setFiltroCartao(e.target.value)}
                            className="w-full pl-9 pr-8 py-2 bg-white border border-slate-200 rounded-lg text-xs font-bold text-slate-600 outline-none focus:border-purple-500 appearance-none cursor-pointer"
                        >
                            <option value="TODOS">Todos os Cartões</option>
                            {cartoes.map((c: any) => <option key={c.id} value={c.id}>{c.nome}</option>)}
                        </select>
                    </div>

                    {/* Filtro Mês */}
                    <div className="relative group flex-1 lg:flex-none">
                        <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14}/>
                        <select 
                            value={filtroMes}
                            onChange={(e) => setFiltroMes(e.target.value)}
                            className="w-full pl-9 pr-8 py-2 bg-white border border-slate-200 rounded-lg text-xs font-bold text-slate-600 outline-none focus:border-purple-500 appearance-none cursor-pointer"
                        >
                            <option value="TODOS">Todos os Meses</option>
                            {Array.from({length: 12}, (_, i) => (
                                <option key={i} value={i+1}>{new Date(0, i).toLocaleString('pt-BR', {month:'short'}).toUpperCase()}</option>
                            ))}
                        </select>
                    </div>

                    {/* Ordenação */}
                    <div className="relative group flex-1 lg:flex-none">
                        <ArrowUpDown className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14}/>
                        <select 
                            value={ordenacao}
                            onChange={(e) => setOrdenacao(e.target.value)}
                            className="w-full pl-9 pr-8 py-2 bg-white border border-slate-200 rounded-lg text-xs font-bold text-slate-600 outline-none focus:border-purple-500 appearance-none cursor-pointer"
                        >
                            <option value="DATA_ASC">Data (Jan → Dez)</option>
                            <option value="DATA_DESC">Data (Dez → Jan)</option>
                            <option value="VALOR_DESC">Valor (Maior)</option>
                            <option value="VALOR_ASC">Valor (Menor)</option>
                        </select>
                    </div>
                </div>
            </div>
        </div>

        {/* LISTAGEM SEPARADA POR CARTÃO */}
        <div className="space-y-8">
            {cartoesVisiveis.map((cartao: any) => {
                const transacoesDoCartao = transacoesProcessadas.filter((t) => t.cartaoId === cartao.id);
                if (transacoesDoCartao.length === 0) return null;

                const totalTabela = transacoesDoCartao.reduce((acc, curr) => acc + curr.valor, 0);

                return (
                    <div key={cartao.id} className="bg-white rounded-3xl shadow-lg border border-slate-100 overflow-hidden animate-in fade-in slide-in-from-bottom-2">
                        <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center" style={{ borderLeft: `6px solid ${cartao.cor}` }}>
                            <div className="flex items-center gap-3">
                                <div className="p-2 rounded-lg bg-slate-50">
                                    <CreditCard size={20} style={{ color: cartao.cor }} />
                                </div>
                                <div>
                                    <h3 className="font-bold text-slate-800 text-lg">{cartao.nome}</h3>
                                    <p className="text-xs text-slate-400 font-medium">Vencimento dia {cartao.vencimento}</p>
                                </div>
                            </div>
                            <div className="text-right">
                                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Total Listado</p>
                                <p className="font-bold text-slate-900 text-lg">
                                    {totalTabela.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                                </p>
                            </div>
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead className="bg-slate-50/50 text-slate-400 font-bold text-[10px] uppercase tracking-widest border-b border-slate-100">
                                    <tr>
                                        <th className="px-6 py-3 pl-8 w-1/2">Descrição / Parcela</th>
                                        <th className="px-4 py-3 text-center">Mês Ref.</th>
                                        <th className="px-4 py-3 text-right">Valor</th>
                                        <th className="px-6 py-3 text-right">Ações</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-50">
                                    {transacoesDoCartao.map((t: any) => (
                                        <tr key={t.id} className="hover:bg-slate-50 transition-colors group">
                                            <td className="px-6 py-4 pl-8 font-semibold text-slate-700">{t.descricao}</td>
                                            <td className="px-4 py-4 text-center">
                                                <span className="inline-block px-2 py-1 bg-slate-100 rounded text-slate-600 text-xs font-bold border border-slate-200">
                                                    {new Date(0, t.mes - 1).toLocaleString('pt-BR', { month: 'short' }).toUpperCase()}/{t.ano}
                                                </span>
                                            </td>
                                            <td className="px-4 py-4 text-right font-bold text-slate-800">
                                                {t.valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                    <button onClick={() => setEditingTransacao(t)} className="p-1.5 bg-white border border-slate-200 text-blue-600 rounded-lg hover:bg-blue-50 transition shadow-sm"><Edit2 size={14} /></button>
                                                    <form action={async () => {
                                                        if(confirm("Tem certeza que deseja excluir este lançamento?")) { await deletarTransacaoPorId(t.id); }
                                                    }}>
                                                        <button className="p-1.5 bg-white border border-slate-200 text-red-600 rounded-lg hover:bg-red-50 transition shadow-sm"><Trash2 size={14} /></button>
                                                    </form>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                );
            })}

            {transacoesProcessadas.length === 0 && (
                <div className="p-12 text-center text-slate-400 flex flex-col items-center bg-white rounded-3xl border border-dashed border-slate-200">
                    <Filter size={32} className="mb-2 opacity-20"/>
                    <p>Nenhum lançamento encontrado com esses filtros.</p>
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
                    const valorParcela = parseFloat(formData.get('valor') as string);
                    const qtdParcelas = parseInt(formData.get('parcelas') as string);
                    
                    if (!isNaN(valorParcela) && !isNaN(qtdParcelas)) {
                        const valorTotal = valorParcela * qtdParcelas;
                        formData.set('valor', valorTotal.toString());
                    }

                    await criarCompraCartao(formData);
                    setShowModalDespesa(false);
                }} className="p-6 space-y-4">
                    <div>
                        <label className="text-[10px] font-bold text-slate-500 uppercase">Descrição</label>
                        <input name="descricao" placeholder="Ex: iPhone 15" className="w-full p-3 border rounded-xl bg-slate-50 text-sm font-bold" required />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="text-[10px] font-bold text-slate-500 uppercase">Valor da Parcela</label>
                            <input name="valor" type="number" step="0.01" placeholder="0,00" className="w-full p-3 border rounded-xl bg-slate-50 text-sm font-bold" required />
                        </div>
                        <div>
                            <label className="text-[10px] font-bold text-slate-500 uppercase">Parcelas</label>
                            <select name="parcelas" className="w-full p-3 border rounded-xl bg-slate-50 text-sm font-bold">
                                <option value="1">À Vista (1x)</option>
                                {[2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 18, 24].map(n => (
                                    <option key={n} value={n}>{n}x</option>
                                ))}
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
                             
                             {/* AQUI ESTÁ A ALTERAÇÃO DO PADRÃO */}
                             <select 
                                name="categoriaId" 
                                className="w-full p-3 border rounded-xl bg-slate-50 text-sm font-bold"
                                defaultValue={categoriaCartaoPadrao ? categoriaCartaoPadrao.id : ""}
                             >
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

      {/* --- MODAL: EDITAR TRANSAÇÃO --- */}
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