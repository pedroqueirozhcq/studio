
"use client";

import { useState, Suspense, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { 
  Camera, 
  Timer, 
  Zap, 
  Trophy, 
  ClipboardList, 
  Loader2, 
  Clock, 
  Calendar, 
  Briefcase, 
  Medal, 
  MessageSquare, 
  Send,
  ShieldCheck,
  Star,
  Crown,
  FileUp,
  UploadCloud
} from "lucide-react";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogFooter,
  DialogDescription
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { toast } from "@/hooks/use-toast";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import { useFirestore, useCollection, useMemoFirebase, useUser, updateDocumentNonBlocking, useDoc } from "@/firebase";
import { collection, query, orderBy, doc } from "firebase/firestore";
import { format, addHours, differenceInMinutes, isAfter } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Textarea } from "@/components/ui/textarea";

function CountdownTimer({ createdAt, urgency, status }: { createdAt: string; urgency: string; status: string }) {
  const [timeLeft, setTimeLeft] = useState<string>("");

  useEffect(() => {
    if (status === "Concluída" || status === "Finalizada") return;

    const updateTimer = () => {
      const hoursToAdd = parseInt(urgency.split("h")[0]) || 3;
      const deadline = addHours(new Date(createdAt), hoursToAdd);
      const now = new Date();
      
      if (isAfter(now, deadline)) {
        setTimeLeft("EXPIRADA");
        return;
      }

      const diff = differenceInMinutes(deadline, now);
      const h = Math.floor(diff / 60);
      const m = diff % 60;
      setTimeLeft(`${h}h ${m}m restantes`);
    };

    updateTimer();
    const interval = setInterval(updateTimer, 60000);
    return () => clearInterval(interval);
  }, [createdAt, urgency, status]);

  if (status === "Concluída" || status === "Finalizada") {
    return (
      <span className="text-green-500 font-black flex items-center gap-1">
        <Clock className="w-3 h-3" /> ENTREGUE
      </span>
    );
  }

  return (
    <span className={`font-black flex items-center gap-1 ${timeLeft === "EXPIRADA" ? "text-red-500" : "text-accent"}`}>
      <Clock className="w-3 h-3" /> {timeLeft || "Calculando..."}
    </span>
  );
}

function LeaderDashboardContent() {
  const [isMounted, setIsMounted] = useState(false);
  const db = useFirestore();
  const { user } = useUser();
  const searchParams = useSearchParams();
  const currentTab = searchParams.get("tab") || "missions";
  
  const [isSubmitDialogOpen, setIsSubmitDialogOpen] = useState(false);
  const [selectedMission, setSelectedMission] = useState<any>(null);
  const [proofDescription, setProofDescription] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const userDocRef = useMemoFirebase(() => {
    if (!db || !user) return null;
    return doc(db, "userProfiles", user.uid);
  }, [db, user]);

  const { data: profile } = useDoc(userDocRef);

  const missionsQuery = useMemoFirebase(() => {
    if (!user) return null;
    return query(collection(db, "missions"), orderBy("createdAt", "desc"));
  }, [db, user]);

  const { data: missions, isLoading } = useCollection(missionsQuery);

  const [coins, setCoins] = useState(1250);
  const [levelProgress] = useState(65);
  const [chatMsg, setChatMsg] = useState("");

  const handleOpenSubmit = (mission: any) => {
    setSelectedMission(mission);
    setProofDescription("");
    setIsSubmitDialogOpen(true);
  };

  const handleConfirmSubmission = () => {
    if (!selectedMission) return;
    if (!proofDescription.trim()) {
      toast({ variant: "destructive", title: "Atenção", description: "Por favor, insira uma descrição da execução." });
      return;
    }

    setIsSubmitting(true);

    // Simulação de delay de upload
    setTimeout(() => {
      updateDocumentNonBlocking(doc(db, "missions", selectedMission.id), {
        status: "Concluída",
        deliveredAt: new Date().toISOString(),
        proofDescription: proofDescription,
        updatedAt: new Date().toISOString()
      });

      toast({
        title: "Prova Enviada! ☁️",
        description: `Sua evidência para "${selectedMission.title}" foi salva com sucesso.`,
      });
      
      setCoins(prev => prev + (selectedMission.reward || 0));
      setIsSubmitDialogOpen(false);
      setSelectedMission(null);
      setProofDescription("");
      setIsSubmitting(false);
    }, 1000);
  };

  const handleSendChat = () => {
    if (!chatMsg) return;
    toast({
      title: "Mensagem enviada",
      description: "Seu coordenador receberá esta notificação no painel tático.",
    });
    setChatMsg("");
  };

  if (!isMounted) {
    return (
      <div className="p-6 flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-10 h-10 text-accent animate-spin" />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-8 animate-in slide-in-from-bottom-4 duration-700">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-headline text-white tracking-tight">Modo <span className="text-accent">Operacional</span></h1>
          <p className="text-muted-foreground text-[10px] uppercase tracking-widest font-bold opacity-60">Execução e Metas em Tempo Real</p>
        </div>
        {profile?.team && (
          <Badge variant="secondary" className="bg-primary text-primary-foreground border-primary/20 h-10 px-6 rounded-xl font-black uppercase tracking-widest text-[10px] gap-2 shadow-lg">
            <Briefcase className="w-4 h-4 text-white" /> {profile.team}
          </Badge>
        )}
      </div>

      <Tabs value={currentTab} className="w-full">
        
        <TabsContent value="missions" className="space-y-8 m-0 outline-none">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <h2 className="text-2xl font-headline flex items-center gap-2 text-white">
              <ClipboardList className="w-6 h-6 text-blue-400" /> Operações Disponíveis
            </h2>
            <div className="flex items-center gap-4 bg-primary/20 px-6 py-2 rounded-full ring-2 ring-accent/50 shadow-lg">
              <Zap className="w-4 h-4 text-accent fill-accent" />
              <span className="text-white font-black">₵ {coins}</span>
            </div>
          </div>

          {isLoading ? (
            <div className="flex justify-center p-20"><Loader2 className="w-10 h-10 animate-spin text-accent" /></div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {missions?.map((mission) => (
                <Card key={mission.id} className="bg-card border-none hover:ring-2 hover:ring-accent/50 transition-all overflow-hidden group border-b-4 border-primary">
                  <div className={`h-1 w-full ${mission.urgency?.includes("1h") ? "bg-red-500" : mission.urgency?.includes("3h") ? "bg-yellow-500" : "bg-green-500"}`} />
                  <CardHeader className="pb-2">
                    <div className="flex justify-between items-start">
                      <div className="flex flex-col gap-1">
                        <Badge variant="secondary" className="bg-primary/80 text-white font-mono text-[10px] w-fit">ID: {mission.id.slice(0,5)}</Badge>
                        <span className="text-[10px] text-muted-foreground font-black uppercase flex items-center gap-1">
                          <Calendar className="w-3 h-3 text-blue-400" /> {format(new Date(mission.createdAt), "dd/MM HH:mm", { locale: ptBR })}
                        </span>
                      </div>
                      <div className="flex items-center gap-1 text-accent font-black">
                        <Zap className="w-4 h-4 fill-accent" /> ₵ {mission.reward}
                      </div>
                    </div>
                    <CardTitle className="text-xl font-headline text-white mt-4">{mission.title}</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <p className="text-sm text-muted-foreground line-clamp-2">{mission.description}</p>
                    <div className="flex flex-col gap-3 p-4 bg-secondary/30 rounded-xl border border-white/5">
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-muted-foreground uppercase font-black tracking-widest">Urgência</span>
                        <span className="text-white font-bold">{mission.urgency}</span>
                      </div>
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-muted-foreground uppercase font-black tracking-widest">Prazo</span>
                        <CountdownTimer createdAt={mission.createdAt} urgency={mission.urgency} status={mission.status} />
                      </div>
                    </div>

                    {mission.status !== "Concluída" && mission.status !== "Finalizada" ? (
                      <Button 
                        onClick={() => handleOpenSubmit(mission)}
                        className="w-full bg-accent text-accent-foreground font-black py-6 rounded-xl transition-transform gap-2 hover:scale-[1.02]"
                      >
                        <Camera className="w-5 h-5" /> ENVIAR PROVA
                      </Button>
                    ) : (
                      <Button disabled className="w-full bg-secondary text-muted-foreground font-black py-6 rounded-xl gap-2">
                        MISSÃO ENTREGUE
                      </Button>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="chat" className="space-y-6 m-0 outline-none">
          <div className="max-w-3xl mx-auto space-y-6">
            <h2 className="text-2xl font-headline flex items-center gap-2 text-white">
              <MessageSquare className="w-6 h-6 text-accent" /> Chat
            </h2>
            <Card className="bg-card border-none shadow-2xl overflow-hidden border-t-4 border-accent">
              <div className="p-6 h-[400px] flex flex-col gap-4 overflow-y-auto bg-secondary/20">
                <div className="flex items-start gap-3">
                  <Avatar className="h-8 w-8">
                    <AvatarFallback className="bg-primary/20 text-primary font-bold text-[10px]">C</AvatarFallback>
                  </Avatar>
                  <div className="bg-primary/10 p-3 rounded-2xl rounded-tl-none max-w-[80%]">
                    <p className="text-xs text-white">Olá! Recebi sua atualização sobre a missão LGPD. Algum impedimento técnico?</p>
                    <span className="text-[8px] text-muted-foreground mt-1 block">Coordenador • 14:20</span>
                  </div>
                </div>
                <div className="flex items-start gap-3 self-end flex-row-reverse">
                  <Avatar className="h-8 w-8">
                    <AvatarFallback className="bg-accent/20 text-accent font-bold text-[10px]">L</AvatarFallback>
                  </Avatar>
                  <div className="bg-accent/10 p-3 rounded-2xl rounded-tr-none max-w-[80%]">
                    <p className="text-xs text-white">Tudo certo, Coordenador. Apenas revisando as últimas cláusulas. Envio até o final do dia.</p>
                    <span className="text-[8px] text-muted-foreground mt-1 block text-right">Você • 14:22</span>
                  </div>
                </div>
              </div>
              <div className="p-4 border-t border-white/5 bg-secondary/10">
                <div className="flex gap-3">
                  <Textarea 
                    placeholder="Responda ao coordenador..." 
                    className="bg-background border-white/5 min-h-[60px] text-xs focus:ring-accent"
                    value={chatMsg}
                    onChange={(e) => setChatMsg(e.target.value)}
                  />
                  <Button onClick={handleSendChat} className="bg-accent text-accent-foreground h-auto aspect-square p-0 w-14 rounded-xl">
                    <Send className="w-5 h-5" />
                  </Button>
                </div>
              </div>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="ranking" className="space-y-8 m-0 outline-none">
          <h2 className="text-2xl font-headline flex items-center gap-2 text-white">
            <Trophy className="w-6 h-6 text-yellow-500" /> Ranking de Operadores
          </h2>
          <Card className="bg-card border-none overflow-hidden border-t-4 border-primary">
            <Table>
              <TableHeader className="bg-secondary/30">
                <TableRow className="border-white/5">
                  <TableHead className="w-20 px-6 py-4">Posição</TableHead>
                  <TableHead>Operador</TableHead>
                  <TableHead>Equipe</TableHead>
                  <TableHead>Nível</TableHead>
                  <TableHead className="text-right px-6 py-4">Moedas</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow className="border-white/5 bg-accent/5">
                  <TableCell className="font-black text-lg px-6 text-accent">#1</TableCell>
                  <TableCell className="text-white font-bold">{user?.displayName || "Você"}</TableCell>
                  <TableCell className="text-[10px] font-black uppercase text-primary">{profile?.team || "---"}</TableCell>
                  <TableCell className="text-muted-foreground">LVL 12</TableCell>
                  <TableCell className="text-right px-6 text-accent font-black">₵ {coins}</TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </Card>
        </TabsContent>

        <TabsContent value="operational" className="space-y-8 m-0 outline-none">
          <div className="flex flex-col md:flex-row justify-between items-end gap-4 bg-gradient-to-r from-primary/20 to-transparent p-8 rounded-3xl border-l-4 border-accent">
            <div>
              <h1 className="text-4xl font-headline text-white mb-2">Meu Status <span className="text-accent">Cloud</span></h1>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2 bg-secondary/50 px-4 py-2 rounded-full ring-1 ring-accent/30">
                  <Zap className="w-4 h-4 text-accent fill-accent" />
                  <span className="text-accent font-black">₵ {coins}</span>
                </div>
              </div>
            </div>
            <div className="w-full md:w-64 space-y-2">
              <Progress value={levelProgress} className="h-3" indicatorClassName="bg-accent" />
              <div className="flex justify-between text-[10px] font-bold text-muted-foreground uppercase">
                <span>Progresso Nível</span>
                <span className="text-accent">LVL 12</span>
              </div>
            </div>
          </div>
        </TabsContent>
      </Tabs>

      {/* Diálogo de Envio de Prova */}
      <Dialog open={isSubmitDialogOpen} onOpenChange={setIsSubmitDialogOpen}>
        <DialogContent className="bg-card border-white/10 text-white sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle className="text-xl font-headline flex items-center gap-2">
              <UploadCloud className="w-6 h-6 text-accent" /> Enviar Evidência
            </DialogTitle>
            <DialogDescription className="text-muted-foreground text-xs uppercase font-black tracking-widest">
              Missão: {selectedMission?.title}
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-6 py-6">
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Arquivos da Missão (PDF, Imagens, Logs)</Label>
              <div className="border-2 border-dashed border-white/5 rounded-2xl p-8 flex flex-col items-center justify-center gap-3 bg-secondary/20 hover:bg-secondary/40 transition-all cursor-pointer group">
                <FileUp className="w-8 h-8 text-accent opacity-40 group-hover:scale-110 transition-transform" />
                <div className="text-center">
                  <p className="text-xs font-bold text-white">Clique para selecionar arquivos</p>
                  <p className="text-[10px] text-muted-foreground">ou arraste e solte aqui</p>
                </div>
                <Input type="file" className="hidden" multiple id="file-upload" />
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Descrição da Execução</Label>
              <Textarea 
                placeholder="Descreva brevemente como a missão foi realizada e os principais resultados alcançados..." 
                className="bg-secondary/50 border-white/5 min-h-[120px] text-sm focus:ring-accent"
                value={proofDescription}
                onChange={(e) => setProofDescription(e.target.value)}
              />
            </div>
          </div>

          <DialogFooter className="gap-3">
            <Button 
              variant="ghost" 
              onClick={() => setIsSubmitDialogOpen(false)}
              className="text-muted-foreground hover:text-white"
            >
              Cancelar
            </Button>
            <Button 
              onClick={handleConfirmSubmission}
              disabled={isSubmitting}
              className="bg-accent text-accent-foreground font-black px-8 rounded-xl h-12 gap-2 shadow-lg border-b-4 border-black/20 active:border-b-0 transition-all"
            >
              {isSubmitting ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  <Send className="w-4 h-4" /> ENVIAR E FINALIZAR
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default function LeaderDashboard() {
  return (
    <Suspense fallback={<div className="p-6 text-white animate-pulse">Sincronizando Modo Operacional...</div>}>
      <LeaderDashboardContent />
    </Suspense>
  );
}
