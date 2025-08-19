
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Search, Plus, Store } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import slugify from "slugify";

const services: any[] = [];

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
      
      {services.length > 0 ? (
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
      ) : (
        <Card className="flex flex-col items-center justify-center py-12 text-center text-muted-foreground">
            <Store className="h-12 w-12 mb-4" />
            <h3 className="text-lg font-semibold">Nenhum serviço disponível</h3>
            <p>Volte em breve ou anuncie seu próprio serviço.</p>
        </Card>
      )}
    </div>
  );
}
