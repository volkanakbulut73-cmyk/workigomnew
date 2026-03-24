import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://nqdnrzcvdifbinbvzqkt.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5xZG5yemN2ZGlmYmluYnZ6cWt0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzIzOTQxMzYsImV4cCI6MjA4Nzk3MDEzNn0.fJhCDfEsKCjlxMWx6l_qimvRlZrnjJL9WeW2gTFupEs';

const supabase = createClient(supabaseUrl, supabaseKey);

async function checkPending() {
  const { data, error } = await supabase
    .from('transactions')
    .select(`*, profiles!transactions_seeker_id_fkey(full_name, rating, avatar_url)`)
    .eq('status', 'waiting-supporter')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching pending:**', error);
  } else {
    console.log('Total pending:', data.length);
    const mytx = data.find(t => t.id === '34a3a77c-817f-45f6-a3f2-df5fc103b62b');
    console.log('My specific transaction is included:', !!mytx);
    if(mytx) {
        console.log('It has profiles mapping:', mytx.profiles);
    }
  }
}

checkPending();
