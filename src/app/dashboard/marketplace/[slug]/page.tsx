
'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle, MessageSquare, Loader2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Skeleton } from '@/components/ui/skeleton';

type ServiceData = {
  title: string;
  partner: string;
  partnerId: string;
  partnerTitle: string; // This might need to be fetched separately
  partnerAvatarUrl: string; // This might need to be fetched separately
  price: string;
  imageUrl: string;
  imageHint: string;
  category: string;
  description: string;
  whatYouGet: string[]; // This might need to be a simple string if not stored as an array
};

export default function ServiceDetailPage() {
  const params = useParams();
  const slug = typeof params.slug === 'string' ? params.slug : '';
  const [serviceData, setServiceData] = useState<ServiceData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (slug) {
      const fetchService = async () => {
        setIsLoading(true);
        const serviceDocRef = doc(db, "services", slug);
        const serviceDoc = await getDoc(serviceDocRef);

        if (serviceDoc.exists()) {
          const data = serviceDoc.data();

          // Fetch partner details
          const partnerDocRef = doc(db, "users", data.partnerId);
          const partnerDoc = await getDoc(partnerDocRef);
          
          let partnerDetails = {
              partnerTitle: "Membro da Comunidade",
              partnerAvatarUrl: "https://placehold.co/100x100.png",
          };

          if (partnerDoc.exists()) {
            partnerDetails.partnerTitle = partnerDoc.data().title || "Membro da Comunidade";
            partnerDetails.partnerAvatarUrl = partnerDoc.data().avatarUrl || "https://placehold.co/100x100.png";
          }
          
          setServiceData({
            ...data,
            ...partnerDetails,
            whatYouGet: data.whatYouGet || [
                "Análise completa da sua presença online atual",
                "Plano de ação detalhado com metas e KPIs",
                "Relatórios mensais de progresso",
            ] // Mocking this if not in DB
          } as ServiceData);
        }
        setIsLoading(false);
      };
      fetchService();
    }
  }, [slug]);

  if (isLoading) {
    return (
        <div className="py-6 space-y-8">
            <Skeleton className="h-64 md:h-80 w-full rounded-lg" />
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-6">
                    <Skeleton className="h-48 w-full" />
                    <Skeleton className="h-48 w-full" />
                </div>
                <div className="space-y-6">
                    <Skeleton className="h-24 w-full" />
                    <Skeleton className="h-32 w-full" />
                </div>
            </div>
        </div>
    );
  }

  if (!serviceData) {
    return (
      <div className="py-6 text-center">
        <h1 className="text-2xl font-bold">Serviço não encontrado</h1>
        <p className="text-muted-foreground">O serviço que você está procurando não existe ou foi removido.</p>
        <Button asChild className="mt-4">
            <Link href="/dashboard/marketplace">Voltar ao Marketplace</Link>
        </Button>
      </div>
    )
  }
  
  return (
    <div className="py-6 space-y-8">
       <div className="relative h-64 md:h-80 rounded-lg overflow-hidden">
         <Image 
            src={serviceData.imageUrl} 
            alt={serviceData.title} 
            fill={true}
            style={{objectFit: "cover"}}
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
                    <p className="text-muted-foreground leading-relaxed whitespace-pre-wrap">{serviceData.description}</p>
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
                        <Link href={`/dashboard/chat?userId=${serviceData.partnerId}`}>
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
