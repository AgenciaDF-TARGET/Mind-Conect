
'use client';

import { useState, useEffect, type ChangeEvent } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { getAuth, updateProfile } from 'firebase/auth';
import { doc, updateDoc, onSnapshot, arrayUnion, arrayRemove } from 'firebase/firestore';
import { ref, uploadString, getDownloadURL } from 'firebase/storage';
import { db, storage } from '@/lib/firebase';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from '@/components/ui/label';
import { Edit, Plus, Loader2, Camera, Save, UserPlus, UserCheck, MessageSquare } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import EditProfileModal from './edit-profile-modal';
import { useToast } from '@/hooks/use-toast';
import { useUser } from '@/contexts/user-context';
import { Badge } from '@/components/ui/badge';

type ProfileData = {
    uid: string;
    name: string;
    email: string;
    title: string;
    avatarUrl: string;
    coverUrl: string;
    connections: string[];
    location: string;
    about: string;
    skills: string[];
};

export default function ProfilePage() {
  const params = useParams();
  const router = useRouter();
  const { toast } = useToast();
  const { user, profile: currentUserProfile, loading: userLoading, setUser } = useUser();
  const [profileData, setProfileData] = useState<ProfileData | null>(null);
  const [isLoadingProfile, setIsLoadingProfile] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  const [newAvatarDataUrl, setNewAvatarDataUrl] = useState<string | null>(null);
  const [newCoverDataUrl, setNewCoverDataUrl] = useState<string | null>(null);
  const [isSavingAvatar, setIsSavingAvatar] = useState(false);
  const [isSavingCover, setIsSavingCover] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);

  const slug = typeof params.slug === 'string' ? params.slug : '';
  const isCurrentUser = slug === 'usuario-atual' || (profileData?.uid === user?.uid);

  useEffect(() => {
    if (userLoading) return;
    if (!user) {
      router.push('/');
      return;
    }

    const profileId = slug === 'usuario-atual' ? user.uid : slug;
    
    const docRef = doc(db, "users", profileId);
    const unsubscribe = onSnapshot(docRef, (doc) => {
        if (doc.exists()) {
            const data = doc.data()
            setProfileData({ uid: doc.id, ...data } as ProfileData);
        } else {
            console.log("No such document!");
            if (slug !== 'usuario-atual') {
              router.push('/dashboard/conexoes');
            }
        }
        setIsLoadingProfile(false);
    });

    return () => unsubscribe();

  }, [slug, user, userLoading, router]);

  const handleProfileUpdate = async (updatedData: Omit<ProfileData, 'uid' | 'avatarUrl' | 'coverUrl' | 'connections' | 'email'>) => {
    const auth = getAuth();
    const currentUser = auth.currentUser;

    if (currentUser) {
        try {
            const profileDocRef = doc(db, "users", currentUser.uid);

            if (currentUser.displayName !== updatedData.name) {
                 await updateProfile(currentUser, { displayName: updatedData.name });
                 // The onSnapshot listener for the user context will pick up the name change from Firestore
            }
            
            await updateDoc(profileDocRef, {
                name: updatedData.name,
                title: updatedData.title,
                location: updatedData.location,
                about: updatedData.about,
                skills: updatedData.skills,
            });

            // No need to reload user, onSnapshot handles updates
            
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

  const uploadAndSaveUrl = async (dataUrl: string, path: string, fieldName: 'avatarUrl' | 'coverUrl') => {
    if (!user) return;
    const storageRef = ref(storage, path);
    const uploadResult = await uploadString(storageRef, dataUrl, 'data_url');
    const downloadURL = await getDownloadURL(uploadResult.ref);

    const profileDocRef = doc(db, "users", user.uid);
    await updateDoc(profileDocRef, { [fieldName]: downloadURL });

    if (fieldName === 'avatarUrl' && getAuth().currentUser) {
        await updateProfile(getAuth().currentUser!, { photoURL: downloadURL });
        // The user object in context will be updated by the onAuthStateChanged listener
    }
    return downloadURL;
  };

  const handleSaveAvatar = async () => {
    if (!newAvatarDataUrl || !user) return;
    setIsSavingAvatar(true);
    try {
        await uploadAndSaveUrl(newAvatarDataUrl, `avatars/${user.uid}`, 'avatarUrl');
        setNewAvatarDataUrl(null);
        toast({ title: "Foto de perfil salva!" });
    } catch (error) {
        console.error("Erro ao salvar a foto de perfil:", error);
        toast({ title: "Erro", description: "Não foi possível salvar sua nova foto de perfil.", variant: "destructive" });
    } finally {
        setIsSavingAvatar(false);
    }
  };
  
  const handleSaveCover = async () => {
    if (!newCoverDataUrl || !user) return;
    setIsSavingCover(true);
    try {
      await uploadAndSaveUrl(newCoverDataUrl, `covers/${user.uid}`, 'coverUrl');
      setNewCoverDataUrl(null);
      toast({ title: "Foto de capa salva!" });
    } catch (error) {
       console.error("Erro ao salvar a foto de capa:", error);
        toast({ title: "Erro", description: "Não foi possível salvar sua nova foto de capa.", variant: "destructive" });
    } finally {
        setIsSavingCover(false);
    }
  };
  
  const handleFileChange = (event: ChangeEvent<HTMLInputElement>, setter: (dataUrl: string) => void) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setter(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleToggleConnection = async () => {
    if (!user || !profileData || isCurrentUser) return;
    setIsConnecting(true);

    const currentUserDocRef = doc(db, "users", user.uid);
    const targetUserDocRef = doc(db, "users", profileData.uid);

    try {
        if (currentUserProfile?.connections?.includes(profileData.uid)) {
            // Disconnect
            await updateDoc(currentUserDocRef, { connections: arrayRemove(profileData.uid) });
            await updateDoc(targetUserDocRef, { connections: arrayRemove(user.uid) });
            toast({ description: `Você se desconectou de ${profileData.name}.`});
        } else {
            // Connect
            await updateDoc(currentUserDocRef, { connections: arrayUnion(profileData.uid) });
            await updateDoc(targetUserDocRef, { connections: arrayUnion(user.uid) });
            toast({ description: `Você agora está conectado com ${profileData.name}.`});
        }
    } catch (error) {
        console.error("Connection error:", error);
        toast({ title: "Erro", description: "Não foi possível alterar a conexão.", variant: "destructive"});
    } finally {
        setIsConnecting(false);
    }
  };

  if (userLoading || isLoadingProfile || !profileData) {
    return (
        <div className="flex justify-center items-center h-[calc(100vh-theme(spacing.24))]">
            <Loader2 className="h-8 w-8 animate-spin" />
        </div>
    );
  }
  
  const profileAvatarFallback = profileData.name ? profileData.name.substring(0, 2).toUpperCase() : "US";
  const isConnected = currentUserProfile?.connections?.includes(profileData.uid);

  return (
    <div className="space-y-6 py-6">
      <Card className="overflow-hidden">
        <div className="relative bg-muted">
            <Image src={newCoverDataUrl || profileData.coverUrl} alt="Foto de capa" width={800} height={200} className="w-full h-32 md:h-48 object-cover" data-ai-hint="abstract background" />
             {isCurrentUser && (
              <>
                <input type="file" id="cover-upload" className="hidden" accept="image/*" onChange={(e) => handleFileChange(e, setNewCoverDataUrl)} />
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
                    <AvatarImage src={newAvatarDataUrl || profileData.avatarUrl} alt={profileData.name} data-ai-hint="person avatar" />
                    <AvatarFallback>{profileAvatarFallback}</AvatarFallback>
                </Avatar>
                {isCurrentUser && (
                  <>
                    <input type="file" id="avatar-upload" className="hidden" accept="image/*" onChange={(e) => handleFileChange(e, setNewAvatarDataUrl)} />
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
              <p className="text-sm text-muted-foreground mt-1">{profileData.location} &middot; <Link href={`/dashboard/conexoes`} className="text-primary font-semibold hover:underline">{profileData.connections?.length || 0} conexões</Link></p>
               {isCurrentUser && newAvatarDataUrl && (
                  <Button onClick={handleSaveAvatar} disabled={isSavingAvatar} size="sm" className="mt-4">
                      {isSavingAvatar ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                      Salvar foto de perfil
                  </Button>
              )}
            </div>
            {isCurrentUser ? (
                 <Button variant="outline" onClick={() => setIsModalOpen(true)}><Edit className="mr-2 h-4 w-4" /> Editar Perfil</Button>
            ) : (
                <div className="flex gap-2">
                    <Button asChild><Link href={`/dashboard/chat?userId=${profileData.uid}`}><MessageSquare className="mr-2 h-4 w-4" /> Mensagem</Link></Button>
                    <Button variant={isConnected ? 'secondary' : 'default'} onClick={handleToggleConnection} disabled={isConnecting}>
                        {isConnecting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : (isConnected ? <UserCheck className="h-4 w-4" /> : <UserPlus className="h-4 w-4" />)}
                        {isConnected ? 'Conectado' : 'Conectar'}
                    </Button>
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
             {isCurrentUser && <Button variant="ghost" size="icon" onClick={() => setIsModalOpen(true)}><Plus className="h-4 w-4" /></Button>}
        </CardHeader>
        <CardContent className="flex flex-wrap gap-2">
            {profileData.skills && profileData.skills.length > 0 ? profileData.skills.map((skill, index) => (
               <Badge key={index} variant="secondary" className="text-base py-1 px-3">
                 {skill}
               </Badge>
            )) : (
                 <p className="text-muted-foreground text-sm py-4 w-full">Adicione suas competências para que outros possam te encontrar.</p>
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
                skills: profileData.skills || [],
            }}
          />
      )}
    </div>
  );
}
