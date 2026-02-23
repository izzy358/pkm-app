// src/app/notes/[id]/page.tsx

import { createClient } from '@/utils/supabase/server';
import { redirect } from 'next/navigation';
import NoteForm from '../note-form';
import Link from 'next/link';

export default async function SingleNotePage({ params }: { params: { id: string } }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return redirect('/login');
  }

  const { data: note, error } = await supabase
    .from('notes')
    .select('id, title, content, tags, is_pinned')
    .eq('id', params.id)
    .eq('user_id', user.id)
    .single();

  if (error) {
    console.error('Error fetching note:', error);
    // If note not found or inaccessible, redirect to notes list
    return redirect('/notes');
  }

  return (
    <div className="min-h-screen bg-background text-text-primary p-8">
      <div className="flex items-center mb-8">
        <Link href="/notes" className="text-text-secondary hover:text-primary-DEFAULT transition-colors mr-4">&larr; Back to Notes</Link>
        <h1 className="text-3xl font-bold">Edit Note</h1>
      </div>
      <div className="max-w-4xl mx-auto bg-surface p-8 rounded-lg shadow-lg border border-border">
        <NoteForm note={note} />
      </div>
    </div>
  );
}
