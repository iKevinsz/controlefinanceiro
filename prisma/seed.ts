// prisma/seed.ts
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('Iniciando o seed...')

  // 1. Cria ou garante a categoria "Salário"
  await prisma.categoria.upsert({
    where: { id: 'cat_salario_seed' }, // ID fixo para garantir que não duplique
    update: {}, // Se já existe, não faz nada
    create: {
      id: 'cat_salario_seed',
      nome: 'Salário',
      tipo: 'RECEITA',
      ordem: 0
    }
  })

  // 2. Cria ou garante a categoria "Extra"
  await prisma.categoria.upsert({
    where: { id: 'cat_extra_seed' },
    update: {},
    create: {
      id: 'cat_extra_seed',
      nome: 'Extra',
      tipo: 'RECEITA',
      ordem: 1
    }
  })

  console.log('Categorias criadas com sucesso!')
}

main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async (e) => {
    console.error(e)
    await prisma.$disconnect()
    process.exit(1)
  })