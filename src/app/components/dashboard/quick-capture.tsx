// src/app/components/dashboard/quick-capture.tsx

'use client';

import { createClient } from '@/utils/supabase/client';
import { useState } from 'react';

export default function QuickCapture() {
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const supabase = createClient();

  const handleCapture = async (event: React.FormEvent) => {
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

    if (content.trim() === '') {
      setError('Capture content cannot be empty.');
      setLoading(false);
      return;
    }

    const { error } = await supabase
      .from('captures')
      .insert({ user_id: user.id, content: content.trim() });

    if (error) {
      console.error('Error capturing item:', error);
      setError('Failed to save capture.');
    } else {
      setContent('');
      setSuccess('Item captured!');
      setTimeout(() => setSuccess(null), 3000);
      // Optionally, trigger a re-fetch of unprocessed captures
    }
    setLoading(false);
  };

  return (
    <form onSubmit={handleCapture} className="space-y-4">
      {error && <p className="text-error">{error}</p>}
      {success && <p className="text-success">{success}</p>}
      <textarea
        className="w-full p-2 h-24 bg-surface-hover border border-border rounded-md text-text-primary focus:outline-none focus:ring-primary focus:border-primary"
        placeholder="Quickly capture an idea, task, or thought..."
        value={content}
        onChange={(e) => setContent(e.target.value)}
        disabled={loading}
      />
      <button
        type="submit"
        className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary-DEFAULT hover:bg-primary-hover focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary"
        disabled={loading}
      >
        {loading ? 'Capturing...' : 'Capture'}
      </button>
    </form>
  );
}
