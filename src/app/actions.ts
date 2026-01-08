"use server";

import { PrismaClient } from "@prisma/client";
import { revalidatePath } from "next/cache";

const prisma = new PrismaClient();

// =========================================================
// 1. PLANILHA (CÉLULAS)
// =========================================================

export async function atualizarCelula(
  valor: number, 
  categoriaId: string, 
  mes: number, 
  ano: number, 
  tipo: "RECEITA" | "DESPESA"
) {
  const transacaoExistente = await prisma.transacao.findFirst({
    where: { categoriaId, mes, ano }
  });

  if (transacaoExistente) {
    if (valor === 0) {
      await prisma.transacao.delete({ where: { id: transacaoExistente.id } });
    } else {
      await prisma.transacao.update({
        where: { id: transacaoExistente.id },
        data: { valor }
      });
    }
  } else {
    if (valor > 0) {
      await prisma.transacao.create({
        data: {
          valor,
          categoriaId,
          mes,
          ano,
          descricao: "Lançamento na Planilha",
          // REMOVIDO: data: new Date(...)
        }
      });
    }
  }
  revalidatePath("/");
}

export async function deletarTransacao(categoriaId: string, mes: number, ano: number) {
  const transacao = await prisma.transacao.findFirst({
    where: { categoriaId, mes, ano }
  });

  if (transacao) {
    await prisma.transacao.delete({
      where: { id: transacao.id }
    });
    revalidatePath("/");
  }
}

// =========================================================
// 2. CATEGORIAS (CRIAR, EDITAR, DELETAR, REORDENAR)
// =========================================================

export async function criarNovaCategoria(nome: string, tipo: "RECEITA" | "DESPESA") {
  try {
    // 1. Descobre qual é a última ordem para colocar a nova categoria no final da lista
    const ultimaCategoria = await prisma.categoria.findFirst({
      where: { tipo },
      orderBy: { ordem: 'desc' }
    });

    const novaOrdem = (ultimaCategoria?.ordem || 0) + 1;

    // 2. Cria a categoria no banco
    await prisma.categoria.create({
      data: {
        nome,
        tipo,
        ordem: novaOrdem
      }
    });

    // 3. Atualiza a tela para exibir a nova categoria
    revalidatePath("/");
    return { success: true };
  } catch (error) {
    console.error("Erro ao criar categoria:", error);
    throw new Error("Falha ao criar categoria");
  }
}

export async function editarCategoria(id: string, novoNome: string) {
  if (!id || !novoNome) return;
  
  await prisma.categoria.update({
    where: { id },
    data: { nome: novoNome }
  });
  
  revalidatePath("/");
}

export async function deletarCategoria(id: string) {
  if (!id) return;

  await prisma.transacao.deleteMany({
    where: { categoriaId: id }
  });

  await prisma.categoria.delete({
    where: { id }
  });

  revalidatePath("/");
}

export async function reordenarCategorias(itens: { id: string; ordem: number }[]) {
  const updates = itens.map((item) =>
    prisma.categoria.update({
      where: { id: item.id },
      data: { ordem: item.ordem },
    })
  );

  await prisma.$transaction(updates);
  revalidatePath("/");
}

// =========================================================
// 3. CARTÕES DE CRÉDITO E COMPRAS
// =========================================================

export async function criarCartao(nome: string, cor: string, vencimento: number) {
    if (!nome) return;

    await prisma.cartao.create({
        data: { nome, cor, vencimento }
    });

    revalidatePath("/");
}

export async function criarCompraCartao(formData: FormData) {
    const descricao = formData.get("descricao") as string;
    const valorTotal = parseFloat(formData.get("valor") as string);
    const parcelas = parseInt(formData.get("parcelas") as string);
    const cartaoId = formData.get("cartaoId") as string;
    const categoriaId = formData.get("categoriaId") as string;
    
    const mesInicial = parseInt(formData.get("mes") as string);
    const anoInicial = parseInt(formData.get("ano") as string);

    if (!descricao || !valorTotal || !cartaoId || !categoriaId) return;

    const valorParcela = valorTotal / parcelas;

    for (let i = 0; i < parcelas; i++) {
        let mesAtual = mesInicial + i;
        let anoAtual = anoInicial;

        while (mesAtual > 12) {
            mesAtual -= 12;
            anoAtual++;
        }

        await prisma.transacao.create({
            data: {
                descricao: `${descricao} (${i + 1}/${parcelas})`,
                valor: valorParcela,
                categoriaId,
                cartaoId,
                mes: mesAtual,
                ano: anoAtual,
                // REMOVIDO: data: new Date(...)
            }
        });
    }

    revalidatePath("/");
}

// =========================================================
// 4. GERENCIAMENTO ESPECÍFICO (EDITAR/DELETAR POR ID)
// =========================================================

export async function deletarTransacaoPorId(id: string) {
    if (!id) return;
    await prisma.transacao.delete({ where: { id } });
    revalidatePath("/");
}

export async function editarTransacao(id: string, formData: FormData) {
    const descricao = formData.get("descricao") as string;
    const valor = parseFloat(formData.get("valor") as string);

    if (!id || !descricao || !valor) return;

    await prisma.transacao.update({
        where: { id },
        data: {
            descricao,
            valor
        }
    });
    revalidatePath("/");
}