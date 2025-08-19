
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

const revenueData = [
  { month: "Jan", revenue: 2300 },
  { month: "Fev", revenue: 2800 },
  { month: "Mar", revenue: 3500 },
  { month: "Abr", revenue: 4100 },
  { month: "Mai", revenue: 3900 },
  { month: "Jun", revenue: 5200 },
];

const usersData = [
  { month: "Jan", users: 150 },
  { month: "Fev", users: 180 },
  { month: "Mar", users: 240 },
  { month: "Abr", users: 310 },
  { month: "Mai", users: 390 },
  { month: "Jun", users: 450 },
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
}

const recentTransactions = [
  { id: 1, user: "Ricardo Alves", service: "Desenvolvimento de Website", amount: 2500, status: "Concluído" },
  { id: 2, user: "Juliana Moreira", service: "Criação de Identidade Visual", amount: 1200, status: "Concluído" },
  { id: 3, user: "Lucas Martins", service: "Gestão de Projetos Ágeis", amount: 450, status: "Em andamento" },
  { id: 4, user: "Mariana Costa", service: "Análise de Dados e BI", amount: 1800, status: "Pendente" },
]

const popularServices = [
    { name: "Consultoria de Marketing", orders: 15 },
    { name: "Desenvolvimento de Website", orders: 12 },
    { name: "Criação de Identidade Visual", orders: 9 },
]

const ADMIN_EMAIL = 'admin@conectamente.com';

export default function DashboardPage() {
  const { user, loading } = useUser();
  const router = useRouter();
  const [isAuthorized, setIsAuthorized] = useState(false);

  useEffect(() => {
    if (!loading) {
      if (user?.email === ADMIN_EMAIL) {
        setIsAuthorized(true);
      } else {
        router.replace('/dashboard/unauthorized');
      }
    }
  }, [user, loading, router]);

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
                <div className="text-2xl font-bold">R$ 15.231,89</div>
                <p className="text-xs text-muted-foreground">+20.1% em relação ao mês passado</p>
            </CardContent>
        </Card>
        <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Novos Membros</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold">+450</div>
                <p className="text-xs text-muted-foreground">+180.1% em relação ao mês passado</p>
            </CardContent>
        </Card>
        <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Conexões Ativas</CardTitle>
                <LinkIcon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold">+1.234</div>
                <p className="text-xs text-muted-foreground">+19% em relação ao mês passado</p>
            </CardContent>
        </Card>
        <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Eventos Realizados</CardTitle>
                <Calendar className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold">+12</div>
                <p className="text-xs text-muted-foreground">+5 desde o último trimestre</p>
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
                <LineChart data={revenueData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                    <CartesianGrid vertical={false} />
                    <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={8} />
                    <YAxis tickLine={false} axisLine={false} tickMargin={8} tickFormatter={(value) => `R$${value/1000}k`} />
                    <ChartTooltip cursor={false} content={<ChartTooltipContent indicator="line" />} />
                    <Line dataKey="revenue" type="monotone" stroke="var(--color-revenue)" strokeWidth={2} dot={false} />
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
              <BarChart data={usersData}>
                 <CartesianGrid vertical={false} />
                 <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={8} />
                 <YAxis tickLine={false} axisLine={false} tickMargin={8} />
                 <ChartTooltip cursor={false} content={<ChartTooltipContent indicator="dot" />} />
                 <Bar dataKey="users" fill="var(--color-users)" radius={4} />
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
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Usuário</TableHead>
                            <TableHead>Serviço</TableHead>
                            <TableHead className="text-right">Valor</TableHead>
                            <TableHead>Status</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {recentTransactions.map(t => (
                            <TableRow key={t.id}>
                                <TableCell className="font-medium">{t.user}</TableCell>
                                <TableCell>{t.service}</TableCell>
                                <TableCell className="text-right">R$ {t.amount.toFixed(2)}</TableCell>
                                <TableCell>
                                    <Badge variant={
                                        t.status === 'Concluído' ? 'default' : t.status === 'Em andamento' ? 'secondary' : 'destructive'
                                    } className="capitalize">{t.status}</Badge>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
         <Card>
            <CardHeader>
                <CardTitle>Serviços Populares</CardTitle>
                <CardDescription>Serviços mais vendidos no marketplace.</CardDescription>
            </CardHeader>
            <CardContent>
                <ul className="space-y-4">
                    {popularServices.map(service => (
                        <li key={service.name} className="flex justify-between items-center">
                            <span>{service.name}</span>
                            <span className="font-bold">{service.orders} vendas</span>
                        </li>
                    ))}
                </ul>
            </CardContent>
        </Card>
      </div>
    </div>
  )
}
