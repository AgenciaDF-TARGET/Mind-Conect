
'use client'

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { ArrowUp, DollarSign, Users, Link as LinkIcon, Calendar, Activity, Loader2 } from 'lucide-react'
import {
  ChartTooltip,
  ChartTooltipContent,
  ChartContainer,
} from "@/components/ui/chart"
import type { ChartConfig } from "@/components/ui/chart"
import { useUser } from '@/contexts/user-context';
import { collection, getDocs, Timestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { subMonths, format, getMonth, getYear } from 'date-fns';
import { ptBR } from 'date-fns/locale';

const emptyData = [
  { month: "Jan", value: 0 },
  { month: "Fev", value: 0 },
  { month: "Mar", value: 0 },
  { month: "Abr", value: 0 },
  { month: "Mai", value: 0 },
  { month: "Jun", value: 0 },
];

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

const recentTransactions: any[] = []
const popularServices: any[] = []

const ADMIN_EMAIL = 'davi@dftarget.com.br';

type UserGrowthData = {
    month: string;
    value: number;
}

export default function DashboardPage() {
  const { user, loading } = useUser();
  const router = useRouter();
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [totalUsers, setTotalUsers] = useState(0);
  const [userGrowthData, setUserGrowthData] = useState<UserGrowthData[]>(emptyData);
  const [isFetchingStats, setIsFetchingStats] = useState(true);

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
    if (isAuthorized) {
        const fetchStats = async () => {
            setIsFetchingStats(true);
            try {
                const usersCollectionRef = collection(db, "users");
                const userSnapshot = await getDocs(usersCollectionRef);
                setTotalUsers(userSnapshot.size);

                // Process user growth data
                const now = new Date();
                const userCountsByMonth: { [key: string]: number } = {};
                const last6MonthsKeys: string[] = [];

                // Initialize last 6 months keys and counts
                for (let i = 5; i >= 0; i--) {
                    const d = subMonths(now, i);
                    const key = format(d, 'yyyy-MM');
                    last6MonthsKeys.push(key);
                    userCountsByMonth[key] = 0;
                }

                userSnapshot.docs.forEach(doc => {
                    const data = doc.data();
                    const createdAt = data.createdAt;
                    if (createdAt && createdAt instanceof Timestamp) {
                       const date = createdAt.toDate();
                       const key = format(date, 'yyyy-MM');
                       if (userCountsByMonth[key] !== undefined) {
                           userCountsByMonth[key]++;
                       }
                    }
                });
                
                const formattedGrowthData = last6MonthsKeys.map(key => {
                    const [year, month] = key.split('-').map(Number);
                    const date = new Date(year, month - 1);
                     return {
                        month: format(date, 'MMM', { locale: ptBR }),
                        value: userCountsByMonth[key],
                    }
                });
                setUserGrowthData(formattedGrowthData);

            } catch (error) {
                console.error("Error fetching stats:", error);
            } finally {
                setIsFetchingStats(false);
            }
        };
        fetchStats();
    }
  }, [isAuthorized]);

  if (loading || !isAuthorized) {
    return (
      <div className="flex justify-center items-center h-[calc(100vh-theme(spacing.24))]">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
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
                <div className="text-2xl font-bold">+0</div>
                <p className="text-xs text-muted-foreground">Nenhum evento recente</p>
            </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-7 gap-6">
        <Card className="lg:col-span-4">
          <CardHeader>
            <CardTitle>Visão Geral da Receita</CardTitle>
          </CardHeader>
          <CardContent className="pl-2">
             <ChartContainer config={chartConfig} className="h-[300px] w-full">
                <LineChart data={emptyData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                    <CartesianGrid vertical={false} />
                    <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={8} />
                    <YAxis tickLine={false} axisLine={false} tickMargin={8} tickFormatter={(value) => `R$${value/1000}k`} />
                    <ChartTooltip cursor={false} content={<ChartTooltipContent indicator="line" />} />
                    <Line dataKey="value" type="monotone" stroke="var(--color-revenue)" strokeWidth={2} dot={false} />
                </LineChart>
            </ChartContainer>
          </CardContent>
        </Card>
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle>Crescimento de Usuários</CardTitle>
             <CardDescription>Novos usuários nos últimos 6 meses</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={chartConfig} className="h-[300px] w-full">
              <BarChart data={userGrowthData}>
                 <CartesianGrid vertical={false} />
                 <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={8} />
                 <YAxis tickLine={false} axisLine={false} tickMargin={8} />
                 <ChartTooltip cursor={false} content={<ChartTooltipContent indicator="dot" />} />
                 <Bar dataKey="value" fill="var(--color-users)" radius={4} />
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
            <CardHeader>
                <CardTitle>Transações Recentes</CardTitle>
                <CardDescription>Pagamentos recentes do Marketplace.</CardDescription>
            </CardHeader>
            <CardContent>
               <div className="text-center py-10 text-muted-foreground">
                    <p>Nenhuma transação recente encontrada.</p>
                </div>
            </CardContent>
        </Card>
         <Card>
            <CardHeader>
                <CardTitle>Serviços Populares</CardTitle>
                <CardDescription>Serviços mais vendidos no marketplace.</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="text-center py-10 text-muted-foreground">
                    <p>Nenhum serviço popular ainda.</p>
                </div>
            </CardContent>
        </Card>
      </div>
    </div>
  )
}
