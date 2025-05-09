"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Building2, Menu, LogIn, UserPlus, QrCode } from "lucide-react";
import { useIsMobile } from "@/hooks/use-mobile"; // Assuming this hook exists

const navItems = [
  { href: "/", label: "Home" },
  { href: "/events", label: "Events" },
  { href: "/scan", label: "Scan QR", icon: QrCode },
  // { href: "/dashboard", label: "Dashboard" }, // Example for authenticated users
];

export default function Header() {
  const isMobile = useIsMobile();

  const AuthButtons = () => (
    <>
      <Button variant="outline" asChild className="border-primary text-primary hover:bg-primary/10">
        <Link href="/auth/login">
          <LogIn className="mr-2 h-4 w-4" /> Login
        </Link>
      </Button>
      <Button asChild>
        <Link href="/auth/register">
          <UserPlus className="mr-2 h-4 w-4" /> Register
        </Link>
      </Button>
    </>
  );

  return (
    <header className="bg-card shadow-md sticky top-0 z-50">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-16">
        <Link href="/" className="flex items-center gap-2 text-primary hover:text-primary/80 transition-colors">
          <Building2 className="h-7 w-7" />
          <span className="text-xl font-semibold">Tebessa Event Hub</span>
        </Link>

        {isMobile === undefined ? <div className="w-24 h-8 bg-muted rounded animate-pulse" /> : (
          isMobile ? (
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon">
                <Menu className="h-6 w-6 text-primary" />
                <span className="sr-only">Open menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[280px] bg-card">
              <nav className="flex flex-col space-y-4 mt-8">
                {navItems.map((item) => (
                  <Link
                    key={item.label}
                    href={item.href}
                    className="text-lg font-medium text-foreground hover:text-primary transition-colors py-2 flex items-center"
                  >
                    {item.icon && <item.icon className="mr-2 h-5 w-5" />}
                    {item.label}
                  </Link>
                ))}
                 <div className="pt-4 border-t border-border flex flex-col space-y-3">
                    <AuthButtons />
                 </div>
              </nav>
            </SheetContent>
          </Sheet>
        ) : (
          <nav className="flex items-center gap-4">
            {navItems.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className="text-sm font-medium text-foreground hover:text-primary transition-colors flex items-center"
              >
                 {item.icon && <item.icon className="mr-1 h-4 w-4" />}
                {item.label}
              </Link>
            ))}
            <div className="flex items-center gap-2">
              <AuthButtons />
            </div>
          </nav>
        ))}
      </div>
    </header>
  );
}
