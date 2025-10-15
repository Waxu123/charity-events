/**
 * Charity Events Platform - API Server
 * PROG2002 Assessment 3
 *
 * RESTful API for charity event management system
 * Provides endpoints for events, categories, and user registrations
 */

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const eventDatabase = require('./event_db');

const server = express();
const SERVER_PORT = process.env.PORT || 3000;

// Configure middleware stack
server.use(cors());
server.use(express.json());
server.use(express.urlencoded({ extended: true }));

// Custom logging middleware for request tracking
server.use((request, response, next) => {
    const timestamp = new Date().toISOString();
    console.log(`[${timestamp}] ${request.method} ${request.path}`);
    next();
});

// ==================== CATEGORY API ROUTES ====================

/**
 * Endpoint: GET /api/categories
 * Purpose: Fetch all event categories from database
 * Returns: JSON array of category objects
 */
server.get('/api/categories', async (request, response) => {
    try {
        const categoryList = await eventDatabase.getAllCategories();
        response.json(categoryList);
    } catch (err) {
        console.error('Category fetch error:', err);
        response.status(500).json({ error: 'Unable to retrieve categories' });
    }
});

/**
 * Endpoint: GET /api/categories/:id
 * Purpose: Fetch single category by ID
 * Params: id - category identifier
 * Returns: JSON category object or 404 error
 */
server.get('/api/categories/:id', async (request, response) => {
    try {
        const categoryId = request.params.id;
        const categoryData = await eventDatabase.getCategoryById(categoryId);

        if (!categoryData) {
            return response.status(404).json({ error: 'Category not found' });
        }

        response.json(categoryData);
    } catch (err) {
        console.error('Category retrieval error:', err);
        response.status(500).json({ error: 'Unable to fetch category details' });
    }
});

// ==================== EVENT API ROUTES ====================

/**
 * Endpoint: GET /api/events
 * Purpose: Retrieve events with optional filters and sorting
 * Query params:
 *   - category: Filter by category ID
 *   - search: Search term for name/description
 *   - sort: Sort by field (event_date, event_name, ticket_price)
 *   - status: Filter by status (active, past, suspended)
 * Returns: JSON array of event objects
 */
server.get('/api/events', async (request, response) => {
    try {
        const filterOptions = {
            category: request.query.category,
            search: request.query.search,
            sort: request.query.sort,
            status: request.query.status
        };

        const eventList = await eventDatabase.getAllEvents(filterOptions);
        response.json(eventList);
    } catch (err) {
        console.error('Events fetch error:', err);
        response.status(500).json({ error: 'Unable to retrieve events' });
    }
});

/**
 * GET /api/events/:id
 * Retrieve a specific event by ID with its registrations
 */
server.get('/api/events/:id', async (request, response) => {
    try {
        const event = await eventDatabase.getEventById(request.params.id);
        if (!event) {
            return response.status(404).json({ error: 'Event not found' });
        }

        // Get registrations for this event
        const registrations = await eventDatabase.getRegistrationsByEventId(request.params.id);
        event.registrations = registrations;

        response.json(event);
    } catch (err) {
        console.error('Error fetching event:', err);
        response.status(500).json({ error: 'Failed to fetch event' });
    }
});

/**
 * POST /api/events
 * Create a new event
 * Required fields: event_name, description, event_date, location, category_id
 */
server.post('/api/events', async (request, response) => {
    try {
        const { event_name, description, event_date, location, category_id,
            ticket_price, available_tickets, image_url, status } = request.body;

        // Validation
        if (!event_name || !description || !event_date || !location || !category_id) {
            return response.status(400).json({
                error: 'Missing required fields: event_name, description, event_date, location, category_id'
            });
        }

        const eventData = {
            event_name,
            description,
            event_date,
            location,
            category_id,
            ticket_price: ticket_price || 0,
            available_tickets: available_tickets || 0,
            image_url: image_url || null,
            status: status || 'active'
        };

        const result = await eventDatabase.createEvent(eventData);
        response.status(201).json({
            message: 'Event created successfully',
            event_id: result.insertId
        });
    } catch (err) {
        console.error('Error creating event:', err);
        response.status(500).json({ error: 'Failed to create event' });
    }
});

/**
 * PUT /api/events/:id
 * Update an existing event
 */
server.put('/api/events/:id', async (request, response) => {
    try {
        const eventId = request.params.id;
        const { event_name, description, event_date, location, category_id,
            ticket_price, available_tickets, image_url, status } = request.body;

        // Check if event exists
        const existingEvent = await eventDatabase.getEventById(eventId);
        if (!existingEvent) {
            return response.status(404).json({ error: 'Event not found' });
        }

        // Validation
        if (!event_name || !description || !event_date || !location || !category_id) {
            return response.status(400).json({
                error: 'Missing required fields: event_name, description, event_date, location, category_id'
            });
        }

        const eventData = {
            event_name,
            description,
            event_date,
            location,
            category_id,
            ticket_price: ticket_price || 0,
            available_tickets: available_tickets || 0,
            image_url: image_url || null,
            status: status || 'active'
        };

        await eventDatabase.updateEvent(eventId, eventData);
        response.json({ message: 'Event updated successfully' });
    } catch (err) {
        console.error('Error updating event:', err);
        response.status(500).json({ error: 'Failed to update event' });
    }
});

/**
 * DELETE /api/events/:id
 * Delete an event (only if no registrations exist)
 */
server.delete('/api/events/:id', async (request, response) => {
    try {
        const eventId = request.params.id;

        // Check if event exists
        const event = await eventDatabase.getEventById(eventId);
        if (!event) {
            return response.status(404).json({ error: 'Event not found' });
        }

        // Check if event has registrations
        const registrations = await eventDatabase.getRegistrationsByEventId(eventId);
        if (registrations.length > 0) {
            return response.status(400).json({
                error: 'Cannot delete event with existing registrations',
                registrations_count: registrations.length
            });
        }

        await eventDatabase.deleteEvent(eventId);
        response.json({ message: 'Event deleted successfully' });
    } catch (err) {
        console.error('Error deleting event:', err);
        response.status(500).json({ error: 'Failed to delete event' });
    }
});

// ==================== REGISTRATION ENDPOINTS ====================

/**
 * GET /api/registrations
 * Retrieve all registrations
 */
server.get('/api/registrations', async (request, response) => {
    try {
        const registrations = await eventDatabase.getAllRegistrations();
        response.json(registrations);
    } catch (err) {
        console.error('Error fetching registrations:', err);
        response.status(500).json({ error: 'Failed to fetch registrations' });
    }
});

/**
 * GET /api/registrations/event/:eventId
 * Retrieve registrations for a specific event
 */
server.get('/api/registrations/event/:eventId', async (request, response) => {
    try {
        const registrations = await eventDatabase.getRegistrationsByEventId(request.params.eventId);
        response.json(registrations);
    } catch (err) {
        console.error('Error fetching registrations:', err);
        response.status(500).json({ error: 'Failed to fetch registrations' });
    }
});

/**
 * POST /api/registrations
 * Create a new registration
 * Required fields: event_id, user_name, user_email, tickets_purchased
 */
server.post('/api/registrations', async (request, response) => {
    try {
        const { event_id, user_name, user_email, phone_number, tickets_purchased } = request.body;

        // Validation
        if (!event_id || !user_name || !user_email || !tickets_purchased) {
            return response.status(400).json({
                error: 'Missing required fields: event_id, user_name, user_email, tickets_purchased'
            });
        }

        // Validate email format
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(user_email)) {
            return response.status(400).json({ error: 'Invalid email format' });
        }

        // Validate tickets_purchased
        if (tickets_purchased < 1) {
            return response.status(400).json({ error: 'Tickets purchased must be at least 1' });
        }

        // Check if event exists
        const event = await eventDatabase.getEventById(event_id);
        if (!event) {
            return response.status(404).json({ error: 'Event not found' });
        }

        const registrationData = {
            event_id,
            user_name,
            user_email,
            phone_number: phone_number || null,
            tickets_purchased
        };

        const result = await eventDatabase.createRegistration(registrationData);
        response.status(201).json({
            message: 'Registration created successfully',
            registration_id: result.insertId
        });
    } catch (err) {
        console.error('Error creating registration:', err);
        if (err.code === 'ER_DUP_ENTRY') {
            return response.status(400).json({
                error: 'You have already registered for this event'
            });
        }
        response.status(500).json({ error: 'Failed to create registration' });
    }
});

// ==================== HEALTH CHECK ====================

/**
 * GET /api/health
 * Health check endpoint
 */
server.get('/api/health', (request, response) => {
    response.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// ==================== ERROR HANDLING ====================

// 404 handler
server.use((request, response) => {
    response.status(404).json({ error: 'Endpoint not found' });
});

// Global error handler
server.use((err, request, response, next) => {
    console.error('Unhandled error:', err);
    response.status(500).json({ error: 'Internal server error' });
});

// ==================== SERVER START ====================

server.listen(SERVER_PORT, () => {
    console.log(`Charity Events API server running on port ${SERVER_PORT}`);
    console.log(`Health check: http://localhost:${SERVER_PORT}/api/health`);
});

