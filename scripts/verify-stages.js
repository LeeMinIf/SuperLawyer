// Verify Stage Tracking - Check if stages are properly set
const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()

async function verifyStages() {
  console.log('🔍 Verifying Stage Tracking System...\n')

  // Get all files with their stages
  const files = await prisma.file.findMany({
    include: {
      client: {
        select: { name: true }
      },
      currentStage: {
        select: {
          stageCode: true,
          stageName: true,
          sequenceOrder: true
        }
      },
      fileStages: {
        include: {
          stage: {
            select: {
              stageCode: true,
              stageName: true,
              sequenceOrder: true
            }
          }
        },
        orderBy: {
          stage: {
            sequenceOrder: 'asc'
          }
        }
      }
    }
  })

  files.forEach((file, index) => {
    console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`)
    console.log(`File ${index + 1}: ${file.refNumber}`)
    console.log(`Client: ${file.client.name}`)
    console.log(`Type: ${file.fileType}`)
    console.log(`Current Stage ID: ${file.currentStageId}`)

    if (file.currentStage) {
      console.log(`Current Stage: ${file.currentStage.stageCode} - ${file.currentStage.stageName} (Order: ${file.currentStage.sequenceOrder})`)
    } else {
      console.log(`⚠️  Current Stage: NOT SET`)
    }

    console.log(`\nStage Progress:`)
    console.log(`Total FileStage Records: ${file.fileStages.length}`)

    // Show stage breakdown
    const completed = file.fileStages.filter(fs => fs.status === 'Completed')
    const inProgress = file.fileStages.filter(fs => fs.status === 'In Progress')
    const pending = file.fileStages.filter(fs => fs.status === 'Pending')

    console.log(`  ✅ Completed: ${completed.length}`)
    console.log(`  🔄 In Progress: ${inProgress.length}`)
    console.log(`  ⏳ Pending: ${pending.length}`)

    // Show first 3 and last 3 stages
    if (file.fileStages.length > 0) {
      console.log(`\nFirst 3 stages:`)
      file.fileStages.slice(0, 3).forEach(fs => {
        const icon = fs.status === 'Completed' ? '✅' : fs.status === 'In Progress' ? '🔄' : '⏳'
        console.log(`  ${icon} [${fs.stage.sequenceOrder}] ${fs.stage.stageCode} - ${fs.status}`)
      })

      if (file.fileStages.length > 6) {
        console.log(`  ... (${file.fileStages.length - 6} more stages) ...`)
      }

      if (file.fileStages.length > 3) {
        console.log(`Last 3 stages:`)
        file.fileStages.slice(-3).forEach(fs => {
          const icon = fs.status === 'Completed' ? '✅' : fs.status === 'In Progress' ? '🔄' : '⏳'
          console.log(`  ${icon} [${fs.stage.sequenceOrder}] ${fs.stage.stageCode} - ${fs.status}`)
        })
      }
    }

    console.log('')
  })

  console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`)
  console.log(`\n✅ Verification Complete!`)
  console.log(`Total Files Checked: ${files.length}\n`)
}

verifyStages()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
