import DashboardHeader from "@/components/dashboard-header";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function AnalyticsPage() {
  return (
    <div className="flex flex-col h-full">
      <DashboardHeader title="Analytics & Tools" />
      <main className="flex-1 p-4 md:p-6">
        <Tabs defaultValue="analytics" className="w-full">
          <TabsList className="grid w-full grid-cols-2 max-w-md">
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
            <TabsTrigger value="ai-tools">AI Tools</TabsTrigger>
          </TabsList>
          <TabsContent value="analytics">
            <Card className="mt-4 bg-card/60 backdrop-blur-xl border-border/30">
              <CardContent className="p-12">
                <div className="border border-dashed rounded-lg p-12 flex justify-center items-center h-full">
                    <h2 className="text-xl text-muted-foreground">Analytics Coming Soon</h2>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="ai-tools">
            <Card className="mt-4 bg-card/60 backdrop-blur-xl border-border/30">
               <CardContent className="p-12">
                <div className="border border-dashed rounded-lg p-12 flex justify-center items-center h-full">
                    <h2 className="text-xl text-muted-foreground">AI Tools Coming Soon</h2>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
