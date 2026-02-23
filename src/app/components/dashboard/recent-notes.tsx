// src/app/components/dashboard/recent-notes.tsx

import { createClient } from '@/utils/supabase/server';
import Link from 'next/link';

interface Note {
  id: string;
  title: string;
  content: string;
  updated_at: string;
}

export default async function RecentNotes() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return <p className="text-text-secondary">Please log in to view notes.</p>;
  }

  const { data: notes, error } = await supabase
    .from('notes')
    .select('id, title, content, updated_at')
    .eq('user_id', user.id)
    .order('updated_at', { ascending: false })
    .limit(5);

  if (error) {
    console.error('Error fetching recent notes:', error);
    return <p className="text-error">Failed to load recent notes.</p>;
  }

  return (
    <div className="space-y-4">
      {notes && notes.length > 0 ? (
        notes.map((note) => (
          <Link href={`/notes/${note.id}`} key={note.id} className="block p-4 bg-surface-hover rounded-md border border-border hover:border-primary transition-colors">
            <h3 className="text-lg font-semibold text-text-primary">{note.title || 'Untitled Note'}</h3>
            <p className="text-sm text-text-secondary line-clamp-2">{note.content.substring(0, 100) || 'No content'}</p>
            <p className="text-xs text-text-muted mt-2">Last updated: {new Date(note.updated_at).toLocaleDateString()}</p>
          </Link>
        ))
      ) : (
        <p className="text-text-secondary">No recent notes found.</p>
      )}
    </div>
  );
}
