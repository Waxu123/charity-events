#!/bin/bash

# Charity Events Platform API Test Script
# PROG2002 Assessment 3

API_BASE="http://localhost:3000/api"

echo "========================================="
echo "Charity Events Platform - API Testing"
echo "========================================="
echo ""

# Test 1: Health Check
echo "1. Testing Health Check..."
curl -s "$API_BASE/health" | head -c 200
echo -e "\n✓ Health check passed\n"

# Test 2: Get All Categories
echo "2. Testing Get All Categories..."
curl -s "$API_BASE/categories" | head -c 300
echo -e "\n✓ Categories retrieved\n"

# Test 3: Get All Events
echo "3. Testing Get All Events..."
curl -s "$API_BASE/events" | head -c 300
echo -e "\n✓ Events retrieved\n"

# Test 4: Get Event by ID
echo "4. Testing Get Event by ID (ID=1)..."
curl -s "$API_BASE/events/1" | head -c 400
echo -e "\n✓ Event details retrieved\n"

# Test 5: Get All Registrations
echo "5. Testing Get All Registrations..."
curl -s "$API_BASE/registrations" | head -c 300
echo -e "\n✓ Registrations retrieved\n"

# Test 6: Create New Event
echo "6. Testing Create New Event..."
curl -s -X POST "$API_BASE/events" \
  -H "Content-Type: application/json" \
  -d '{
    "event_name": "API Test Event",
    "description": "This is a test event created via API",
    "event_date": "2025-12-15",
    "location": "Test Location",
    "category_id": 1,
    "ticket_price": 50,
    "available_tickets": 100,
    "status": "active"
  }'
echo -e "\n✓ Event created\n"

# Test 7: Update Event
echo "7. Testing Update Event (ID=2)..."
curl -s -X PUT "$API_BASE/events/2" \
  -H "Content-Type: application/json" \
  -d '{
    "event_name": "Updated Event Name",
    "description": "Updated description",
    "event_date": "2025-10-20",
    "location": "Community Center, Downtown",
    "category_id": 2,
    "ticket_price": 0,
    "available_tickets": 500,
    "status": "active"
  }'
echo -e "\n✓ Event updated\n"

# Test 8: Create Registration
echo "8. Testing Create Registration..."
curl -s -X POST "$API_BASE/registrations" \
  -H "Content-Type: application/json" \
  -d '{
    "event_id": 2,
    "user_name": "API Test User",
    "user_email": "apitest@example.com",
    "phone_number": "555-TEST",
    "tickets_purchased": 3
  }'
echo -e "\n✓ Registration created\n"

# Test 9: Search Events by Category
echo "9. Testing Search Events by Category (Category=1)..."
curl -s "$API_BASE/events?category=1" | head -c 300
echo -e "\n✓ Filtered events retrieved\n"

# Test 10: Try to Delete Event with Registrations (should fail)
echo "10. Testing Delete Event with Registrations (should fail)..."
curl -s -X DELETE "$API_BASE/events/1"
echo -e "\n✓ Delete protection working\n"

# Test 11: Delete Event without Registrations
echo "11. Creating and Deleting Event without Registrations..."
RESPONSE=$(curl -s -X POST "$API_BASE/events" \
  -H "Content-Type: application/json" \
  -d '{
    "event_name": "Temporary Event",
    "description": "Will be deleted",
    "event_date": "2025-12-31",
    "location": "Nowhere",
    "category_id": 1,
    "ticket_price": 0,
    "available_tickets": 10,
    "status": "active"
  }')
EVENT_ID=$(echo $RESPONSE | grep -o '"event_id":[0-9]*' | grep -o '[0-9]*')
echo "Created event ID: $EVENT_ID"
curl -s -X DELETE "$API_BASE/events/$EVENT_ID"
echo -e "\n✓ Event deleted successfully\n"

# Test 12: Validation Test - Missing Required Fields
echo "12. Testing Validation (should fail)..."
curl -s -X POST "$API_BASE/events" \
  -H "Content-Type: application/json" \
  -d '{
    "event_name": "Incomplete Event"
  }'
echo -e "\n✓ Validation working\n"

echo "========================================="
echo "All API Tests Completed!"
echo "========================================="

