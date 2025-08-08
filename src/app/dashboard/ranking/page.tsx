import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Trophy } from 'lucide-react'

const rankingData = [
  { rank: 1, name: 'Ana Silva', points: 3200, referrals: 25, deals: 10, avatar: 'https://placehold.co/100x100.png?text=AS', hint: 'woman portrait' },
  { rank: 2, name: 'Bruno Costa', points: 2980, referrals: 22, deals: 8, avatar: 'https://placehold.co/100x100.png?text=BC', hint: 'man portrait' },
  { rank: 3, name: 'Carla Dias', points: 2950, referrals: 20, deals: 12, avatar: 'https://placehold.co/100x100.png?text=CD', hint: 'woman face' },
  { rank: 4, name: 'Daniel Alves', points: 2500, referrals: 18, deals: 7, avatar: 'https://placehold.co/100x100.png?text=DA', hint: 'man face' },
  { rank: 5, name: 'Eduarda Lima', points: 2310, referrals: 15, deals: 9, avatar: 'https://placehold.co/100x100.png?text=EL', hint: 'woman smiling' },
  { rank: 6, name: 'Felipe Mendes', points: 2100, referrals: 14, deals: 6, avatar: 'https://placehold.co/100x100.png?text=FM', hint: 'man smiling' },
  { rank: 7, name: 'Gabriela Rocha', points: 1800, referrals: 12, deals: 5, avatar: 'https://placehold.co/100x100.png?text=GR', hint: 'woman professional' },
  { rank: 8, name: 'Usuário Atual', points: 1250, referrals: 10, deals: 4, avatar: 'https://placehold.co/100x100.png?text=UA', hint: 'person avatar' },
]

const getBadgeForRank = (rank: number) => {
  if (rank === 1) return <Trophy className="h-5 w-5 text-yellow-500 fill-yellow-400" />
  if (rank === 2) return <Trophy className="h-5 w-5 text-gray-400 fill-gray-300" />
  if (rank === 3) return <Trophy className="h-5 w-5 text-orange-600 fill-orange-500" />
  return <span className="text-sm font-medium">{rank}</span>
}

export default function RankingPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className='text-2xl font-bold'>Ranking de Engajamento</CardTitle>
        <CardDescription>Veja os membros mais ativos e engajados da nossa comunidade.</CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[80px]">Posição</TableHead>
              <TableHead>Membro</TableHead>
              <TableHead className="text-right">Pontos</TableHead>
              <TableHead className="hidden md:table-cell text-right">Indicações</TableHead>
              <TableHead className="hidden md:table-cell text-right">Negócios Fechados</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rankingData.map((member) => (
              <TableRow key={member.rank} className={member.name === 'Usuário Atual' ? 'bg-secondary/80' : ''}>
                <TableCell>
                  <div className="flex items-center justify-center h-full">
                    {getBadgeForRank(member.rank)}
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <Avatar className="h-9 w-9">
                      <AvatarImage src={member.avatar} alt={member.name} data-ai-hint={member.hint} />
                      <AvatarFallback>{member.name.slice(0, 2)}</AvatarFallback>
                    </Avatar>
                    <span className="font-medium">{member.name}</span>
                     {member.name === 'Usuário Atual' && <Badge variant="outline">Você</Badge>}
                  </div>
                </TableCell>
                <TableCell className="text-right font-semibold">{member.points}</TableCell>
                <TableCell className="hidden md:table-cell text-right">{member.referrals}</TableCell>
                <TableCell className="hidden md:table-cell text-right">{member.deals}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  )
}
