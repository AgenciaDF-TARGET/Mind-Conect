
'use client'

import Link from 'next/link'
import {
  Bell,
  Calendar,
  ChevronDown,
  HelpCircle,
  Home,
  LogOut,
  MessageSquare,
  Trophy,
  Users,
  Activity,
} from 'lucide-react'

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarProvider,
  SidebarTrigger,
} from '@/components/ui/sidebar'
import { usePathname } from 'next/navigation'
import { Logo } from '@/components/logo'
import { SheetTitle } from '@/components/ui/sheet'
import { cn } from '@/lib/utils'

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const isMeetingPage = pathname.includes('/dashboard/eventos/') && pathname.split('/').length > 3;

  const isActive = (path: string) => pathname === path

  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarHeader>
           <SheetTitle className='hidden'>Menu</SheetTitle>
          <Logo />
        </SidebarHeader>
        <SidebarContent>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton asChild isActive={isActive('/dashboard')} tooltip="Painel">
                <Link href="/dashboard">
                  <Home />
                  <span>Painel</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton asChild isActive={isActive('/dashboard/feed')} tooltip="Feed">
                <Link href="/dashboard/feed">
                  <Activity />
                  <span>Feed</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton asChild isActive={isActive('/dashboard/conexoes')} tooltip="Conexões">
                <Link href="/dashboard/conexoes">
                  <Users />
                  <span>Conexões</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton asChild isActive={isActive('/dashboard/ranking')} tooltip="Ranking">
                <Link href="/dashboard/ranking">
                  <Trophy />
                  <span>Ranking</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton asChild isActive={isActive('/dashboard/chat')} tooltip="Chat">
                <Link href="/dashboard/chat">
                  <MessageSquare />
                  <span>Chat</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton asChild isActive={isActive('/dashboard/eventos')} tooltip="Eventos">
                <Link href="/dashboard/eventos">
                  <Calendar />
                  <span>Eventos ao Vivo</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarContent>
        <SidebarFooter className="flex-col !items-start gap-2">
          <SidebarMenu>
             <SidebarMenuItem>
              <SidebarMenuButton asChild isActive={isActive('/dashboard/suporte')} tooltip="Suporte">
                <Link href="/dashboard/suporte">
                  <HelpCircle />
                  <span>Suporte</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
      </Sidebar>
      <SidebarInset>
        <header className={cn(
          "flex h-14 items-center gap-4 border-b bg-card px-4 md:px-6 sticky top-0 z-30",
          isMeetingPage && "hidden"
        )}>
          <SidebarTrigger className="md:hidden" />
          <div className="flex-1">
            <h1 className="text-lg font-semibold">
              {pathname.split('/').pop()?.charAt(0).toUpperCase() + (pathname.split('/').pop()?.slice(1) || 'Painel')}
            </h1>
          </div>
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" className="rounded-full">
              <Bell className="h-5 w-5" />
              <span className="sr-only">Toggle notifications</span>
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="relative h-8 w-auto gap-2 px-2">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src="https://placehold.co/100x100.png" alt="@usuario" data-ai-hint="person avatar" />
                    <AvatarFallback>US</AvatarFallback>
                  </Avatar>
                  <div className="hidden md:flex flex-col items-start">
                    <span className='text-sm font-medium'>Usuário</span>
                  </div>
                   <ChevronDown className="hidden md:block h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>Minha Conta</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem>Perfil</DropdownMenuItem>
                <DropdownMenuItem>Configurações</DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link href="/">
                    <LogOut className="mr-2 h-4 w-4" />
                    <span>Sair</span>
                  </Link>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>
        <main className={cn(
          "flex-1 p-4 md:p-6",
          isMeetingPage && "p-0"
          )}>
          {children}
        </main>
      </SidebarInset>
    </SidebarProvider>
  )
}
