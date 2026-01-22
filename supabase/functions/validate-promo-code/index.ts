// supabase/functions/validate-promo-code/index.ts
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

    const { code, event_id, original_price } = await req.json()
    const authHeader = req.headers.get('Authorization')

    if (!authHeader) {
      return new Response(
        JSON.stringify({ error: 'Authorization header required' }),
        { status: 401, headers: corsHeaders }
      )
    }

    // Verify user
    const token = authHeader.replace('Bearer ', '')
    const { data: { user }, error: userError } = await supabase.auth.getUser(token)

    if (userError || !user) {
      return new Response(
        JSON.stringify({ error: 'Invalid token' }),
        { status: 401, headers: corsHeaders }
      )
    }

    // Get profile ID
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

    // Validate inputs
    if (!code || !event_id || !original_price) {
      return new Response(
        JSON.stringify({ error: 'Missing required fields: code, event_id, original_price' }),
        { status: 400, headers: corsHeaders }
      )
    }

    // Call the database function to validate and use promo code
    const { data, error } = await supabase
      .rpc('validate_and_use_promo_code', {
        p_code: code,
        p_user_id: profile.id,
        p_event_id: event_id,
        p_original_price: original_price
      })

    if (error) {
      console.error('RPC error:', error)
      return new Response(
        JSON.stringify({ error: 'Failed to validate promo code' }),
        { status: 400, headers: corsHeaders }
      )
    }

    // Return result
    const result = data[0]

    if (!result.valid) {
      return new Response(
        JSON.stringify({
          valid: false,
          message: result.message
        }),
        { status: 400, headers: corsHeaders }
      )
    }

    return new Response(
      JSON.stringify({
        valid: true,
        discount_amount: result.discount_amount,
        final_price: result.final_price,
        message: result.message,
        promo_code_id: result.promo_code_id
      }),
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
