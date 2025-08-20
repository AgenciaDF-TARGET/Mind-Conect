
'use client';

import { useState, useEffect } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Search, UserPlus, BrainCircuit, Loader2, UserCheck, UserX } from "lucide-react";
import Link from "next/link";
import slugify from "slugify";
import { suggestConnections } from "./actions";
import type { SuggestConnectionsInput } from "@/ai/flows/suggest-connection";
import { useUser } from "@/contexts/user-context";
import { collection, doc, getDocs, onSnapshot, updateDoc, arrayUnion, arrayRemove, where, query, limit, getDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";

interface UserProfile {
    id: string;
    name: string;
    title: string;
    avatarUrl: string;
    reason?: string;
}

const generateSlug = (id: string) => {
    return id; // Using UID for slug is more reliable
}

export default function ConnectionsPage() {
  const { user, profile } = useUser();
  const [suggestedUsers, setSuggestedUsers] = useState<UserProfile[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [connections, setConnections] = useState<UserProfile[]>([]);
  const [followers, setFollowers] = useState<UserProfile[]>([]); // Placeholder for now

  useEffect(() => {
    if (user && profile?.connections) {
        const fetchConnections = async () => {
            if (profile.connections!.length === 0) {
                setConnections([]);
                return;
            };
            const usersRef = collection(db, "users");
            const q = query(usersRef, where('__name__', 'in', profile.connections));
            const querySnapshot = await getDocs(q);
            const connectionsData: UserProfile[] = querySnapshot.docs.map(doc => ({
                id: doc.id,
                name: doc.data().name,
                title: doc.data().title,
                avatarUrl: doc.data().avatarUrl,
            }));
            setConnections(connectionsData);
        };
        fetchConnections();
    }
  }, [user, profile]);

  const handleAiSuggestions = async () => {
    if (!user || !user.displayName || !profile) return;
    setIsLoading(true);
    try {
        const input: SuggestConnectionsInput = {
            currentUser: {
                name: user.displayName,
                title: profile.title || 'Desenvolvedor Web',
                skills: profile.skills || ['React', 'TypeScript']
            },
            existingConnections: connections.map(c => c.name),
        };
        const result = await suggestConnections(input);
        
        // For simplicity, fetching random users from Firestore as suggestions
        const usersRef = collection(db, "users");
        const allOtherUsersQuery = query(usersRef, where('__name__', '!=', user.uid), limit(6));
        const querySnapshot = await getDocs(allOtherUsersQuery);
        const newSuggestions = querySnapshot.docs
            .filter(doc => !profile.connections?.includes(doc.id))
            .map(doc => ({
                id: doc.id,
                name: doc.data().name,
                title: doc.data().title,
                avatarUrl: doc.data().avatarUrl,
                reason: result.suggestions.find(s => s.name.split(' ')[0] === doc.data().name.split(' ')[0])?.reason || "Recomendado para você"
            }));

        setSuggestedUsers(newSuggestions);

    } catch (error) {
        console.error("Failed to get AI suggestions:", error);
    } finally {
        setIsLoading(false);
    }
  };
  
  const handleConnect = async (targetUserId: string) => {
    if (!user) return;
    const currentUserDocRef = doc(db, "users", user.uid);
    const targetUserDocRef = doc(db, "users", targetUserId);

    // Add to current user's connections
    await updateDoc(currentUserDocRef, { connections: arrayUnion(targetUserId) });
    // Add current user to target's connections
    await updateDoc(targetUserDocRef, { connections: arrayUnion(user.uid) });

    // Move from suggestions to connections
    setSuggestedUsers(prev => prev.filter(u => u.id !== targetUserId));
  };
  
  const handleDisconnect = async (targetUserId: string) => {
    if (!user) return;
    const currentUserDocRef = doc(db, "users", user.uid);
    const targetUserDocRef = doc(db, "users", targetUserId);

    await updateDoc(currentUserDocRef, { connections: arrayRemove(targetUserId) });
    await updateDoc(targetUserDocRef, { connections: arrayRemove(user.uid) });
  };

  return (
    <div className="space-y-6 py-6">
      <Card>
        <CardHeader>
           <div className="flex justify-between items-center">
             <CardTitle className="text-2xl font-bold tracking-tight">Gerencie suas Conexões</CardTitle>
             <Button onClick={handleAiSuggestions} disabled={isLoading || !user}>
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
          <TabsTrigger value="following">Conexões ({connections.length})</TabsTrigger>
          <TabsTrigger value="followers">Seguidores (0)</TabsTrigger>
        </TabsList>
        <TabsContent value="suggestions">
            {suggestedUsers.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {suggestedUsers.map((sugUser) => (
                        <Card key={sugUser.id} className="flex flex-col items-center text-center p-6 shadow-lg hover:shadow-xl transition-shadow duration-300">
                            <Link href={`/dashboard/profile/${generateSlug(sugUser.id)}`} className="w-full">
                                <Avatar className="h-24 w-24 mb-4 mx-auto">
                                    <AvatarImage src={sugUser.avatarUrl} alt={sugUser.name} data-ai-hint="person avatar" />
                                    <AvatarFallback>{sugUser.name.substring(0,2)}</AvatarFallback>
                                </Avatar>
                                <h3 className="font-semibold text-lg">{sugUser.name}</h3>
                            </Link>
                            <p className="text-sm text-muted-foreground mb-2">{sugUser.title}</p>
                            <p className="text-xs text-muted-foreground mb-4">{sugUser.reason}</p>
                            <Button className="w-full" onClick={() => handleConnect(sugUser.id)}>
                                <UserPlus className="mr-2 h-4 w-4" />
                                Conectar
                            </Button>
                        </Card>
                    ))}
                </div>
            ) : (
                 <p className="text-center text-muted-foreground py-10">Use a IA para gerar novas sugestões de conexão ou aguarde por novas recomendações.</p>
            )}
        </TabsContent>
        <TabsContent value="following">
           {connections.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {connections.map((connUser) => (
                         <Card key={connUser.id} className="flex flex-col items-center text-center p-6 shadow-lg hover:shadow-xl transition-shadow duration-300">
                            <Link href={`/dashboard/profile/${generateSlug(connUser.id)}`} className="w-full">
                                <Avatar className="h-24 w-24 mb-4 mx-auto">
                                    <AvatarImage src={connUser.avatarUrl} alt={connUser.name} data-ai-hint="person avatar" />
                                    <AvatarFallback>{connUser.name.substring(0,2)}</AvatarFallback>
                                </Avatar>
                                <h3 className="font-semibold text-lg">{connUser.name}</h3>
                            </Link>
                            <p className="text-sm text-muted-foreground mb-4">{connUser.title}</p>
                            <Button className="w-full" variant="secondary" onClick={() => handleDisconnect(connUser.id)}>
                                <UserX className="mr-2 h-4 w-4" />
                                Desconectar
                            </Button>
                        </Card>
                    ))}
                </div>
           ) : (
             <p className="text-center text-muted-foreground py-10">Você ainda não tem conexões.</p>
           )}
        </TabsContent>
        <TabsContent value="followers">
            <p className="text-center text-muted-foreground py-10">Você ainda não tem seguidores.</p>
        </TabsContent>
      </Tabs>
    </div>
  )
}
