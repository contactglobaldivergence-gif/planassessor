
import { ApplicationsTable } from "@/components/applications-table";
import { SidebarProvider, Sidebar, SidebarInset, SidebarHeader, SidebarTrigger, SidebarMenu, SidebarMenuItem, SidebarMenuButton, SidebarContent } from "@/components/ui/sidebar";
import { Scale, LayoutDashboard, Files } from "lucide-react";
import Link from "next/link";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { getAllApplications, getLiveDeals, Application } from "@/lib/data/applications";


export default async function ApplicationsPage() {
    const allApplicationsData = await getAllApplications();
    // const liveDealsData = await getLiveDeals();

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
                    {/* <Tabs defaultValue="all">
                        <TabsList>
                            <TabsTrigger value="all">All Applications</TabsTrigger>
                            <TabsTrigger value="live">Live Deals</TabsTrigger>
                        </TabsList>
                        <TabsContent value="all">
                            <ApplicationsTable data={allApplicationsData} />
                        </TabsContent>
                        <TabsContent value="live">
                            <ApplicationsTable data={liveDealsData} />
                        </TabsContent>
                    </Tabs> */}
                    <ApplicationsTable data={allApplicationsData} />
                </main>
            </SidebarInset>
        </SidebarProvider>
    );
}
