'use client';
import DashboardHeader from '@/components/dashboard-header';
import Paywall from '@/components/Paywall';
import { Card, CardContent } from '@/components/ui/card';

export default function AnalyticsPage() {
  return (
    <Paywall>
      <div className="flex flex-col h-full">
        <DashboardHeader title="Analytics" />
        <main className="flex-1 p-4 md:p-6">
          <Card className="mt-4 bg-card/60 backdrop-blur-xl border-border/30">
            <CardContent className="p-12">
              <div className="border border-dashed rounded-lg p-12 flex justify-center items-center h-full">
                <h2 className="text-xl text-muted-foreground">Analytics Coming Soon</h2>
              </div>
            </CardContent>
          </Card>
        </main>
      </div>
    </Paywall>
  );
}
