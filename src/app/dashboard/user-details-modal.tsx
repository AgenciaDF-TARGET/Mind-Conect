
'use client';

import { useState, useEffect } from 'react';
import { z } from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Button } from '@/components/ui/button';
import { Edit, Save, X, Loader2 } from 'lucide-react';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import type { Member } from './page';

const userSchema = z.object({
  name: z.string().min(2, "O nome é obrigatório."),
  email: z.string().email("E-mail inválido."),
  telefone: z.string().optional(),
  cnpj: z.string().optional(),
  seguimento: z.string().optional(),
  endereco: z.string().optional(),
  redesSociais: z.string().optional(),
  faturamento: z.string().optional(),
  funcionarios: z.string().optional(),
});

type UserFormValues = z.infer<typeof userSchema>;

interface UserDetailsModalProps {
  user: Member | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: Partial<Member>) => Promise<boolean>;
}

const DetailItem = ({ label, value }: { label: string; value?: string }) => {
    if (!value) return null;
    return (
        <div>
            <p className="text-sm font-semibold text-muted-foreground">{label}</p>
            <p>{value}</p>
        </div>
    );
};

export default function UserDetailsModal({ user, isOpen, onClose, onSave }: UserDetailsModalProps) {
  const [isEditing, setIsEditing] = useState(false);

  const form = useForm<UserFormValues>({
    resolver: zodResolver(userSchema),
    defaultValues: {
        name: '',
        email: '',
        telefone: '',
        cnpj: '',
        seguimento: '',
        endereco: '',
        redesSociais: '',
        faturamento: '',
        funcionarios: '',
    },
  });
  
  useEffect(() => {
    if (user) {
        form.reset({
            name: user.name || '',
            email: user.email || '',
            telefone: user.telefone || '',
            cnpj: user.cnpj || '',
            seguimento: user.seguimento || '',
            endereco: user.endereco || '',
            redesSociais: user.redesSociais || '',
            faturamento: user.faturamento || '',
            funcionarios: user.funcionarios || '',
        });
    }
  }, [user, form]);
  
  const handleSave = async (data: UserFormValues) => {
    const success = await onSave(data);
    if (success) {
      setIsEditing(false);
    }
  };
  
  const handleClose = () => {
    setIsEditing(false);
    onClose();
  }

  if (!user) return null;

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-4 mb-4">
                <Avatar className="h-16 w-16">
                <AvatarImage src={user.avatarUrl} alt={user.name} data-ai-hint="person avatar" />
                <AvatarFallback>{user.fallback}</AvatarFallback>
                </Avatar>
                <div>
                <DialogTitle className="text-2xl">{user.name}</DialogTitle>
                <DialogDescription>{user.email}</DialogDescription>
                <div className="flex gap-2 mt-1">
                    <Badge variant={user.role === 'admin' ? 'default' : 'secondary'}>{user.role}</Badge>
                    <Badge variant={user.status === 'Active' ? 'secondary' : 'destructive'}>{user.status}</Badge>
                </div>
                </div>
            </div>
             {!isEditing && (
                 <Button variant="outline" size="icon" onClick={() => setIsEditing(true)}>
                    <Edit className="h-4 w-4" />
                 </Button>
            )}
          </div>
        </DialogHeader>
        
        <Separator />
        
        {isEditing ? (
            <Form {...form}>
                <form onSubmit={form.handleSubmit(handleSave)} className="space-y-4 py-4 max-h-[60vh] overflow-y-auto pr-2">
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <FormField control={form.control} name="name" render={({ field }) => (<FormItem><FormLabel>Nome</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                        <FormField control={form.control} name="email" render={({ field }) => (<FormItem><FormLabel>Email</FormLabel><FormControl><Input type="email" {...field} /></FormControl><FormMessage /></FormItem>)} />
                        <FormField control={form.control} name="telefone" render={({ field }) => (<FormItem><FormLabel>Telefone</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                        <FormField control={form.control} name="cnpj" render={({ field }) => (<FormItem><FormLabel>CNPJ</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                        <FormField control={form.control} name="seguimento" render={({ field }) => (<FormItem><FormLabel>Seguimento</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                        <FormField control={form.control} name="endereco" render={({ field }) => (<FormItem><FormLabel>Endereço</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                        <FormField control={form.control} name="redesSociais" render={({ field }) => (<FormItem><FormLabel>Redes Sociais</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                        <FormField control={form.control} name="faturamento" render={({ field }) => (<FormItem><FormLabel>Faturamento</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                        <FormField control={form.control} name="funcionarios" render={({ field }) => (<FormItem><FormLabel>Funcionários</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                     </div>
                     <DialogFooter className="pt-4">
                        <Button type="button" variant="ghost" onClick={() => setIsEditing(false)}>
                            <X className="mr-2 h-4 w-4" /> Cancelar
                        </Button>
                        <Button type="submit" disabled={form.formState.isSubmitting}>
                            {form.formState.isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                            Salvar
                        </Button>
                     </DialogFooter>
                </form>
            </Form>
        ) : (
            <>
                <div className="py-4 grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[60vh] overflow-y-auto pr-2">
                    <DetailItem label="Telefone" value={user.telefone} />
                    <DetailItem label="CNPJ" value={user.cnpj} />
                    <DetailItem label="Seguimento" value={user.seguimento} />
                    <DetailItem label="Endereço" value={user.endereco} />
                    <DetailItem label="Redes Sociais" value={user.redesSociais} />
                    <DetailItem label="Faturamento Anual" value={user.faturamento} />
                    <DetailItem label="Nº de Funcionários" value={user.funcionarios} />
                </div>
                 <DialogFooter>
                    <Button variant="outline" onClick={handleClose}>Fechar</Button>
                </DialogFooter>
            </>
        )}
      </DialogContent>
    </Dialog>
  );
}
