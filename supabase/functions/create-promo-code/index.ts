// supabase/functions/create-promo-code/index.ts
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

    const {
      code,
      discount_type,
      discount_value,
      max_uses,
      valid_from,
      valid_until
    } = await req.json()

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

    // Get profile and verify it's a model
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('id, role')
      .eq('user_id', user.id)
      .single()

    if (profileError || !profile) {
      return new Response(
        JSON.stringify({ error: 'Profile not found' }),
        { status: 404, headers: corsHeaders }
      )
    }

    if (profile.role !== 'model') {
      return new Response(
        JSON.stringify({ error: 'Only models can create promo codes' }),
        { status: 403, headers: corsHeaders }
      )
    }

    // Validate inputs
    if (!code || !discount_type || !discount_value) {
      return new Response(
        JSON.stringify({ error: 'Missing required fields: code, discount_type, discount_value' }),
        { status: 400, headers: corsHeaders }
      )
    }

    // Validate discount values
    if (discount_type === 'percentage' && (discount_value <= 0 || discount_value > 100)) {
      return new Response(
        JSON.stringify({ error: 'Percentage discount must be between 1 and 100' }),
        { status: 400, headers: corsHeaders }
      )
    }

    if (discount_type === 'fixed' && discount_value <= 0) {
      return new Response(
        JSON.stringify({ error: 'Fixed discount must be greater than 0' }),
        { status: 400, headers: corsHeaders }
      )
    }

    // Create promo code
    const { data: promoCode, error: createError } = await supabase
      .from('promo_codes')
      .insert({
        code: code.toUpperCase(),
        model_id: profile.id,
        discount_type,
        discount_value,
        max_uses,
        valid_from: valid_from || new Date().toISOString(),
        valid_until,
        active: true
      })
      .select()
      .single()

    if (createError) {
      console.error('Create error:', createError)

      // Check if code already exists
      if (createError.code === '23505') {
        return new Response(
          JSON.stringify({ error: 'Ce code promo existe déjà' }),
          { status: 400, headers: corsHeaders }
        )
      }

      return new Response(
        JSON.stringify({ error: 'Failed to create promo code' }),
        { status: 400, headers: corsHeaders }
      )
    }

    return new Response(
      JSON.stringify({
        success: true,
        promo_code: promoCode,
        message: 'Code promo créé avec succès!'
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
