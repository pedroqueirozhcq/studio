
"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Rocket, ChevronRight } from "lucide-react";

export default function WelcomePage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-background relative overflow-hidden">
      {/* Elementos decorativos de fundo */}
      <div className="absolute top-1/4 -left-20 w-64 h-64 bg-primary/10 rounded-full blur-[100px]" />
      <div className="absolute bottom-1/4 -right-20 w-64 h-64 bg-accent/10 rounded-full blur-[100px]" />

      <div className="z-10 flex flex-col items-center text-center max-w-2xl">
        <div className="w-20 h-20 bg-primary rounded-3xl flex items-center justify-center shadow-2xl shadow-primary/20 mb-8 animate-bounce">
          <Rocket className="text-white w-12 h-12" />
        </div>

        <h1 className="text-6xl md:text-7xl font-headline tracking-tighter text-white mb-4">
          CONNECT<span className="text-primary">A</span>
        </h1>

        <p className="text-xl md:text-2xl text-muted-foreground font-medium mb-12 max-w-md">
          A plataforma definitiva para gestão estratégica de missões e equipes de alto impacto.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 w-full justify-center">
          <Button 
            asChild
            size="lg" 
            className="bg-primary hover:bg-primary/90 text-white font-bold h-14 px-12 text-xl group"
          >
            <Link href="/login">
              ENTRAR
              <ChevronRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Link>
          </Button>
        </div>

        <div className="mt-20 grid grid-cols-3 gap-8 opacity-50">
          <div className="text-center">
            <div className="text-white font-bold text-xl tracking-tight">ADMIN</div>
            <div className="text-xs text-muted-foreground uppercase">Gestão</div>
          </div>
          <div className="text-center">
            <div className="text-white font-bold text-xl tracking-tight">COORD</div>
            <div className="text-xs text-muted-foreground uppercase">Operação</div>
          </div>
          <div className="text-center">
            <div className="text-white font-bold text-xl tracking-tight">LÍDER</div>
            <div className="text-xs text-muted-foreground uppercase">Campo</div>
          </div>
        </div>
      </div>

      <footer className="absolute bottom-8 text-muted-foreground text-sm font-medium">
        © 2024 CONNECTA SYSTEM • Versão 2.0
      </footer>
    </div>
  );
}
