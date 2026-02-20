
"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { UserPlus, Shield, Users, Target, MoreHorizontal, CheckCircle2 } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

const stats = [
  { name: "Total Usuários", value: "1,245", icon: Users, change: "+12%", changeType: "increase" },
  { name: "Missões Ativas", value: "84", icon: Target, change: "+5.4%", changeType: "increase" },
  { name: "Admins", value: "12", icon: Shield, change: "0", changeType: "neutral" },
  { name: "Concluídas", value: "432", icon: CheckCircle2, change: "+24%", changeType: "increase" },
];

const users = [
  { id: 1, name: "Ricardo Silva", role: "Coordenador", status: "Ativo", email: "ricardo@connecta.com" },
  { id: 2, name: "Ana Paula", role: "Líder", status: "Ativo", email: "ana@connecta.com" },
  { id: 3, name: "Carlos Souza", role: "Administrador", status: "Inativo", email: "carlos@connecta.com" },
  { id: 4, name: "Marina Lima", role: "Coordenador", status: "Ativo", email: "marina@connecta.com" },
];

export default function AdminDashboard() {
  return (
    <div className="p-6 space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-headline text-white">Dashboard Admin</h1>
          <p className="text-muted-foreground">Visão geral do sistema e controle de acessos.</p>
        </div>
        <Button className="bg-primary hover:bg-primary/90 text-white gap-2">
          <UserPlus className="w-4 h-4" />
          Cadastrar Novo Usuário
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <Card key={stat.name} className="bg-card border-none shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
              <CardTitle className="text-sm font-medium text-muted-foreground">{stat.name}</CardTitle>
              <stat.icon className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-white">{stat.value}</div>
              <p className="text-xs text-muted-foreground">
                <span className={stat.changeType === "increase" ? "text-accent" : ""}>
                  {stat.change}
                </span>{" "}
                em relação ao mês passado
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="bg-card border-none overflow-hidden">
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-xl font-headline">Usuários Recentes</CardTitle>
            <CardDescription>Lista de membros cadastrados no sistema.</CardDescription>
          </div>
          <Button variant="outline" size="sm">Ver todos</Button>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader className="bg-secondary/50">
              <TableRow>
                <TableHead className="w-[300px]">Usuário</TableHead>
                <TableHead>Cargo</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {users.map((user) => (
                <TableRow key={user.id} className="hover:bg-secondary/30 transition-colors">
                  <TableCell className="font-medium">
                    <div className="flex items-center gap-3">
                      <Avatar className="h-8 w-8">
                        <AvatarImage src={`https://picsum.photos/seed/${user.id}/40/40`} />
                        <AvatarFallback>{user.name.charAt(0)}</AvatarFallback>
                      </Avatar>
                      <div>
                        <div className="text-white">{user.name}</div>
                        <div className="text-xs text-muted-foreground">{user.email}</div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className="border-primary/20 text-primary">
                      {user.role}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge 
                      className={user.status === "Ativo" ? "bg-accent/20 text-accent border-none" : "bg-muted text-muted-foreground border-none"}
                    >
                      {user.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="icon">
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
