// src/app/clients/client-form.tsx

'use client';

import { createClient } from '@/utils/supabase/client';
import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';

interface ClientFormProps {
  client?: {
    id: string;
    name: string;
    email: string | null;
    phone: string | null;
    company: string | null;
    industry: string | null;
    status: 'active' | 'inactive' | 'lead' | 'prospect';
    notes: string | null;
  };
}

export default function ClientForm({ client }: ClientFormProps) {
  const [name, setName] = useState(client?.name || '');
  const [email, setEmail] = useState(client?.email || '');
  const [phone, setPhone] = useState(client?.phone || '');
  const [company, setCompany] = useState(client?.company || '');
  const [industry, setIndustry] = useState(client?.industry || '');
  const [status, setStatus] = useState<'active' | 'inactive' | 'lead' | 'prospect'>(client?.status ?? 'active');
  const [notes, setNotes] = useState(client?.notes || '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const router = useRouter();
  const supabase = createClient();

  useEffect(() => {
    if (client) {
      setName(client.name);
      setEmail(client.email || '');
      setPhone(client.phone || '');
      setCompany(client.company || '');
      setIndustry(client.industry || '');
      setStatus(client.status);
      setNotes(client.notes || '');
    }
  }, [client]);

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

    const clientData = {
      user_id: user.id,
      name,
      email: email || null,
      phone: phone || null,
      company: company || null,
      industry: industry || null,
      status,
      notes: notes || null,
    };

    let result;
    if (client?.id) {
      // Update existing client
      result = await supabase
        .from('clients')
        .update(clientData)
        .eq('id', client.id)
        .select();
    } else {
      // Create new client
      result = await supabase
        .from('clients')
        .insert(clientData)
        .select();
    }

    if (result.error) {
      console.error('Error saving client:', result.error);
      setError(`Failed to save client: ${result.error.message}`);
    } else {
      setSuccess('Client saved successfully!');
      if (!client?.id && result.data && result.data[0]) {
        router.push(`/clients/${result.data[0].id}`); // Redirect to new client
      } else {
        router.refresh(); // Refresh current page for updates
      }
      setTimeout(() => setSuccess(null), 3000);
    }
    setLoading(false);
  };

  const handleDelete = async () => {
    if (!client?.id || !window.confirm('Are you sure you want to delete this client and all linked projects?')) {
      return;
    }

    setLoading(true);
    setError(null);
    setSuccess(null);

    const { error } = await supabase
      .from('clients')
      .delete()
      .eq('id', client.id);

    if (error) {
      console.error('Error deleting client:', error);
      setError('Failed to delete client.');
    } else {
      setSuccess('Client deleted!');
      router.push('/clients'); // Redirect to clients list
    }
    setLoading(false);
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      {error && <p className="text-error">{error}</p>}
      {success && <p className="text-success">{success}</p>}

      <div>
        <label htmlFor="name" className="block text-sm font-medium text-text-secondary">Name</label>
        <input
          id="name"
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="mt-1 block w-full p-3 bg-surface-hover border border-border rounded-md text-text-primary focus:outline-none focus:ring-primary focus:border-primary"
          placeholder="Client Name"
          required
        />
      </div>

      <div>
        <label htmlFor="email" className="block text-sm font-medium text-text-secondary">Email</label>
        <input
          id="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="mt-1 block w-full p-3 bg-surface-hover border border-border rounded-md text-text-primary focus:outline-none focus:ring-primary focus:border-primary"
          placeholder="client@example.com"
        />
      </div>

      <div>
        <label htmlFor="phone" className="block text-sm font-medium text-text-secondary">Phone</label>
        <input
          id="phone"
          type="tel"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          className="mt-1 block w-full p-3 bg-surface-hover border border-border rounded-md text-text-primary focus:outline-none focus:ring-primary focus:border-primary"
          placeholder="+1 (555) 123-4567"
        />
      </div>

      <div>
        <label htmlFor="company" className="block text-sm font-medium text-text-secondary">Company</label>
        <input
          id="company"
          type="text"
          value={company}
          onChange={(e) => setCompany(e.target.value)}
          className="mt-1 block w-full p-3 bg-surface-hover border border-border rounded-md text-text-primary focus:outline-none focus:ring-primary focus:border-primary"
          placeholder="ABC Inc."
        />
      </div>

      <div>
        <label htmlFor="industry" className="block text-sm font-medium text-text-secondary">Industry</label>
        <input
          id="industry"
          type="text"
          value={industry}
          onChange={(e) => setIndustry(e.target.value)}
          className="mt-1 block w-full p-3 bg-surface-hover border border-border rounded-md text-text-primary focus:outline-none focus:ring-primary focus:border-primary"
          placeholder="Software Development"
        />
      </div>

      <div>
        <label htmlFor="status" className="block text-sm font-medium text-text-secondary">Status</label>
        <select
          id="status"
          value={status}
          onChange={(e) => setStatus(e.target.value as 'active' | 'inactive' | 'lead' | 'prospect')}
          className="mt-1 block w-full p-3 bg-surface-hover border border-border rounded-md text-text-primary focus:outline-none focus:ring-primary focus:border-primary"
        >
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
          <option value="lead">Lead</option>
          <option value="prospect">Prospect</option>
        </select>
      </div>

      <div>
        <label htmlFor="notes" className="block text-sm font-medium text-text-secondary">Notes</label>
        <textarea
          id="notes"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          rows={5}
          className="mt-1 block w-full p-3 bg-surface-hover border border-border rounded-md text-text-primary focus:outline-none focus:ring-primary focus:border-primary"
          placeholder="Any additional notes about the client..."
        />
      </div>

      <div className="flex gap-4">
        <button
          type="submit"
          className="flex-grow flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-base font-medium text-white bg-primary-DEFAULT hover:bg-primary-hover focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary"
          disabled={loading}
        >
          {loading ? 'Saving...' : 'Save Client'}
        </button>
        {client?.id && (
          <button
            type="button"
            onClick={handleDelete}
            className="flex-grow flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-base font-medium text-white bg-error hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-error"
            disabled={loading}
          >
            {loading ? 'Deleting...' : 'Delete Client'}
          </button>
        )}
      </div>
    </form>
  );
}
