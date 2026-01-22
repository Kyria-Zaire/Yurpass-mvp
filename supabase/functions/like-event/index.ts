// supabase/functions/like-event/index.ts
import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from "https://esm.sh/@supabase/supabase-js@2"

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  // Handle CORS
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    const supabase = createClient(supabaseUrl, supabaseServiceKey)

    const { event_id } = await req.json()
    const authHeader = req.headers.get('Authorization')
    
    if (!authHeader) {
      return new Response(
        JSON.stringify({ error: 'Authorization header required' }), 
        { status: 401, headers: corsHeaders }
      )
    }

    // Vérifier l'utilisateur
    const token = authHeader.replace('Bearer ', '')
    const { data: { user }, error: userError } = await supabase.auth.getUser(token)
    
    if (userError || !user) {
      return new Response(
        JSON.stringify({ error: 'Invalid token' }), 
        { status: 401, headers: corsHeaders }
      )
    }

    // Récupérer l'ID du profil (pas l'auth user_id)
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('id')
      .eq('user_id', user.id)
      .single()

    if (profileError || !profile) {
      return new Response(
        JSON.stringify({ error: 'Profile not found' }), 
        { status: 404, headers: corsHeaders }
      )
    }

    // Enregistrer l'intérêt
    const { error: interestError } = await supabase
      .from('event_interests')
      .upsert({
        user_id: profile.id, // Utiliser profile.id, pas user.id
        event_id,
        interest_type: 'interested'
      }, { 
        onConflict: 'user_id,event_id' 
      })

    if (interestError) {
      console.error('Interest error:', interestError)
      return new Response(
        JSON.stringify({ error: 'Failed to record interest' }), 
        { status: 400, headers: corsHeaders }
      )
    }

    // Optionnel: Incrémenter un compteur, envoyer notification, etc.
    
    return new Response(
      JSON.stringify({ success: true, message: 'Interest recorded' }), 
      { status: 200, headers: corsHeaders }
    )

  } catch (error: any) {
    console.error('Function error:', error)
    return new Response(
      JSON.stringify({ error: error.message || 'Internal server error' }), 
      { status: 500, headers: corsHeaders }
    )
  }
})