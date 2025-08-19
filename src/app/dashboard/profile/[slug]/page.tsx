
'use client';

import { useState, useEffect, type ChangeEvent } from 'react';
import { useParams } from 'next/navigation';
import { getAuth, onAuthStateChanged, updateProfile, User as FirebaseUser } from 'firebase/auth';
import { app } from '@/lib/firebase';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from '@/components/ui/label';
import { Edit, Plus, ThumbsUp, MessageSquare, Loader2, Camera } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import EditProfileModal from './edit-profile-modal';
import { useToast } from '@/hooks/use-toast';

type ProfileData = {
    name: string;
    title: string;
    avatarUrl: string;
    coverUrl: string;
    connections: number;
    location: string;
    about: string;
    recommendations: {
        author: { name: string; title: string; avatarUrl: string; };
        text: string;
    }[];
    skills: {
        name: string;
        endorsements: number;
    }[];
};

const initialProfileData: Omit<ProfileData, 'name' | 'avatarUrl'> = {
    title: "Especialista em Marketing Digital | Ajudando marcas a crescerem online",
    coverUrl: "https://placehold.co/800x200.png",
    connections: 489,
    location: "São Paulo, Brasil",
    about: "Apaixonada por marketing digital, com mais de 8 anos de experiência em estratégias de SEO, mídias sociais e campanhas de performance. Meu objetivo é conectar marcas com seu público-alvo de forma autêntica e eficaz, gerando resultados mensuráveis. Atualmente, busco novos desafios e oportunidades de colaboração.",
    recommendations: [
        {
            author: { name: "Ricardo Alves", title: "Desenvolvedor Full-Stack", avatarUrl: "https://placehold.co/100x100.png" },
            text: "Fernanda é uma profissional de marketing excepcional. Sua visão estratégica e conhecimento técnico foram fundamentais para o sucesso do nosso último projeto. Ela é proativa, criativa e tem uma capacidade incrível de transformar ideias em resultados concretos."
        },
        {
            author: { name: "Juliana Moreira", title: "Designer UI/UX", avatarUrl: "https://placehold.co/100x100.png" },
            text: "Trabalhar com a Fernanda é uma experiência fantástica. Ela entende profundamente as necessidades do usuário e colabora de forma muito eficiente com a equipe de design. Suas campanhas são sempre bem pensadas e visualmente atraentes."
        }
    ],
    skills: [
        { name: "Marketing Digital", endorsements: 42 },
        { name: "SEO", endorsements: 35 },
        { name: "Gestão de Mídias Sociais", endorsements: 28 },
        { name: "Google Analytics", endorsements: 22 },
        { name: "Marketing de Conteúdo", endorsements: 19 },
    ]
};

export default function ProfilePage() {
  const params = useParams();
  const { toast } = useToast();
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [profileData, setProfileData] = useState<ProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const auth = getAuth(app);
  
  const slug = typeof params.slug === 'string' ? params.slug : '';
  const isCurrentUser = slug === 'usuario-atual';

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
          setProfileData({
              ...initialProfileData,
              name: currentUser.displayName || "Usuário",
              avatarUrl: currentUser.photoURL || "https://placehold.co/150x150.png",
          });
      } else {
          // Mock data for a non-logged-in user viewing a profile
          setProfileData({
              ...initialProfileData,
              name: "Fernanda Lima",
              avatarUrl: "https://placehold.co/150x150.png",
          });
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, [auth]);


  const handleProfileUpdate = async (updatedData: { name: string; title: string; location: string; about: string; }) => {
    if (user) {
        try {
            await updateProfile(user, { displayName: updatedData.name });
            setUser({ ...user, displayName: updatedData.name }); // Optimistic update for local state
            setProfileData(prevData => prevData ? { ...prevData, ...updatedData } : null);
            toast({
                title: "Sucesso!",
                description: "Seu perfil foi atualizado.",
            });
            setIsModalOpen(false);
        } catch (error) {
            console.error("Erro ao atualizar perfil:", error);
            toast({
                title: "Erro",
                description: "Não foi possível atualizar seu perfil.",
                variant: "destructive",
            });
        }
    }
  };

  const handleCoverImageChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && profileData) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfileData({ ...profileData, coverUrl: reader.result as string });
        toast({
          title: "Capa atualizada!",
          description: "Sua nova foto de capa foi carregada. (Apenas visualização)",
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAvatarImageChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && user && profileData) {
      // In a real-world scenario, you would upload this to Firebase Storage.
      // For now, we'll just show a preview.
      const reader = new FileReader();
      reader.onloadend = async () => {
        const dataUrl = reader.result as string;
        try {
           // Update local state for immediate feedback
          setProfileData({ ...profileData, avatarUrl: dataUrl });
          
          // The line below is removed to prevent the "Photo URL too long" error.
          // await updateProfile(user, { photoURL: dataUrl });

          toast({
            title: "Foto de perfil atualizada!",
            description: "Sua nova foto de perfil está visível (Apenas visualização).",
          });
        } catch (error) {
           console.error("Erro ao atualizar foto de perfil:", error);
           toast({
                title: "Erro",
                description: "Não foi possível pré-visualizar sua foto de perfil.",
                variant: "destructive",
            });
        }
      };
      reader.readAsDataURL(file);
    }
  };


  if (loading) {
    return (
        <div className="flex justify-center items-center h-screen">
            <Loader2 className="h-8 w-8 animate-spin" />
        </div>
    );
  }

  if (!profileData) {
      return (
        <div className="flex justify-center items-center h-screen">
           <p>Não foi possível carregar o perfil.</p>
        </div>
      );
  }

  const profileName = isCurrentUser ? user?.displayName : profileData.name;
  const profileAvatar = isCurrentUser ? user?.photoURL || profileData.avatarUrl : profileData.avatarUrl;
  const profileAvatarFallback = profileName ? profileName.substring(0, 2).toUpperCase() : "FL";

  return (
    <div className="space-y-6 py-6">
      <Card className="overflow-hidden">
        <div className="relative">
            <Image src={profileData.coverUrl} alt="Foto de capa" width={800} height={200} className="w-full h-32 md:h-48 object-cover" data-ai-hint="abstract background" />
             {isCurrentUser && (
              <>
                <input type="file" id="cover-upload" className="hidden" accept="image/*" onChange={handleCoverImageChange} />
                <Button asChild variant="outline" size="icon" className="absolute top-4 right-4 bg-black/50 hover:bg-black/70 border-white/50 text-white hover:text-white rounded-full">
                  <Label htmlFor="cover-upload" className="cursor-pointer flex items-center justify-center w-full h-full">
                    <Camera className="h-5 w-5" />
                  </Label>
                </Button>
              </>
            )}
            <div className="absolute -bottom-16 left-6">
              <Avatar className="h-32 w-32 border-4 border-background">
                  <AvatarImage src={profileAvatar || "https://placehold.co/150x150.png"} alt={profileName || ""} data-ai-hint="person avatar" />
                  <AvatarFallback>{profileAvatarFallback}</AvatarFallback>
              </Avatar>
               {isCurrentUser && (
                 <>
                  <input type="file" id="avatar-upload" className="hidden" accept="image/*" onChange={handleAvatarImageChange} />
                  <Button asChild variant="outline" size="icon" className="absolute bottom-2 right-2 bg-black/50 hover:bg-black/70 border-white/50 text-white hover:text-white rounded-full h-8 w-8">
                    <Label htmlFor="avatar-upload" className="cursor-pointer flex items-center justify-center w-full h-full">
                      <Camera className="h-4 w-4" />
                    </Label>
                  </Button>
                 </>
               )}
            </div>
        </div>
        <CardHeader className="pt-20">
          <div className="flex justify-between items-start">
            <div>
              <CardTitle className="text-3xl">{profileName}</CardTitle>
              <p className="text-muted-foreground">{profileData.title}</p>
              <p className="text-sm text-muted-foreground mt-1">{profileData.location} &middot; <Link href="/dashboard/conexoes" className="text-primary font-semibold hover:underline">{profileData.connections} conexões</Link></p>
            </div>
            {isCurrentUser ? (
                 <Button variant="outline" onClick={() => setIsModalOpen(true)}><Edit className="mr-2" /> Editar Perfil</Button>
            ) : (
                <div className="flex gap-2">
                    <Button><MessageSquare className="mr-2" /> Mensagem</Button>
                    <Button variant="outline">Seguir</Button>
                </div>
            )}
          </div>
        </CardHeader>
      </Card>
      
      <Card>
        <CardHeader>
            <CardTitle>Sobre</CardTitle>
        </CardHeader>
        <CardContent>
            <p className="text-muted-foreground whitespace-pre-line">{profileData.about}</p>
        </CardContent>
      </Card>

       <Card>
        <CardHeader className="flex flex-row justify-between items-center">
            <CardTitle>Competências</CardTitle>
             {isCurrentUser && <Button variant="ghost" size="icon"><Plus /></Button>}
        </CardHeader>
        <CardContent className="space-y-4">
            {profileData.skills.map(skill => (
                <div key={skill.name} className="flex items-center justify-between">
                    <div>
                        <p className="font-semibold">{skill.name}</p>
                        <p className="text-sm text-muted-foreground">{skill.endorsements} recomendações</p>
                    </div>
                   {!isCurrentUser && <Button variant="outline" size="sm"><ThumbsUp className="mr-2" /> Recomendar</Button>}
                </div>
            ))}
        </CardContent>
      </Card>


      <Card>
        <CardHeader className="flex flex-row justify-between items-center">
          <CardTitle>Recomendações Recebidas ({profileData.recommendations.length})</CardTitle>
          {!isCurrentUser && <Button variant="outline"><Plus className="mr-2" /> Recomendar</Button>}
        </CardHeader>
        <CardContent className="space-y-6">
          {profileData.recommendations.map((rec, index) => (
            <div key={index} className="flex gap-4">
              <Avatar>
                <AvatarImage src={rec.author.avatarUrl} alt={rec.author.name} data-ai-hint="person avatar" />
                <AvatarFallback>{rec.author.name.substring(0, 2)}</AvatarFallback>
              </Avatar>
              <div>
                <p className="font-semibold">{rec.author.name}</p>
                <p className="text-sm text-muted-foreground mb-2">{rec.author.title}</p>
                <p className="text-muted-foreground">{rec.text}</p>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
      {isCurrentUser && profileData && (
          <EditProfileModal
            isOpen={isModalOpen}
            onClose={() => setIsModalOpen(false)}
            onSave={handleProfileUpdate}
            profileData={{
                name: profileName || '',
                title: profileData.title,
                location: profileData.location,
                about: profileData.about,
            }}
          />
      )}
    </div>
  );
}
