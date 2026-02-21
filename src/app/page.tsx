
"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ChevronRight } from "lucide-react";

export default function WelcomePage() {
  const logoUrl = "https://firebasestorage.googleapis.com/v0/b/studio-6460757963-3223d.firebasestorage.app/o/WhatsApp%20Image%202025-02-21%20at%2014.19.49.jpeg?alt=media&token=96395b08-98f9-468b-b789-f5383569426f";

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-[#0a0f0f] relative overflow-hidden">
      {/* Brilhos em tons de Magenta/Roxo - Identidade Clássica */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary/10 rounded-full blur-[120px] pointer-events-none animate-pulse" />
      <div className="absolute bottom-0 right-0 w-[400px] h-[400px] bg-primary/5 rounded-full blur-[100px] pointer-events-none" />
      
      <div className="z-10 flex flex-col items-center text-center space-y-8 animate-in fade-in zoom-in duration-700">
        {/* Logo em tamanho reduzido com micro-interação */}
        <div className="relative h-20 w-20 transition-all duration-500 hover:scale-110 hover:-translate-y-1 cursor-pointer group">
          <img 
            src={logoUrl} 
            alt="Connecta Logo" 
            className="w-full h-full object-contain rounded-full shadow-2xl group-hover:shadow-primary/40"
            onError={(e) => {
              (e.target as HTMLImageElement).style.display = 'none';
            }}
          />
        </div>

        <div className="space-y-2">
          <h1 className="text-7xl md:text-8xl font-headline tracking-tighter text-white">
            CONNECT<span className="text-primary font-black">A</span>
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground font-medium max-w-sm mx-auto leading-relaxed">
            Gestão estratégica de missões e equipes de alto impacto.
          </p>
        </div>

        <Button 
          asChild
          size="lg" 
          className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold h-16 px-16 text-2xl group rounded-2xl shadow-xl shadow-primary/20 active:scale-95 transition-all border-none"
        >
          <Link href="/login">
            ENTRAR
            <ChevronRight className="ml-2 w-6 h-6 group-hover:translate-x-1 transition-transform" />
          </Link>
        </Button>
      </div>

      <footer className="absolute bottom-10 text-center text-muted-foreground/30 text-[10px] font-bold uppercase tracking-[0.2em] space-y-2">
        <p>© 2024 CONNECTA SYSTEM • SECURE ACCESS ONLY</p>
        <p className="text-primary/40 tracking-widest font-black uppercase">Desenvolvido por Pedro Queiroz</p>
      </footer>
    </div>
  );
}
