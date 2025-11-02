'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  SidebarHeader,
  SidebarContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
  SidebarSeparator,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from '@/components/ui/sidebar';
import { Icons } from '@/components/icons';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  LayoutGrid,
  Users,
  FileText,
  Gamepad2,
  Bot,
  Cpu,
  BarChart2,
  LogOut,
  Settings,
  CreditCard,
  Upload,
  MessageSquare,
  ChevronDown,
  Sparkles,
  Wand2,
  Zap,
} from 'lucide-react';
import { useAuth, useUser, useFirestore, useMemoFirebase } from '@/firebase';
import { signOut } from 'firebase/auth';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from './ui/collapsible';
import { useState } from 'react';
import { cn } from '@/lib/utils';
import { Button } from './ui/button';
import { doc } from 'firebase/firestore';
import { useDoc } from '@/firebase/firestore/use-doc';

const MainSidebar = () => {
  const pathname = usePathname();
  const auth = useAuth();
  const { user } = useUser();
  const firestore = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  
  const [creationOpen, setCreationOpen] = useState(true);
  const [contentOpen, setContentOpen] = useState(true);

  const userProfileRef = useMemoFirebase(() => {
    if (!firestore || !user?.uid) return null;
    return doc(firestore, 'users', user.uid);
  }, [firestore, user?.uid]);

  const { data: userProfile } = useDoc(userProfileRef);

  const handleLogout = async () => {
    if (auth) {
      await signOut(auth);
      toast({ title: 'Logged Out', description: 'You have been successfully logged out.' });
      router.push('/');
    }
  };

  const creationItems = [
    { href: '/dashboard/influencers', label: 'Influencers', icon: Users },
    { href: '/dashboard/agent', label: 'Agent', icon: Cpu },
    { href: '/dashboard/bots', label: 'Bots', icon: Bot },
    { href: '/dashboard/games', label: 'Games', icon: Gamepad2 },
  ];
  
  const contentItems = [
    { href: '/dashboard/content', label: 'Studio', icon: FileText },
    { href: '/dashboard/upload', label: 'Upload', icon: Upload },
    { href: '/dashboard/messages', label: 'Messages', icon: MessageSquare },
  ];

  return (
    <>
      <SidebarHeader>
        <div className="flex items-center gap-2 p-2">
          <Icons.logo className="w-8 h-8 text-primary" />
          <div className="flex flex-col">
            <span className="text-lg font-semibold tracking-tight font-headline">Creator Surge A.I</span>
          </div>
        </div>
      </SidebarHeader>
      <SidebarContent className="p-2">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton asChild isActive={pathname === '/dashboard'} tooltip={{ children: 'Home' }}>
              <Link href="/dashboard">
                <LayoutGrid />
                <span>Home</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
          
          <Collapsible open={creationOpen} onOpenChange={setCreationOpen}>
            <CollapsibleTrigger asChild>
                <Button variant="ghost" className="w-full justify-start px-2 text-muted-foreground/80 hover:text-foreground">
                    <Sparkles className="mr-2 h-4 w-4" />
                    <span>Creation</span>
                    <ChevronDown className={cn("ml-auto h-4 w-4 transition-transform", creationOpen && "rotate-180")} />
                </Button>
            </CollapsibleTrigger>
            <CollapsibleContent>
              <SidebarMenuSub>
                {creationItems.map((item) => (
                  <SidebarMenuSubItem key={item.href}>
                    <SidebarMenuSubButton asChild isActive={pathname === item.href}>
                      <Link href={item.href}>
                        <item.icon />
                        <span>{item.label}</span>
                      </Link>
                    </SidebarMenuSubButton>
                  </SidebarMenuSubItem>
                ))}
              </SidebarMenuSub>
            </CollapsibleContent>
          </Collapsible>

          <Collapsible open={contentOpen} onOpenChange={setContentOpen}>
             <CollapsibleTrigger asChild>
                <Button variant="ghost" className="w-full justify-start px-2 text-muted-foreground/80 hover:text-foreground">
                    <FileText className="mr-2 h-4 w-4" />
                    <span>Content</span>
                    <ChevronDown className={cn("ml-auto h-4 w-4 transition-transform", contentOpen && "rotate-180")} />
                </Button>
            </CollapsibleTrigger>
            <CollapsibleContent>
              <SidebarMenuSub>
                {contentItems.map((item) => (
                  <SidebarMenuSubItem key={item.href}>
                    <SidebarMenuSubButton asChild isActive={pathname === item.href}>
                      <Link href={item.href}>
                        <item.icon />
                        <span>{item.label}</span>
                      </Link>
                    </SidebarMenuSubButton>
                  </SidebarMenuSubItem>
                ))}
              </SidebarMenuSub>
            </CollapsibleContent>
          </Collapsible>
          
           <SidebarMenuItem>
            <SidebarMenuButton asChild isActive={pathname === '/dashboard/analytics'} tooltip={{ children: 'Analytics' }}>
              <Link href="/dashboard/analytics">
                <BarChart2 />
                <span>Analytics</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
           <SidebarMenuItem>
            <SidebarMenuButton asChild isActive={pathname.startsWith('/dashboard/ai-tools')} tooltip={{ children: 'AI Tools' }}>
              <Link href="/dashboard/ai-tools">
                <Wand2 />
                <span>AI Tools</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>

        </SidebarMenu>
      </SidebarContent>
      <SidebarFooter className="p-2">
        <SidebarSeparator />
         <div className="p-2">
          <Button variant="outline" className="w-full" asChild>
            <Link href="/dashboard/credits">
              <Zap className="mr-2 h-4 w-4" />
              Credits: {userProfile?.credits ?? 0}
            </Link>
          </Button>
        </div>
        <SidebarSeparator />
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              asChild
              isActive={pathname === '/dashboard/settings'}
              tooltip={{ children: 'Settings' }}
            >
              <Link href="/dashboard/settings">
                <Settings />
                <span>Settings</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton onClick={handleLogout} tooltip={{ children: 'Logout' }}>
              <LogOut />
              <span>Logout</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
        <div className="flex items-center gap-3 p-2">
          <Avatar className="h-10 w-10">
            <AvatarImage src={user?.photoURL || 'https://picsum.photos/seed/user/100/100'} alt={user?.displayName || 'user'} />
            <AvatarFallback>{user?.email?.[0].toUpperCase() || 'U'}</AvatarFallback>
          </Avatar>
          <div className="flex flex-col truncate">
            <span className="font-medium truncate">{user?.displayName || 'User'}</span>
            <span className="text-sm text-muted-foreground truncate">{user?.email}</span>
          </div>
        </div>
      </SidebarFooter>
    </>
  );
};

export default MainSidebar;
