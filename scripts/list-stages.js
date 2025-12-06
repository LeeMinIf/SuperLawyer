// List all stages by file type
const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()

async function listStages() {
  console.log('📋 Listing all stages by file type...\n')

  const fileTypes = ['SPA', 'LOAN', 'POT', 'POC', 'Litigation', 'Developer']

  for (const fileType of fileTypes) {
    const stages = await prisma.stageMaster.findMany({
      where: {
        OR: [
          { category: fileType },
          { fileType: fileType }
        ]
      },
      orderBy: {
        sequenceOrder: 'asc'
      }
    })

    console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`)
    console.log(`${fileType} - Total Stages: ${stages.length}`)
    console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`)

    stages.forEach((stage) => {
      console.log(`ID: ${stage.id.toString().padStart(3, ' ')} | [${stage.sequenceOrder.toString().padStart(2, ' ')}] ${stage.stageCode.padEnd(8, ' ')} - ${stage.stageName}`)
    })

    if (stages.length > 0) {
      console.log(`First ID: ${stages[0].id}, Last ID: ${stages[stages.length - 1].id}\n`)
    }
  }
}

listStages()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
