import { ArrowRight, Trophy, Users, Lightbulb } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import Link from 'next/link'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'

const memberStats = {
  connections: 42,
  referralsMade: 15,
  rankingPoints: 1250,
  currentRank: 8,
}

const recentActivities = [
  { id: 1, description: 'Você se conectou com a Empresa X.', time: '2 horas atrás', type: 'connection' },
  { id: 2, description: 'Sua indicação para a Empresa Y foi aceita.', time: '1 dia atrás', type: 'referral' },
  { id: 3, description: 'Você participou do Workshop de Vendas.', time: '3 dias atrás', type: 'event' },
  { id: 4, description: 'Nova sugestão de conexão: Parceiro Z.', time: '4 dias atrás', type: 'suggestion' },
]

export default function DashboardPage() {
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-3xl font-bold tracking-tight">Painel do Membro</h1>
      
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Conexões Ativas</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{memberStats.connections}</div>
            <p className="text-xs text-muted-foreground">+5 no último mês</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pontos no Ranking</CardTitle>
            <Trophy className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{memberStats.rankingPoints}</div>
            <p className="text-xs text-muted-foreground">Posição atual: #{memberStats.currentRank}</p>
          </CardContent>
        </Card>
         <Card className="col-span-1 md:col-span-2 bg-secondary/50 border-primary/50 border-dashed">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-primary">Explore Novas Conexões</CardTitle>
             <Lightbulb className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent className='flex items-center justify-between'>
            <p className="text-sm text-secondary-foreground">Nossa IA encontrou novos parceiros para você.</p>
            <Button asChild>
              <Link href="/dashboard/conexoes">
                Ver Sugestões <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Atividade Recente</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Descrição</TableHead>
                <TableHead className='text-right'>Horário</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {recentActivities.map((activity) => (
                <TableRow key={activity.id}>
                  <TableCell className='font-medium'>{activity.description}</TableCell>
                  <TableCell className='text-right text-muted-foreground'>{activity.time}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
