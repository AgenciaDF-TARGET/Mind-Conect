
'use client';

import { useState, useEffect, type ChangeEvent } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { getAuth, updateProfile } from 'firebase/auth';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from '@/components/ui/label';
import { Edit, Plus, ThumbsUp, MessageSquare, Loader2, Camera, Save } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import EditProfileModal from './edit-profile-modal';
import { useToast } from '@/hooks/use-toast';
import { useUser } from '@/contexts/user-context';

type ProfileData = {
    name: string;
    title: string;
    avatarUrl: string;
    coverUrl: string;
    connections: number;
    location: string;
    about: string;
    recommendations: any[];
    skills: any[];
};

const initialProfileData: Omit<ProfileData, 'name' | 'avatarUrl'> = {
    title: "Seu título profissional",
    coverUrl: "https://placehold.co/800x200.png",
    connections: 0,
    location: "Sua localização",
    about: "Escreva um pouco sobre você...",
    recommendations: [],
    skills: [],
};

export default function ProfilePage() {
  const params = useParams();
  const router = useRouter();
  const { toast } = useToast();
  const { user, loading, setUser } = useUser();
  const [profileData, setProfileData] = useState<ProfileData | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  const [newAvatarDataUrl, setNewAvatarDataUrl] = useState<string | null>(null);
  const [newCoverDataUrl, setNewCoverDataUrl] = useState<string | null>(null);
  const [isSavingAvatar, setIsSavingAvatar] = useState(false);
  const [isSavingCover, setIsSavingCover] = useState(false);

  const slug = typeof params.slug === 'string' ? params.slug : '';
  const isCurrentUser = slug === 'usuario-atual';

  useEffect(() => {
    if (loading) return;

    if (isCurrentUser) {
        if (user) {
            // Load extra profile data from localStorage
            const savedProfileDataRaw = localStorage.getItem(`profile_${user.uid}`);
            const savedProfileData = savedProfileDataRaw ? JSON.parse(savedProfileDataRaw) : {};
            const savedAvatar = localStorage.getItem(`avatar_${user.uid}`);
            const savedCover = localStorage.getItem(`cover_${user.uid}`);

             setProfileData({
                ...initialProfileData,
                ...savedProfileData, // Override defaults with saved data
                name: user.displayName || "Novo Usuário",
                avatarUrl: savedAvatar || user.photoURL || `https://placehold.co/150x150.png`,
                coverUrl: savedCover || initialProfileData.coverUrl,
            });
        } else {
            router.push('/');
        }
    } else {
        router.push('/dashboard/conexoes');
    }
  }, [user, loading, isCurrentUser, slug, router]);


  const handleProfileUpdate = async (updatedData: { name: string; title: string; location: string; about: string; }) => {
    const auth = getAuth();
    const currentUser = auth.currentUser;

    if (currentUser) {
        try {
            // Update displayName in Firebase Auth
            if (currentUser.displayName !== updatedData.name) {
                 await updateProfile(currentUser, { 
                    displayName: updatedData.name,
                 });
            }
            
            // Save extra data to localStorage
            const extraData = {
                title: updatedData.title,
                location: updatedData.location,
                about: updatedData.about,
            };
            localStorage.setItem(`profile_${currentUser.uid}`, JSON.stringify(extraData));

            await currentUser.reload();
            const refreshedUser = auth.currentUser;
            if (refreshedUser) setUser(refreshedUser);
            
            setProfileData(prevData => {
              if (!prevData) return null;
              return { ...prevData, ...updatedData, name: refreshedUser?.displayName || updatedData.name };
            });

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
        const dataUrl = reader.result as string;
        setNewCoverDataUrl(dataUrl);
        setProfileData({ ...profileData, coverUrl: dataUrl });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAvatarImageChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && profileData) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const dataUrl = reader.result as string;
        setNewAvatarDataUrl(dataUrl);
        setProfileData({ ...profileData, avatarUrl: dataUrl });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveAvatar = async () => {
    const auth = getAuth();
    const currentUser = auth.currentUser;
    if (!newAvatarDataUrl || !currentUser) return;
    
    setIsSavingAvatar(true);
    // In a real app, you would upload the newAvatarDataUrl to Firebase Storage
    // and get a download URL. Then, you would call updateProfile with that URL.
    // For now, we'll simulate this process to avoid the "URL too long" error.
    try {
        await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate upload
        
        // This is where you would call `updateProfile` with the *URL from Storage*, not the data URI.
        // Since we don't have storage yet, we will skip this step to prevent the error.
        // Example: await updateProfile(currentUser, { photoURL: downloadURL });

        // For now, we'll persist the data URL in localStorage to reflect changes across the app visually.
        localStorage.setItem(`avatar_${currentUser.uid}`, newAvatarDataUrl);

        // We also need to update the user object in our context
        const updatedUser = { ...currentUser, photoURL: newAvatarDataUrl } as any;
        setUser(updatedUser);


        setNewAvatarDataUrl(null);
        toast({
            title: "Foto de perfil salva!",
            description: "Sua nova foto de perfil foi salva.",
        });
    } catch (error) {
        console.error("Erro ao salvar a foto de perfil:", error);
        toast({
            title: "Erro",
            description: "Não foi possível salvar sua nova foto de perfil.",
            variant: "destructive",
        });
    } finally {
        setIsSavingAvatar(false);
    }
  };
  
  const handleSaveCover = async () => {
    const auth = getAuth();
    const currentUser = auth.currentUser;
    if (!newCoverDataUrl || !currentUser) return;

    setIsSavingCover(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate processing
      localStorage.setItem(`cover_${currentUser.uid}`, newCoverDataUrl);
      setNewCoverDataUrl(null);
      toast({
          title: "Foto de capa salva!",
          description: "Sua nova foto de capa foi salva.",
      });
    } catch (error) {
       console.error("Erro ao salvar a foto de capa:", error);
        toast({
            title: "Erro",
            description: "Não foi possível salvar sua nova foto de capa.",
            variant: "destructive",
        });
    } finally {
        setIsSavingCover(false);
    }
  };

  if (loading || !profileData) {
    return (
        <div className="flex justify-center items-center h-screen">
            <Loader2 className="h-8 w-8 animate-spin" />
        </div>
    );
  }
  
  const profileAvatarFallback = profileData.name ? profileData.name.substring(0, 2).toUpperCase() : "US";

  return (
    <div className="space-y-6 py-6">
      <Card className="overflow-hidden">
        <div className="relative bg-muted">
            <Image src={profileData.coverUrl} alt="Foto de capa" width={800} height={200} className="w-full h-32 md:h-48 object-cover" data-ai-hint="abstract background" />
             {isCurrentUser && (
              <>
                <input type="file" id="cover-upload" className="hidden" accept="image/*" onChange={handleCoverImageChange} />
                <Button asChild variant="outline" size="icon" className="absolute top-4 right-4 bg-black/50 hover:bg-black/70 border-white/50 text-white hover:text-white rounded-full">
                  <Label htmlFor="cover-upload" className="cursor-pointer flex items-center justify-center w-full h-full">
                    <Camera className="h-5 w-5" />
                  </Label>
                </Button>
                {newCoverDataUrl && (
                    <Button onClick={handleSaveCover} disabled={isSavingCover} size="sm" className="absolute bottom-4 right-4">
                        {isSavingCover ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                        Salvar capa
                    </Button>
                )}
              </>
            )}
            <div className="absolute -bottom-16 left-6">
              <div className="relative">
                <Avatar className="h-32 w-32 border-4 border-background">
                    <AvatarImage src={profileData.avatarUrl} alt={profileData.name} data-ai-hint="person avatar" />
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
        </div>
        <CardHeader className="pt-20">
          <div className="flex justify-between items-start">
            <div>
              <CardTitle className="text-3xl">{profileData.name}</CardTitle>
              <p className="text-muted-foreground">{profileData.title}</p>
              <p className="text-sm text-muted-foreground mt-1">{profileData.location} &middot; <Link href="/dashboard/conexoes" className="text-primary font-semibold hover:underline">{profileData.connections} conexões</Link></p>
               {isCurrentUser && newAvatarDataUrl && (
                  <Button onClick={handleSaveAvatar} disabled={isSavingAvatar} size="sm" className="mt-4">
                      {isSavingAvatar ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                      Salvar foto de perfil
                  </Button>
              )}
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
            {profileData.skills.length > 0 ? profileData.skills.map(skill => (
                <div key={skill.name} className="flex items-center justify-between">
                    <div>
                        <p className="font-semibold">{skill.name}</p>
                        <p className="text-sm text-muted-foreground">{skill.endorsements} recomendações</p>
                    </div>
                   {!isCurrentUser && <Button variant="outline" size="sm"><ThumbsUp className="mr-2" /> Recomendar</Button>}
                </div>
            )) : (
                 <p className="text-muted-foreground text-center py-4">Adicione suas competências para que outros possam te encontrar.</p>
            )}
        </CardContent>
      </Card>


      <Card>
        <CardHeader className="flex flex-row justify-between items-center">
          <CardTitle>Recomendações Recebidas ({profileData.recommendations.length})</CardTitle>
          {!isCurrentUser && <Button variant="outline"><Plus className="mr-2" /> Recomendar</Button>}
        </CardHeader>
        <CardContent className="space-y-6">
          {profileData.recommendations.length > 0 ? profileData.recommendations.map((rec, index) => (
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
          )) : (
              <p className="text-muted-foreground text-center py-4">Você ainda não recebeu nenhuma recomendação.</p>
          )}
        </CardContent>
      </Card>
      {isCurrentUser && profileData && (
          <EditProfileModal
            isOpen={isModalOpen}
            onClose={() => setIsModalOpen(false)}
            onSave={handleProfileUpdate}
            profileData={{
                name: profileData.name || '',
                title: profileData.title,
                location: profileData.location,
                about: profileData.about,
            }}
          />
      )}
    </div>
  );
}
