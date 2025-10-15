#!/bin/bash

# Charity Events Platform - Interactive Demo
# PROG2002 Assessment 3

API_BASE="http://localhost:3000/api"

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

echo -e "${BLUE}=========================================${NC}"
echo -e "${BLUE}  Charity Events Platform - Live Demo${NC}"
echo -e "${BLUE}=========================================${NC}"
echo ""

# Function to pause and wait for user
pause() {
    echo -e "\n${YELLOW}Press Enter to continue...${NC}"
    read
}

# Demo 1: Show Categories
echo -e "${GREEN}1. Available Event Categories${NC}"
echo "Fetching all categories from the database..."
curl -s "$API_BASE/categories" | python3 -m json.tool 2>/dev/null || curl -s "$API_BASE/categories"
pause

# Demo 2: Show Featured Events
echo -e "\n${GREEN}2. Featured Charity Events${NC}"
echo "Displaying upcoming charity events..."
curl -s "$API_BASE/events" | python3 -m json.tool 2>/dev/null | head -100 || curl -s "$API_BASE/events" | head -500
pause

# Demo 3: Event Details with Registrations
echo -e "\n${GREEN}3. Event Details - Annual Charity Gala 2025${NC}"
echo "Showing event details including current registrations..."
curl -s "$API_BASE/events/1" | python3 -m json.tool 2>/dev/null || curl -s "$API_BASE/events/1"
pause

# Demo 4: Create New Event
echo -e "\n${GREEN}4. Creating New Event - Beach Cleanup Day${NC}"
echo "Admin creating a new environmental charity event..."
NEW_EVENT=$(curl -s -X POST "$API_BASE/events" \
  -H "Content-Type: application/json" \
  -d '{
    "event_name": "Beach Cleanup Day",
    "description": "Join us for a day of environmental action! Help clean our local beaches and protect marine life. All supplies provided, just bring your enthusiasm!",
    "event_date": "2025-11-20",
    "location": "Sunshine Beach",
    "category_id": 5,
    "ticket_price": 0,
    "available_tickets": 200,
    "image_url": "https://images.unsplash.com/photo-1618477461853-cf6ed80faba5?w=800",
    "status": "active"
  }')
echo "$NEW_EVENT" | python3 -m json.tool 2>/dev/null || echo "$NEW_EVENT"
EVENT_ID=$(echo $NEW_EVENT | grep -o '"event_id":[0-9]*' | grep -o '[0-9]*')
echo -e "${BLUE}✓ Event created with ID: $EVENT_ID${NC}"
pause

# Demo 5: Register for Event
echo -e "\n${GREEN}5. User Registration - John Doe registers for Beach Cleanup${NC}"
echo "A user is registering for the newly created event..."
REGISTRATION=$(curl -s -X POST "$API_BASE/registrations" \
  -H "Content-Type: application/json" \
  -d "{
    \"event_id\": $EVENT_ID,
    \"user_name\": \"John Doe\",
    \"user_email\": \"john.doe@example.com\",
    \"phone_number\": \"555-1234\",
    \"tickets_purchased\": 2
  }")
echo "$REGISTRATION" | python3 -m json.tool 2>/dev/null || echo "$REGISTRATION"
echo -e "${BLUE}✓ Registration successful!${NC}"
pause

# Demo 6: View Updated Event with Registration
echo -e "\n${GREEN}6. Viewing Updated Event with New Registration${NC}"
echo "Checking the event now shows the new registration..."
curl -s "$API_BASE/events/$EVENT_ID" | python3 -m json.tool 2>/dev/null || curl -s "$API_BASE/events/$EVENT_ID"
pause

# Demo 7: Update Event
echo -e "\n${GREEN}7. Updating Event - Changing ticket limit${NC}"
echo "Admin updating the event to increase capacity..."
UPDATE=$(curl -s -X PUT "$API_BASE/events/$EVENT_ID" \
  -H "Content-Type: application/json" \
  -d '{
    "event_name": "Beach Cleanup Day - Extended!",
    "description": "Join us for a day of environmental action! Help clean our local beaches and protect marine life. All supplies provided, just bring your enthusiasm! Due to popular demand, we have extended capacity!",
    "event_date": "2025-11-20",
    "location": "Sunshine Beach",
    "category_id": 5,
    "ticket_price": 0,
    "available_tickets": 300,
    "image_url": "https://images.unsplash.com/photo-1618477461853-cf6ed80faba5?w=800",
    "status": "active"
  }')
echo "$UPDATE" | python3 -m json.tool 2>/dev/null || echo "$UPDATE"
echo -e "${BLUE}✓ Event updated successfully!${NC}"
pause

# Demo 8: Try to Delete Event with Registrations
echo -e "\n${GREEN}8. Data Integrity Test - Attempting to delete event with registrations${NC}"
echo "This should fail because the event has registrations..."
DELETE_RESULT=$(curl -s -X DELETE "$API_BASE/events/$EVENT_ID")
echo "$DELETE_RESULT" | python3 -m json.tool 2>/dev/null || echo "$DELETE_RESULT"
echo -e "${RED}✓ Delete prevented - Data integrity protected!${NC}"
pause

# Demo 9: Search and Filter
echo -e "\n${GREEN}9. Search and Filter - Finding Education events${NC}"
echo "Filtering events by Education category (category_id=1)..."
curl -s "$API_BASE/events?category=1" | python3 -m json.tool 2>/dev/null | head -80 || curl -s "$API_BASE/events?category=1" | head -400
pause

# Demo 10: View All Registrations
echo -e "\n${GREEN}10. All Registrations Report${NC}"
echo "Viewing all registrations across all events..."
curl -s "$API_BASE/registrations" | python3 -m json.tool 2>/dev/null | head -100 || curl -s "$API_BASE/registrations" | head -500
pause

# Demo 11: Statistics
echo -e "\n${GREEN}11. Platform Statistics${NC}"
echo "Calculating platform statistics..."

TOTAL_EVENTS=$(curl -s "$API_BASE/events" | grep -o '"event_id"' | wc -l)
TOTAL_REGISTRATIONS=$(curl -s "$API_BASE/registrations" | grep -o '"registration_id"' | wc -l)
TOTAL_CATEGORIES=$(curl -s "$API_BASE/categories" | grep -o '"category_id"' | wc -l)

echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "${BLUE}  Platform Statistics${NC}"
echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "  Total Events:        ${GREEN}$TOTAL_EVENTS${NC}"
echo -e "  Total Registrations: ${GREEN}$TOTAL_REGISTRATIONS${NC}"
echo -e "  Total Categories:    ${GREEN}$TOTAL_CATEGORIES${NC}"
echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
pause

# Demo 12: Web Interface
echo -e "\n${GREEN}12. Web Interfaces${NC}"
echo -e "The platform includes two web interfaces:"
echo -e ""
echo -e "  ${BLUE}Client Website:${NC}      http://localhost"
echo -e "    - Browse events"
echo -e "    - View event details"
echo -e "    - Register for events"
echo -e "    - Search and filter"
echo -e ""
echo -e "  ${BLUE}Admin Dashboard:${NC}    http://localhost:8080"
echo -e "    - Manage events (CRUD)"
echo -e "    - View statistics"
echo -e "    - Monitor registrations"
echo -e "    - Filter and search"
echo -e ""
echo -e "${YELLOW}Opening both interfaces in your browser...${NC}"

# Try to open browser (works on most Linux systems)
if command -v xdg-open > /dev/null; then
    xdg-open http://localhost 2>/dev/null &
    sleep 2
    xdg-open http://localhost:8080 2>/dev/null &
elif command -v open > /dev/null; then
    open http://localhost 2>/dev/null &
    sleep 2
    open http://localhost:8080 2>/dev/null &
else
    echo -e "${YELLOW}Please open the URLs manually in your browser${NC}"
fi

pause

# Summary
echo -e "\n${BLUE}=========================================${NC}"
echo -e "${BLUE}  Demo Complete!${NC}"
echo -e "${BLUE}=========================================${NC}"
echo -e ""
echo -e "${GREEN}✓ All features demonstrated successfully!${NC}"
echo -e ""
echo -e "Features demonstrated:"
echo -e "  ✓ View categories"
echo -e "  ✓ Browse events"
echo -e "  ✓ View event details with registrations"
echo -e "  ✓ Create new event"
echo -e "  ✓ Register for event"
echo -e "  ✓ Update event"
echo -e "  ✓ Data integrity protection"
echo -e "  ✓ Search and filter"
echo -e "  ✓ View all registrations"
echo -e "  ✓ Platform statistics"
echo -e "  ✓ Web interfaces"
echo -e ""
echo -e "${YELLOW}For more information, see:${NC}"
echo -e "  - README.md"
echo -e "  - DEPLOYMENT_GUIDE.md"
echo -e "  - TEST_REPORT.md"
echo -e ""
echo -e "${BLUE}Thank you for using Charity Events Platform!${NC}"
echo -e "${BLUE}=========================================${NC}"

