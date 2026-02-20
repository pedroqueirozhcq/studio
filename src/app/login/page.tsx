
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Rocket, Loader2, AlertCircle } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    // Simulação de delay de rede
    await new Promise((resolve) => setTimeout(resolve, 800));

    if (password !== "123") {
      setError("Senha incorreta. Tente novamente.");
      setIsLoading(false);
      return;
    }

    // Lógica de redirecionamento automático baseada no email
    if (email === "admin@connecta.com") {
      router.push("/dashboard/admin");
    } else if (email === "coord@connecta.com") {
      router.push("/dashboard/coordinator");
    } else if (email === "lider@connecta.com") {
      router.push("/dashboard/leader");
    } else {
      setError("Usuário não encontrado no sistema.");
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-background relative overflow-hidden">
      {/* Background Decor */}
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-primary to-transparent opacity-50" />
      
      <div className="w-full max-w-md">
        <div className="flex flex-col items-center mb-10">
          <div className="w-14 h-14 bg-secondary border border-border rounded-2xl flex items-center justify-center mb-4">
            <Rocket className="text-primary w-8 h-8" />
          </div>
          <h1 className="text-3xl font-headline tracking-tighter text-white">
            ACESSO <span className="text-primary">RESTRITO</span>
          </h1>
        </div>

        <Card className="border-none bg-card/50 backdrop-blur-xl shadow-2xl ring-1 ring-white/5">
          <CardHeader className="text-center pb-2">
            <CardTitle className="text-xl font-headline text-white">Login</CardTitle>
            <CardDescription>Insira suas credenciais corporativas</CardDescription>
          </CardHeader>
          <CardContent className="pt-6">
            <form onSubmit={handleLogin} className="space-y-5">
              {error && (
                <Alert variant="destructive" className="bg-destructive/10 border-destructive/20 text-destructive py-2 px-3">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription className="text-xs font-medium">
                    {error}
                  </AlertDescription>
                </Alert>
              )}

              <div className="space-y-2">
                <Label htmlFor="email" className="text-muted-foreground ml-1">E-mail corporativo</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="ex: nome@connecta.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="bg-secondary/50 border-border focus:border-primary/50 transition-all h-12"
                  required
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between ml-1">
                  <Label htmlFor="password" className="text-muted-foreground">Senha</Label>
                  <Button variant="link" className="h-auto p-0 text-xs text-primary/70 hover:text-primary">Esqueci a senha</Button>
                </div>
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="bg-secondary/50 border-border focus:border-primary/50 transition-all h-12"
                  required
                />
              </div>

              <Button 
                type="submit" 
                disabled={isLoading}
                className="w-full bg-primary hover:bg-primary/90 text-white font-bold h-12 text-base transition-all active:scale-[0.98]"
              >
                {isLoading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  "ENTRAR NO SISTEMA"
                )}
              </Button>
            </form>

            <div className="mt-8 pt-6 border-t border-border/50">
              <p className="text-[10px] text-center text-muted-foreground uppercase tracking-widest leading-relaxed">
                Sistema monitorado. O acesso não autorizado viola as políticas de segurança.
              </p>
            </div>
          </CardContent>
        </Card>

        <div className="mt-8 flex justify-center gap-4 text-[11px] text-muted-foreground">
          <span>Suporte Técnico</span>
          <span className="w-1 h-1 rounded-full bg-border mt-1.5" />
          <span>Políticas de Privacidade</span>
        </div>
      </div>
    </div>
  );
}
