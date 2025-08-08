
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { MapPin, Calendar, Tag, Search, Flame } from "lucide-react"

const activities = [
  {
    id: 1,
    user: 'Ana Silva',
    avatar: 'https://placehold.co/100x100.png?text=AS',
    action: 'se conectou com',
    target: 'Bruno Costa',
    time: '2 horas atrás',
    location: 'São Paulo, SP',
    category: 'Networking',
    isHighlight: true,
  },
  {
    id: 2,
    user: 'Empresa X',
    avatar: 'https://placehold.co/100x100.png?text=EX',
    action: 'publicou uma nova oportunidade',
    target: 'Desenvolvedor Frontend',
    time: '5 horas atrás',
    location: 'Remoto',
    category: 'Vaga',
  },
  {
    id: 3,
    user: 'Carla Dias',
    avatar: 'https://placehold.co/100x100.png?text=CD',
    action: 'confirmou presença no evento',
    target: 'Workshop de Vendas',
    time: '1 dia atrás',
    location: 'Belo Horizonte, MG',
    category: 'Evento',
  },
  {
    id: 4,
    user: 'Daniel Alves',
    avatar: 'https://placehold.co/100x100.png?text=DA',
    action: 'indicou',
    target: 'Fornecedor Z',
    time: '2 dias atrás',
    location: 'Rio de Janeiro, RJ',
    category: 'Indicação',
  },
    {
    id: 5,
    user: 'Eduarda Lima',
    avatar: 'https://placehold.co/100x100.png?text=EL',
    action: 'se conectou com',
    target: 'Felipe Mendes',
    time: '3 dias atrás',
    location: 'São Paulo, SP',
    category: 'Networking',
  },
]

export default function FeedPage() {
  return (
    <div className="flex flex-col gap-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl font-bold">Feed de Atividades</CardTitle>
          <p className="text-muted-foreground">
            Acompanhe as últimas atividades da rede e encontre oportunidades.
          </p>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <div className="md:col-span-2">
                 <div className="relative">
                    <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input id="location" placeholder="Sua localização: São Paulo, SP" className="pl-10" />
                 </div>
            </div>
            <div>
              <Select>
                <SelectTrigger>
                  <Tag className="mr-2 h-4 w-4 text-muted-foreground" />
                  <SelectValue placeholder="Todas as Categorias" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="networking">Networking</SelectItem>
                  <SelectItem value="vaga">Vagas</SelectItem>
                  <SelectItem value="evento">Eventos</SelectItem>
                  <SelectItem value="indicacao">Indicações</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Input type="date" id="date" />
            </div>
          </div>
          <div className="mt-4">
             <Button className="w-full md:w-auto">
                <Search className="mr-2 h-4 w-4" />
                Filtrar Atividades
            </Button>
          </div>
        </CardContent>
      </Card>
      
      <div className="space-y-4">
        {activities.map(activity => (
          <Card key={activity.id} className={activity.isHighlight ? 'border-primary border-2' : ''}>
            <CardContent className="p-4 flex items-start gap-4">
              <img src={activity.avatar} alt={activity.user} className="w-12 h-12 rounded-full" data-ai-hint="person avatar" />
              <div className="flex-1">
                <p className="text-sm">
                  <span className="font-bold">{activity.user}</span> {activity.action} <span className="font-bold text-primary">{activity.target}</span>.
                </p>
                <div className="flex items-center gap-4 text-xs text-muted-foreground mt-1">
                  <span>{activity.time}</span>
                  <span className="flex items-center"><MapPin className="h-3 w-3 mr-1" /> {activity.location}</span>
                  <span className="flex items-center"><Tag className="h-3 w-3 mr-1" /> {activity.category}</span>
                </div>
              </div>
              {activity.isHighlight && (
                 <div className="hidden sm:flex items-center gap-2 text-sm text-primary font-semibold">
                    <Flame className="h-4 w-4"/>
                    <span>Perto de você</span>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
