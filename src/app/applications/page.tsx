
import { ApplicationsTable } from "@/components/applications-table";
import { SidebarProvider, Sidebar, SidebarInset, SidebarHeader, SidebarTrigger, SidebarMenu, SidebarMenuItem, SidebarMenuButton, SidebarContent } from "@/components/ui/sidebar";
import { Scale, LayoutDashboard, Files } from "lucide-react";
import Link from "next/link";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { getAllApplications, getLiveDeals, Application } from "@/lib/data/applications";


export default async function ApplicationsPage() {
    const allApplicationsData = await getAllApplications();
    const liveDealsData: Application[] = [
    {
      applicationNumber: '2025/3403/T',
      developmentAddress: '30 Eton Avenue London NW3 3HL',
      applicationType: 'Application for Works to Tree(s) covered by a TPO',
      developmentDescription: '(TPO REF: C1310 2023) REAR GARDEN: 1 x Ash (T1) - Fell to ground level.',
      receivedDate: '08/08/2025',
      decision: 'Pending'
    },
    {
      applicationNumber: '2025/3153/T',
      developmentAddress: 'Admiral\'s House Admiral\'s Walk London NW3 6RS',
      applicationType: 'Notification of Intended Works to Tree(s) in a Conservation Area',
      developmentDescription: 'REAR GARDEN: 1 x Tulip Tree (T1) - Reduce live, over-extended branches by 1m - 1.5m length reduction. FRONT GARDEN: 1 x Lime (T2) - Reduce live, rubbing, over-extended branches by 0.2m - 0.5m length reduction, entire canopy and growing toward foot path and road. 1 x London Plane (T3) - Remove diseased branches entire canopy. 1 x Lime (T5) - Remove diseased branches entire canopy. 1 x London Plane (T5) - Crown reduction height and spread by 1.5m - 2m.',
      receivedDate: '27/08/2025',
      decision: 'Pending'
    },
    {
      applicationNumber: '2025/3713/T',
      developmentAddress: '46 Platt\'s Lane London NW3 7NT',
      applicationType: 'Notification of Intended Works to Tree(s) in a Conservation Area',
      developmentDescription: 'REAR GARDEN: 1 x Plum (Prunus spp.) (T2) - Fell to ground level. 1 x Red Robin (S2) - Fell to ground level.',
      receivedDate: '27/08/2025',
      decision: 'Pending'
    },
    {
      applicationNumber: '2025/3726/T',
      developmentAddress: '106 Goldhurst Terrace London NW6 3QD',
      applicationType: 'Notification of Intended Works to Tree(s) in a Conservation Area',
      developmentDescription: 'REAR GARDEN: 1 x London Plane (T1) - Reduce growth over boundaries of 56 and 54 Aberdare Gardens by up to 3m to provide clearance.',
      receivedDate: '27/08/2025',
      decision: 'Pending'
    },
    {
      applicationNumber: '2025/3459/T',
      developmentAddress: 'Devonshire House School 2 - 6 Arkwright Road London NW3 6AA',
      applicationType: 'Notification of Intended Works to Tree(s) in a Conservation Area',
      developmentDescription: 'REAR GARDEN: 1 x Sycamore (T1) - Fell to ground level.',
      receivedDate: '07/08/2025',
      decision: 'Pending'
    }
    ];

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
                    <Tabs defaultValue="all">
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
                    </Tabs>
                </main>
            </SidebarInset>
        </SidebarProvider>
    );
}
