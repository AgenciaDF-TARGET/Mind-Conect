
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Search, UserPlus } from "lucide-react";
import Link from "next/link";
import slugify from "slugify";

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

const generateSlug = (name: string) => {
    return slugify(name, { lower: true, strict: true });
}

export default function ConnectionsPage() {
  return (
    <div className="space-y-6 py-6">
      <Card>
        <CardHeader>
           <h1 className="text-2xl font-bold tracking-tight">Gerencie suas Conexões</h1>
        </CardHeader>
        <CardContent>
            <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input placeholder="Buscar por nome, cargo ou empresa..." className="pl-10" />
            </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="suggestions">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="suggestions">Sugestões</TabsTrigger>
          <TabsTrigger value="following">Seguindo (231)</TabsTrigger>
          <TabsTrigger value="followers">Seguidores (489)</TabsTrigger>
        </TabsList>
        <TabsContent value="suggestions">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {suggestedUsers.map((user) => (
                    <Card key={user.name} className="flex flex-col items-center text-center p-6 shadow-lg hover:shadow-xl transition-shadow duration-300">
                        <Link href={`/dashboard/profile/${generateSlug(user.name)}`} className="w-full">
                            <Avatar className="h-24 w-24 mb-4 mx-auto">
                                <AvatarImage src={user.avatarUrl} alt={user.name} data-ai-hint="person avatar" />
                                <AvatarFallback>{user.fallback}</AvatarFallback>
                            </Avatar>
                            <h3 className="font-semibold text-lg">{user.name}</h3>
                        </Link>
                        <p className="text-sm text-muted-foreground mb-2">{user.title}</p>
                        <p className="text-xs text-muted-foreground mb-4">{user.mutual} conexões em comum</p>
                        <Button className="w-full">
                            <UserPlus className="mr-2 h-4 w-4" />
                            Conectar
                        </Button>
                    </Card>
                ))}
            </div>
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
