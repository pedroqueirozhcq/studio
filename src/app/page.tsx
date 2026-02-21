
"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ChevronRight } from "lucide-react";

export default function WelcomePage() {
  const logoUrl = "https://firebasestorage.googleapis.com/v0/b/fire-studio-dev.firebasestorage.app/o/user-files%2Fstudio-6460757963-3223d%2Fuploads%2Fimage_05ef1c84-18a7-4b72-970f-f13c267b2d5f?alt=media&token=c2c192f1-61f2-411a-85ba-3f82168f12cc";

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-background relative overflow-hidden">
      {/* Brilhos em tons de Magenta/Roxo - Retornando ao visual original conforme solicitado */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-accent/20 rounded-full blur-[120px] pointer-events-none animate-pulse" />
      <div className="absolute bottom-0 right-0 w-[400px] h-[400px] bg-accent/10 rounded-full blur-[100px] pointer-events-none" />
      
      <div className="z-10 flex flex-col items-center text-center space-y-8 animate-in fade-in zoom-in duration-700">
        <div className="w-48 h-48 flex items-center justify-center mb-2 transform hover:scale-105 transition-transform duration-500">
          <img 
            src={logoUrl} 
            alt="CONNECTA Logo" 
            className="w-full h-full object-contain"
            style={{ 
              filter: 'drop-shadow(0 0 20px rgba(170, 53, 129, 0.4))',
              // Tentativa de remover o branco se a imagem não for transparente
              mixBlendMode: 'multiply'
            }}
          />
        </div>

        <div className="space-y-2">
          <h1 className="text-7xl md:text-8xl font-headline tracking-tighter text-white">
            CONNECT<span className="text-accent font-black">A</span>
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground font-medium max-w-sm mx-auto leading-relaxed">
            Gestão estratégica de missões e equipes de alto impacto.
          </p>
        </div>

        <Button 
          asChild
          size="lg" 
          className="bg-accent hover:bg-accent/90 text-white font-bold h-16 px-16 text-2xl group rounded-2xl shadow-xl shadow-accent/20 active:scale-95 transition-all"
        >
          <Link href="/login">
            ENTRAR
            <ChevronRight className="ml-2 w-6 h-6 group-hover:translate-x-1 transition-transform" />
          </Link>
        </Button>
      </div>

      <footer className="absolute bottom-10 text-center text-muted-foreground/40 text-[10px] font-bold uppercase tracking-[0.2em] space-y-2">
        <p>© 2024 CONNECTA SYSTEM • SECURE ACCESS ONLY</p>
        <p className="text-accent/60 tracking-widest font-black">Desenvolvido por Pedro Queiroz</p>
      </footer>
    </div>
  );
}
