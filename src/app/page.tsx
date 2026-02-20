
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Shield, Users, Target, Rocket } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [profile, setProfile] = useState("admin");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    // Simulated navigation based on profile selection
    router.push(`/dashboard/${profile}`);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-background">
      <div className="w-full max-w-md">
        <div className="flex flex-col items-center mb-8">
          <div className="w-16 h-16 bg-primary rounded-2xl flex items-center justify-center shadow-lg shadow-primary/20 mb-4 transform rotate-12 transition-transform hover:rotate-0">
            <Rocket className="text-white w-10 h-10" />
          </div>
          <h1 className="text-4xl font-headline tracking-tighter text-white">
            CONNECT<span className="text-primary">A</span>
          </h1>
          <p className="text-muted-foreground mt-2">Sistema de Gestão de Missões</p>
        </div>

        <Card className="border-none bg-card shadow-2xl">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl font-headline text-white">Bem-vindo</CardTitle>
            <CardDescription>Acesse sua conta para continuar</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleLogin} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="username">Usuário</Label>
                <Input
                  id="username"
                  placeholder="Seu nome de usuário"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="bg-secondary border-none"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Senha</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="bg-secondary border-none"
                  required
                />
              </div>

              <div className="space-y-3">
                <Label>Perfil de Acesso</Label>
                <RadioGroup
                  defaultValue="admin"
                  onValueChange={setProfile}
                  className="grid grid-cols-3 gap-2"
                >
                  <div>
                    <RadioGroupItem value="admin" id="admin" className="peer sr-only" />
                    <Label
                      htmlFor="admin"
                      className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-transparent p-4 hover:bg-muted peer-data-[state=checked]:border-primary peer-data-[state=checked]:text-primary [&:has([data-state=checked])]:border-primary cursor-pointer transition-all"
                    >
                      <Shield className="mb-2 h-5 w-5" />
                      Admin
                    </Label>
                  </div>
                  <div>
                    <RadioGroupItem value="coordinator" id="coordinator" className="peer sr-only" />
                    <Label
                      htmlFor="coordinator"
                      className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-transparent p-4 hover:bg-muted peer-data-[state=checked]:border-primary peer-data-[state=checked]:text-primary [&:has([data-state=checked])]:border-primary cursor-pointer transition-all"
                    >
                      <Users className="mb-2 h-5 w-5" />
                      Coord
                    </Label>
                  </div>
                  <div>
                    <RadioGroupItem value="leader" id="leader" className="peer sr-only" />
                    <Label
                      htmlFor="leader"
                      className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-transparent p-4 hover:bg-muted peer-data-[state=checked]:border-primary peer-data-[state=checked]:text-primary [&:has([data-state=checked])]:border-primary cursor-pointer transition-all"
                    >
                      <Target className="mb-2 h-5 w-5" />
                      Líder
                    </Label>
                  </div>
                </RadioGroup>
              </div>

              <Button type="submit" className="w-full bg-primary hover:bg-primary/90 text-white font-bold h-12 text-lg">
                ENTRAR
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
