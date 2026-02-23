// src/app/clients/page.tsx

import { createClient } from '@/utils/supabase/server';
import Link from 'next/link';
import { redirect } from 'next/navigation';

interface Client {
  id: string;
  name: string;
  company?: string;
  status: 'active' | 'inactive' | 'lead' | 'prospect';
}

export default async function ClientsListPage({ searchParams }: { searchParams: { q?: string } }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return redirect('/login');
  }

  let query = supabase
    .from('clients')
    .select('id, name, company, status')
    .eq('user_id', user.id)
    .order('name', { ascending: true });

  if (searchParams.q) {
    query = query.or(`name.ilike.%${searchParams.q}%,company.ilike.%${searchParams.q}%`);
  }

  const { data: clients, error } = await query;

  if (error) {
    console.error('Error fetching clients:', error);
    return <p className="text-error p-8">Failed to load clients.</p>;
  }

  const getStatusColor = (status: Client['status']) => {
    switch (status) {
      case 'active':
        return 'bg-success';
      case 'inactive':
        return 'bg-text-muted';
      case 'lead':
        return 'bg-primary-DEFAULT';
      case 'prospect':
        return 'bg-warning';
      default:
        return 'bg-text-secondary';
    }
  };

  return (
    <div className="min-h-screen bg-background text-text-primary p-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Clients CRM</h1>
        <Link href="/clients/new" className="bg-primary-DEFAULT hover:bg-primary-hover text-white px-4 py-2 rounded-md transition-colors">
          Add New Client
        </Link>
      </div>

      <div className="mb-6">
        <input
          type="text"
          placeholder="Search clients by name or company..."
          defaultValue={searchParams.q || ''}
          className="w-full p-2 bg-surface-hover border border-border rounded-md text-text-primary focus:outline-none focus:ring-primary focus:border-primary"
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
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {clients && clients.length > 0 ? (
          clients.map((client) => (
            <Link href={`/clients/${client.id}`} key={client.id} className="block bg-surface p-6 rounded-lg shadow border border-border hover:border-primary transition-colors">
              <h2 className="text-xl font-semibold text-text-primary mb-2">{client.name}</h2>
              {client.company && <p className="text-text-secondary text-sm mb-2">{client.company}</p>}
              <span className={`px-3 py-1 text-xs font-semibold rounded-full ${getStatusColor(client.status)} text-white`}>
                {client.status.charAt(0).toUpperCase() + client.status.slice(1)}
              </span>
            </Link>
          ))
        ) : (
          <p className="text-text-secondary">No clients found.</p>
        )}
      </div>
    </div>
  );
}
