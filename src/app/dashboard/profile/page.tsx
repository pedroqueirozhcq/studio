"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Edit3, MapPin, ShieldCheck, Camera, User, Settings, Mail, Phone, Save, X } from "lucide-react";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { toast } from "@/hooks/use-toast";

export default function ProfilePage() {
  const [role, setRole] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  
  // Estados para os campos do formulário
  const [formData, setFormData] = useState({
    name: "",
    roleLabel: "",
    email: "",
    phone: "+55 (11) 98765-4321"
  });

  useEffect(() => {
    const savedRole = localStorage.getItem("user_role");
    setRole(savedRole);

    // Inicializa os dados baseados no cargo
    const initialName = savedRole === 'admin' ? 'Carlos Admin' : savedRole === 'coordinator' ? 'Roberto Coordenador' : 'Ana Líder';
    const initialRoleLabel = savedRole === 'admin' ? 'Administrador Master' : savedRole === 'coordinator' ? 'Coordenador Tático' : 'Líder Operacional';
    
    setFormData({
      name: initialName,
      roleLabel: initialRoleLabel,
      email: `${savedRole || 'user'}@connecta.com`,
      phone: "+55 (11) 98765-4321"
    });
  }, []);

  const getRoleInfo = () => {
    if (role === "admin") return { icon: ShieldCheck, color: "text-primary" };
    if (role === "coordinator") return { icon: Settings, color: "text-accent" };
    return { icon: User, color: "text-blue-400" };
  };

  const roleInfo = getRoleInfo();
  const userImage = PlaceHolderImages.find(img => img.id === "user-avatar")?.imageUrl;

  const handleToggleEdit = () => {
    if (isEditing) {
      // Simula salvamento
      toast({
        title: "Perfil Atualizado!",
        description: "Suas informações foram salvas com sucesso no banco de dados.",
      });
    }
    setIsEditing(!isEditing);
  };

  const handleCancel = () => {
    setIsEditing(false);
    // Aqui você poderia resetar os dados para o estado original se necessário
  };

  const handleChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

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
          <h1 className="text-3xl font-headline text-white mb-1">
            {formData.name}
          </h1>
          <div className="flex flex-wrap justify-center md:justify-start items-center gap-4 mt-3">
            <div className={`flex items-center gap-1.5 font-black uppercase text-[10px] tracking-[0.2em] ${roleInfo.color}`}>
              <roleInfo.icon className="w-4 h-4" />
              {formData.roleLabel}
            </div>
            <div className="text-muted-foreground flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest opacity-60">
              <MapPin className="w-3.5 h-3.5" />
              São Paulo, Brasil
            </div>
          </div>
          <p className="text-muted-foreground mt-4 text-sm leading-relaxed max-w-lg">
            Responsável pela gestão {role === 'admin' ? 'estratégica' : role === 'coordinator' ? 'tática' : 'operacional'} do sistema CONNECTA. 
            Focado em alta performance e entrega de resultados consistentes.
          </p>
        </div>
      </div>

      <Card className="bg-card border-none shadow-2xl overflow-hidden">
        <CardHeader className="bg-secondary/20 border-b border-white/5 flex flex-row items-center justify-between py-6">
          <CardTitle className="text-xl font-headline">Minhas Informações</CardTitle>
          <div className="flex gap-2">
            {isEditing && (
              <Button 
                variant="ghost" 
                onClick={handleCancel}
                className="text-muted-foreground hover:text-white gap-2 h-10 px-4 font-black uppercase text-[10px] tracking-widest"
              >
                <X className="w-4 h-4" />
                Cancelar
              </Button>
            )}
            <Button 
              variant={isEditing ? "default" : "outline"}
              onClick={handleToggleEdit}
              className={`border-primary/30 text-primary hover:bg-primary/10 gap-2 h-10 px-6 font-black uppercase text-[10px] tracking-widest ${isEditing ? 'bg-primary text-white hover:bg-primary/90' : ''}`}
            >
              {isEditing ? (
                <>
                  <Save className="w-4 h-4" />
                  Salvar Alterações
                </>
              ) : (
                <>
                  <Edit3 className="w-4 h-4" />
                  Editar Perfil
                </>
              )}
            </Button>
          </div>
        </CardHeader>
        <CardContent className="p-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground opacity-60 flex items-center gap-2">
                <User className="w-3 h-3" /> Nome Completo
              </Label>
              <Input 
                value={formData.name} 
                onChange={(e) => handleChange('name', e.target.value)}
                readOnly={!isEditing} 
                className={`bg-secondary/40 border-none h-12 font-bold text-white transition-all ${isEditing ? 'ring-2 ring-primary/50 focus:ring-primary' : 'focus:ring-0 cursor-default'}`} 
              />
            </div>
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground opacity-60 flex items-center gap-2">
                <ShieldCheck className="w-3 h-3" /> Cargo / Nível
              </Label>
              <Input 
                value={formData.roleLabel} 
                onChange={(e) => handleChange('roleLabel', e.target.value)}
                readOnly={!isEditing} 
                className={`bg-secondary/40 border-none h-12 font-bold text-white transition-all ${isEditing ? 'ring-2 ring-primary/50 focus:ring-primary' : 'focus:ring-0 cursor-default'}`} 
              />
            </div>
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground opacity-60 flex items-center gap-2">
                <Mail className="w-3 h-3" /> E-mail Corporativo
              </Label>
              <Input 
                value={formData.email} 
                onChange={(e) => handleChange('email', e.target.value)}
                readOnly={!isEditing} 
                className={`bg-secondary/40 border-none h-12 font-bold text-white transition-all ${isEditing ? 'ring-2 ring-primary/50 focus:ring-primary' : 'focus:ring-0 cursor-default'}`} 
              />
            </div>
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground opacity-60 flex items-center gap-2">
                <Phone className="w-3 h-3" /> Telefone Corporativo
              </Label>
              <Input 
                value={formData.phone} 
                onChange={(e) => handleChange('phone', e.target.value)}
                readOnly={!isEditing} 
                className={`bg-secondary/40 border-none h-12 font-bold text-white transition-all ${isEditing ? 'ring-2 ring-primary/50 focus:ring-primary' : 'focus:ring-0 cursor-default'}`} 
              />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}