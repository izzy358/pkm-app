// src/app/clients/[id]/page.tsx

import { createClient } from '@/utils/supabase/server';
import { redirect } from 'next/navigation';
import ClientForm from '../client-form';
import Link from 'next/link';

interface Project {
  id: string;
  name: string;
  status: string;
  due_date: string | null;
}

interface Note {
  id: string;
  title: string;
  content: string;
  updated_at: string;
}

export default async function SingleClientPage({ params }: { params: { id: string } }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return redirect('/login');
  }

  const { data: client, error: clientError } = await supabase
    .from('clients')
    .select('*, projects(id, name, status, due_date)') // Fetch client and their projects
    .eq('id', params.id)
    .eq('user_id', user.id)
    .single();

  if (clientError) {
    console.error('Error fetching client:', clientError);
    return redirect('/clients');
  }

  // Fetch notes that mention this client (simple search for now)
  const { data: linkedNotes, error: notesError } = await supabase
    .from('notes')
    .select('id, title, content, updated_at')
    .eq('user_id', user.id)
    .ilike('content', `%{client.name}%`) // Basic search for client name in note content
    .order('updated_at', { ascending: false });

  if (notesError) {
    console.error('Error fetching linked notes:', notesError);
  }

  return (
    <div className="min-h-screen bg-background text-text-primary p-8">
      <div className="flex items-center mb-8">
        <Link href="/clients" className="text-text-secondary hover:text-primary-DEFAULT transition-colors mr-4">&larr; Back to Clients</Link>
        <h1 className="text-3xl font-bold">Client: {client?.name}</h1>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-6xl mx-auto">
        {/* Client Details / Edit Form */}
        <div className="bg-surface p-8 rounded-lg shadow-lg border border-border">
          <h2 className="text-2xl font-semibold mb-4">Client Details</h2>
          <ClientForm client={client} />
        </div>

        <div className="space-y-8">
          {/* Projects */}
          <div className="bg-surface p-8 rounded-lg shadow-lg border border-border">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-2xl font-semibold">Projects</h2>
              <Link href={`/clients/${client?.id}/projects/new`} className="bg-primary-DEFAULT hover:bg-primary-hover text-white px-3 py-1 text-sm rounded-md transition-colors">
                Add Project
              </Link>
            </div>
            {client?.projects && client.projects.length > 0 ? (
              <div className="space-y-4">
                {client.projects.map((project: Project) => (
                  <div key={project.id} className="p-4 bg-surface-hover rounded-md border border-border flex justify-between items-center">
                    <div>
                      <h3 className="text-lg font-semibold text-text-primary">{project.name}</h3>
                      <p className="text-sm text-text-secondary">Status: {project.status}</p>
                      {project.due_date && <p className="text-xs text-text-muted">Due: {new Date(project.due_date).toLocaleDateString()}</p>}
                    </div>
                    <Link href={`/clients/${client.id}/projects/${project.id}`} className="text-primary-DEFAULT hover:text-primary-hover text-sm">
                      View
                    </Link>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-text-secondary">No projects found for this client.</p>
            )}
          </div>

          {/* Linked Notes */}
          <div className="bg-surface p-8 rounded-lg shadow-lg border border-border">
            <h2 className="text-2xl font-semibold mb-4">Linked Notes</h2>
            {linkedNotes && linkedNotes.length > 0 ? (
              <div className="space-y-4">
                {linkedNotes.map((note: Note) => (
                  <Link href={`/notes/${note.id}`} key={note.id} className="block p-4 bg-surface-hover rounded-md border border-border hover:border-primary transition-colors">
                    <h3 className="text-lg font-semibold text-text-primary">{note.title || 'Untitled Note'}</h3>
                    <p className="text-sm text-text-secondary line-clamp-2">{note.content.substring(0, 100) || 'No content'}</p>
                    <p className="text-xs text-text-muted mt-2">Last updated: {new Date(note.updated_at).toLocaleDateString()}</p>
                  </Link>
                ))}
              </div>
            ) : (
              <p className="text-text-secondary">No notes found linking to this client.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
