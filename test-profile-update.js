import { createClient } from '@supabase/supabase-js';
import * as fs from 'fs';
import * as path from 'path';

const envPath = path.join(process.cwd(), '.env');
const envContent = fs.readFileSync(envPath, 'utf8');
const envVars = {};
envContent.split('\n').forEach(line => {
  const [key, ...vals] = line.split('=');
  if (key) envVars[key.trim()] = vals.join('=').trim().replace(/^["']|["']$/g, '');
});

const supabase = createClient(envVars['VITE_SUPABASE_URL'], envVars['VITE_SUPABASE_ANON_KEY']);

async function testUpdate() {
  // We need a real user ID to test RLS, but since I don't have a session, 
  // I can only test if the SERVICE ROLE (if I had it) or ANON can do it.
  // Actually, I'll just check if the 'profiles' table has an update policy.
  
  console.log('Checking recent profiles...');
  const { data: profiles, error } = await supabase
    .from('profiles')
    .select('*')
    .limit(1);

  if (error) {
    console.error('Error fetching profiles:', error);
    return;
  }

  if (profiles && profiles.length > 0) {
    const profile = profiles[0];
    console.log('Found profile:', profile.full_name, 'ID:', profile.id);
    
    console.log('Attempting to update name (will likely fail if RLS is on and I am anon)...');
    const { data, error: updateError } = await supabase
      .from('profiles')
      .update({ full_name: profile.full_name + ' (Test Update)' })
      .eq('id', profile.id)
      .select();

    if (updateError) {
      console.log('Update failed (as expected for anon):', updateError.message);
    } else {
      console.log('Update SUCCEEDED (Surprising for anon!):', data);
    }
  }
}

testUpdate();
