'use client'

import { useState } from 'react'
import { ArrowRight, BrainCircuit, Loader, UserPlus, Users } from 'lucide-react'
import { useToast } from '@/hooks/use-toast'
import { generateSuggestions } from './actions'
import type { SuggestConnectionOutput } from '@/ai/flows/suggest-connection'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Skeleton } from '@/components/ui/skeleton'

type SuggestedConnection = {
  name: string
  title: string
  avatar: string
  hint: string
}

type DecoratedSuggestConnectionOutput = {
  suggestedConnections: SuggestedConnection[]
  reasoning: string
}

const myConnections = [
  { name: 'Empresa X', title: 'CEO, Tech Solutions', avatar: 'https://placehold.co/100x100.png?text=EX', hint: 'company logo' },
  { name: 'Parceiro Y', title: 'Consultor de Marketing', avatar: 'https://placehold.co/100x100.png?text=PY', hint: 'person avatar' },
  { name: 'Fornecedor Z', title: 'Serviços de Cloud', avatar: 'https://placehold.co/100x100.png?text=FZ', hint: 'company logo' },
  { name: 'Cliente A', title: 'Diretor de Inovação', avatar: 'https://placehold.co/100x100.png?text=CA', hint: 'person avatar' },
];

export default function ConnectionsView() {
  const [isLoading, setIsLoading] = useState(false)
  const [suggestions, setSuggestions] = useState<DecoratedSuggestConnectionOutput | null>(null)
  const { toast } = useToast()

  const handleGenerateSuggestions = async () => {
    setIsLoading(true)
    setSuggestions(null)
    const result = await generateSuggestions()
    setIsLoading(false)

    if (result.success && result.data) {
      setSuggestions(result.data)
    } else {
      toast({
        variant: 'destructive',
        title: 'Erro',
        description: result.error,
      })
    }
  }

  return (
    <Tabs defaultValue="suggestions">
      <TabsList className="grid w-full grid-cols-2">
        <TabsTrigger value="suggestions"><BrainCircuit className="mr-2 h-4 w-4" />Sugestões IA</TabsTrigger>
        <TabsTrigger value="my-connections"><Users className="mr-2 h-4 w-4" />Minhas Conexões</TabsTrigger>
      </TabsList>
      <TabsContent value="suggestions" className="mt-4">
        <Card>
          <CardHeader>
            <CardTitle>Sugestões com Inteligência Artificial</CardTitle>
            <CardDescription>
              Clique no botão abaixo para que nossa IA analise seu perfil e sugira as melhores conexões para você na rede.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col items-center justify-center text-center p-6 min-h-[200px]">
            {!isLoading && !suggestions && (
               <Button onClick={handleGenerateSuggestions} disabled={isLoading}>
                {isLoading ? <Loader className="mr-2 h-4 w-4 animate-spin" /> : <BrainCircuit className="mr-2 h-4 w-4" />}
                Gerar Sugestões
              </Button>
            )}
            {isLoading && (
              <div className="w-full space-y-4">
                <div className="flex items-center space-x-4">
                  <Skeleton className="h-12 w-12 rounded-full" />
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-[250px]" />
                    <Skeleton className="h-4 w-[200px]" />
                  </div>
                </div>
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-3/4" />
              </div>
            )}
            {suggestions && (
              <div className="w-full text-left">
                 <Alert className="mb-6 bg-secondary/50">
                    <BrainCircuit className="h-4 w-4" />
                    <AlertTitle>Análise da IA</AlertTitle>
                    <AlertDescription>{suggestions.reasoning}</AlertDescription>
                  </Alert>
                <h3 className="text-lg font-semibold mb-4">Conexões Recomendadas:</h3>
                <div className="grid gap-4 md:grid-cols-2">
                  {suggestions.suggestedConnections.map((conn) => (
                    <Card key={conn.name}>
                      <CardContent className="flex items-center gap-4 p-4">
                        <Avatar>
                          <AvatarImage src={conn.avatar} data-ai-hint={conn.hint} />
                          <AvatarFallback>{conn.name.substring(0, 2)}</AvatarFallback>
                        </Avatar>
                        <div className="flex-1">
                          <p className="font-bold">{conn.name}</p>
                          <p className="text-sm text-muted-foreground">{conn.title}</p>
                        </div>
                        <Button variant="outline" size="icon">
                          <UserPlus className="h-4 w-4" />
                        </Button>
                      </CardContent>
                    </Card>
                  ))}
                </div>
                 <div className='mt-6 flex justify-center'>
                    <Button onClick={handleGenerateSuggestions} disabled={isLoading} variant="outline">
                      {isLoading ? <Loader className="mr-2 h-4 w-4 animate-spin" /> : <BrainCircuit className="mr-2 h-4 w-4" />}
                      Gerar Novas Sugestões
                    </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </TabsContent>
      <TabsContent value="my-connections">
        <Card>
          <CardHeader>
            <CardTitle>Minhas Conexões</CardTitle>
            <CardDescription>
              Gerencie suas conexões existentes.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 md:grid-cols-2">
            {myConnections.map((conn) => (
               <Card key={conn.name}>
                <CardContent className="flex items-center gap-4 p-4">
                  <Avatar>
                    <AvatarImage src={conn.avatar} data-ai-hint={conn.hint} />
                    <AvatarFallback>{conn.name.substring(0, 2)}</AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <p className="font-bold">{conn.name}</p>
                    <p className="text-sm text-muted-foreground">{conn.title}</p>
                  </div>
                  <Button variant="ghost" size="icon">
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </CardContent>
              </Card>
            ))}
          </CardContent>
        </Card>
      </TabsContent>
    </Tabs>
  )
}
