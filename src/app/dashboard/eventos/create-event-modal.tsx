
'use client'

import { useState } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { CalendarIcon, Clock } from 'lucide-react'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Calendar } from '@/components/ui/calendar'
import { format } from 'date-fns'
import { cn } from '@/lib/utils'

interface CreateEventModalProps {
  isOpen: boolean
  onClose: () => void
  onEventCreate: (event: { title: string; date: Date; location: string; image?: string }) => void
}

export function CreateEventModal({ isOpen, onClose, onEventCreate }: CreateEventModalProps) {
  const [title, setTitle] = useState('')
  const [date, setDate] = useState<Date | undefined>(new Date())
  const [time, setTime] = useState('19:00') // Default time
  const [image, setImage] = useState('')

  const handleSubmit = () => {
    if (!title || !date || !time) {
        alert('Por favor, preencha todos os campos obrigatórios.');
        return;
    }

    const [hours, minutes] = time.split(':').map(Number);
    const combinedDate = new Date(date);
    combinedDate.setHours(hours, minutes);

    onEventCreate({
      title,
      date: combinedDate,
      location: 'Online',
      image: image || 'https://placehold.co/600x400.png',
    })
    
    // Reset form and close
    setTitle('');
    setDate(new Date());
    setTime('19:00');
    setImage('');
    onClose();
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Criar Novo Evento</DialogTitle>
          <DialogDescription>
            Preencha os detalhes abaixo para criar e compartilhar um novo evento com a comunidade.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="event-name">Nome do Evento</Label>
            <Input id="event-name" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Ex: Workshop de Marketing" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="event-image">URL da Imagem/Vídeo (Opcional)</Label>
            <Input id="event-image" value={image} onChange={(e) => setImage(e.target.value)} placeholder="https://exemplo.com/imagem.png" />
          </div>
          <div className="grid grid-cols-2 gap-4">
             <div className="space-y-2">
                <Label htmlFor="event-date">Data</Label>
                <Popover>
                <PopoverTrigger asChild>
                    <Button
                    id="event-date"
                    variant={"outline"}
                    className={cn(
                        "w-full justify-start text-left font-normal",
                        !date && "text-muted-foreground"
                    )}
                    >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {date ? format(date, "dd/MM/yyyy") : <span>Escolha uma data</span>}
                    </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                    <Calendar
                    mode="single"
                    selected={date}
                    onSelect={setDate}
                    initialFocus
                    disabled={(d) => d < new Date(new Date().setDate(new Date().getDate() - 1))}
                    />
                </PopoverContent>
                </Popover>
            </div>
             <div className="space-y-2">
                <Label htmlFor="event-time">Hora</Label>
                <div className="relative">
                    <Clock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input id="event-time" type="time" value={time} onChange={e => setTime(e.target.value)} className="pl-10" />
                </div>
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={onClose}>Cancelar</Button>
          <Button type="submit" onClick={handleSubmit}>Criar Evento</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
