
"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Edit3, MapPin, ShieldCheck, Camera } from "lucide-react";
import { PlaceHolderImages } from "@/lib/placeholder-images";

export default function ProfilePage() {
  const userImage = PlaceHolderImages.find(img => img.id === "user-avatar")?.imageUrl;

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-8">
      <div className="flex flex-col md:flex-row items-center gap-8 bg-card p-8 rounded-3xl shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-full blur-3xl -mr-16 -mt-16" />
        
        <div className="relative group">
          <Avatar className="h-32 w-32 ring-4 ring-primary ring-offset-4 ring-offset-background">
            <AvatarImage src={userImage} alt="User" />
            <AvatarFallback>CN</AvatarFallback>
          </Avatar>
          <div className="absolute inset-0 flex items-center justify-center bg-black/50 rounded-full opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
            <Camera className="w-8 h-8 text-white" />
          </div>
        </div>

        <div className="flex-1 text-center md:text-left">
          <h1 className="text-3xl font-headline text-white mb-1">Carlos Eduardo Nóbrega</h1>
          <div className="flex flex-wrap justify-center md:justify-start items-center gap-4 mt-3">
            <div className="flex items-center gap-1.5 text-accent font-bold">
              <ShieldCheck className="w-4 h-4" />
              Administrador Master
            </div>
            <div className="text-muted-foreground flex items-center gap-1.5">
              <MapPin className="w-4 h-4" />
              São Paulo, Brasil
            </div>
          </div>
          <p className="text-muted-foreground mt-4 max-w-lg">
            Responsável pela infraestrutura e gestão de acessos do sistema CONNECTA. 
            Especialista em segurança da informação e gestão de equipes de alta performance.
          </p>
        </div>

        <Button className="bg-primary hover:bg-primary/90 gap-2">
          <Edit3 className="w-4 h-4" />
          Editar Perfil
        </Button>
      </div>

      <div className="space-y-6">
        <Card className="bg-card border-none">
          <CardHeader>
            <CardTitle className="text-xl font-headline">Informações Básicas</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-muted-foreground">Nome Completo</Label>
                <Input defaultValue="Carlos Eduardo Nóbrega" readOnly className="bg-secondary border-none" />
              </div>
              <div className="space-y-2">
                <Label className="text-muted-foreground">E-mail Corporativo</Label>
                <Input defaultValue="carlos.nobrega@connecta.gov" readOnly className="bg-secondary border-none" />
              </div>
              <div className="space-y-2">
                <Label className="text-muted-foreground">Telefone</Label>
                <Input defaultValue="+55 (11) 98877-6655" readOnly className="bg-secondary border-none" />
              </div>
              <div className="space-y-2">
                <Label className="text-muted-foreground">Cargo</Label>
                <Input defaultValue="Admin Master" readOnly className="bg-secondary border-none" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
