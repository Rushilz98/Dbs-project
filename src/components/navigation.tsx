"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { 
  Home, 
  Receipt, 
  CreditCard, 
  Utensils, 
  ShoppingBasket, 
  ArrowLeftRight, 
  PieChart, 
  Settings, 
  LogOut,
  Menu,
  X
} from "lucide-react";
import { useState } from "react";
import { useHousehold } from "@/hooks/useHousehold";
import { Button } from "./ui/button";

const navItems = [
  { name: "Dashboard", href: "/dashboard", icon: Home },
  { name: "Expenses", href: "/expenses", icon: Receipt },
  { name: "Bills", href: "/bills", icon: CreditCard },
  { name: "Mess & Meals", href: "/mess", icon: Utensils },
  { name: "Inventory", href: "/inventory", icon: ShoppingBasket },
  { name: "Settlements", href: "/settlements", icon: ArrowLeftRight },
  { name: "Reports", href: "/reports", icon: PieChart },
  { name: "Settings", href: "/settings", icon: Settings },
];

export function Navigation() {
  const pathname = usePathname();
  const { currentUser, setCurrentUser } = useHousehold();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  if (pathname === "/") return null; // Don't show nav on landing page

  const handleLogout = () => {
    setCurrentUser(null);
    window.location.href = "/";
  };

  return (
    <>
      {/* Mobile Top Bar */}
      <div className="md:hidden flex items-center justify-between p-4 bg-card border-b border-border sticky top-0 z-50">
        <div className="font-bold text-xl text-primary">SmartNest</div>
        <Button variant="ghost" size="icon" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
          {mobileMenuOpen ? <X /> : <Menu />}
        </Button>
      </div>

      {/* Sidebar Navigation */}
      <nav className={`
        ${mobileMenuOpen ? 'flex' : 'hidden'} 
        md:flex flex-col w-full md:w-64 bg-card border-r border-border
        fixed md:sticky top-[73px] md:top-0 h-[calc(100vh-73px)] md:h-screen z-40
      `}>
        <div className="hidden md:flex p-6 font-bold text-2xl text-primary border-b border-border">
          SmartNest
        </div>
        
        {currentUser && (
          <div className="p-4 border-b border-border flex items-center gap-3">
            <div className="w-10 h-10 rounded-full overflow-hidden bg-primary/20">
              {currentUser.avatarUrl ? (
                <img src={currentUser.avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center font-bold">{currentUser.name.charAt(0)}</div>
              )}
            </div>
            <div>
              <div className="font-medium text-sm">{currentUser.name}</div>
              <div className="text-xs text-muted-foreground">{currentUser.email}</div>
            </div>
          </div>
        )}

        <div className="flex-1 overflow-y-auto py-4">
          <ul className="space-y-1 px-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
              return (
                <li key={item.name}>
                  <Link 
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center gap-3 px-3 py-2 rounded-md transition-colors ${
                      isActive 
                        ? 'bg-primary/10 text-primary font-medium' 
                        : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                    }`}
                  >
                    <Icon size={20} />
                    {item.name}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="p-4 border-t border-border">
          <Button variant="ghost" className="w-full justify-start text-muted-foreground hover:text-destructive hover:bg-destructive/10" onClick={handleLogout}>
            <LogOut size={20} className="mr-3" />
            Sign Out
          </Button>
        </div>
      </nav>
    </>
  );
}
