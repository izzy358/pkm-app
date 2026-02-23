// src/app/components/dashboard/today-focus.tsx

'use client';

import { createClient } from '@/utils/supabase/client';
import { useEffect, useState } from 'react';

interface DailyFocus {
  id: string;
  user_id: string;
  date: string;
  focus_text: string;
  created_at: string;
  updated_at: string;
}

export default function TodayFocus() {
  const [focusText, setFocusText] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const supabase = createClient();

  useEffect(() => {
    const fetchDailyFocus = async () => {
      setLoading(true);
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD

      const { data, error } = await supabase
        .from('daily_focus')
        .select('focus_text')
        .eq('user_id', user.id)
        .eq('date', today)
        .single();

      if (error && error.code !== 'PGRST116') { // PGRST116 means no rows found
        console.error('Error fetching daily focus:', error);
        setError('Failed to load daily focus.');
      } else if (data) {
        setFocusText(data.focus_text);
      }
      setLoading(false);
    };

    fetchDailyFocus();
  }, [supabase]);

  const handleSaveFocus = async () => {
    setLoading(true);
    setError(null);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const today = new Date().toISOString().split('T')[0];

    const { error } = await supabase
      .from('daily_focus')
      .upsert(
        { user_id: user.id, date: today, focus_text: focusText },
        { onConflict: 'user_id,date' }
      );

    if (error) {
      console.error('Error saving daily focus:', error);
      setError('Failed to save daily focus.');
    }
    setLoading(false);
  };

  return (
    <div>
      {loading ? (
        <p className="text-text-secondary">Loading...</p>
      ) : (
        <>
          {error && <p className="text-error mb-2">{error}</p>}
          <textarea
            className="w-full p-2 h-24 bg-surface-hover border border-border rounded-md text-text-primary focus:outline-none focus:ring-primary focus:border-primary"
            placeholder="What's your main focus for today?"
            value={focusText}
            onChange={(e) => setFocusText(e.target.value)}
          />
          <button
            onClick={handleSaveFocus}
            className="mt-4 w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary-DEFAULT hover:bg-primary-hover focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary"
            disabled={loading}
          >
            {loading ? 'Saving...' : 'Save Focus'}
          </button>
        </>
      )}
    </div>
  );
}
