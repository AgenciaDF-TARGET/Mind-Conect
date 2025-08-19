
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Search, Plus } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import slugify from "slugify";

const services = [
  {
    id: 1,
    title: "Consultoria de Marketing Digital",
    partner: "Fernanda Lima",
    price: "A partir de R$ 500",
    imageUrl: "https://placehold.co/600x400.png",
    imageHint: "marketing digital",
    description: "Estratégias personalizadas de SEO, mídias sociais e campanhas de performance para alavancar seu negócio."
  },
  {
    id: 2,
    title: "Desenvolvimento de Website Responsivo",
    partner: "Ricardo Alves",
    price: "Sob consulta",
    imageUrl: "https://placehold.co/600x400.png",
    imageHint: "web development",
    description: "Criação de sites modernos, rápidos e otimizados para todos os dispositivos, com foco na experiência do usuário."
  },
  {
    id: 3,
    title: "Criação de Identidade Visual",
    partner: "Juliana Moreira",
    price: "A partir de R$ 1.200",
    imageUrl: "https://placehold.co/600x400.png",
    imageHint: "graphic design",
    description: "Desenvolvimento de logos, paleta de cores e manual de marca para garantir uma identidade forte e coesa."
  },
  {
    id: 4,
    title: "Gestão de Projetos Ágeis",
    partner: "Lucas Martins",
    price: "R$ 150/hora",
    imageUrl: "https://placehold.co/600x400.png",
    imageHint: "project management",
    description: "Implementação e acompanhamento de metodologias ágeis (Scrum, Kanban) para otimizar o fluxo de trabalho da sua equipe."
  },
   {
    id: 5,
    title: "Análise de Dados e BI",
    partner: "Mariana Costa",
    price: "Sob consulta",
    imageUrl: "https://placehold.co/600x400.png",
    imageHint: "data analytics",
    description: "Transforme dados brutos em insights valiosos com dashboards interativos e relatórios detalhados."
  },
  {
    id: 6,
    title: "Mentoria para Startups",
    partner: "Pedro Santos",
    price: "A partir de R$ 800",
    imageUrl: "https://placehold.co/600x400.png",
    imageHint: "startup mentorship",
    description: "Orientação estratégica para fundadores de startups, abordando desde o modelo de negócio até a captação de investimentos."
  },
];

const generateSlug = (name: string) => {
    return slugify(name, { lower: true, strict: true });
}

export default function MarketplacePage() {
  return (
    <div className="space-y-6 py-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold tracking-tight">Marketplace</h1>
         <Button>
            <Plus className="mr-2" />
            Anunciar Serviço
         </Button>
      </div>
      
      <Card>
        <CardContent className="p-4">
            <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input placeholder="Buscar por serviço, produto ou parceiro..." className="pl-10" />
            </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {services.map((service) => (
          <Card key={service.id} className="flex flex-col overflow-hidden shadow-lg hover:shadow-xl transition-shadow duration-300">
            <Image 
              src={service.imageUrl} 
              alt={service.title} 
              width={600} 
              height={400} 
              className="w-full h-48 object-cover" 
              data-ai-hint={service.imageHint}
            />
            <CardHeader>
              <CardTitle>{service.title}</CardTitle>
            </CardHeader>
            <CardContent className="flex-1 space-y-2">
                <p className="text-sm text-muted-foreground">Oferecido por: <span className="font-semibold text-primary">{service.partner}</span></p>
                <p className="text-sm">{service.description}</p>
            </CardContent>
            <CardFooter className="flex justify-between items-center bg-muted/50 p-4">
              <p className="font-bold">{service.price}</p>
              <Button asChild>
                <Link href={`/dashboard/marketplace/${generateSlug(service.title)}`}>Ver Detalhes</Link>
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
}
