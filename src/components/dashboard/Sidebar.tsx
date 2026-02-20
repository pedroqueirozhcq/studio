
"use client";

import { 
  Sidebar, 
  SidebarContent, 
  SidebarFooter, 
  SidebarHeader, 
  SidebarMenu, 
  SidebarMenuButton, 
  SidebarMenuItem, 
  SidebarGroup,
  SidebarGroupLabel,
  SidebarGroupContent
} from "@/components/ui/sidebar";
import { 
  Users, 
  Target, 
  ClipboardList, 
  BarChart3, 
  LogOut, 
  UserCircle,
  Rocket,
  ShoppingBag,
  Box,
  Trophy
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function DashboardSidebar() {
  const pathname = usePathname();
  const isAdmin = pathname.includes("/admin");
  const isCoord = pathname.includes("/coordinator");
  const isLeader = pathname.includes("/leader");

  const getNavItems = () => {
    if (isAdmin) {
      return [
        { name: "Estratégico (BI)", href: "/dashboard/admin", icon: BarChart3 },
        { name: "Gestão Usuários", href: "/dashboard/admin", icon: Users },
        { name: "Gestão Missões", href: "/dashboard/admin", icon: ClipboardList },
        { name: "Ranking Global", href: "/dashboard/admin", icon: Trophy },
      ];
    }
    if (isCoord) {
      return [
        { name: "Tático", href: "/dashboard/coordinator", icon: BarChart3 },
        { name: "Minha Equipe", href: "/dashboard/coordinator", icon: Users },
        { name: "Missões Equipe", href: "/dashboard/coordinator", icon: ClipboardList },
        { name: "Ranking Equipe", href: "/dashboard/coordinator", icon: Trophy },
      ];
    }
    return [
      { name: "Operacional", href: "/dashboard/leader", icon: Target },
      { name: "Minhas Missões", href: "/dashboard/leader", icon: ClipboardList },
      { name: "Ranking Geral", href: "/dashboard/leader", icon: Trophy },
    ];
  };

  const navItems = getNavItems();

  return (
    <Sidebar variant="sidebar" className="border-r border-border">
      <SidebarHeader className="p-6">
        <Link href="/" className="flex items-center gap-3">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
            <Rocket className="text-white w-5 h-5" />
          </div>
          <span className="font-headline text-xl text-white">CONNECTA</span>
        </Link>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Navegação</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map((item) => (
                <SidebarMenuItem key={item.name}>
                  <SidebarMenuButton asChild isActive={pathname === item.href}>
                    <Link href={item.href}>
                      <item.icon className={pathname === item.href ? "text-primary" : ""} />
                      <span>{item.name}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {!isAdmin && (
          <SidebarGroup>
            <SidebarGroupLabel>Economia & Prêmios</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton asChild isActive={pathname === "/dashboard/store"}>
                    <Link href="/dashboard/store">
                      <ShoppingBag className={pathname === "/dashboard/store" ? "text-primary" : ""} />
                      <span>Loja de Prêmios</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton asChild isActive={pathname === "/dashboard/chest"}>
                    <Link href="/dashboard/chest">
                      <Box className={pathname === "/dashboard/chest" ? "text-primary" : ""} />
                      <span>Meu Baú</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        )}

        <SidebarGroup>
          <SidebarGroupLabel>Conta</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton asChild isActive={pathname === "/dashboard/profile"}>
                  <Link href="/dashboard/profile">
                    <UserCircle className={pathname === "/dashboard/profile" ? "text-primary" : ""} />
                    <span>Meu Perfil</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="p-4 border-t border-border">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton className="text-destructive hover:text-destructive hover:bg-destructive/10" asChild>
              <Link href="/">
                <LogOut />
                <span>Sair do Sistema</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
