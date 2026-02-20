
"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Zap, Gift, Coffee, Pizza, Laptop } from "lucide-react";
import { toast } from "@/hooks/use-toast";

const rewards = [
  { id: 1, name: "Voucher Coffee Break", price: 500, icon: Coffee, desc: "Vale café e acompanhamento na rede parceira." },
  { id: 2, name: "Almoço VIP", price: 1500, icon: Pizza, desc: "Almoço completo com acompanhante." },
  { id: 3, name: "Dia de Home Office Extra", price: 3000, icon: Laptop, desc: "Liberação de um dia extra de trabalho remoto." },
  { id: 4, name: "Gift Card Connecta", price: 5000, icon: Gift, desc: "Crédito de R$ 200,00 em lojas conveniadas." },
];

export default function StorePage() {
  const [balance, setBalance] = useState(1250);

  const handleRedeem = (item: typeof rewards[0]) => {
    if (balance >= item.price) {
      setBalance(prev => prev - item.price);
      toast({
        title: "Resgate Efetuado! 🎁",
        description: `Você adquiriu ${item.name}. Verifique seu e-mail corporativo para as instruções.`,
      });
    } else {
      toast({
        variant: "destructive",
        title: "Saldo Insuficiente",
        description: `Faltam ₵ ${item.price - balance} para este resgate.`,
      });
    }
  };

  return (
    <div className="p-6 space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-headline text-white">Loja de <span className="text-primary">Recompensas</span></h1>
          <p className="text-muted-foreground">Troque suas moedas por benefícios reais.</p>
        </div>
        <div className="bg-secondary px-6 py-3 rounded-2xl border border-primary/20 flex items-center gap-3">
          <Zap className="w-5 h-5 text-accent fill-accent" />
          <span className="text-2xl font-black text-accent">₵ {balance}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {rewards.map((r) => (
          <Card key={r.id} className="bg-card border-none hover:translate-y-[-4px] transition-all">
            <CardHeader>
              <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center mb-4">
                <r.icon className="w-6 h-6 text-primary" />
              </div>
              <CardTitle className="text-lg font-headline">{r.name}</CardTitle>
              <CardDescription>{r.desc}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-1.5 text-accent font-black text-xl">
                <Zap className="w-4 h-4" /> ₵ {r.price}
              </div>
            </CardContent>
            <CardFooter>
              <Button 
                onClick={() => handleRedeem(r)}
                className="w-full bg-secondary hover:bg-primary text-white font-bold transition-colors"
              >
                RESGATAR
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
}
