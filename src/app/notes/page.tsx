// src/app/notes/page.tsx

import { createClient } from '@/utils/supabase/server';
import Link from 'next/link';
import { redirect } from 'next/navigation';

interface Note {
  id: string;
  title: string;
  content: string;
  tags: string[];
  updated_at: string;
}

export default async function NotesListPage({ searchParams }: { searchParams: { q?: string; tag?: string } }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return redirect('/login');
  }

  let query = supabase
    .from('notes')
    .select('id, title, content, tags, updated_at')
    .eq('user_id', user.id)
    .order('updated_at', { ascending: false });

  if (searchParams.q) {
    query = query.or(`title.ilike.%${searchParams.q}%,content.ilike.%${searchParams.q}%`);
  }

  if (searchParams.tag) {
    query = query.contains('tags', [searchParams.tag]);
  }

  const { data: notes, error } = await query;

  if (error) {
    console.error('Error fetching notes:', error);
    return <p className="text-error p-8">Failed to load notes.</p>;
  }

  return (
    <div className="min-h-screen bg-background text-text-primary p-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Notes & Journal</h1>
        <Link href="/notes/new" className="bg-primary-DEFAULT hover:bg-primary-hover text-white px-4 py-2 rounded-md transition-colors">
          Create New Note
        </Link>
      </div>

      <div className="mb-6 flex gap-4">
        <input
          type="text"
          placeholder="Search notes..."
          defaultValue={searchParams.q || ''}
          className="flex-grow p-2 bg-surface-hover border border-border rounded-md text-text-primary focus:outline-none focus:ring-primary focus:border-primary"
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              const newSearchParams = new URLSearchParams(window.location.search);
              if (e.currentTarget.value) {
                newSearchParams.set('q', e.currentTarget.value);
              } else {
                newSearchParams.delete('q');
              }
              window.location.search = newSearchParams.toString();
            }
          }}
        />
        {/* Tag filter will be a dropdown or similar */}
        {searchParams.tag && (
          <span className="inline-flex items-center px-3 py-1 bg-primary-DEFAULT text-white text-sm rounded-full">
            Tag: {searchParams.tag}
            <button
              onClick={() => {
                const newSearchParams = new URLSearchParams(window.location.search);
                newSearchParams.delete('tag');
                window.location.search = newSearchParams.toString();
              }}
              className="ml-2 text-white hover:text-text-muted"
            >
              &times;
            </button>
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {notes && notes.length > 0 ? (
          notes.map((note) => (
            <Link href={`/notes/${note.id}`} key={note.id} className="block bg-surface p-6 rounded-lg shadow border border-border hover:border-primary transition-colors">
              <h2 className="text-xl font-semibold text-text-primary mb-2">{note.title || 'Untitled'}</h2>
              <p className="text-text-secondary text-sm mb-4 line-clamp-3">{note.content.substring(0, 100) || 'No content'}</p>
              {note.tags && note.tags.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-4">
                  {note.tags.map((tag: string) => (
                    <span key={tag} className="px-3 py-1 bg-primary-DEFAULT text-white text-xs rounded-full">
                      {tag}
                    </span>
                  ))}
                </div>
              )}
              <p className="text-xs text-text-muted">Last updated: {new Date(note.updated_at).toLocaleDateString()}</p>
            </Link>
          ))
        ) : (
          <p className="text-text-secondary">No notes found.</p>
        )}
      </div>
    </div>
  );
}
