
"use client";

import { usePathname } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Edit3, MapPin, ShieldCheck, Camera, User, Settings } from "lucide-react";
import { PlaceHolderImages } from "@/lib/placeholder-images";

export default function ProfilePage() {
  const pathname = usePathname();
  
  const isAdmin = pathname.includes("/admin");
  const isCoord = pathname.includes("/coordinator");
  const isLeader = pathname.includes("/leader");

  const getRoleInfo = () => {
    if (isAdmin) return { label: "Administrador Master", icon: ShieldCheck, color: "text-primary" };
    if (isCoord) return { label: "Coordenador Tático", icon: Settings, color: "text-accent" };
    return { label: "Líder Operacional", icon: User, color: "text-blue-400" };
  };

  const role = getRoleInfo();
  const userImage = PlaceHolderImages.find(img => img.id === "user-avatar")?.imageUrl;

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row items-center gap-8 bg-card p-8 rounded-3xl shadow-xl relative overflow-hidden border border-white/5">
        <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-full blur-3xl -mr-16 -mt-16" />
        
        <div className="relative group">
          <Avatar className="h-32 w-32 ring-4 ring-primary ring-offset-4 ring-offset-background shadow-2xl">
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
            <div className={`flex items-center gap-1.5 font-black uppercase text-[10px] tracking-[0.2em] ${role.color}`}>
              <role.icon className="w-4 h-4" />
              {role.label}
            </div>
            <div className="text-muted-foreground flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest opacity-60">
              <MapPin className="w-3.5 h-3.5" />
              São Paulo, Brasil
            </div>
          </div>
          <p className="text-muted-foreground mt-4 text-sm leading-relaxed max-w-lg">
            Responsável pela gestão estratégica e operacional do sistema CONNECTA. 
            Focado em alta performance e entrega de resultados consistentes.
          </p>
        </div>

        <Button variant="outline" className="border-white/10 hover:bg-white/5 gap-2">
          <Edit3 className="w-4 h-4" />
          Editar
        </Button>
      </div>

      <Card className="bg-card border-none shadow-2xl overflow-hidden">
        <CardHeader className="bg-secondary/20 border-b border-white/5">
          <CardTitle className="text-xl font-headline">Informações de Credencial</CardTitle>
        </CardHeader>
        <CardContent className="p-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground opacity-60">Nome Completo</Label>
              <Input defaultValue="Carlos Eduardo Nóbrega" readOnly className="bg-secondary/40 border-none h-12" />
            </div>
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground opacity-60">Cargo Vinculado</Label>
              <Input defaultValue={role.label} readOnly className="bg-secondary/40 border-none h-12 font-bold text-white" />
            </div>
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground opacity-60">E-mail Corporativo</Label>
              <Input defaultValue="carlos.nobrega@connecta.gov" readOnly className="bg-secondary/40 border-none h-12" />
            </div>
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground opacity-60">Nível de Acesso</Label>
              <Input defaultValue={isAdmin ? "Nível 5 (Master)" : isCoord ? "Nível 3 (Tático)" : "Nível 1 (Operacional)"} readOnly className="bg-secondary/40 border-none h-12" />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
