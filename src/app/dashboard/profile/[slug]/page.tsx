
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Edit, Plus, ThumbsUp, MessageSquare } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

const profileData = {
    name: "Fernanda Lima",
    title: "Especialista em Marketing Digital | Ajudando marcas a crescerem online",
    avatarUrl: "https://placehold.co/150x150.png",
    coverUrl: "https://placehold.co/800x200.png",
    connections: 489,
    location: "São Paulo, Brasil",
    about: "Apaixonada por marketing digital, com mais de 8 anos de experiência em estratégias de SEO, mídias sociais e campanhas de performance. Meu objetivo é conectar marcas com seu público-alvo de forma autêntica e eficaz, gerando resultados mensuráveis. Atualmente, busco novos desafios e oportunidades de colaboração.",
    recommendations: [
        {
            author: { name: "Ricardo Alves", title: "Desenvolvedor Full-Stack", avatarUrl: "https://placehold.co/100x100.png" },
            text: "Fernanda é uma profissional de marketing excepcional. Sua visão estratégica e conhecimento técnico foram fundamentais para o sucesso do nosso último projeto. Ela é proativa, criativa e tem uma capacidade incrível de transformar ideias em resultados concretos."
        },
        {
            author: { name: "Juliana Moreira", title: "Designer UI/UX", avatarUrl: "https://placehold.co/100x100.png" },
            text: "Trabalhar com a Fernanda é uma experiência fantástica. Ela entende profundamente as necessidades do usuário e colabora de forma muito eficiente com a equipe de design. Suas campanhas são sempre bem pensadas e visualmente atraentes."
        }
    ],
    skills: [
        { name: "Marketing Digital", endorsements: 42 },
        { name: "SEO", endorsements: 35 },
        { name: "Gestão de Mídias Sociais", endorsements: 28 },
        { name: "Google Analytics", endorsements: 22 },
        { name: "Marketing de Conteúdo", endorsements: 19 },
    ]
};


export default function ProfilePage({ params }: { params: { slug: string } }) {
  // In a real app, you'd fetch user data based on the slug.
  // For now, we use the same mocked data for any profile.
  const isCurrentUser = params.slug === 'usuario-atual';

  return (
    <div className="space-y-6 py-6">
      <Card className="overflow-hidden">
        <div className="relative">
            <Image src={profileData.coverUrl} alt="Foto de capa" width={800} height={200} className="w-full h-32 md:h-48 object-cover" data-ai-hint="abstract background" />
            <Avatar className="absolute -bottom-16 left-6 h-32 w-32 border-4 border-background">
                <AvatarImage src={profileData.avatarUrl} alt={profileData.name} data-ai-hint="person avatar" />
                <AvatarFallback>{profileData.name.substring(0, 2)}</AvatarFallback>
            </Avatar>
        </div>
        <CardHeader className="pt-20">
          <div className="flex justify-between items-start">
            <div>
              <CardTitle className="text-3xl">{profileData.name}</CardTitle>
              <p className="text-muted-foreground">{profileData.title}</p>
              <p className="text-sm text-muted-foreground mt-1">{profileData.location} &middot; <Link href="/dashboard/conexoes" className="text-primary font-semibold hover:underline">{profileData.connections} conexões</Link></p>
            </div>
            {isCurrentUser ? (
                 <Button variant="outline"><Edit className="mr-2" /> Editar Perfil</Button>
            ) : (
                <div className="flex gap-2">
                    <Button><MessageSquare className="mr-2" /> Mensagem</Button>
                    <Button variant="outline">Seguir</Button>
                </div>
            )}
          </div>
        </CardHeader>
      </Card>
      
      <Card>
        <CardHeader>
            <CardTitle>Sobre</CardTitle>
        </CardHeader>
        <CardContent>
            <p className="text-muted-foreground whitespace-pre-line">{profileData.about}</p>
        </CardContent>
      </Card>

       <Card>
        <CardHeader className="flex flex-row justify-between items-center">
            <CardTitle>Competências</CardTitle>
             {isCurrentUser && <Button variant="ghost" size="icon"><Plus /></Button>}
        </CardHeader>
        <CardContent className="space-y-4">
            {profileData.skills.map(skill => (
                <div key={skill.name} className="flex items-center justify-between">
                    <div>
                        <p className="font-semibold">{skill.name}</p>
                        <p className="text-sm text-muted-foreground">{skill.endorsements} recomendações</p>
                    </div>
                   {!isCurrentUser && <Button variant="outline" size="sm"><ThumbsUp className="mr-2" /> Recomendar</Button>}
                </div>
            ))}
        </CardContent>
      </Card>


      <Card>
        <CardHeader className="flex flex-row justify-between items-center">
          <CardTitle>Recomendações Recebidas ({profileData.recommendations.length})</CardTitle>
          {!isCurrentUser && <Button variant="outline"><Plus className="mr-2" /> Recomendar</Button>}
        </CardHeader>
        <CardContent className="space-y-6">
          {profileData.recommendations.map((rec, index) => (
            <div key={index} className="flex gap-4">
              <Avatar>
                <AvatarImage src={rec.author.avatarUrl} alt={rec.author.name} data-ai-hint="person avatar" />
                <AvatarFallback>{rec.author.name.substring(0, 2)}</AvatarFallback>
              </Avatar>
              <div>
                <p className="font-semibold">{rec.author.name}</p>
                <p className="text-sm text-muted-foreground mb-2">{rec.author.title}</p>
                <p className="text-muted-foreground">{rec.text}</p>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
