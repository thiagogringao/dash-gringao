import { NextResponse } from 'next/server'
import { BackupService } from '@/lib/backup-service'

export async function POST() {
  try {
    const backupService = new BackupService()
    const results = await backupService.executeFullBackup()

    return NextResponse.json({
      success: true,
      message: 'Backup incremental executado com sucesso',
      results,
      timestamp: new Date().toISOString()
    })

  } catch (error) {
    console.error('Erro durante backup:', error)

    return NextResponse.json(
      {
        success: false,
        error: 'Erro ao executar backup',
        details: error instanceof Error ? error.message : 'Erro desconhecido'
      },
      { status: 500 }
    )
  }
}

export async function GET() {
  try {
    const backupService = new BackupService()
    const status = await backupService.getBackupStatus()

    return NextResponse.json({
      success: true,
      status,
      timestamp: new Date().toISOString()
    })

  } catch (error) {
    console.error('Erro ao obter status do backup:', error)

    return NextResponse.json(
      {
        success: false,
        error: 'Erro ao obter status do backup',
        details: error instanceof Error ? error.message : 'Erro desconhecido'
      },
      { status: 500 }
    )
  }
}