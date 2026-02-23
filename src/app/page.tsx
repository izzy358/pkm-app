// src/app/page.tsx

import { createClient } from '@/utils/supabase/server';
import { redirect } from 'next/navigation';
import TodayFocus from './components/dashboard/today-focus';
import QuickCapture from './components/dashboard/quick-capture';
import RecentNotes from './components/dashboard/recent-notes';
import UnprocessedCaptures from './components/dashboard/unprocessed-captures';
import StatsCard from './components/dashboard/stats-card';

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return redirect('/login');
  }

  // Fetch stats
  const { count: totalNotes } = await supabase
    .from('notes')
    .select('id', { count: 'exact' })
    .eq('user_id', user.id);

  const { count: totalClients } = await supabase
    .from('clients')
    .select('id', { count: 'exact' })
    .eq('user_id', user.id);

  const { count: activeProjects } = await supabase
    .from('projects')
    .select('id', { count: 'exact' })
    .eq('user_id', user.id)
    .eq('status', 'active');

  return (
    <div className="min-h-screen bg-background text-text-primary p-8">
      <h1 className="text-3xl font-bold mb-8">Dashboard</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        <div className="bg-surface p-6 rounded-lg shadow border border-border">
          <h2 className="text-xl font-semibold mb-4">Today's Focus</h2>
          <TodayFocus />
        </div>

        <div className="bg-surface p-6 rounded-lg shadow border border-border">
          <h2 className="text-xl font-semibold mb-4">Quick Capture</h2>
          <QuickCapture />
        </div>

        <div className="bg-surface p-6 rounded-lg shadow border border-border">
          <h2 className="text-xl font-semibold mb-4">Recent Notes</h2>
          <RecentNotes />
        </div>

        <div className="bg-surface p-6 rounded-lg shadow border border-border">
          <h2 className="text-xl font-semibold mb-4">Unprocessed Captures</h2>
          <UnprocessedCaptures />
        </div>

        <div className="bg-surface p-6 rounded-lg shadow border border-border">
          <h2 className="text-xl font-semibold mb-4">Stats</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-4">
            <StatsCard title="Total Notes" value={totalNotes || 0} />
            <StatsCard title="Total Clients" value={totalClients || 0} />
            <StatsCard title="Active Projects" value={activeProjects || 0} />
          </div>
        </div>
      </div>
    </div>
  );
}
