
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { MoreHorizontal, Trash2, UserX, Users, ShieldAlert, UserPlus } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useUser } from '@/contexts/user-context';
import { Loader2 } from 'lucide-react';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { useToast } from '@/hooks/use-toast';
import { collection, onSnapshot, doc, updateDoc, deleteDoc, getDocs, writeBatch } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import Link from 'next/link';

interface ManagedUser {
  id: string;
  name: string;
  email: string;
  status: 'Active' | 'Blocked';
  avatarUrl: string;
  fallback: string;
}

const ADMIN_EMAIL = 'davi@dftarget.com.br';

export default function UserManagementPage() {
  const { user, loading } = useUser();
  const router = useRouter();
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [users, setUsers] = useState<ManagedUser[]>([]);
  const { toast } = useToast();
  const [isDeletingAll, setIsDeletingAll] = useState(false);

  useEffect(() => {
    if (!loading) {
      if (user?.email === ADMIN_EMAIL) {
        setIsAuthorized(true);
      } else {
        router.replace('/dashboard/unauthorized');
      }
    }
  }, [user, loading, router]);

  useEffect(() => {
    if (isAuthorized) {
        const unsubscribe = onSnapshot(collection(db, "users"), (snapshot) => {
            const usersData: ManagedUser[] = snapshot.docs
                .map(doc => ({
                    id: doc.id,
                    name: doc.data().name || 'N/A',
                    email: doc.data().email,
                    status: doc.data().status || 'Active',
                    avatarUrl: doc.data().avatarUrl || `https://placehold.co/100x100.png`,
                    fallback: doc.data().name ? doc.data().name.substring(0, 2) : 'N/A',
                }))
                .filter(u => u.email !== ADMIN_EMAIL); // Filtra o admin da lista
            setUsers(usersData);
        });
        return () => unsubscribe();
    }
  }, [isAuthorized]);

  const toggleUserStatus = async (userId: string) => {
    const userToUpdate = users.find(u => u.id === userId);
    if (!userToUpdate) return;
    
    const newStatus = userToUpdate.status === 'Active' ? 'Blocked' : 'Active';
    const userDocRef = doc(db, "users", userId);
    
    try {
        await updateDoc(userDocRef, { status: newStatus });
        toast({
            title: `Usuário ${newStatus === 'Active' ? 'Desbloqueado' : 'Bloqueado'}`,
            description: `O status de ${userToUpdate.name} foi alterado para ${newStatus}.`,
        });
    } catch (error) {
        console.error("Error updating user status:", error);
        toast({ title: "Erro", description: "Não foi possível atualizar o status do usuário.", variant: "destructive" });
    }
  };

  const deleteUser = async (userId: string) => {
    const userToDelete = users.find(u => u.id === userId);
    if (!userToDelete) return;
    
    try {
        await deleteDoc(doc(db, "users", userId));
        // Note: This does not delete the user from Firebase Auth, only Firestore.
        // A Cloud Function would be needed for full user deletion.
        toast({
            title: "Usuário Excluído",
            description: `${userToDelete.name} foi removido da plataforma.`,
            variant: "destructive"
        });
    } catch (error) {
         console.error("Error deleting user:", error);
        toast({ title: "Erro", description: "Não foi possível excluir o usuário.", variant: "destructive" });
    }
  };
  
  const deleteAllUsers = async () => {
    setIsDeletingAll(true);
    try {
      const usersCollectionRef = collection(db, "users");
      const querySnapshot = await getDocs(usersCollectionRef);
      const batch = writeBatch(db);
      let nonAdminUsers = 0;

      querySnapshot.forEach((doc) => {
        if (doc.data().email !== ADMIN_EMAIL) {
          batch.delete(doc.ref);
          nonAdminUsers++;
        }
      });
      
      if (nonAdminUsers === 0) {
        toast({
            title: "Nenhum usuário para excluir",
            description: "Não há usuários (exceto o administrador) para serem excluídos.",
        });
        return;
      }

      await batch.commit();

      toast({
        title: "Sucesso!",
        description: `${nonAdminUsers} usuário(s) foram excluídos da base de dados.`,
      });

    } catch(error) {
       console.error("Error deleting all users:", error);
       toast({ title: "Erro", description: "Não foi possível excluir todos os usuários.", variant: "destructive" });
    } finally {
        setIsDeletingAll(false);
    }
  };

  if (loading || !isAuthorized) {
    return (
      <div className="flex justify-center items-center h-[calc(100vh-theme(spacing.24))]">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="py-6">
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <CardTitle>Gerenciamento de Usuários</CardTitle>
              <CardDescription>Visualize, bloqueie e exclua usuários da plataforma.</CardDescription>
            </div>
            <div className='flex gap-2'>
              <Button asChild>
                <Link href="/dashboard/user-management/create">
                  <UserPlus className="mr-2 h-4 w-4" />
                  Adicionar Administrador
                </Link>
              </Button>
              <AlertDialog>
                  <AlertDialogTrigger asChild>
                      <Button variant="destructive" disabled={isDeletingAll}>
                          {isDeletingAll ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Trash2 className="mr-2 h-4 w-4" />}
                          Excluir Todos
                      </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                      <AlertDialogHeader>
                      <AlertDialogTitle className="flex items-center gap-2"><ShieldAlert className="h-6 w-6 text-destructive" />Ação Irreversível</AlertDialogTitle>
                      <AlertDialogDescription>
                          Você tem certeza que deseja excluir TODOS os usuários (exceto a conta de administrador)? Esta ação removerá todos os dados de perfil do banco de dados e não pode ser desfeita.
                      </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                      <AlertDialogCancel>Cancelar</AlertDialogCancel>
                      <AlertDialogAction onClick={deleteAllUsers} className="bg-destructive hover:bg-destructive/90">
                          Sim, excluir todos
                      </AlertDialogAction>
                      </AlertDialogFooter>
                  </AlertDialogContent>
              </AlertDialog>
            </div>
          </div>
        </CardHeader>
        <CardContent>
         {users.length > 0 ? ( 
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Usuário</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>
                  <span className="sr-only">Ações</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {users.map((u) => (
                <TableRow key={u.id}>
                  <TableCell>
                    <div className="flex items-center gap-4">
                      <Avatar>
                        <AvatarImage src={u.avatarUrl} alt={u.name} data-ai-hint="person avatar" />
                        <AvatarFallback>{u.fallback}</AvatarFallback>
                      </Avatar>
                      <span className="font-medium">{u.name}</span>
                    </div>
                  </TableCell>
                  <TableCell>{u.email}</TableCell>
                  <TableCell>
                    <Badge variant={u.status === 'Active' ? 'secondary' : 'destructive'}>
                      {u.status === 'Active' ? 'Ativo' : 'Bloqueado'}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button aria-haspopup="true" size="icon" variant="ghost" disabled={u.email === ADMIN_EMAIL}>
                          <MoreHorizontal className="h-4 w-4" />
                          <span className="sr-only">Toggle menu</span>
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Ações</DropdownMenuLabel>
                        <DropdownMenuItem onClick={() => toggleUserStatus(u.id)}>
                          <UserX className="mr-2 h-4 w-4" />
                          {u.status === 'Active' ? 'Bloquear' : 'Desbloquear'}
                        </DropdownMenuItem>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                             <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
                               <Trash2 className="mr-2 h-4 w-4 text-destructive" />
                               <span className="text-destructive">Excluir</span>
                            </DropdownMenuItem>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Você tem certeza?</AlertDialogTitle>
                              <AlertDialogDescription>
                                Esta ação não pode ser desfeita. Isso excluirá permanentemente a conta de <strong>{u.name}</strong> e removerá seus dados de nossos servidores.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancelar</AlertDialogCancel>
                              <AlertDialogAction onClick={() => deleteUser(u.id)} className="bg-destructive hover:bg-destructive/90">
                                Sim, excluir usuário
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          ) : (
            <div className="text-center py-10 text-muted-foreground">
                <Users className="h-12 w-12 mx-auto mb-4" />
                <p>Nenhum usuário encontrado.</p>
                <p className="text-sm">Novos usuários aparecerão aqui quando se cadastrarem.</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
