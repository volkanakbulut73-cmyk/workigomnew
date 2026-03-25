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

async function check() {
  // Get ALL transactions, including ones anon might not see
  const { data: txs, error } = await supabase
    .from('transactions')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(10);

  console.log('Total visible transactions:', txs?.length ?? 0);
  console.log('Error:', error);
  txs?.forEach(tx => {
    console.log(`\n[${tx.id}]`);
    console.log(`  seeker_id: ${tx.seeker_id}`);
    console.log(`  status: ${tx.status}`);
    console.log(`  amount: ${tx.amount}`);
    console.log(`  title: ${tx.listing_title}`);
    console.log(`  created: ${tx.created_at}`);
  });

  // Check if seeker of that transaction has a profile
  if (txs && txs[0]) {
    const seekerId = txs[0].seeker_id;
    const { data: profile, error: pErr } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', seekerId)
      .single();
    
    console.log('\n=== Profile for seeker_id ===');
    if (pErr) console.log('  Error fetching:', pErr.code, pErr.message);
    else console.log('  Profile:', profile ? `${profile.full_name} (id: ${profile.id})` : 'NOT FOUND');
  }
}

check();
