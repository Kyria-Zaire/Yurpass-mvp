#!/bin/bash

# ================================================
# Yurpass - Supabase Deployment Script
# ================================================

set -e  # Exit on error

echo "🚀 Starting Yurpass Backend Deployment"
echo "========================================"

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Check if supabase CLI is installed
if ! command -v supabase &> /dev/null; then
    echo -e "${RED}❌ Supabase CLI is not installed${NC}"
    echo "Install it with: npm install -g supabase"
    exit 1
fi

echo -e "${GREEN}✅ Supabase CLI found${NC}"

# Check if project is linked
if [ ! -f ".supabase/config.toml" ]; then
    echo -e "${RED}❌ Project not linked to Supabase${NC}"
    echo "Run: supabase link --project-ref <your-project-ref>"
    exit 1
fi

echo -e "${GREEN}✅ Project is linked${NC}"

# Apply database migrations
echo ""
echo -e "${BLUE}📊 Applying database migrations...${NC}"
supabase db push

if [ $? -eq 0 ]; then
    echo -e "${GREEN}✅ Migrations applied successfully${NC}"
else
    echo -e "${RED}❌ Migration failed${NC}"
    exit 1
fi

# Deploy Edge Functions
echo ""
echo -e "${BLUE}⚡ Deploying Edge Functions...${NC}"

# Deploy like-event
echo "  → Deploying like-event..."
supabase functions deploy like-event --no-verify-jwt

# Deploy validate-promo-code
echo "  → Deploying validate-promo-code..."
supabase functions deploy validate-promo-code --no-verify-jwt

# Deploy create-promo-code
echo "  → Deploying create-promo-code..."
supabase functions deploy create-promo-code --no-verify-jwt

if [ $? -eq 0 ]; then
    echo -e "${GREEN}✅ All Edge Functions deployed successfully${NC}"
else
    echo -e "${RED}❌ Edge Function deployment failed${NC}"
    exit 1
fi

echo ""
echo -e "${GREEN}🎉 Deployment completed successfully!${NC}"
echo "========================================"
echo ""
echo "📝 Next steps:"
echo "  1. Test your Edge Functions"
echo "  2. Create test data in Supabase dashboard"
echo "  3. Update your frontend .env with the correct keys"
echo ""
