
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle, MessageSquare } from "lucide-react";
import Image from "next/image";
import Link from "next/link";


// In a real app, you would fetch this data based on the slug
const serviceData = {
  title: "Consultoria de Marketing Digital",
  partner: "Fernanda Lima",
  partnerTitle: "Especialista em Marketing Digital",
  partnerAvatarUrl: "https://placehold.co/100x100.png",
  price: "A partir de R$ 500",
  imageUrl: "https://placehold.co/1200x600.png",
  imageHint: "marketing strategy",
  category: "Marketing",
  description: "Alavanque seu negócio com estratégias personalizadas de marketing digital. Nossa consultoria abrange desde a otimização de SEO e gestão de mídias sociais até a criação de campanhas de performance que geram resultados mensuráveis. Ideal para empresas que buscam aumentar sua visibilidade online, gerar leads qualificados e impulsionar as vendas.",
  whatYouGet: [
    "Análise completa da sua presença online atual",
    "Plano de ação detalhado com metas e KPIs",
    "Relatórios mensais de progresso",
    "Sessões de mentoria quinzenais",
    "Otimização de SEO on-page e off-page",
    "Estratégia de conteúdo para blog e redes sociais",
  ],
};

export default function ServiceDetailPage({ params }: { params: { slug: string } }) {
  // You can use the slug to fetch the correct service data
  // For now, we'll use the mocked data.
  
  return (
    <div className="py-6 space-y-8">
       <div className="relative h-64 md:h-80 rounded-lg overflow-hidden">
         <Image 
            src={serviceData.imageUrl} 
            alt={serviceData.title} 
            layout="fill" 
            objectFit="cover" 
            data-ai-hint={serviceData.imageHint}
        />
        <div className="absolute inset-0 bg-black/50 flex flex-col justify-end p-8">
            <Badge className="w-fit mb-2">{serviceData.category}</Badge>
            <h1 className="text-4xl md:text-5xl font-bold text-white tracking-tight">{serviceData.title}</h1>
        </div>
       </div>

       <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle>Descrição do Serviço</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-muted-foreground leading-relaxed">{serviceData.description}</p>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>O que está incluído</CardTitle>
                </CardHeader>
                <CardContent>
                    <ul className="space-y-3">
                        {serviceData.whatYouGet.map((item, index) => (
                            <li key={index} className="flex items-center gap-3">
                                <CheckCircle className="text-primary h-5 w-5" />
                                <span className="text-muted-foreground">{item}</span>
                            </li>
                        ))}
                    </ul>
                </CardContent>
            </Card>
        </div>

        <aside className="space-y-6">
            <Card className="text-center p-6">
                 <CardHeader className="p-0 mb-4">
                    <CardTitle className="text-3xl">{serviceData.price}</CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                    <Button size="lg" className="w-full font-bold">Solicitar Orçamento</Button>
                    <p className="text-xs text-muted-foreground mt-2">Valores podem variar conforme o escopo.</p>
                </CardContent>
            </Card>

            <Card>
                <CardHeader className="flex flex-row items-center gap-4">
                    <Avatar className="h-14 w-14">
                        <AvatarImage src={serviceData.partnerAvatarUrl} alt={serviceData.partner} data-ai-hint="person avatar" />
                        <AvatarFallback>{serviceData.partner.substring(0,2)}</AvatarFallback>
                    </Avatar>
                    <div>
                        <h3 className="font-semibold">{serviceData.partner}</h3>
                        <p className="text-sm text-muted-foreground">{serviceData.partnerTitle}</p>
                    </div>
                </CardHeader>
                <CardContent>
                    <Button variant="outline" className="w-full" asChild>
                        <Link href="/dashboard/chat">
                           <MessageSquare className="mr-2" />
                           Entrar em contato
                        </Link>
                    </Button>
                </CardContent>
            </Card>
        </aside>
       </div>
    </div>
  )
}
