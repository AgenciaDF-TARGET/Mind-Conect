
'use client'

import React from 'react';
import Link from 'next/link'
import {
  Bell,
  Calendar,
  ChevronDown,
  Home,
  LogOut,
  MessageSquare,
  Newspaper,
  Search,
  Store,
  Trophy,
  User,
  Users,
  Shield,
  ShieldCheck,
  PlusCircle,
  Loader2,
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
import { Input } from '@/components/ui/input'
import { usePathname, useRouter } from 'next/navigation'
import { cn } from '@/lib/utils'
import { Skeleton } from '@/components/ui/skeleton';
import { UserProvider, useUser } from '@/contexts/user-context';
import { Logo } from '@/components/logo';
import NotificationBell from './notification-bell';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import MobileNotificationSheet from './mobile-notification-sheet';
import IncomingCallManager from './chat/incoming-call-manager';

const ADMIN_EMAIL = 'davi@dftarget.com.br';

function DashboardLayoutContent({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, loading } = useUser();
  
  React.useEffect(() => {
    if (!loading && !user) {
        router.replace('/');
    }
  }, [user, loading, router]);


  if (loading) {
    return (
        <div className="flex justify-center items-center h-screen">
            <Loader2 className="h-8 w-8 animate-spin" />
        </div>
    );
  }

  // Render children only when not loading and user exists
  if (!user) {
    return null; // or a redirect component
  }
  
  const isActive = (path: string) => pathname === path || (path !== '/dashboard' && pathname.startsWith(path));

  const navItems = [
    { href: '/dashboard/feed', icon: Newspaper, label: 'Feed' },
    { href: '/dashboard/conexoes', icon: Users, label: 'Conexões' },
    { href: '/dashboard/chat', icon: MessageSquare, label: 'Chat' },
    { href: '/dashboard/eventos', icon: Calendar, label: 'Eventos' },
    { href: '/dashboard/marketplace', icon: Store, label: 'Marketplace' },
  ]
  
  const mobileNavItems = [
     { href: '/dashboard/feed', icon: Home, label: 'Início' },
     { href: '/dashboard/conexoes', icon: Users, label: 'Minha rede' },
     { href: '/dashboard/feed#post', icon: PlusCircle, label: 'Publicação' }, // Placeholder link
     { key: 'notifications', icon: Bell, label: 'Notificações' },
     { href: '/dashboard/marketplace', icon: Store, label: 'Marketplace' },
  ]


  const userAvatarFallback = user?.displayName ? user.displayName.substring(0, 2).toUpperCase() : "US";
  const isAdmin = user?.email === ADMIN_EMAIL;
  
  return (
    <div className="flex min-h-screen w-full flex-col bg-muted/40">
       <IncomingCallManager />
      <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b border-border bg-background px-4 md:px-6">
        <div className="flex items-center gap-2 md:gap-6">
           <Link href="/dashboard/feed" className="flex items-center gap-2 font-semibold">
                <Logo className="h-8 text-primary" />
            </Link>
          <div className="relative flex-1">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Pesquisar..."
              className="pl-8 w-full sm:w-[300px] md:w-[200px] lg:w-[300px] bg-muted"
            />
          </div>
        </div>
        
        <nav className="ml-auto hidden items-center gap-2 md:flex">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex flex-col items-center justify-center gap-1 w-20 h-16 text-muted-foreground transition-colors hover:text-foreground",
                  isActive(item.href) && "text-primary border-b-2 border-primary font-semibold"
                )}
              >
                <item.icon className="h-5 w-5" />
                <span className="text-xs font-medium text-center">{item.label}</span>
              </Link>
            ))}
        </nav>
        
        <div className="flex items-center gap-4 ml-auto md:ml-0">
           <NotificationBell />
           <Button variant="ghost" size="icon" className="rounded-full md:hidden" asChild>
            <Link href="/dashboard/chat">
              <MessageSquare className="h-5 w-5" />
              <span className="sr-only">Chat</span>
            </Link>
          </Button>
          
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="relative h-9 w-auto gap-2 px-0 md:px-2 rounded-full">
                  <Avatar className="h-8 w-8 border">
                    <AvatarImage src={user?.photoURL || "https://placehold.co/100x100.png"} alt="@usuario" data-ai-hint="person avatar" />
                    <AvatarFallback>{userAvatarFallback}</AvatarFallback>
                  </Avatar>
                  <div className="hidden md:flex flex-col items-center">
                    <span className='text-sm font-medium'>Eu</span>
                    <ChevronDown className="h-4 w-4 text-muted-foreground" />
                  </div>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>{user?.displayName || 'Minha Conta'}</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link href="/dashboard/profile/usuario-atual">
                    <User className="mr-2 h-4 w-4" />
                    <span>Perfil</span>
                  </Link>
                </DropdownMenuItem>
                {isAdmin && (
                  <>
                    <DropdownMenuItem asChild>
                      <Link href="/dashboard">
                        <Shield className="mr-2 h-4 w-4" />
                        <span>Painel do Admin</span>
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link href="/dashboard/user-management">
                        <ShieldCheck className="mr-2 h-4 w-4" />
                        <span>Gerenciar Usuários</span>
                      </Link>
                    </DropdownMenuItem>
                  </>
                )}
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
      <main className="flex-1 p-4 sm:px-6 sm:py-0 md:gap-8 mb-16 md:mb-0">
          <div className="mx-auto grid w-full max-w-6xl gap-2">
            {children}
          </div>
      </main>

      {/* Mobile Bottom Navigation */}
      <footer className="fixed bottom-0 left-0 right-0 z-40 border-t bg-background md:hidden">
        <nav className="flex items-center justify-around h-16">
           {mobileNavItems.map((item) => {
            if (item.key === 'notifications') {
                return <MobileNotificationSheet key={item.key} item={item} />
            }
            return (
              <Link
                key={item.href}
                href={item.href!}
                className={cn(
                  "flex flex-col items-center justify-center gap-1 w-full h-full text-muted-foreground transition-colors hover:text-foreground",
                  item.href && isActive(item.href) && "text-primary"
                )}
              >
                <item.icon className="h-6 w-6" />
                <span className="text-xs font-medium text-center">{item.label}</span>
              </Link>
            )
           })}
        </nav>
      </footer>
    </div>
  )
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <UserProvider>
      <DashboardLayoutContent>{children}</DashboardLayoutContent>
    </UserProvider>
  )
}
