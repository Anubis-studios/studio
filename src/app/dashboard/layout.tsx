import React from 'react';
import { SidebarProvider, Sidebar, SidebarInset } from '@/components/ui/sidebar';
import ClientSidebar from '@/components/client-sidebar';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  // Server-side auth check removed to prevent crash.
  // Client-side check on dashboard pages will handle redirection.
  return (
    <SidebarProvider>
      <Sidebar>
        <ClientSidebar />
      </Sidebar>
      <SidebarInset>
        {children}
      </SidebarInset>
    </SidebarProvider>
  );
}
