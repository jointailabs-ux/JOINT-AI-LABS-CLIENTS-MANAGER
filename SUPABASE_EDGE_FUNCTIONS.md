# Supabase Edge Functions for Forge CMS

This file contains the logic for secure operations that should not be handled on the client.

## 1. Credential Vault (Encryption/Decryption)
**Path:** `supabase/functions/vault/index.ts`

```typescript
import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from "https://esm.sh/@supabase/supabase-js@2"

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS_HEADERS })

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
      { global: { headers: { Authorization: req.headers.get('Authorization')! } } }
    )

    const { action, payload } = await req.json()
    const { data: { user } } = await supabaseClient.auth.getUser()

    if (!user) throw new Error('Unauthorized')

    // Fetch user profile for role verification
    const { data: profile } = await supabaseClient
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single()

    if (action === 'decrypt') {
      if (profile.role !== 'admin') throw new Error('Insufficient clearance level')
      
      // Decrypt using pgcrypto or external vault service
      const { data, error } = await supabaseClient.rpc('decrypt_credential', {
        encrypted_text: payload.encrypted_password,
        secret_key: Deno.env.get('MASTER_VAULT_KEY')
      })

      return new Response(JSON.stringify({ result: data }), { headers: CORS_HEADERS })
    }

    if (action === 'encrypt') {
      const { data, error } = await supabaseClient.rpc('encrypt_credential', {
        plain_text: payload.password,
        secret_key: Deno.env.get('MASTER_VAULT_KEY')
      })

      return new Response(JSON.stringify({ result: data }), { headers: CORS_HEADERS })
    }

  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), { 
      status: 400, 
      headers: CORS_HEADERS 
    })
  }
})
```

## 2. SQL Helper Functions (Add these to your Supabase SQL Editor)

```sql
-- Encryption helper using pgcrypto
CREATE OR REPLACE FUNCTION encrypt_credential(plain_text text, secret_key text)
RETURNS text AS $$
  SELECT encode(pgp_sym_encrypt(plain_text, secret_key), 'base64');
$$ LANGUAGE sql SECURITY DEFINER;

-- Decryption helper
CREATE OR REPLACE FUNCTION decrypt_credential(encrypted_text text, secret_key text)
RETURNS text AS $$
  SELECT pgp_sym_decrypt(decode(encrypted_text, 'base64'), secret_key);
$$ LANGUAGE sql SECURITY DEFINER;
```

## 3. Deployment Instructions

1. Install Supabase CLI: `npm install -g supabase`
2. Login: `supabase login`
3. Initialize: `supabase init`
4. Link project: `supabase link --project-ref your-project-ref`
5. Set secrets:
   `supabase secrets set MASTER_VAULT_KEY=your-super-secret-key`
6. Deploy functions: `supabase functions deploy vault`
