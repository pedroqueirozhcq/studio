
"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Loader2, AlertCircle, ShieldCheck } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useAuth, useUser } from "@/firebase";
import { signInWithEmailAndPassword } from "firebase/auth";
import { toast } from "@/hooks/use-toast";

export default function LoginPage() {
  const router = useRouter();
  const auth = useAuth();
  const { user, isUserLoading } = useUser();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (user && !isUserLoading) {
      // Logic for redirection based on role would go here in a real app
      // For now, we'll let the handleLogin handle the first redirect
    }
  }, [user, isUserLoading]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;
      
      // Determine simulated role for navigation logic (in production this comes from Firestore/Claims)
      let role = "leader";
      if (email.includes("admin")) role = "admin";
      else if (email.includes("coord")) role = "coordinator";
      
      localStorage.setItem("user_role", role);
      toast({ title: "Bem-vindo!", description: "Autenticação realizada com sucesso." });
      router.push(`/dashboard/${role}`);
    } catch (err: any) {
      setError("Falha na autenticação. Verifique seu e-mail e senha.");
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-background relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-primary to-transparent opacity-30" />
      
      <div className="w-full max-w-md animate-in slide-in-from-bottom-4 duration-500">
        <div className="flex flex-col items-center mb-8">
          <div className="w-16 h-16 bg-card border border-border rounded-2xl flex items-center justify-center mb-4 shadow-lg">
            <ShieldCheck className="text-primary w-10 h-10" />
          </div>
          <h1 className="text-2xl font-headline tracking-tighter text-white uppercase">
            Autenticação <span className="text-primary">Connecta</span>
          </h1>
        </div>

        <Card className="border-none bg-card/40 backdrop-blur-2xl shadow-2xl ring-1 ring-white/10 rounded-3xl">
          <CardHeader className="text-center pb-2">
            <CardTitle className="text-xl font-headline text-white">Login</CardTitle>
            <CardDescription className="text-muted-foreground/60">Insira suas credenciais corporativas</CardDescription>
          </CardHeader>
          <CardContent className="pt-6">
            <form onSubmit={handleLogin} className="space-y-6">
              {error && (
                <Alert variant="destructive" className="bg-destructive/10 border-destructive/20 text-destructive animate-in fade-in slide-in-from-top-1">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription className="text-xs font-semibold leading-tight">
                    {error}
                  </AlertDescription>
                </Alert>
              )}

              <div className="space-y-2">
                <Label htmlFor="email" className="text-xs font-bold uppercase tracking-wider text-muted-foreground ml-1">E-mail corporativo</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="ex: admin@connecta.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="bg-secondary/40 border-border/50 focus:border-primary/50 transition-all h-14 text-lg rounded-xl"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="password" className="text-xs font-bold uppercase tracking-wider text-muted-foreground ml-1">Senha</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="bg-secondary/40 border-border/50 focus:border-primary/50 transition-all h-14 text-lg rounded-xl"
                  required
                />
              </div>

              <Button 
                type="submit" 
                disabled={isLoading}
                className="w-full bg-primary hover:bg-primary/90 text-white font-black h-14 text-lg transition-all active:scale-[0.98] rounded-xl shadow-lg shadow-primary/20"
              >
                {isLoading ? (
                  <Loader2 className="w-6 h-6 animate-spin" />
                ) : (
                  "ENTRAR NO SISTEMA"
                )}
              </Button>
            </form>

            <div className="mt-10 pt-6 border-t border-white/5">
              <p className="text-[9px] text-center text-muted-foreground uppercase tracking-[0.2em] leading-relaxed opacity-50 font-medium">
                SISTEMA PROTEGIDO • LOGS DE ACESSO ATIVOS
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
