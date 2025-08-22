
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button';
import { BarChart, CartesianGrid, Bar, XAxis, YAxis } from 'recharts'
import { DollarSign, Users, Link as LinkIcon, Calendar, Loader2, Eye } from 'lucide-react'
import {
  ChartTooltipContent,
  ChartContainer,
  ChartTooltip,
} from "@/components/ui/chart"
import type { ChartConfig } from "@/components/ui/chart"
import { useUser } from '@/contexts/user-context';
import { collection, Timestamp, query, orderBy, onSnapshot, doc, updateDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { subMonths, format, subDays, subYears, eachDayOfInterval, eachMonthOfInterval, eachYearOfInterval } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import UserDetailsModal from './user-details-modal';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useToast } from '@/hooks/use-toast';


const chartConfig: ChartConfig = {
  revenue: {
    label: "Receita",
    color: "hsl(var(--primary))",
  },
  users: {
    label: "Novos Usuários",
    color: "hsl(var(--chart-2))",
  },
   value: { 
    label: "Novos Usuários",
    color: "hsl(var(--chart-2))",
  }
}

const ADMIN_EMAIL = 'davi@dftarget.com.br';

export interface Member {
  id: string;
  name: string;
  email: string;
  avatarUrl: string;
  fallback: string;
  role: 'admin' | 'moderator' | 'user';
  status: 'Active' | 'Blocked';
  createdAt?: Timestamp;
  telefone?: string;
  cnpj?: string;
  seguimento?: string;
  endereco?: string;
  redesSociais?: string;
  faturamento?: string;
  funcionarios?: string;
}


export default function DashboardPage() {
  const { user, loading } = useUser();
  const router = useRouter();
  const { toast } = useToast();
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [totalUsers, setTotalUsers] = useState(0);
  const [totalEvents, setTotalEvents] = useState(0);
  const [userGrowthData, setUserGrowthData] = useState<any[]>([]);
  const [members, setMembers] = useState<Member[]>([]);
  const [isFetchingStats, setIsFetchingStats] = useState(true);
  const [activeFilter, setActiveFilter] = useState<'daily' | 'monthly' | 'yearly'>('monthly');
  const [selectedUser, setSelectedUser] = useState<Member | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);


  useEffect(() => {
    if (!loading) {
      if (user?.email === ADMIN_EMAIL) {
        setIsAuthorized(true);
      } else if (user) {
        router.replace('/dashboard/feed');
      } else {
        router.replace('/');
      }
    }
  }, [user, loading, router]);

  useEffect(() => {
    if (!isAuthorized) return;

    setIsFetchingStats(true);
    
    // User listener
    const usersCollectionRef = collection(db, "users");
    const usersQuery = query(usersCollectionRef, orderBy('createdAt', 'desc'));
    const unsubscribeUsers = onSnapshot(usersQuery, (userSnapshot) => {
        setTotalUsers(userSnapshot.size);

        const allUsers = userSnapshot.docs.map(doc => ({
            id: doc.id,
            fallback: doc.data().name?.substring(0,2) || 'SN',
            ...doc.data()
        })) as Member[];
        setMembers(allUsers);

        // Process user growth data
        const now = new Date();
        const usersByDate = allUsers
            .map(u => u.createdAt instanceof Timestamp ? u.createdAt.toDate() : null)
            .filter(Boolean) as Date[];
        
        let formattedGrowthData: any[] = [];
        if(activeFilter === 'daily') {
            const last7Days = eachDayOfInterval({ start: subDays(now, 6), end: now });
            const userCounts = new Map<string, number>(last7Days.map(day => [format(day, 'yyyy-MM-dd'), 0]));
            usersByDate.forEach(date => {
                if (date >= subDays(now, 7)) {
                    const key = format(date, 'yyyy-MM-dd');
                    if (userCounts.has(key)) {
                        userCounts.set(key, (userCounts.get(key) || 0) + 1);
                    }
                }
            });
            formattedGrowthData = Array.from(userCounts.entries()).map(([dateKey, value]) => ({
                label: format(new Date(dateKey), 'dd/MM'),
                value
            }));
        } else if (activeFilter === 'monthly') {
            const last6Months = eachMonthOfInterval({ start: subMonths(now, 5), end: now });
            const userCounts = new Map<string, number>(last6Months.map(month => [format(month, 'yyyy-MM'), 0]));
              usersByDate.forEach(date => {
                const key = format(date, 'yyyy-MM');
                if (userCounts.has(key)) {
                    userCounts.set(key, (userCounts.get(key) || 0) + 1);
                }
            });
              formattedGrowthData = Array.from(userCounts.entries()).map(([monthKey, value]) => ({
                label: format(new Date(monthKey + '-02'), 'MMM', { locale: ptBR }),
                value
            }));
        } else { // yearly
            const last5Years = eachYearOfInterval({ start: subYears(now, 4), end: now });
            const userCounts = new Map<string, number>(last5Years.map(year => [format(year, 'yyyy'), 0]));
              usersByDate.forEach(date => {
                const key = format(date, 'yyyy');
                if (userCounts.has(key)) {
                    userCounts.set(key, (userCounts.get(key) || 0) + 1);
                }
            });
            formattedGrowthData = Array.from(userCounts.entries()).map(([yearKey, value]) => ({
                label: yearKey,
                value
            }));
        }
        setUserGrowthData(formattedGrowthData);
        if(!isFetchingStats) setIsFetchingStats(false);
    }, (error) => {
        console.error("Error fetching user stats:", error);
        setIsFetchingStats(false);
    });

    // Event listener
    const eventsCollectionRef = collection(db, "events");
    const unsubscribeEvents = onSnapshot(eventsCollectionRef, (eventSnapshot) => {
        setTotalEvents(eventSnapshot.size);
        if(!isFetchingStats) setIsFetchingStats(false);
    }, (error) => {
        console.error("Error fetching event stats:", error);
        setIsFetchingStats(false);
    });
    
    // Initial load finished
    Promise.all([new Promise(res => setTimeout(res, 500))]).then(() => setIsFetchingStats(false));

    return () => {
      unsubscribeUsers();
      unsubscribeEvents();
    };
  }, [isAuthorized, activeFilter]);
  
  const handleViewUser = (user: Member) => {
    setSelectedUser(user);
    setIsModalOpen(true);
  };
  
  const handleUpdateUser = async (updatedData: Partial<Member>) => {
    if (!selectedUser) return;
    const userDocRef = doc(db, 'users', selectedUser.id);
    try {
        await updateDoc(userDocRef, updatedData);
        toast({
            title: "Sucesso!",
            description: "Os dados do usuário foram atualizados.",
        });
        const updatedMembers = members.map(m => m.id === selectedUser.id ? { ...m, ...updatedData } : m);
        setMembers(updatedMembers);
        setSelectedUser(prev => prev ? { ...prev, ...updatedData } : null);
        return true;
    } catch (error) {
        console.error("Error updating user:", error);
        toast({
            title: "Erro",
            description: "Não foi possível atualizar os dados do usuário.",
            variant: "destructive",
        });
        return false;
    }
  };

  if (loading || !isAuthorized) {
    return (
      <div className="flex justify-center items-center h-[calc(100vh-theme(spacing.24))]">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }
  
  const getChartDescription = () => {
    switch (activeFilter) {
      case 'daily':
        return 'Novos usuários nos últimos 7 dias';
      case 'monthly':
        return 'Novos usuários nos últimos 6 meses';
      case 'yearly':
        return 'Novos usuários nos últimos 5 anos';
    }
  };

  return (
    <>
    <div className="flex flex-col gap-6 py-6">
      <h1 className="text-3xl font-bold tracking-tight">Painel do Administrador</h1>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Receita Total</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold">R$ 0,00</div>
                <p className="text-xs text-muted-foreground">Nenhuma transação registrada</p>
            </CardContent>
        </Card>
        <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total de Membros</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
                {isFetchingStats ? (
                    <Loader2 className="h-6 w-6 animate-spin" />
                ) : (
                    <>
                        <div className="text-2xl font-bold">{totalUsers}</div>
                        <p className="text-xs text-muted-foreground">membros na plataforma</p>
                    </>
                )}
            </CardContent>
        </Card>
        <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Conexões Ativas</CardTitle>
                <LinkIcon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold">+0</div>
                <p className="text-xs text-muted-foreground">Nenhuma nova conexão</p>
            </CardContent>
        </Card>
        <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Eventos Realizados</CardTitle>
                <Calendar className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
               {isFetchingStats ? (
                    <Loader2 className="h-6 w-6 animate-spin" />
                ) : (
                    <>
                        <div className="text-2xl font-bold">+{totalEvents}</div>
                        <p className="text-xs text-muted-foreground">
                            {totalEvents === 0 ? "Nenhum evento criado" : totalEvents === 1 ? "evento criado" : "eventos criados"}
                        </p>
                    </>
                )}
            </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-7 gap-6">
        <Card className="lg:col-span-4">
          <CardHeader>
            <CardTitle>Crescimento de Usuários</CardTitle>
             <div className="flex items-center gap-1 bg-muted p-1 rounded-md self-start">
                 <Button size="xs" variant={activeFilter === 'daily' ? 'secondary' : 'ghost'} onClick={() => setActiveFilter('daily')} className="text-xs">Diário</Button>
                 <Button size="xs" variant={activeFilter === 'monthly' ? 'secondary' : 'ghost'} onClick={() => setActiveFilter('monthly')} className="text-xs">Mensal</Button>
                 <Button size="xs" variant={activeFilter === 'yearly' ? 'secondary' : 'ghost'} onClick={() => setActiveFilter('yearly')} className="text-xs">Anual</Button>
            </div>
          </CardHeader>
          <CardContent className="pl-2">
             {isFetchingStats ? (
               <div className="flex justify-center items-center h-[300px]">
                  <Loader2 className="h-8 w-8 animate-spin" />
               </div>
            ) : (
              <ChartContainer config={chartConfig} className="h-[300px] w-full">
                <BarChart data={userGrowthData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                  <CartesianGrid vertical={false} />
                  <XAxis dataKey="label" tickLine={false} axisLine={false} tickMargin={8} />
                  <YAxis tickLine={false} axisLine={false} tickMargin={8} allowDecimals={false} />
                  <ChartTooltip cursor={false} content={<ChartTooltipContent indicator="dot" />} />
                  <Bar dataKey="value" fill="var(--color-users)" radius={4} />
                </BarChart>
              </ChartContainer>
            )}
          </CardContent>
        </Card>
        <Card className="lg:col-span-3">
            <CardHeader>
                <CardTitle>Lista de Membros</CardTitle>
                <CardDescription>Visão geral de todos os usuários cadastrados.</CardDescription>
            </CardHeader>
            <CardContent className="h-[350px] overflow-y-auto">
                {isFetchingStats ? (
                    <div className="flex justify-center items-center h-full">
                        <Loader2 className="h-8 w-8 animate-spin" />
                    </div>
                ) : (
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Membro</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead className="text-right">Ações</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {members.map((member) => (
                        <TableRow key={member.id}>
                            <TableCell>
                                <div className="flex items-center gap-3">
                                    <Avatar className="h-8 w-8">
                                        <AvatarImage src={member.avatarUrl} alt={member.name} />
                                        <AvatarFallback>{member.fallback}</AvatarFallback>
                                    </Avatar>
                                    <div>
                                        <p className="font-medium truncate max-w-28">{member.name}</p>
                                    </div>
                                </div>
                            </TableCell>
                            <TableCell>
                               <Badge variant={member.status === 'Active' ? 'secondary' : 'destructive'}>
                                 {member.status === 'Active' ? 'Ativo' : 'Bloqueado'}
                               </Badge>
                            </TableCell>
                            <TableCell className="text-right">
                                <Button variant="ghost" size="icon" onClick={() => handleViewUser(member)}>
                                    <Eye className="h-4 w-4" />
                                </Button>
                            </TableCell>
                        </TableRow>
                        ))}
                    </TableBody>
                </Table>
                )}
            </CardContent>
        </Card>
      </div>
    </div>
    <UserDetailsModal 
        user={selectedUser} 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)}
        onSave={handleUpdateUser}
    />
    </>
  )
}
