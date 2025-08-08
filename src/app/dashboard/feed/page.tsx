import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { Image as ImageIcon, Video, Calendar, MapPin, Heart, MessageCircle, Share2, Flame } from "lucide-react"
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
           <div className="flex items-center gap-3">
              <Avatar>
                  <AvatarImage src="https://placehold.co/100x100.png?text=UA" alt="Usuário Atual" data-ai-hint="person avatar" />
                  <AvatarFallback>UA</AvatarFallback>
              </Avatar>
              <Textarea placeholder="No que você está pensando?" className="bg-transparent border-none focus-visible:ring-0 text-base resize-none" rows={2}/>
           </div>
        </CardHeader>
        <CardContent className="pt-0">
          <Separator className="mb-4 mt-0" />
          <div className="flex justify-between items-center">
            <div className="flex gap-1 md:gap-2">
              <Button variant="ghost" size="sm">
                <ImageIcon className="h-5 w-5 text-green-500" />
                <span className="hidden md:inline-block ml-2">Foto</span>
              </Button>
              <Button variant="ghost" size="sm">
                <Video className="h-5 w-5 text-red-500" />
                <span className="hidden md:inline-block ml-2">Vídeo</span>
              </Button>
              <Button variant="ghost" size="sm">
                <Calendar className="h-5 w-5 text-blue-500" />
                 <span className="hidden md:inline-block ml-2">Evento</span>
              </Button>
            </div>
            <Button>Publicar</Button>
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
