'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent } from '@/components/ui/card'
import { Loader2 } from 'lucide-react'

export default function Home() {
  const router = useRouter()
  const [isRedirecting, setIsRedirecting] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsRedirecting(true)
      // Usar replace ao invés de push para evitar conflitos de prefetch
      router.replace('/produtos')
    }, 500)

    return () => clearTimeout(timer)
  }, [router])

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <Card className="w-96">
        <CardContent className="p-6">
          <div className="flex flex-col items-center space-y-4">
            <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
            <div className="text-center">
              <h2 className="text-lg font-semibold">Carregando Sistema</h2>
              <p className="text-sm text-gray-600 mt-1">
                {isRedirecting ? 'Redirecionando...' : 'Inicializando...'}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
