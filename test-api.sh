#!/bin/bash

# Park Master API Test Suite
# Execute via: bash test-api.sh

BASE_URL="http://localhost:3000/api"

# Colors
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m'

# Test counter
TOTAL=0
PASSED=0

test_endpoint() {
  local method=$1
  local endpoint=$2
  local data=$3
  local expected_status=$4
  local token=$5

  TOTAL=$((TOTAL + 1))
  
  echo -e "${YELLOW}Test #$TOTAL: $method $endpoint${NC}"
  
  if [ -z "$token" ]; then
    response=$(curl -s -w "\n%{http_code}" -X "$method" \
      -H "Content-Type: application/json" \
      -d "$data" \
      "$BASE_URL$endpoint")
  else
    response=$(curl -s -w "\n%{http_code}" -X "$method" \
      -H "Content-Type: application/json" \
      -H "Authorization: Bearer $token" \
      -d "$data" \
      "$BASE_URL$endpoint")
  fi
  
  status_code=$(echo "$response" | tail -n1)
  body=$(echo "$response" | sed '$d')
  
  if [ "$status_code" == "$expected_status" ]; then
    echo -e "${GREEN}✓ PASSED${NC} (Status: $status_code)"
    PASSED=$((PASSED + 1))
  else
    echo -e "${RED}✗ FAILED${NC} (Expected: $expected_status, Got: $status_code)"
    echo "Response: $body"
  fi
  
  echo ""
}

echo "🧪 Park Master API Test Suite"
echo "=============================="
echo ""

# 1. Health Check
echo -e "${YELLOW}=== Health Check ===${NC}"
test_endpoint "GET" "/auth/../health" "" "200"

# 2. Register User
echo -e "${YELLOW}=== User Registration ===${NC}"
test_endpoint "POST" "/auth/register" \
  '{
    "email": "test@example.com",
    "password": "senha123",
    "firstName": "Test",
    "lastName": "User"
  }' \
  "201"

# Get token from registration
register_response=$(curl -s -X POST \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test2@example.com",
    "password": "senha123",
    "firstName": "Test2",
    "lastName": "User2"
  }' \
  "$BASE_URL/auth/register")

TOKEN=$(echo $register_response | grep -o '"token":"[^"]*' | cut -d'"' -f4)
echo "Token obtained: $TOKEN"
echo ""

# 3. Login
echo -e "${YELLOW}=== User Login ===${NC}"
test_endpoint "POST" "/auth/login" \
  '{
    "email": "test@example.com",
    "password": "senha123"
  }' \
  "200"

# 4. Create Tenant
echo -e "${YELLOW}=== Tenant Management ===${NC}"
tenant_response=$(curl -s -X POST \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "name": "Estacionamento Teste",
    "slug": "estacionamento-teste"
  }' \
  "$BASE_URL/auth/tenants")

TENANT_ID=$(echo $tenant_response | grep -o '"id":"[^"]*' | head -1 | cut -d'"' -f4)
echo "Tenant created: $TENANT_ID"
echo ""

# 5. Get Tenants
test_endpoint "GET" "/auth/tenants" "" "200" "$TOKEN"

# 6. Get Tenant by ID
test_endpoint "GET" "/auth/tenants/$TENANT_ID" "" "200" "$TOKEN"

# 7. Update Tenant
echo -e "${YELLOW}=== Update Tenant ===${NC}"
test_endpoint "PUT" "/auth/tenants/$TENANT_ID" \
  '{
    "name": "Estacionamento Centro SP",
    "description": "Estacionamento no centro de São Paulo"
  }' \
  "200" "$TOKEN"

# 8. Create Payment (Stripe)
echo -e "${YELLOW}=== Payment Processing ===${NC}"
payment_response=$(curl -s -X POST \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "tenantId": "'$TENANT_ID'",
    "amount": 199.00,
    "paymentMethod": "stripe",
    "planId": "starter"
  }' \
  "$BASE_URL/payments/payments")

PAYMENT_ID=$(echo $payment_response | grep -o '"paymentId":"[^"]*' | cut -d'"' -f4)
echo "Payment created: $PAYMENT_ID"
echo ""

# 9. Create Subscription
echo -e "${YELLOW}=== Subscription Management ===${NC}"
subscription_response=$(curl -s -X POST \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "tenantId": "'$TENANT_ID'",
    "planId": "professional"
  }' \
  "$BASE_URL/payments/subscriptions")

SUBSCRIPTION_ID=$(echo $subscription_response | grep -o '"id":"[^"]*' | head -1 | cut -d'"' -f4)
echo "Subscription created: $SUBSCRIPTION_ID"
echo ""

# 10. Get Subscription
test_endpoint "GET" "/payments/subscriptions/$TENANT_ID" "" "200" "$TOKEN"

# 11. Get Payments
test_endpoint "GET" "/payments/payments/$TENANT_ID" "" "200" "$TOKEN"

# 12. Add Feature
echo -e "${YELLOW}=== Feature Management ===${NC}"
feature_response=$(curl -s -X POST \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "tenantId": "'$TENANT_ID'",
    "name": "API Avançada",
    "description": "Acesso à API com rate limit aumentado",
    "limit": 10000
  }' \
  "$BASE_URL/features")

FEATURE_ID=$(echo $feature_response | grep -o '"id":"[^"]*' | head -1 | cut -d'"' -f4)
echo "Feature created: $FEATURE_ID"
echo ""

# 13. Get Features
test_endpoint "GET" "/features/$TENANT_ID" "" "200" "$TOKEN"

# 14. Update Feature
test_endpoint "PUT" "/features/$FEATURE_ID" \
  '{
    "name": "API Premium",
    "usageCount": 5000,
    "limit": 20000
  }' \
  "200" "$TOKEN"

# 15. Generate Invoice
echo -e "${YELLOW}=== Invoice Management ===${NC}"
invoice_response=$(curl -s -X POST \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "tenantId": "'$TENANT_ID'",
    "subscriptionId": "'$SUBSCRIPTION_ID'",
    "amount": 499.00
  }' \
  "$BASE_URL/invoices")

INVOICE_ID=$(echo $invoice_response | grep -o '"id":"[^"]*' | head -1 | cut -d'"' -f4)
echo "Invoice created: $INVOICE_ID"
echo ""

# 16. Get Invoices
test_endpoint "GET" "/invoices/$TENANT_ID" "" "200" "$TOKEN"

# 17. Delete Feature
echo -e "${YELLOW}=== Cleanup ===${NC}"
test_endpoint "DELETE" "/features/$FEATURE_ID" "" "200" "$TOKEN"

echo ""
echo "=============================="
echo -e "${YELLOW}Test Results${NC}"
echo "=============================="
echo -e "Total Tests: $TOTAL"
echo -e "${GREEN}Passed: $PASSED${NC}"
echo -e "${RED}Failed: $((TOTAL - PASSED))${NC}"
echo ""

if [ $PASSED -eq $TOTAL ]; then
  echo -e "${GREEN}✓ All tests passed!${NC}"
  exit 0
else
  echo -e "${RED}✗ Some tests failed${NC}"
  exit 1
fi
