
import { applications } from "@/lib/data/applications";
import { ApplicationsTable } from "@/components/applications-table";
import { SidebarProvider, Sidebar, SidebarInset, SidebarHeader, SidebarTrigger, SidebarMenu, SidebarMenuItem, SidebarMenuButton, SidebarContent } from "@/components/ui/sidebar";
import { Scale, LayoutDashboard, Files } from "lucide-react";
import Link from "next/link";


export default function ApplicationsPage() {
    const data = applications;

    return (
        <SidebarProvider>
            <Sidebar>
                <SidebarHeader>
                    <div className="flex items-center gap-2 p-2">
                        <Scale className="w-8 h-8 text-primary" />
                        <h1 className="text-2xl font-headline font-bold text-primary">
                            PlanAssessor
                        </h1>
                    </div>
                </SidebarHeader>
                <SidebarContent>
                    <SidebarMenu>
                        <SidebarMenuItem>
                            <SidebarMenuButton asChild>
                                <Link href="/">
                                    <LayoutDashboard />
                                    <span>Assessment</span>
                                </Link>
                            </SidebarMenuButton>
                        </SidebarMenuItem>
                        <SidebarMenuItem>
                            <SidebarMenuButton asChild isActive>
                                <Link href="/applications">
                                    <Files />
                                    <span>Applications</span>
                                </Link>
                            </SidebarMenuButton>
                        </SidebarMenuItem>
                    </SidebarMenu>
                </SidebarContent>
            </Sidebar>
            <SidebarInset>
                <header className="sticky top-0 z-10 w-full bg-background/80 backdrop-blur-md border-b">
                    <div className="container mx-auto flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
                         <div className="flex items-center gap-2">
                            <SidebarTrigger className="md:hidden" />
                            <h1 className="text-2xl font-bold">Camden Planning Applications</h1>
                        </div>
                    </div>
                </header>
                <main className="flex-1 p-4 sm:p-6 lg:p-8">
                    <ApplicationsTable data={data} />
                </main>
            </SidebarInset>
        </SidebarProvider>
    );
}
