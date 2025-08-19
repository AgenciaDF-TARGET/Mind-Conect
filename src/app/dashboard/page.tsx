import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export default function DashboardPage() {
  return (
    <div className="flex flex-col gap-6 py-6">
      <h1 className="text-3xl font-bold tracking-tight">Painel Principal</h1>
      
      <Card>
        <CardHeader>
          <CardTitle>Bem-vindo à ConectaMente!</CardTitle>
        </CardHeader>
        <CardContent>
          <p>Este é o seu painel. Explore as funcionalidades no menu superior para começar a se conectar, aprender e crescer.</p>
        </CardContent>
      </Card>
    </div>
  )
}
