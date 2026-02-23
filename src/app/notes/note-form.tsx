// src/app/notes/note-form.tsx

'use client';

import { createClient } from '@/utils/supabase/client';
import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';

interface NoteFormProps {
  note?: {
    id: string;
    title: string;
    content: string;
    tags: string[];
    is_pinned: boolean;
  };
}

export default function NoteForm({ note }: NoteFormProps) {
  const [title, setTitle] = useState(note?.title || '');
  const [content, setContent] = useState(note?.content || '');
  const [tags, setTags] = useState(note?.tags.join(', ') || '');
  const [isPinned, setIsPinned] = useState(note?.is_pinned || false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const router = useRouter();
  const supabase = createClient();

  useEffect(() => {
    if (note) {
      setTitle(note.title);
      setContent(note.content);
      setTags(note.tags.join(', '));
      setIsPinned(note.is_pinned);
    }
  }, [note]);

  const handleSave = async (event: React.FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);

    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      setError('User not logged in.');
      setLoading(false);
      return;
    }

    const parsedTags = tags.split(',').map(tag => tag.trim()).filter(tag => tag !== '');

    const noteData = {
      user_id: user.id,
      title,
      content,
      tags: parsedTags,
      is_pinned: isPinned,
    };

    let result;
    if (note?.id) {
      // Update existing note
      result = await supabase
        .from('notes')
        .update(noteData)
        .eq('id', note.id)
        .select();
    } else {
      // Create new note
      result = await supabase
        .from('notes')
        .insert(noteData)
        .select();
    }

    if (result.error) {
      console.error('Error saving note:', result.error);
      setError(`Failed to save note: ${result.error.message}`);
    } else {
      setSuccess('Note saved successfully!');
      if (!note?.id && result.data && result.data[0]) {
        router.push(`/notes/${result.data[0].id}`); // Redirect to new note
      } else {
        router.refresh(); // Refresh current page for updates
      }
      setTimeout(() => setSuccess(null), 3000);
    }
    setLoading(false);
  };

  const handleDelete = async () => {
    if (!note?.id || !window.confirm('Are you sure you want to delete this note?')) {
      return;
    }

    setLoading(true);
    setError(null);
    setSuccess(null);

    const { error } = await supabase
      .from('notes')
      .delete()
      .eq('id', note.id);

    if (error) {
      console.error('Error deleting note:', error);
      setError('Failed to delete note.');
    } else {
      setSuccess('Note deleted!');
      router.push('/notes'); // Redirect to notes list
    }
    setLoading(false);
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      {error && <p className="text-error">{error}</p>}
      {success && <p className="text-success">{success}</p>}

      <div>
        <label htmlFor="title" className="block text-sm font-medium text-text-secondary">Title</label>
        <input
          id="title"
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="mt-1 block w-full p-3 bg-surface-hover border border-border rounded-md text-text-primary focus:outline-none focus:ring-primary focus:border-primary"
          placeholder="Note title"
          required
        />
      </div>

      <div>
        <label htmlFor="content" className="block text-sm font-medium text-text-secondary">Content</label>
        <textarea
          id="content"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          rows={15}
          className="mt-1 block w-full p-3 bg-surface-hover border border-border rounded-md text-text-primary focus:outline-none focus:ring-primary focus:border-primary"
          placeholder="Write your note here..."
        />
      </div>

      <div>
        <label htmlFor="tags" className="block text-sm font-medium text-text-secondary">Tags (comma separated)</label>
        <input
          id="tags"
          type="text"
          value={tags}
          onChange={(e) => setTags(e.target.value)}
          className="mt-1 block w-full p-3 bg-surface-hover border border-border rounded-md text-text-primary focus:outline-none focus:ring-primary focus:border-primary"
          placeholder="tag1, tag2, productivity"
        />
      </div>

      <div className="flex items-center">
        <input
          id="isPinned"
          type="checkbox"
          checked={isPinned}
          onChange={(e) => setIsPinned(e.target.checked)}
          className="h-4 w-4 text-primary-DEFAULT focus:ring-primary border-border rounded"
        />
        <label htmlFor="isPinned" className="ml-2 block text-sm text-text-secondary">Pin to Dashboard</label>
      </div>

      <div className="flex gap-4">
        <button
          type="submit"
          className="flex-grow flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-base font-medium text-white bg-primary-DEFAULT hover:bg-primary-hover focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary"
          disabled={loading}
        >
          {loading ? 'Saving...' : 'Save Note'}
        </button>
        {note?.id && (
          <button
            type="button"
            onClick={handleDelete}
            className="flex-grow flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-base font-medium text-white bg-error hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-error"
            disabled={loading}
          >
            {loading ? 'Deleting...' : 'Delete Note'}
          </button>
        )}
      </div>
    </form>
  );
}
