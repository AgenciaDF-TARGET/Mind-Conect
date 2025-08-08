import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"

const faqs = [
  {
    question: "Como funciona o sistema de ranking?",
    answer: "O ranking é baseado em sua atividade na plataforma, como indicações feitas, negócios fechados e participação em eventos. Quanto mais você interage, mais pontos ganha!",
  },
  {
    question: "Como funcionam as sugestões de conexão da IA?",
    answer: "Nossa Inteligência Artificial analisa seu perfil, interesses e atividades para sugerir os membros mais relevantes para você, sejam eles clientes, parceiros ou fornecedores.",
  },
  {
    question: "Posso editar meu perfil após o cadastro?",
    answer: "Sim, você pode editar suas informações de perfil a qualquer momento na seção 'Minha Conta' para manter seus dados atualizados e receber sugestões mais precisas.",
  },
  {
    question: "O que são os eventos ao vivo?",
    answer: "São encontros online (workshops, mentorias, reuniões de networking) que organizamos para promover a interação, o aprendizado e a criação de oportunidades entre os membros.",
  },
]

export default function SuportePage() {
  return (
    <div className="grid gap-8 md:grid-cols-3">
      <div className="md:col-span-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl">Perguntas Frequentes (FAQ)</CardTitle>
            <CardDescription>Encontre respostas para as dúvidas mais comuns sobre a plataforma.</CardDescription>
          </CardHeader>
          <CardContent>
            <Accordion type="single" collapsible className="w-full">
              {faqs.map((faq, index) => (
                <AccordionItem key={index} value={`item-${index}`}>
                  <AccordionTrigger>{faq.question}</AccordionTrigger>
                  <AccordionContent>{faq.answer}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </CardContent>
        </Card>
      </div>
      <div>
        <Card>
          <CardHeader>
            <CardTitle>Contato Direto</CardTitle>
            <CardDescription>Não encontrou sua resposta? Envie-nos uma mensagem.</CardDescription>
          </CardHeader>
          <CardContent>
            <form className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="subject">Assunto</Label>
                <Input id="subject" placeholder="Sobre o que você precisa de ajuda?" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="message">Sua Mensagem</Label>
                <Textarea id="message" placeholder="Descreva sua dúvida ou problema aqui." />
              </div>
              <Button type="submit" className="w-full">Enviar Mensagem</Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
