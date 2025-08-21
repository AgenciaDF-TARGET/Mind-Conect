
'use client';

import { useEffect, useState } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Search, Plus, Store, Loader2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import slugify from "slugify";
import { db, storage } from '@/lib/firebase';
import { collection, addDoc, onSnapshot, query, orderBy, serverTimestamp } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import CreateServiceModal, { type ServiceFormValues } from './create-service-modal';
import { useUser } from '@/contexts/user-context';
import { useToast } from '@/hooks/use-toast';

type Service = {
  id: string;
  title: string;
  description: string;
  price: string;
  imageUrl: string;
  imageHint?: string;
  partner: string;
  partnerId: string;
};

const generateSlug = (id: string) => {
    return id; // Using document ID for slug is more reliable
}

export default function MarketplacePage() {
  const { user, loading } = useUser();
  const { toast } = useToast();
  const [services, setServices] = useState<Service[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    if (loading || !user) return;
    const q = query(collection(db, "services"), orderBy("createdAt", "desc"));
    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const servicesData: Service[] = [];
      querySnapshot.forEach((doc) => {
        servicesData.push({ id: doc.id, ...doc.data() } as Service);
      });
      setServices(servicesData);
    });
    return () => unsubscribe();
  }, [loading, user]);

  const handleCreateService = async (serviceData: ServiceFormValues) => {
    if (!user || !user.displayName) return;
    try {
        let imageUrl = "https://placehold.co/600x400.png";

        if (serviceData.image) {
            const imageFile = serviceData.image;
            const filePath = `services/${user.uid}/${Date.now()}_${imageFile.name}`;
            const storageRef = ref(storage, filePath);
            
            await uploadBytes(storageRef, imageFile);
            imageUrl = await getDownloadURL(storageRef);
        }

        await addDoc(collection(db, 'services'), {
            title: serviceData.title,
            description: serviceData.description,
            price: serviceData.price,
            category: serviceData.category,
            imageHint: serviceData.imageHint,
            imageUrl,
            partner: user.displayName,
            partnerId: user.uid,
            createdAt: serverTimestamp(),
        });
    } catch (error) {
        console.error("Error creating service: ", error);
        toast({ title: "Erro", description: "Não foi possível anunciar o serviço.", variant: "destructive" });
    }
  };

  if (loading) {
    return (
        <div className="flex justify-center items-center h-[calc(100vh-theme(spacing.24))]">
            <Loader2 className="h-8 w-8 animate-spin" />
        </div>
    );
  }

  return (
    <div className="space-y-6 py-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold tracking-tight">Marketplace</h1>
         <Button onClick={() => setIsModalOpen(true)} disabled={!user}>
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
      
      {services.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {services.map((service) => (
            <Card key={service.id} className="flex flex-col overflow-hidden shadow-lg hover:shadow-xl transition-shadow duration-300">
              <Link href={`/dashboard/marketplace/${generateSlug(service.id)}`} className="block">
                <Image 
                    src={service.imageUrl} 
                    alt={service.title} 
                    width={600} 
                    height={400} 
                    className="w-full h-48 object-cover" 
                    data-ai-hint={service.imageHint}
                />
              </Link>
              <CardHeader>
                <CardTitle>{service.title}</CardTitle>
              </CardHeader>
              <CardContent className="flex-1 space-y-2">
                  <p className="text-sm text-muted-foreground">Oferecido por: <Link href={`/dashboard/profile/${service.partnerId}`} className="font-semibold text-primary hover:underline">{service.partner}</Link></p>
                  <p className="text-sm line-clamp-2">{service.description}</p>
              </CardContent>
              <CardFooter className="flex justify-between items-center bg-muted/50 p-4">
                <p className="font-bold">{service.price}</p>
                <Button asChild>
                  <Link href={`/dashboard/marketplace/${generateSlug(service.id)}`}>Ver Detalhes</Link>
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="flex flex-col items-center justify-center py-12 text-center text-muted-foreground">
            <Store className="h-12 w-12 mb-4" />
            <h3 className="text-lg font-semibold">Nenhum serviço disponível</h3>
            <p>Seja o primeiro a anunciar seu serviço clicando no botão acima.</p>
        </Card>
      )}

      <CreateServiceModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onCreateService={handleCreateService}
      />
    </div>
  );
}
