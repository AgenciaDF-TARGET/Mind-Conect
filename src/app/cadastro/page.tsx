import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Logo } from "@/components/logo"

export default function CadastroPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-100 dark:bg-gray-900 p-4">
      <div className="absolute inset-0 -z-10 h-full w-full bg-background bg-[linear-gradient(to_right,#f0f0f0_1px,transparent_1px),linear-gradient(to_bottom,#f0f0f0_1px,transparent_1px)] bg-[size:6rem_4rem] dark:bg-[linear-gradient(to_right,#1e1e1e_1px,transparent_1px),linear-gradient(to_bottom,#1e1e1e_1px,transparent_1px)]"></div>
      <Card className="w-full max-w-2xl mx-auto shadow-2xl">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <Logo />
          </div>
          <CardTitle className="text-2xl font-bold">Crie sua conta</CardTitle>
          <CardDescription>Complete seu perfil para se conectar com a nossa rede</CardDescription>
        </CardHeader>
        <CardContent>
          <form className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="full-name">Nome Completo</Label>
              <Input id="full-name" placeholder="Seu nome completo" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">E-mail</Label>
              <Input id="email" type="email" placeholder="nome@exemplo.com" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Senha</Label>
              <Input id="password" type="password" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="area-atuacao">Área de Atuação</Label>
              <Input id="area-atuacao" placeholder="Ex: Tecnologia, Marketing" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="cidades-atendidas">Cidades Atendidas</Label>
              <Input id="cidades-atendidas" placeholder="Ex: São Paulo, Rio de Janeiro" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="tipo-servico">Tipo de Serviço/Produto</Label>
              <Input id="tipo-servico" placeholder="Ex: Desenvolvimento de Software" required />
            </div>
            <div className="md:col-span-2 space-y-2">
              <Label htmlFor="interesse">Principal Interesse na Plataforma</Label>
              <Select>
                <SelectTrigger id="interesse">
                  <SelectValue placeholder="Selecione seu principal interesse" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="buscar-parceiros">Buscar parceiros</SelectItem>
                  <SelectItem value="oferecer-servicos">Oferecer serviços/produtos</SelectItem>
                  <SelectItem value="investir">Investir em projetos</SelectItem>
                  <SelectItem value="comprar">Comprar serviços/produtos</SelectItem>
                  <SelectItem value="vender">Vender minha empresa/produto</SelectItem>
                  <SelectItem value="mentorias">Receber/Oferecer mentorias</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="md:col-span-2">
              <Button type="submit" className="w-full" asChild>
                <Link href="/dashboard">Finalizar Cadastro</Link>
              </Button>
            </div>
          </form>
          <div className="mt-4 text-center text-sm">
            Já tem uma conta?{' '}
            <Link href="/" className="underline">
              Faça login
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
