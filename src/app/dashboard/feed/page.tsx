import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { MapPin, Tag, Search, Flame, Heart, MessageCircle, Share2 } from "lucide-react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"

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
    image: 'https://placehold.co/600x400.png',
    imageHint: 'business handshake'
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
    image: 'https://placehold.co/600x400.png',
    imageHint: 'office developer'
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
    image: 'https://placehold.co/600x400.png',
    imageHint: 'conference workshop'
  },
]

export default function FeedPage() {
  return (
    <div className="max-w-2xl mx-auto flex flex-col gap-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-xl font-bold">Filtrar Feed</CardTitle>
          <p className="text-muted-foreground text-sm">
            Encontre as atividades mais relevantes para você.
          </p>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="relative">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input id="location" placeholder="Sua localização: São Paulo, SP" className="pl-10" />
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
            <div className="md:col-span-2">
              <Button className="w-full">
                <Search className="mr-2 h-4 w-4" />
                Filtrar Atividades
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
      
      <div className="space-y-6">
        {activities.map(activity => (
          <Card key={activity.id} className={`overflow-hidden ${activity.isHighlight ? 'border-primary border-2' : ''}`}>
            <CardHeader className="flex flex-row items-center gap-3 p-4">
                <Avatar>
                    <AvatarImage src={activity.avatar} alt={activity.user} data-ai-hint="person avatar" />
                    <AvatarFallback>{activity.user.substring(0,2)}</AvatarFallback>
                </Avatar>
                <div className="flex-1">
                    <p className="text-sm font-semibold">
                      {activity.user}
                    </p>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <span className="flex items-center"><MapPin className="h-3 w-3 mr-1" /> {activity.location}</span>
                         <span>&middot;</span>
                        <span>{activity.time}</span>
                    </div>
                </div>
                 {activity.isHighlight && (
                 <div className="hidden sm:flex items-center gap-2 text-sm text-primary font-semibold">
                    <Flame className="h-4 w-4"/>
                    <span>Perto de você</span>
                </div>
              )}
            </CardHeader>
            <CardContent className="p-0">
               <img src={activity.image} alt={activity.target} className="w-full h-auto object-cover" data-ai-hint={activity.imageHint} />
               <div className="p-4">
                 <p className="text-sm">
                    <span className="font-bold">{activity.user}</span> {activity.action} <span className="font-bold text-primary">{activity.target}</span>.
                </p>
               </div>
            </CardContent>
            <CardFooter className="p-2 px-4 flex justify-between">
                <div className="flex gap-2">
                    <Button variant="ghost" size="icon">
                        <Heart className="h-5 w-5" />
                    </Button>
                    <Button variant="ghost" size="icon">
                        <MessageCircle className="h-5 w-5" />
                    </Button>
                    <Button variant="ghost" size="icon">
                        <Share2 className="h-5 w-5" />
                    </Button>
                </div>
                 <Badge variant="secondary">{activity.category}</Badge>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  )
}
