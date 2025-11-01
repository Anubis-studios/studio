import DashboardHeader from "@/components/dashboard-header";

export default function SettingsPage() {
  return (
    <div className="flex flex-col h-full">
      <DashboardHeader title="Settings" />
      <main className="flex-1 p-4 md:p-6">
        <div className="border border-dashed rounded-lg p-12 flex justify-center items-center h-full">
          <h2 className="text-xl text-muted-foreground">Settings Page Coming Soon</h2>
        </div>
      </main>
    </div>
  );
}
