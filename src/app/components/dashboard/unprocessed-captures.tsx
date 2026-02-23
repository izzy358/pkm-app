// src/app/components/dashboard/unprocessed-captures.tsx

import { createClient } from '@/utils/supabase/server';

interface Capture {
  id: string;
  content: string;
  created_at: string;
}

export default async function UnprocessedCaptures() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return <p className="text-text-secondary">Please log in to view captures.</p>;
  }

  const { data: captures, error } = await supabase
    .from('captures')
    .select('id, content, created_at')
    .eq('user_id', user.id)
    .eq('processed', false)
    .order('created_at', { ascending: true });

  if (error) {
    console.error('Error fetching unprocessed captures:', error);
    return <p className="text-error">Failed to load unprocessed captures.</p>;
  }

  const handleMarkProcessed = async (id: string) => {
    // This component is server-side rendered, so client-side interaction needs a client component.
    // For now, this is a placeholder. A full implementation would involve a client component
    // for buttons and a server action or API route to update the capture.
    console.log(`Mark capture ${id} as processed (client-side action needed)`);
  };

  return (
    <div className="space-y-4">
      {captures && captures.length > 0 ? (
        captures.map((capture) => (
          <div key={capture.id} className="p-4 bg-surface-hover rounded-md border border-border flex items-center justify-between">
            <div>
              <p className="text-text-primary">{capture.content}</p>
              <p className="text-xs text-text-muted mt-1">Captured: {new Date(capture.created_at).toLocaleString()}</p>
            </div>
            {/* 
            // Placeholder for client-side button
            <button
              onClick={() => handleMarkProcessed(capture.id)}
              className="ml-4 px-3 py-1 bg-primary-DEFAULT hover:bg-primary-hover text-white text-sm rounded-md"
            >
              Mark Processed
            </button>
            */}
          </div>
        ))
      ) : (
        <p className="text-text-secondary">No unprocessed captures.</p>
      )}
    </div>
  );
}
