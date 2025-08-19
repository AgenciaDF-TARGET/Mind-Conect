import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export default function DashboardPage() {
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-3xl font-bold tracking-tight">Painel Principal</h1>
      
      <Card>
        <CardHeader>
          <CardTitle>Bem-vindo!</CardTitle>
        </CardHeader>
        <CardContent>
          <p>Este é o seu painel. Comece a construir sua aplicação a partir daqui.</p>
        </CardContent>
      </Card>
    </div>
  )
}
