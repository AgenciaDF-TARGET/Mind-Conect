
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Search, UserPlus } from "lucide-react";

const suggestedUsers = [
  {
    name: "Fernanda Lima",
    title: "Especialista em Marketing Digital",
    avatarUrl: "https://placehold.co/100x100.png",
    fallback: "FL",
    mutual: 5,
  },
  {
    name: "Ricardo Alves",
    title: "Desenvolvedor Full-Stack | React & Node.js",
    avatarUrl: "https://placehold.co/100x100.png",
    fallback: "RA",
    mutual: 3,
  },
  {
    name: "Juliana Moreira",
    title: "Designer UI/UX",
    avatarUrl: "https://placehold.co/100x100.png",
    fallback: "JM",
    mutual: 8,
  },
  {
    name: "Lucas Martins",
    title: "Gerente de Projetos",
    avatarUrl: "https://placehold.co/100x100.png",
    fallback: "LM",
    mutual: 2,
  },
    {
    name: "Mariana Costa",
    title: "Analista de Dados",
    avatarUrl: "https://placehold.co/100x100.png",
    fallback: "MC",
    mutual: 11,
  },
  {
    name: "Pedro Santos",
    title: "Fundador da Startup X",
    avatarUrl: "https://placehold.co/100x100.png",
    fallback: "PS",
    mutual: 7,
  },
];


export default function ConnectionsPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold tracking-tight">Gerencie suas Conexões</h1>
      
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
        <Input placeholder="Buscar por nome, cargo ou empresa..." className="pl-10" />
      </div>

      <Tabs defaultValue="suggestions">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="suggestions">Sugestões</TabsTrigger>
          <TabsTrigger value="following">Seguindo (231)</TabsTrigger>
          <TabsTrigger value="followers">Seguidores (489)</TabsTrigger>
        </TabsList>
        <TabsContent value="suggestions">
            <Card>
                <CardHeader>
                    <CardTitle>Pessoas que talvez você conheça</CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {suggestedUsers.map((user) => (
                        <Card key={user.name} className="flex flex-col items-center text-center p-6 shadow-lg hover:shadow-xl transition-shadow duration-300">
                            <Avatar className="h-24 w-24 mb-4">
                                <AvatarImage src={user.avatarUrl} alt={user.name} data-ai-hint="person avatar" />
                                <AvatarFallback>{user.fallback}</AvatarFallback>
                            </Avatar>
                            <h3 className="font-semibold text-lg">{user.name}</h3>
                            <p className="text-sm text-muted-foreground mb-2">{user.title}</p>
                            <p className="text-xs text-muted-foreground mb-4">{user.mutual} conexões em comum</p>
                            <Button className="w-full">
                                <UserPlus className="mr-2 h-4 w-4" />
                                Conectar
                            </Button>
                        </Card>
                    ))}
                </CardContent>
            </Card>
        </TabsContent>
        <TabsContent value="following">
           <p className="text-center text-muted-foreground py-10">Você ainda não está seguindo ninguém.</p>
        </TabsContent>
        <TabsContent value="followers">
            <p className="text-center text-muted-foreground py-10">Você ainda não tem seguidores.</p>
        </TabsContent>
      </Tabs>
    </div>
  )
}
