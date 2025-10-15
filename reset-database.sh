#!/bin/bash

# Reset Database to Initial State
# This script removes all test data and resets the database

echo "========================================="
echo "Resetting Database to Initial State"
echo "========================================="
echo ""

echo "Stopping containers..."
docker compose down

echo ""
echo "Removing MySQL data..."
sudo rm -rf mysql_data/*

echo ""
echo "Starting containers..."
docker compose up -d

echo ""
echo "Waiting for MySQL initialization (20 seconds)..."
sleep 20

echo ""
echo "Verifying database..."
curl -s http://localhost:3000/api/health

echo ""
echo ""
echo "========================================="
echo "Database Reset Complete!"
echo "========================================="
echo ""
echo "Initial data loaded:"
echo "- 8 categories"
echo "- 10 events"
echo "- 15 registrations"
echo ""
echo "Access the application:"
echo "- Client: http://localhost"
echo "- Admin: http://localhost:8080"
echo "- API: http://localhost:3000/api"
echo ""

