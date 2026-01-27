"use client";

import { SidebarComponent } from "@/components/sidebar/sidebar-component";
import { Button } from "@/components/ui/button";

interface AdminLayoutProps {
  children: React.ReactNode;
}

export function AdminLayout({ children }: AdminLayoutProps) {
  const navigationItems = [
    {
      title: "Management",
      url: "#",
      items: [
        { title: "Doctors", url: "/admin/doctors" },
        { title: "Profiles", url: "/admin/profiles" },
        { title: "Live Queue", url: "/admin/live-queue" },
      ],
    },
  ];

  const breadcrumbItems = { items: [{ title: "Admin Dashboard", url: "/admin" }] } as any;

  return (
    <SidebarComponent
      navigationItems={navigationItems}
      breadcrumbItems={breadcrumbItems}
      isAdmin={true}
      companyName="Hospital Admin"
      headerUserNav={<Button variant="outline" onClick={() => window.location.href = "/"}>Logout</Button>}
    >
      {children}
    </SidebarComponent>
  );
}
