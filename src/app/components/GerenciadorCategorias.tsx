"use client";

import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { Settings, GripVertical, Trash2, Edit2, Check, X } from "lucide-react";
import { DndContext, closestCenter, DragEndEvent } from "@dnd-kit/core";
import { arrayMove, SortableContext, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { reordenarCategorias, editarCategoria, deletarCategoria } from "../actions";

type Categoria = { id: string; nome: string; ordem: number };

interface Props {
  categorias: Categoria[];
  tipo: "RECEITA" | "DESPESA";
}

export function GerenciadorCategorias({ categorias, tipo }: Props) {
  const [isOpen, setIsOpen] = useState(false);
  const [items, setItems] = useState(categorias);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setItems(categorias);
    setMounted(true);
  }, [categorias]);

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    
    if (over && active.id !== over.id) {
      setItems((items) => {
        const oldIndex = items.findIndex((i) => i.id === active.id);
        const newIndex = items.findIndex((i) => i.id === over.id);
        const newOrder = arrayMove(items, oldIndex, newIndex);
        
        const updateData = newOrder.map((cat, idx) => ({ id: cat.id, ordem: idx }));
        reordenarCategorias(updateData);
        
        return newOrder;
      });
    }
  };

  return (
    <>
      <button 
        onClick={() => setIsOpen(true)}
        className="p-1.5 rounded-md hover:bg-gray-200/50 text-gray-400 hover:text-gray-700 transition-all cursor-pointer"
        title="Gerenciar Categorias"
      >
        <Settings size={16} />
      </button>

      {isOpen && mounted && createPortal(
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[9999] flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden flex flex-col max-h-[80vh] animate-in zoom-in-95">
            
            <div className="p-5 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
              <h3 className="font-bold text-gray-800 flex items-center gap-2">
                <Settings size={18} className="text-blue-600" />
                Gerenciar {tipo === "RECEITA" ? "Receitas" : "Despesas"}
              </h3>
              <button onClick={() => setIsOpen(false)} className="p-2 hover:bg-gray-200 rounded-full transition-colors"><X size={20}/></button>
            </div>

            <div className="p-4 overflow-y-auto bg-gray-50 flex-1">
              <DndContext collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
                <SortableContext items={items} strategy={verticalListSortingStrategy}>
                  <div className="space-y-2">
                    {items.map((cat) => (
                      <ItemLista key={cat.id} categoria={cat} />
                    ))}
                  </div>
                </SortableContext>
              </DndContext>
              
              {items.length === 0 && (
                <p className="text-center text-gray-400 text-sm py-8">Nenhuma categoria encontrada.</p>
              )}
            </div>

            <div className="p-4 border-t border-gray-100 bg-white text-xs text-center text-gray-400">
              Arraste pelos pontinhos (⋮⋮) para reordenar
            </div>
          </div>
        </div>,
        document.body // Portal para o body
      )}
    </>
  );
}

// Componente individual (Mantenha igual, mas incluí aqui para facilitar)
function ItemLista({ categoria }: { categoria: Categoria }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: categoria.id });
  
  const style = { 
    transform: CSS.Transform.toString(transform), 
    transition, 
    zIndex: isDragging ? 50 : "auto", 
    position: "relative" as const 
  };
  
  const [isEditing, setIsEditing] = useState(false);
  const [nome, setNome] = useState(categoria.nome);

  const handleSave = async () => {
    if (nome !== categoria.nome) {
      await editarCategoria(categoria.id, nome);
    }
    setIsEditing(false);
  };

  const handleDelete = async () => {
    if (confirm("Tem certeza? Isso apagará o histórico dessa categoria.")) {
      await deletarCategoria(categoria.id);
    }
  }

  return (
    <div 
      ref={setNodeRef} 
      style={style} 
      className={`bg-white p-3 rounded-xl border border-gray-200 shadow-sm flex items-center gap-3 group ${isDragging ? 'shadow-xl ring-2 ring-blue-500 opacity-90' : ''}`}
    >
      <div {...attributes} {...listeners} className="cursor-grab active:cursor-grabbing text-gray-300 hover:text-gray-600 p-1">
        <GripVertical size={20} />
      </div>

      <div className="flex-1">
        {isEditing ? (
          <div className="flex items-center gap-2">
            <input 
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              className="w-full bg-blue-50 px-2 py-1 rounded text-sm outline-none border border-blue-200 text-gray-800"
              autoFocus
            />
            <button onClick={handleSave} className="text-emerald-600 hover:bg-emerald-50 p-1 rounded"><Check size={16}/></button>
            <button onClick={() => { setIsEditing(false); setNome(categoria.nome); }} className="text-red-400 hover:bg-red-50 p-1 rounded"><X size={16}/></button>
          </div>
        ) : (
          <span className="text-sm font-medium text-gray-700 block">{categoria.nome}</span>
        )}
      </div>

      {!isEditing && (
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button onClick={() => setIsEditing(true)} className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
            <Edit2 size={14} />
          </button>
          <button onClick={handleDelete} className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors">
            <Trash2 size={14} />
          </button>
        </div>
      )}
    </div>
  );
}