
'use client';

import { useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Search, UserPlus, BrainCircuit, Loader2 } from "lucide-react";
import Link from "next/link";
import slugify from "slugify";
import { suggestConnections } from "./actions";
import type { SuggestConnectionsInput } from "@/ai/flows/suggest-connection";

type SuggestedUser = {
  name: string;
  title: string;
  avatarUrl: string;
  fallback: string;
  reason: string;
};

const initialSuggestedUsers: SuggestedUser[] = [
  {
    name: "Fernanda Lima",
    title: "Especialista em Marketing Digital",
    avatarUrl: "https://placehold.co/100x100.png",
    fallback: "FL",
    reason: "Interesse em comum em Marketing",
  },
  {
    name: "Ricardo Alves",
    title: "Desenvolvedor Full-Stack | React & Node.js",
    avatarUrl: "https://placehold.co/100x100.png",
    fallback: "RA",
    reason: "Complementa suas habilidades em desenvolvimento",
  },
  {
    name: "Juliana Moreira",
    title: "Designer UI/UX",
    avatarUrl: "https://placehold.co/100x100.png",
    fallback: "JM",
    reason: "Atua na mesma área de Design",
  },
];

const currentUserProfile = {
    name: 'Usuário Atual',
    title: 'Desenvolvedor Web',
    skills: ['React', 'TypeScript', 'Next.js', 'Design Systems']
};

const generateSlug = (name: string) => {
    return slugify(name, { lower: true, strict: true });
}

export default function ConnectionsPage() {
  const [suggestedUsers, setSuggestedUsers] = useState<SuggestedUser[]>(initialSuggestedUsers);
  const [isLoading, setIsLoading] = useState(false);

  const handleAiSuggestions = async () => {
    setIsLoading(true);
    try {
        const input: SuggestConnectionsInput = {
            currentUser: currentUserProfile,
            existingConnections: suggestedUsers.map(u => u.name),
        };
        const result = await suggestConnections(input);
        
        const newSuggestions = result.suggestions.map(profile => ({
            name: profile.name,
            title: profile.title,
            avatarUrl: "https://placehold.co/100x100.png",
            fallback: profile.avatarFallback,
            reason: profile.reason,
        }));

        setSuggestedUsers(newSuggestions);

    } catch (error) {
        console.error("Failed to get AI suggestions:", error);
        // Optionally, show an error toast to the user
    } finally {
        setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6 py-6">
      <Card>
        <CardHeader>
           <div className="flex justify-between items-center">
             <CardTitle className="text-2xl font-bold tracking-tight">Gerencie suas Conexões</CardTitle>
             <Button onClick={handleAiSuggestions} disabled={isLoading}>
                {isLoading ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                    <BrainCircuit className="mr-2 h-4 w-4" />
                )}
                Sugerir com IA
             </Button>
           </div>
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
                        <p className="text-xs text-muted-foreground mb-4">{user.reason}</p>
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
