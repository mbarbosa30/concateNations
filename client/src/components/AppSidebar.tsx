import { Home, Sparkles, Flame, Trophy, Activity, LogOut, LogIn } from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
} from "@/components/ui/sidebar";
import { Link, useLocation } from "wouter";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useAuthContext } from "@/contexts/AuthContext";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

const menuItems = [
  { title: "Dashboard", url: "/", icon: Home, badge: null },
  { title: "Achievement Library", url: "/achievements", icon: Sparkles, requiresAuth: true },
  { title: "Concatenation Forge", url: "/forge", icon: Flame, requiresAuth: true },
  { title: "Cosmic Leaderboard", url: "/leaderboard", icon: Trophy },
  { title: "Live Feed", url: "/feed", icon: Activity },
];

export function AppSidebar() {
  const [location] = useLocation();
  const { user, isAuthenticated, logout, openAuthModal } = useAuthContext();

  return (
    <Sidebar>
      <SidebarHeader className="border-b p-6">
        <h1 className="text-xl font-black gradient-text">concateNatios</h1>
        <p className="text-xs text-muted-foreground font-mono mt-1">
          v2.0.0-cosmic
        </p>
      </SidebarHeader>
      
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel className="uppercase tracking-wider text-xs">
            Navigation
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {menuItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton
                    asChild
                    isActive={location === item.url}
                    data-testid={`link-${item.title.toLowerCase().replace(/\s+/g, '-')}`}
                  >
                    <Link href={item.url}>
                      <item.icon className="w-4 h-4" />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-t p-4">
        {isAuthenticated && user ? (
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <Avatar className="w-10 h-10 border-2 border-primary/30 glow-purple">
                <AvatarFallback className="bg-primary/10 text-primary font-semibold">
                  {user.username.slice(0, 2).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <p className="font-semibold truncate" data-testid="text-username">
                  {user.username}
                </p>
                <p className="text-xs text-muted-foreground truncate">
                  {user.cosmicTier}
                </p>
              </div>
            </div>
            <Button
              variant="outline"
              size="sm"
              className="w-full"
              onClick={() => logout()}
              data-testid="button-logout"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Logout
            </Button>
          </div>
        ) : (
          <Button
            className="w-full"
            onClick={openAuthModal}
            data-testid="button-login-sidebar"
          >
            <LogIn className="w-4 h-4 mr-2" />
            Enter the Cosmos
          </Button>
        )}
      </SidebarFooter>
    </Sidebar>
  );
}