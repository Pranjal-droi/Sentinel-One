import { Outlet, createFileRoute, redirect } from "@tanstack/react-router";
import { AppSidebar } from "@/components/app/sidebar";
import { TopBar } from "@/components/app/topbar";
import { getAuthenticatedUser } from "@/lib/supabase/auth";

export const Route = createFileRoute("/_app")({
  beforeLoad: async () => {
    const user = await getAuthenticatedUser();

    if (!user) {
      throw redirect({ to: "/" });
    }

    return { authenticatedUser: user };
  },
  component: AppLayout,
});

function AppLayout() {
  return (
    <div className="flex min-h-screen bg-background">
      <AppSidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar />
        <main className="flex-1 p-4 md:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
