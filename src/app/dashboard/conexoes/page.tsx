
'use client';

import { useState, useEffect, useCallback } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Search, UserPlus, BrainCircuit, Loader2, UserX, MessageSquare } from "lucide-react";
import Link from "next/link";
import { suggestConnections } from "./actions";
import type { SuggestConnectionsInput } from "@/ai/flows/suggest-connection";
import { useUser } from "@/contexts/user-context";
import { collection, doc, getDocs, updateDoc, arrayUnion, arrayRemove, where, query, limit, startAt, endAt, orderBy, documentId } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useDebounce } from "@/hooks/use-debounce";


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
  const { user, profile, loading: userLoading } = useUser();
  const [suggestedUsers, setSuggestedUsers] = useState<UserProfile[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [connections, setConnections] = useState<UserProfile[]>([]);
  const [followers, setFollowers] = useState<UserProfile[]>([]); // Placeholder for now

  const [searchQuery, setSearchQuery] = useState('');
  const debouncedSearchQuery = useDebounce(searchQuery, 300);
  const [searchResults, setSearchResults] = useState<UserProfile[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [activeTab, setActiveTab] = useState("suggestions");

  const fetchConnections = useCallback(async () => {
    if (user && profile?.connections && profile.connections.length > 0) {
        const usersRef = collection(db, "users");
        // Firestore 'in' query is limited to 30 elements. Chunk if needed.
        const q = query(usersRef, where(documentId(), 'in', profile.connections.slice(0, 30)));
        const querySnapshot = await getDocs(q);
        const connectionsData: UserProfile[] = querySnapshot.docs.map(doc => ({
            id: doc.id,
            name: doc.data().name,
            title: doc.data().title,
            avatarUrl: doc.data().avatarUrl,
        }));
        setConnections(connectionsData);
    } else {
        setConnections([]);
    }
  }, [user, profile?.connections]);

  const fetchInitialSuggestions = useCallback(async () => {
    if (!user || !profile) return;
    
    setIsLoading(true);
    try {
        const usersRef = collection(db, "users");
        // Combine current user and their connections into a single exclusion list.
        const exclusions = [user.uid, ...(profile.connections || [])];
        
        let q;
        if (exclusions.length > 0) {
            // Firestore 'not-in' query is limited to 10 items.
            // For a larger app, pagination or a different query strategy would be needed.
             q = query(usersRef, where(documentId(), 'not-in', exclusions.slice(0, 10)), limit(9));
        } else {
             q = query(usersRef, limit(9));
        }
        

        const querySnapshot = await getDocs(q);
        const initialSuggestions = querySnapshot.docs
            .map(doc => ({
                id: doc.id,
                name: doc.data().name,
                title: doc.data().title,
                avatarUrl: doc.data().avatarUrl,
                reason: "Recomendado para você"
            }));
        
        setSuggestedUsers(initialSuggestions);
    } catch (error) {
        console.error("Error fetching initial suggestions:", error);
    } finally {
        setIsLoading(false);
    }
  }, [user, profile]);


  useEffect(() => {
    if (!userLoading && user && profile) {
        fetchConnections();
        fetchInitialSuggestions();
    } else if (!userLoading) {
      // If user is loaded but no profile, stop loading suggestions.
      setIsLoading(false);
    }
  }, [userLoading, user, profile, fetchConnections, fetchInitialSuggestions]);


  useEffect(() => {
    const performSearch = async () => {
        if (!debouncedSearchQuery.trim() || !user) {
            setSearchResults([]);
            return;
        }
        setIsSearching(true);
        try {
            const usersRef = collection(db, 'users');
            const q = query(
                usersRef,
                orderBy('name'),
                startAt(debouncedSearchQuery),
                endAt(debouncedSearchQuery + '\uf8ff')
            );

            const querySnapshot = await getDocs(q);
            const results = querySnapshot.docs
                .map(doc => ({ id: doc.id, ...doc.data() } as UserProfile))
                .filter(p => p.id !== user.uid); // Exclude current user
            setSearchResults(results);
        } catch (error) {
            console.error("Error searching users:", error);
        } finally {
            setIsSearching(false);
        }
    };

    performSearch();
  }, [debouncedSearchQuery, user]);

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
        
        // This logic is a placeholder. For a real app, you'd match AI suggestions
        // with actual users from your database.
        const usersRef = collection(db, "users");
        const exclusions = [user.uid, ...(profile.connections || [])];
        const allOtherUsersQuery = query(usersRef, where(documentId(), 'not-in', exclusions.slice(0,10)), limit(6));

        const querySnapshot = await getDocs(allOtherUsersQuery);
        const newSuggestions = querySnapshot.docs
            .map(doc => ({
                id: doc.id,
                name: doc.data().name,
                title: doc.data().title,
                avatarUrl: doc.data().avatarUrl,
                // Attempt to match AI reason with a fetched user
                reason: result.suggestions.find(s => s.name.split(' ')[0] === doc.data().name.split(' ')[0])?.reason || "Sugerido pela IA para você"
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
    // No need to update target user, let's assume connection is one-way (following) for simplicity
    
    await updateDoc(currentUserDocRef, { connections: arrayUnion(targetUserId) });

    // Optimistically update UI
    const connectedUser = suggestedUsers.find(u => u.id === targetUserId) || searchResults.find(u => u.id === targetUserId);
    if (connectedUser) {
        setConnections(prev => [...prev, connectedUser]);
    }
    setSuggestedUsers(prev => prev.filter(u => u.id !== targetUserId));
    setSearchResults(prev => prev.filter(u => u.id !== targetUserId));
  };
  
  const handleDisconnect = async (targetUserId: string) => {
    if (!user) return;
    const currentUserDocRef = doc(db, "users", user.uid);

    await updateDoc(currentUserDocRef, { connections: arrayRemove(targetUserId) });
    
    // Optimistically update UI
    setConnections(prev => prev.filter(c => c.id !== targetUserId));
  };
  
  const isConnected = (userId: string) => profile?.connections?.includes(userId);

  const UserCard = ({ pUser }: { pUser: UserProfile }) => (
     <Card key={pUser.id} className="flex flex-col items-center text-center p-6 shadow-lg hover:shadow-xl transition-shadow duration-300">
        <Link href={`/dashboard/profile/${generateSlug(pUser.id)}`} className="w-full">
            <Avatar className="h-24 w-24 mb-4 mx-auto">
                <AvatarImage src={pUser.avatarUrl} alt={pUser.name} data-ai-hint="person avatar" />
                <AvatarFallback>{pUser.name.substring(0,2)}</AvatarFallback>
            </Avatar>
            <h3 className="font-semibold text-lg">{pUser.name}</h3>
        </Link>
        <p className="text-sm text-muted-foreground mb-2">{pUser.title}</p>
        {pUser.reason && <p className="text-xs text-muted-foreground mb-4 flex-grow">{pUser.reason}</p>}
        <div className="flex flex-col sm:flex-row gap-2 w-full mt-auto">
             {isConnected(pUser.id) ? (
                <>
                    <Button variant="outline" className="w-full" asChild>
                        <Link href={`/dashboard/chat?userId=${pUser.id}`}>
                            <MessageSquare className="mr-2 h-4 w-4" /> Mensagem
                        </Link>
                    </Button>
                    <Button variant="secondary" onClick={() => handleDisconnect(pUser.id)} className="w-full">
                        <UserX className="mr-2 h-4 w-4" /> Desconectar
                    </Button>
                </>
             ) : (
                <Button className="w-full" onClick={() => handleConnect(pUser.id)}>
                    <UserPlus className="mr-2 h-4 w-4" /> Conectar
                </Button>
             )}
        </div>
    </Card>
  );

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
                <Input 
                    placeholder="Buscar por nome..." 
                    className="pl-10" 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                />
            </div>
        </CardContent>
      </Card>

      {searchQuery.trim() ? (
         <div className="space-y-4">
            <h2 className="text-xl font-bold">Resultados da Busca</h2>
            {isSearching ? (
                 <div className="flex justify-center py-10">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
            ) : searchResults.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {searchResults.map((searchUser) => <UserCard pUser={searchUser} key={searchUser.id} />)}
                </div>
            ) : (
                <p className="text-center text-muted-foreground py-10">Nenhum usuário encontrado para "{searchQuery}".</p>
            )}
         </div>
      ) : (
        <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="suggestions">Sugestões</TabsTrigger>
            <TabsTrigger value="following">Conexões ({connections.length})</TabsTrigger>
            <TabsTrigger value="followers">Seguidores (0)</TabsTrigger>
            </TabsList>
            <TabsContent value="suggestions">
                {isLoading ? (
                    <div className="flex justify-center py-10">
                        <Loader2 className="h-8 w-8 animate-spin text-primary" />
                    </div>
                ) : suggestedUsers.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        {suggestedUsers.map((sugUser) => <UserCard pUser={sugUser} key={sugUser.id} />)}
                    </div>
                ) : (
                    <p className="text-center text-muted-foreground py-10">Não há novas sugestões no momento. Tente usar a IA!</p>
                )}
            </TabsContent>
            <TabsContent value="following">
            {connections.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        {connections.map((connUser) => (
                           <UserCard pUser={connUser} key={connUser.id} />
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
      )}
    </div>
  )
}
