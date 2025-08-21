
'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import Image from 'next/image';
import { ImageUp, X } from 'lucide-react';
import imageCompression from 'browser-image-compression';

const serviceFormSchema = z.object({
  title: z.string().min(5, 'O título deve ter pelo menos 5 caracteres.'),
  description: z.string().min(20, 'A descrição deve ter pelo menos 20 caracteres.'),
  price: z.string().min(1, 'O preço é obrigatório.'),
  category: z.string({ required_error: 'A categoria é obrigatória.'}),
  image: z.any().refine((file) => file instanceof File, 'A imagem de capa é obrigatória.'),
  imageHint: z.string().optional(),
});

export type ServiceFormValues = z.infer<typeof serviceFormSchema>;

interface CreateServiceModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreateService: (data: ServiceFormValues) => void;
}

export default function CreateServiceModal({ isOpen, onClose, onCreateService }: CreateServiceModalProps) {
  const { toast } = useToast();
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const form = useForm<ServiceFormValues>({
    resolver: zodResolver(serviceFormSchema),
    defaultValues: {
      title: '',
      description: '',
      price: '',
      category: undefined,
      imageHint: 'service',
      image: undefined,
    },
  });

  const handleImageChange = async (event: React.ChangeEvent<HTMLInputElement>, fieldChange: (file: File | undefined) => void) => {
    const file = event.target.files?.[0];
    if (!file) {
      fieldChange(undefined);
      return;
    };

    if (!file.type.startsWith('image/')) {
        toast({ title: "Arquivo Inválido", description: "Por favor, selecione um arquivo de imagem.", variant: "destructive" });
        return;
    }

    try {
        const compressedFile = await imageCompression(file, { maxSizeMB: 0.5, maxWidthOrHeight: 1280 });
        fieldChange(compressedFile);
        
        const reader = new FileReader();
        reader.onloadend = () => setImagePreview(reader.result as string);
        reader.readAsDataURL(compressedFile);
    } catch (error) {
        console.error('Image compression error:', error);
        toast({ title: "Erro de Imagem", description: "Não foi possível processar a imagem.", variant: "destructive" });
    }
  };

   const removeImage = () => {
    setImagePreview(null);
    form.setValue('image', undefined, { shouldValidate: true });
    const fileInput = document.getElementById('image-upload-service') as HTMLInputElement;
    if (fileInput) fileInput.value = "";
  }

  const onSubmit = (data: ServiceFormValues) => {
    onCreateService(data);
    toast({
      title: 'Serviço Anunciado!',
      description: `O serviço "${data.title}" foi publicado com sucesso.`,
    });
    form.reset();
    setImagePreview(null);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => {
        if(!open) {
            form.reset();
            setImagePreview(null);
        }
        onClose();
    }}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Anunciar Novo Serviço</DialogTitle>
          <DialogDescription>
            Preencha os detalhes abaixo para anunciar um novo serviço no marketplace.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4 max-h-[70vh] overflow-y-auto pr-4">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Título do Serviço</FormLabel>
                  <FormControl>
                    <Input placeholder="Ex: Consultoria de Marketing Digital" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Descrição Detalhada</FormLabel>
                  <FormControl>
                    <Textarea placeholder="Descreva o que seu serviço oferece..." {...field} rows={4} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid grid-cols-2 gap-4">
               <FormField
                control={form.control}
                name="price"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Preço</FormLabel>
                    <FormControl>
                        <Input placeholder="Ex: R$ 500,00 ou A combinar" {...field} />
                    </FormControl>
                    <FormMessage />
                    </FormItem>
                )}
                />
                <FormField
                    control={form.control}
                    name="category"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Categoria</FormLabel>
                         <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                            <SelectTrigger>
                                <SelectValue placeholder="Selecione uma categoria" />
                            </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                                <SelectItem value="Marketing">Marketing</SelectItem>
                                <SelectItem value="Design">Design</SelectItem>
                                <SelectItem value="Tecnologia">Tecnologia</SelectItem>
                                <SelectItem value="Consultoria">Consultoria</SelectItem>
                                <SelectItem value="Outros">Outros</SelectItem>
                            </SelectContent>
                        </Select>
                        <FormMessage />
                        </FormItem>
                    )}
                />
            </div>
             <FormField
              control={form.control}
              name="image"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Imagem de Capa</FormLabel>
                   {imagePreview ? (
                      <div className="relative w-full aspect-video rounded-md border overflow-hidden">
                        <Image src={imagePreview} alt="Pré-visualização da imagem" fill style={{ objectFit: 'cover' }} />
                        <Button type="button" size="icon" variant="destructive" className="absolute top-2 right-2 h-7 w-7" onClick={removeImage}>
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    ) : (
                      <FormControl>
                        <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-lg cursor-pointer hover:bg-muted">
                            <div className="flex flex-col items-center justify-center pt-5 pb-6">
                                <ImageUp className="w-8 h-8 mb-2 text-muted-foreground" />
                                <p className="mb-2 text-sm text-muted-foreground">Clique para fazer o upload</p>
                                <p className="text-xs text-muted-foreground">PNG, JPG (MAX. 800x400px)</p>
                            </div>
                            <Input id="image-upload-service" type="file" className="hidden" accept="image/png, image/jpeg" onChange={(e) => handleImageChange(e, field.onChange)} />
                        </label>
                      </FormControl>
                    )}
                  <FormMessage />
                </FormItem>
              )}
            />
             <FormField
              control={form.control}
              name="imageHint"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Dica para IA (Imagem)</FormLabel>
                  <FormControl>
                    <Input placeholder="Ex: business marketing" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter>
                <Button type="button" variant="ghost" onClick={onClose}>Cancelar</Button>
                <Button type="submit" disabled={form.formState.isSubmitting}>
                    {form.formState.isSubmitting ? 'Anunciando...' : 'Anunciar Serviço'}
                </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
