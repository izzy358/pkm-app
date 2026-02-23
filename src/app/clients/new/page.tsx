// src/app/clients/new/page.tsx

import { createClient } from '@/utils/supabase/server';
import { redirect } from 'next/navigation';
import ClientForm from '../client-form';

export default async function NewClientPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return redirect('/login');
  }

  return (
    <div className="min-h-screen bg-background text-text-primary p-8">
      <div className="flex items-center mb-8">
        <h1 className="text-3xl font-bold">Add New Client</h1>
      </div>
      <div className="max-w-4xl mx-auto bg-surface p-8 rounded-lg shadow-lg border border-border">
        <ClientForm />
      </div>
    </div>
  );
}
