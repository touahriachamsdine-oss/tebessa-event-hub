
"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger, SheetClose, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Settings, LogOut, UserCircle, ShieldCheck, Briefcase, FileText, Bell, LayoutDashboard } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import React, { useCallback } from "react";
import { usePathname, useRouter } from 'next/navigation';
import { StartupHubHeader } from '@/components/ai/StartupHubHeader';
import { useToast } from '@/hooks/use-toast';
import Image from "next/image";
import type { AppUser, Notification } from "@/types";
import { UserRole } from "@/types";
import LanguageSwitcher from "./LanguageSwitcher";
import { ThemeToggle } from "./ThemeToggle"; 
import { useTranslation } from "@/hooks/useTranslation";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { getNotifications, markAllNotificationsAsRead } from "@/data/notifications";
import { formatDistanceToNow } from "date-fns";
import { useUser } from "@/firebase";


export default function Header() {
  const [isCompact, setIsCompact] = React.useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const { toast } = useToast();
  const { t } = useTranslation();
  
  React.useEffect(() => {
    const media = window.matchMedia('(max-width: 1279px)');
    const update = () => setIsCompact(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);

  const { user } = useUser();
  const [currentUser, setCurrentUser] = React.useState<AppUser | null>(null);

  const [profileImageUrl, setProfileImageUrl] = React.useState<string | null>(null);

  const [notifications, setNotifications] = React.useState<Notification[]>([]);
  const [hasUnread, setHasUnread] = React.useState(false);

  const updateNotifications = useCallback(() => {
    if (currentUser) {
        const userNotifications = getNotifications(currentUser.email);
        setNotifications(userNotifications);
        setHasUnread(userNotifications.some(n => !n.isRead));
    } else {
        setNotifications([]);
        setHasUnread(false);
    }
  }, [currentUser]);
  
  React.useEffect(() => {
    const fetchUserAndData = () => {
        try {
            const userStr = localStorage.getItem('loggedInUser');
            if (userStr) {
              const parsedUser = JSON.parse(userStr);
              // In a real app, you'd fetch the full user profile with the UID.
              // We'll simulate this by finding them in our localstorage "DB".
              const allUsersStr = localStorage.getItem('demoUsers');
              if (allUsersStr) {
                const allUsers: AppUser[] = JSON.parse(allUsersStr);
                const fullUser = allUsers.find(u => u.email === parsedUser.email);
                setCurrentUser(fullUser || null);
              }
            } else {
                setCurrentUser(null);
            }
            const savedImage = localStorage.getItem('profilePictureUrl');
            setProfileImageUrl(savedImage);
        } catch (error) {
            console.error("Error fetching user data on auth change:", error);
            setCurrentUser(null);
            setProfileImageUrl(null);
        }
    };

    fetchUserAndData(); // Initial load
    window.addEventListener('authChange', fetchUserAndData);
    window.addEventListener('storage', fetchUserAndData); // For cross-tab sync

    return () => {
        window.removeEventListener('authChange', fetchUserAndData);
        window.removeEventListener('storage', fetchUserAndData);
    };
  }, [user]);

  React.useEffect(() => {
    updateNotifications();
    window.addEventListener('notificationsUpdated', updateNotifications);
    return () => {
      window.removeEventListener('notificationsUpdated', updateNotifications);
    };
  }, [currentUser, updateNotifications]);

  const handleLogout = () => {
    localStorage.removeItem('loggedInUser');
    localStorage.removeItem('profilePictureUrl');
    setCurrentUser(null);
    setProfileImageUrl(null);
    toast({
      title: t('loggedOutTitle'),
      description: t('loggedOutDescription'),
    });
    router.push('/auth/login');
    window.dispatchEvent(new CustomEvent('authChange'));
  };
  
  const handleMarkAllRead = () => {
    if (currentUser) {
        markAllNotificationsAsRead(currentUser.email);
        updateNotifications();
    }
  }

  const navItems = [
    { href: "/", labelKey: "home" },
    { href: "/ai", labelKey: "aiStudio" },
    { href: "/events", labelKey: "events" },
    { href: "/startups/submit", labelKey: "submitStartup", requiresAuth: true, roles: [UserRole.TEACHER] },
    { href: "/connect", labelKey: "connect.navLink" },
    { href: "/chat", labelKey: "chat.navLink", requiresAuth: true },
    { href: "/scan", labelKey: "scanQr" },
    { href: "/about", labelKey: "aboutUs.navLink" },
  ];
  
  const labInventoryNavItem = { href: "/lab/inventory", labelKey: "lab.inventory.navLink", roles: [UserRole.ADMIN, UserRole.LAB_STAFF] };
  const contractsNavItem = { href: "/profile/contracts", labelKey: "profile.contracts.navLink", icon: FileText, roles: [UserRole.STUDENT, UserRole.TEACHER, UserRole.ENTERPRISE, UserRole.ALUMNI] };
  const dashboardNavItem = { href: "/profile/dashboard", labelKey: "profile.dashboard.title", icon: LayoutDashboard, requiresAuth: true };

  const AuthButtonsDesktop = () => (
    <>
      <Button variant="ghost" asChild className="text-foreground/70 hover:bg-transparent hover:text-foreground">
        <Link href="/auth/login">{t('login')}</Link>
      </Button>
      <Button asChild>
        <Link href="/auth/register">{t('register')}</Link>
      </Button>
    </>
  );

  const NotificationBell = () => (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" className="relative transform hover:scale-110 hover:-translate-y-px transition-transform duration-150 ease-in-out">
          <Bell className="h-5 w-5" />
          {hasUnread && <span className="absolute top-1 right-1 flex h-2 w-2 rounded-full bg-destructive" />}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80">
        <div className="flex justify-between items-center mb-2">
            <h4 className="font-medium text-sm">Notifications</h4>
            <Button variant="link" size="sm" onClick={handleMarkAllRead} disabled={!hasUnread}>Mark all as read</Button>
        </div>
        <div className="space-y-2">
          {notifications.length > 0 ? notifications.map(n => (
             <Link key={n.id} href={n.href} className="block p-2 rounded-md hover:bg-muted -mx-2">
                <p className={`text-sm ${!n.isRead ? 'font-bold' : ''}`}>{n.message}</p>
                <p className="text-xs text-muted-foreground">{formatDistanceToNow(new Date(n.timestamp), { addSuffix: true })}</p>
             </Link>
          )) : (
            <p className="text-sm text-muted-foreground text-center py-4">You have no new notifications.</p>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );

  const UserActionsDesktop = () => (
     <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="h-10 w-10 rounded-full p-0">
          {profileImageUrl ? (
            <Image src={profileImageUrl} alt="Profile" width={40} height={40} className="rounded-full h-10 w-10 object-cover" data-ai-hint="user avatar" />
          ) : (
            <UserCircle className="h-10 w-10 text-primary" />
          )}
          <span className="sr-only">Open user menu</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel className="font-normal">
          <div className="flex flex-col space-y-1">
            <p className="text-sm font-medium leading-none">{currentUser?.email}</p>
            <p className="text-xs leading-none text-muted-foreground">{currentUser?.role}</p>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        {currentUser?.role === UserRole.ADMIN && (
          <DropdownMenuItem asChild>
            <Link href="/admin"><ShieldCheck className="mr-2 h-4 w-4" />{t('adminPanel')}</Link>
          </DropdownMenuItem>
        )}
         <DropdownMenuItem asChild>
            <Link href={dashboardNavItem.href}><dashboardNavItem.icon className="mr-2 h-4 w-4" />{t(dashboardNavItem.labelKey)}</Link>
        </DropdownMenuItem>
        {currentUser && currentUser.startupAffiliation && (
          <DropdownMenuItem asChild>
            <Link href="/profile/startup"><Briefcase className="mr-2 h-4 w-4" />{t('profile.myStartup')}</Link>
          </DropdownMenuItem>
        )}
        {currentUser && contractsNavItem.roles.includes(currentUser.role) && (
          <DropdownMenuItem asChild>
            <Link href={contractsNavItem.href}><contractsNavItem.icon className="mr-2 h-4 w-4" />{t(contractsNavItem.labelKey)}</Link>
          </DropdownMenuItem>
        )}
        <DropdownMenuItem asChild>
          <Link href="/profile/settings"><Settings className="mr-2 h-4 w-4" />{t('settings')}</Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={handleLogout} className="text-destructive focus:bg-destructive/10 focus:text-destructive">
          <LogOut className="mr-2 h-4 w-4" />
          {t('logout')}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );

  if (pathname === '/ai' || pathname.startsWith('/ai/')) {
    return <StartupHubHeader />;
  }

  return (
    <header className="sticky top-0 z-50 border-b border-border/60 bg-card">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 flex h-16 items-center justify-between gap-4">
        <Link href="/" className="flex shrink-0 items-center text-primary transition-colors hover:text-primary/80">
          <span className="whitespace-nowrap text-base font-semibold md:text-lg">{t('appNameShort')}</span>
        </Link>

        { isCompact ? (
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="sm" className="px-2 text-sm text-foreground/80 hover:text-foreground">
                {t('aiNavMenu')}
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[280px] bg-card">
              <SheetHeader>
                <SheetTitle className="text-lg font-semibold text-primary">{t('appNameShort')}</SheetTitle>
                <SheetDescription className="sr-only">Mobile navigation menu</SheetDescription>
              </SheetHeader>
              <nav className="flex flex-col space-y-2 mt-8">
                {currentUser && (
                    <SheetClose asChild>
                        <Link href="/profile/settings" className="flex items-center gap-3 p-2 rounded-md hover:bg-muted mb-2">
                            {profileImageUrl ? (
                                <Image src={profileImageUrl} alt="Profile" width={40} height={40} className="rounded-full h-10 w-10 object-cover" data-ai-hint="user avatar small"/>
                            ) : (
                                <UserCircle className="h-10 w-10 text-muted-foreground" />
                            )}
                            <span className="font-medium text-foreground break-all">{currentUser.email}</span>
                        </Link>
                    </SheetClose>
                )}
                {navItems.map((item) => {
                  if (item.requiresAuth && !currentUser) return null;
                  if (item.roles && (!currentUser || !item.roles.includes(currentUser.role))) return null;
                  return (
                    <SheetClose asChild key={item.labelKey}>
                      <Link
                        href={item.href}
                        className="flex items-center rounded-md px-2 py-2 text-base font-medium text-foreground transition-colors hover:bg-muted hover:text-primary"
                      >
                        {t(item.labelKey)}
                      </Link>
                    </SheetClose>
                  )
                })}
                {currentUser && labInventoryNavItem.roles.includes(currentUser.role) && (
                   <SheetClose asChild key={labInventoryNavItem.labelKey}>
                     <Link
                       href={labInventoryNavItem.href}
                       className="flex items-center rounded-md px-2 py-2 text-base font-medium text-foreground transition-colors hover:bg-muted hover:text-primary"
                     >
                       {t(labInventoryNavItem.labelKey)}
                     </Link>
                   </SheetClose>
                )}
                 <div className="pt-4 mt-2 border-t border-border flex flex-col space-y-3">
                    {currentUser ? (
                      <>
                        {currentUser.role === UserRole.ADMIN && (
                           <SheetClose asChild>
                           <Link
                            href="/admin"
                            className="text-lg font-medium text-foreground hover:text-primary hover:-translate-y-px transition-all duration-150 ease-in-out py-2 flex items-center px-2"
                          >
                            <ShieldCheck className="mr-2 h-5 w-5 rtl:ml-2 rtl:mr-0" />
                             {t('adminPanel')}
                          </Link>
                        </SheetClose>
                        )}
                        <SheetClose asChild>
                           <Link
                            href={dashboardNavItem.href}
                            className="text-lg font-medium text-foreground hover:text-primary hover:-translate-y-px transition-all duration-150 ease-in-out py-2 flex items-center px-2"
                          >
                            <dashboardNavItem.icon className="mr-2 h-5 w-5 rtl:ml-2 rtl:mr-0" />
                            {t(dashboardNavItem.labelKey)}
                          </Link>
                        </SheetClose>
                        {currentUser && currentUser.startupAffiliation && (
                           <SheetClose asChild>
                             <Link
                               href="/profile/startup"
                               className="text-lg font-medium text-foreground hover:text-primary hover:-translate-y-px transition-all duration-150 ease-in-out py-2 flex items-center px-2"
                             >
                               <Briefcase className="mr-2 h-5 w-5 rtl:ml-2 rtl:mr-0" />
                               {t('profile.myStartup')}
                             </Link>
                           </SheetClose>
                        )}
                        {currentUser && contractsNavItem.roles.includes(currentUser.role) && (
                            <SheetClose asChild>
                                <Link
                                href={contractsNavItem.href}
                                className="text-lg font-medium text-foreground hover:text-primary hover:-translate-y-px transition-all duration-150 ease-in-out py-2 flex items-center px-2"
                                >
                                <contractsNavItem.icon className="mr-2 h-5 w-5 rtl:ml-2 rtl:mr-0" />
                                {t(contractsNavItem.labelKey)}
                                </Link>
                            </SheetClose>
                        )}
                        <SheetClose asChild>
                           <Link
                            href="/profile/settings"
                            className="text-lg font-medium text-foreground hover:text-primary hover:-translate-y-px transition-all duration-150 ease-in-out py-2 flex items-center px-2"
                          >
                            <Settings className="mr-2 h-5 w-5 rtl:ml-2 rtl:mr-0" />
                            {t('settings')}
                          </Link>
                        </SheetClose>
                        <SheetClose asChild>
                          <Button
                            variant="ghost"
                            onClick={handleLogout}
                            className="text-lg font-medium text-destructive hover:text-destructive/80 hover:bg-destructive/10 hover:-translate-y-px transition-all duration-150 ease-in-out py-2 flex items-center w-full justify-start px-2"
                          >
                            <LogOut className="mr-2 h-5 w-5 rtl:ml-2 rtl:mr-0" />
                             {t('logout')}
                          </Button>
                        </SheetClose>
                      </>
                    ) : ( 
                       <>
                        <SheetClose asChild>
                           <Button variant="outline" asChild className="w-full justify-start py-2 text-base border-primary/60 text-primary hover:bg-primary/10 hover:text-primary">
                            <Link href="/auth/login">{t('login')}</Link>
                          </Button>
                        </SheetClose>
                        <SheetClose asChild>
                           <Button asChild className="w-full justify-start py-2 text-base">
                            <Link href="/auth/register">{t('register')}</Link>
                          </Button>
                        </SheetClose>
                      </>
                    )}
                    <div className="px-2 pt-2 flex items-center justify-between">
                         <LanguageSwitcher textOnly />
                         <ThemeToggle textOnly />
                    </div>
                 </div>
              </nav>
            </SheetContent>
          </Sheet>
        ) : ( 
          <nav className="flex items-center gap-3 xl:gap-5">
            {navItems.map((item) => {
              if (item.requiresAuth && !currentUser) return null;
              if (item.roles && (!currentUser || !item.roles.includes(currentUser.role))) return null;
              return (
                <Link
                  key={item.labelKey}
                  href={item.href}
                  className="whitespace-nowrap text-[13px] font-medium text-foreground/75 transition-colors hover:text-foreground xl:text-sm"
                >
                  {t(item.labelKey)}
                </Link>
              )
            })}
            {currentUser && labInventoryNavItem.roles.includes(currentUser.role) && (
                <Link
                    key={labInventoryNavItem.labelKey}
                    href={labInventoryNavItem.href}
                    className="whitespace-nowrap text-[13px] font-medium text-foreground/75 transition-colors hover:text-foreground xl:text-sm"
                >
                    {t(labInventoryNavItem.labelKey)}
                </Link>
            )}
            <div className="flex items-center gap-1 md:gap-2">
              <ThemeToggle textOnly />
              <LanguageSwitcher textOnly />
              {currentUser ? (
                <>
                  <NotificationBell />
                  <UserActionsDesktop />
                </>
              ) : (
                <AuthButtonsDesktop />
              )}
            </div>
          </nav>
        )}
      </div>
    </header>
  );
}
