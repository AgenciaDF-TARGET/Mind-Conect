
'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { getAuth, signInWithEmailAndPassword, createUserWithEmailAndPassword, updateProfile } from 'firebase/auth';
import { doc, setDoc } from "firebase/firestore"; 
import { app, db } from '@/lib/firebase';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';

const formSchema = z.object({
  email: z.string().email({ message: "Por favor, insira um e-mail válido." }),
  password: z.string().min(1, { message: "A senha não pode estar em branco." }),
});

const ADMIN_EMAIL = 'admin@conectamente.com';

export default function LoginPage() {
  const router = useRouter();
  const { toast } = useToast();
  const auth = getAuth(app);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: "admin@conectamente.com",
      password: "admin",
    },
  });

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    try {
      const userCredential = await signInWithEmailAndPassword(auth, values.email, values.password);
      toast({
        title: "Sucesso!",
        description: "Login realizado com sucesso.",
      });
      if (userCredential.user.email === ADMIN_EMAIL) {
        router.push('/dashboard');
      } else {
        router.push('/dashboard/feed');
      }
    } catch (error: any) {
      if (
        (error.code === 'auth/invalid-credential' || error.code === 'auth/user-not-found') &&
        values.email === ADMIN_EMAIL &&
        values.password.length >= 6
      ) {
        try {
          const userCredential = await createUserWithEmailAndPassword(auth, values.email, values.password);
          const user = userCredential.user;
          await updateProfile(user, { 
            displayName: "Administrador",
            photoURL: `https://placehold.co/150x150.png`,
          });

          // Create admin user profile document in Firestore
          await setDoc(doc(db, "users", user.uid), {
              name: "Administrador",
              email: values.email,
              title: "Administrador da Plataforma",
              location: "Brasil",
              about: "Responsável pela administração da plataforma ConectaMente.",
              skills: ["Gerenciamento", "Firebase", "React", "Next.js"],
              connections: [],
              coverUrl: "https://placehold.co/800x200.png",
              avatarUrl: `https://placehold.co/150x150.png`,
          });

          toast({
            title: "Conta de Administrador Criada!",
            description: "A conta de administrador foi criada e você foi logado com sucesso.",
          });
          router.push('/dashboard');
        } catch (creationError: any) {
          console.error("Erro ao criar conta de admin:", creationError);
          let description = "Não foi possível criar a conta de administrador.";
          if (creationError.code === 'auth/email-already-in-use') {
            description = "E-mail ou senha inválidos. A conta de administrador já existe, mas a senha está incorreta.";
          }
           toast({
            title: "Erro na Criação da Conta",
            description: description,
            variant: "destructive",
          });
        }
      } else {
        console.error("Erro no login:", error);
        let description = "Ocorreu um erro desconhecido. Tente novamente.";
        if (error.code === 'auth/invalid-credential' || error.code === 'auth/user-not-found' || error.code === 'auth/wrong-password') {
          description = "E-mail ou senha inválidos. A conta de administrador requer uma senha com pelo menos 6 caracteres para ser criada automaticamente.";
        }
        toast({
          title: "Erro no login",
          description: description,
          variant: "destructive",
        });
      }
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-100 dark:bg-gray-900 p-4">
      <div className="absolute inset-0 -z-10 h-full w-full bg-background bg-[linear-gradient(to_right,#f0f0f0_1px,transparent_1px),linear-gradient(to_bottom,#f0f0f0_1px,transparent_1px)] bg-[size:6rem_4rem] dark:bg-[linear-gradient(to_right,#1e1e1e_1px,transparent_1px),linear-gradient(to_bottom,#1e1e1e_1px,transparent_1px)]"></div>
      <Card className="w-full max-w-md shadow-2xl">
        <CardHeader className="space-y-1 text-center">
          <CardTitle className="text-2xl font-bold">ConectaMente</CardTitle>
          <CardDescription>Insira suas credenciais para acessar o painel</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>E-mail</FormLabel>
                    <FormControl>
                      <Input placeholder="nome@exemplo.com" {...field} />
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
                    <div className="flex items-center">
                      <FormLabel>Senha</FormLabel>
                      <Link
                        href="/recuperar-senha"
                        className="ml-auto inline-block text-sm underline"
                      >
                        Esqueceu a senha?
                      </Link>
                    </div>
                    <FormControl>
                      <Input type="password" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" className="w-full" disabled={form.formState.isSubmitting}>
                {form.formState.isSubmitting ? 'Entrando...' : 'Entrar'}
              </Button>
            </form>
          </Form>
          <div className="mt-4 text-center text-sm">
            Não tem uma conta?{' '}
            <Link href="/cadastro" className="underline">
              Cadastre-se
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
