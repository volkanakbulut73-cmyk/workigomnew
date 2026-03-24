import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://nqdnrzcvdifbinbvzqkt.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5xZG5yemN2ZGlmYmluYnZ6cWt0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzIzOTQxMzYsImV4cCI6MjA4Nzk3MDEzNn0.fJhCDfEsKCjlxMWx6l_qimvRlZrnjJL9WeW2gTFupEs';

const supabase = createClient(supabaseUrl, supabaseKey);

async function checkPolicies() {
  const email = `testing_user_${Math.floor(Math.random() * 10000)}@workigom.com`;
  const password = 'testpassword123!';
  
  const { data: authData, error: authError } = await supabase.auth.signUp({ email, password, options: { data: { full_name: 'Test' } } });
  if (authError) return console.error(authError);
  
  const token = authData.session?.access_token;
  console.log("Token exists?", !!token);

  // Instead of guessing RLS, let's just insert with different statuses
  // Maybe 'status' needs to be 'waiting-supporter' and there's a constraint?
  const { data, error } = await supabase
    .from('transactions')
    .insert({
      seeker_id: authData.user.id,
      amount: 150,
      listing_title: 'Test',
      status: 'waiting-supporter'
    })
    .select()
    .single();

  console.log(error || data);
}

checkPolicies();
