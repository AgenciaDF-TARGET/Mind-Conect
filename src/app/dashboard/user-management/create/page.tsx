
'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { getAuth, createUserWithEmailAndPassword, updateProfile } from 'firebase/auth';
import { doc, setDoc, serverTimestamp } from "firebase/firestore"; 
import { app, db } from '@/lib/firebase';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import { ArrowLeft } from 'lucide-react';


const formSchema = z.object({
  name: z.string().min(2, { message: "O nome deve ter pelo menos 2 caracteres." }),
  email: z.string().email({ message: "Por favor, insira um e-mail válido." }),
  password: z.string().min(6, { message: "A senha deve ter pelo menos 6 caracteres." }),
});

export default function CreateAdminPage() {
  const router = useRouter();
  const { toast } = useToast();
  const auth = getAuth(app);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
    },
  });

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    try {
      // We need to create the user with a temporary auth instance or a different method
      // if we don't want to sign the current admin out.
      // For simplicity here, we assume this action is infrequent and potential session disruption is acceptable,
      // though a backend function would be a more robust solution.
      const userCredential = await createUserWithEmailAndPassword(auth, values.email, values.password);
      const user = userCredential.user;
      
      if (user) {
        await updateProfile(user, {
            displayName: values.name,
            photoURL: `https://placehold.co/150x150.png`,
        });

        // Create user profile document in Firestore
        await setDoc(doc(db, "users", user.uid), {
            name: values.name,
            email: values.email,
            title: "Administrador",
            location: "Localização não definida",
            about: "Membro da equipe administrativa.",
            skills: [],
            connections: [],
            coverUrl: "https://placehold.co/800x200.png",
            avatarUrl: `https://placehold.co/150x150.png`,
            status: 'Active',
            role: 'admin',
            createdAt: serverTimestamp(),
        });
      }

      toast({
        title: "Sucesso!",
        description: "Nova conta de administrador criada com sucesso.",
      });

      router.push('/dashboard/user-management');


    } catch (error: any) {
       toast({
        title: "Erro no cadastro",
        description: error.code === 'auth/email-already-in-use' 
          ? "Este e-mail já está em uso." 
          : "Ocorreu um erro ao criar a conta.",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="py-6">
        <div className="mb-4">
            <Button variant="outline" asChild>
                <Link href="/dashboard/user-management">
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Voltar
                </Link>
            </Button>
        </div>
      <Card className="w-full max-w-2xl mx-auto">
        <CardHeader>
          <CardTitle className="text-2xl font-bold">Criar Novo Administrador</CardTitle>
          <CardDescription>Insira os dados para criar uma nova conta de administrador.</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nome Completo</FormLabel>
                    <FormControl>
                      <Input placeholder="Nome completo do admin" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>E-mail</FormLabel>
                    <FormControl>
                      <Input placeholder="admin@exemplo.com" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Senha</FormLabel>
                    <FormControl>
                      <Input type="password" placeholder='Senha forte' {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" className="w-full" disabled={form.formState.isSubmitting}>
                 {form.formState.isSubmitting ? 'Criando...' : 'Criar Administrador'}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  )
}
