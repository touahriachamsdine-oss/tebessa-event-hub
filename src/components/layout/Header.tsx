
"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger, SheetClose } from "@/components/ui/sheet";
import { Building2, Menu, LogIn, UserPlus, QrCode, Settings, LogOut, UserCircle, ShieldCheck } from "lucide-react";
import { useIsMobile } from "@/hooks/use-mobile";
import React from "react";
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import Image from "next/image";
import { UserRole } from "@/types";

interface LoggedInUser {
  email: string;
  role: UserRole; 
}

export default function Header() {
  const isMobile = useIsMobile();
  const router = useRouter();
  const { toast } = useToast();
  const [loggedInUser, setLoggedInUser] = React.useState<LoggedInUser | null>(null);
  const [profileImageUrl, setProfileImageUrl] = React.useState<string | null>(null);
  const [authCheckCompleted, setAuthCheckCompleted] = React.useState(false);

  React.useEffect(() => {
    const updateAuthState = () => {
      try {
        const userStr = localStorage.getItem('loggedInUser');
        if (userStr) {
          setLoggedInUser(JSON.parse(userStr));
        } else {
          setLoggedInUser(null);
        }
        const savedImage = localStorage.getItem('profilePictureUrl');
        if (savedImage) {
          setProfileImageUrl(savedImage);
        } else {
          setProfileImageUrl(null);
        }
      } catch (error) {
        console.error("Failed to parse data from localStorage", error);
        localStorage.removeItem('loggedInUser');
        localStorage.removeItem('profilePictureUrl');
        setLoggedInUser(null);
        setProfileImageUrl(null);
      }
      setAuthCheckCompleted(true);
    };
    
    updateAuthState(); // Initial check

    // Listen for custom authChange event
    window.addEventListener('authChange', updateAuthState);
    // Listen for storage event (for changes in other tabs)
    window.addEventListener('storage', updateAuthState);
    // Listen for profile image updates
    const handleProfileUpdate = () => {
        const savedImage = localStorage.getItem('profilePictureUrl');
        setProfileImageUrl(savedImage);
    };
    window.addEventListener('profileUpdated', handleProfileUpdate);


    return () => {
        window.removeEventListener('authChange', updateAuthState);
        window.removeEventListener('storage', updateAuthState);
        window.removeEventListener('profileUpdated', handleProfileUpdate);
    };

  }, []);

  const handleLogout = () => {
    localStorage.removeItem('loggedInUser');
    localStorage.removeItem('profilePictureUrl');
    setLoggedInUser(null);
    setProfileImageUrl(null);
    toast({
      title: "Logged Out",
      description: "You have been successfully logged out.",
    });
    router.push('/auth/login');
    window.dispatchEvent(new CustomEvent('authChange'));
  };

  const navItems = [
    { href: "/", label: "Home" },
    { href: "/events", label: "Events" },
    { href: "/scan", label: "Scan QR", icon: QrCode },
  ];

  const AuthButtonsDesktop = () => (
    <>
      <Button variant="outline" asChild className="border-primary text-primary hover:bg-primary/10 hover:text-primary">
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

  const UserProfileIcon = () => (
    <Link href="/profile/settings" className="flex items-center">
      {profileImageUrl ? (
        <Image src={profileImageUrl} alt="Profile" width={32} height={32} className="rounded-full h-8 w-8 object-cover" data-ai-hint="user avatar" />
      ) : (
        <UserCircle className="h-8 w-8 text-primary" />
      )}
    </Link>
  );

  const UserActionsDesktop = () => (
    <>
       <UserProfileIcon />
       {loggedInUser?.role === UserRole.ADMIN && (
         <Button variant="ghost" asChild>
           <Link href="/admin">
             <ShieldCheck className="mr-2 h-4 w-4" /> Admin Panel
           </Link>
         </Button>
       )}
       <Button variant="ghost" asChild>
        <Link href="/profile/settings">
          <Settings className="mr-2 h-4 w-4" /> Settings
        </Link>
      </Button>
      <Button variant="outline" onClick={handleLogout} className="text-destructive border-destructive hover:bg-destructive/10 hover:text-destructive">
        <LogOut className="mr-2 h-4 w-4" /> Logout
      </Button>
    </>
  );

  if (!authCheckCompleted || (isMobile === undefined && typeof window !== 'undefined')) {
    return (
       <header className="bg-card shadow-md sticky top-0 z-50">
         <div className="container mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-16">
           <Link href="/" className="flex items-center gap-2">
             <Building2 className="h-7 w-7 text-muted" />
             <div className="h-6 w-40 bg-muted rounded animate-pulse" />
           </Link>
           <div className="flex items-center gap-2">
             <div className="h-8 w-20 bg-muted rounded animate-pulse hidden sm:block" />
             <div className="h-8 w-24 bg-muted rounded animate-pulse hidden sm:block" />
             <div className="h-8 w-8 bg-muted rounded animate-pulse sm:hidden" />
           </div>
         </div>
       </header>
     );
   }

  return (
    <header className="bg-card shadow-md sticky top-0 z-50">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-16">
        <Link href="/" className="flex items-center gap-2 text-primary hover:text-primary/80 transition-colors">
          <Building2 className="h-7 w-7" />
          <span className="text-xl font-semibold">Tebessa Event Hub</span>
        </Link>

        { isMobile ? (
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon">
                <Menu className="h-6 w-6 text-primary" />
                <span className="sr-only">Open menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[280px] bg-card">
              <nav className="flex flex-col space-y-2 mt-8">
                {loggedInUser && (
                    <SheetClose asChild>
                        <Link href="/profile/settings" className="flex items-center gap-3 p-2 rounded-md hover:bg-muted mb-2">
                            {profileImageUrl ? (
                                <Image src={profileImageUrl} alt="Profile" width={40} height={40} className="rounded-full h-10 w-10 object-cover" data-ai-hint="user avatar small"/>
                            ) : (
                                <UserCircle className="h-10 w-10 text-muted-foreground" />
                            )}
                            <span className="font-medium text-foreground break-all">{loggedInUser.email}</span>
                        </Link>
                    </SheetClose>
                )}
                {navItems.map((item) => (
                  <SheetClose asChild key={item.label}>
                    <Link
                      href={item.href}
                      className="text-lg font-medium text-foreground hover:text-primary transition-colors py-2 flex items-center px-2"
                    >
                      {item.icon && <item.icon className="mr-2 h-5 w-5" />}
                      {item.label}
                    </Link>
                  </SheetClose>
                ))}
                 <div className="pt-4 mt-2 border-t border-border flex flex-col space-y-3">
                    {loggedInUser ? (
                      <>
                        {loggedInUser.role === UserRole.ADMIN && (
                           <SheetClose asChild>
                           <Link
                            href="/admin"
                            className="text-lg font-medium text-foreground hover:text-primary transition-colors py-2 flex items-center px-2"
                          >
                            <ShieldCheck className="mr-2 h-5 w-5" />
                            Admin Panel
                          </Link>
                        </SheetClose>
                        )}
                        <SheetClose asChild>
                           <Link
                            href="/profile/settings"
                            className="text-lg font-medium text-foreground hover:text-primary transition-colors py-2 flex items-center px-2"
                          >
                            <Settings className="mr-2 h-5 w-5" />
                            Settings
                          </Link>
                        </SheetClose>
                        <SheetClose asChild>
                          <Button
                            variant="ghost"
                            onClick={handleLogout}
                            className="text-lg font-medium text-destructive hover:text-destructive/80 hover:bg-destructive/10 transition-colors py-2 flex items-center w-full justify-start px-2"
                          >
                            <LogOut className="mr-2 h-5 w-5" />
                            Logout
                          </Button>
                        </SheetClose>
                      </>
                    ) : ( // Logged out users
                       <>
                        <SheetClose asChild>
                           <Button variant="outline" asChild className="w-full justify-start py-2 text-lg border-primary text-primary hover:bg-primary/10 hover:text-primary">
                            <Link href="/auth/login">
                              <LogIn className="mr-2 h-5 w-5" /> Login
                            </Link>
                          </Button>
                        </SheetClose>
                        <SheetClose asChild>
                           <Button asChild className="w-full justify-start py-2 text-lg">
                            <Link href="/auth/register">
                              <UserPlus className="mr-2 h-5 w-5" /> Register
                            </Link>
                          </Button>
                        </SheetClose>
                      </>
                    )}
                 </div>
              </nav>
            </SheetContent>
          </Sheet>
        ) : ( // Desktop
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
            <div className="flex items-center gap-3">
              {loggedInUser ? <UserActionsDesktop /> : <AuthButtonsDesktop />}
            </div>
          </nav>
        )}
      </div>
    </header>
  );
}

