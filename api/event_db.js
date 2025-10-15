/**
 * Database Module for Charity Events
 * PROG2002 Assessment 3
 * 
 * This module handles all database operations using MySQL2 with promises.
 */

require('dotenv').config();
const mysql = require('mysql2/promise');

// Database connection configuration
// Supports both local development (Docker) and production (cPanel)
const isProduction = process.env.NODE_ENV === 'production';

const dbConfig = {
    host: isProduction ? 'localhost' : (process.env.DB_HOST || 'mysql'),
    user: isProduction ? 'qmeng15_charity_user' : (process.env.DB_USER || 'charity_user'),
    password: isProduction ? 'qmeng15_charity_pass' : (process.env.DB_PASSWORD || 'charity_password'),
    database: isProduction ? 'qmeng15_charity_events' : (process.env.DB_NAME || 'charity_events'),
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
};

// Create connection pool
const pool = mysql.createPool(dbConfig);

// Test database connection
pool.getConnection()
    .then(connection => {
        console.log('Database connected successfully');
        connection.release();
    })
    .catch(err => {
        console.error('Database connection failed:', err.message);
    });

// ==================== CATEGORY FUNCTIONS ====================

/**
 * Get all categories
 * @returns {Promise<Array>} Array of category objects
 */
async function getAllCategories() {
    const [rows] = await pool.query(
        'SELECT * FROM categories ORDER BY category_name'
    );
    return rows;
}

/**
 * Get category by ID
 * @param {number} categoryId - Category ID
 * @returns {Promise<Object|null>} Category object or null
 */
async function getCategoryById(categoryId) {
    const [rows] = await pool.query(
        'SELECT * FROM categories WHERE category_id = ?',
        [categoryId]
    );
    return rows[0] || null;
}

// ==================== EVENT FUNCTIONS ====================

/**
 * Get all events with optional filtering and sorting
 * @param {Object} options - Filter and sort options
 * @returns {Promise<Array>} Array of event objects
 */
async function getAllEvents(options = {}) {
    let query = `
        SELECT e.*, c.category_name,
               COUNT(r.registration_id) as registration_count,
               COALESCE(SUM(r.tickets_purchased), 0) as total_tickets_sold
        FROM events e
        LEFT JOIN categories c ON e.category_id = c.category_id
        LEFT JOIN registrations r ON e.event_id = r.event_id
    `;

    const conditions = [];
    const params = [];

    // Filter by category
    if (options.category) {
        conditions.push('e.category_id = ?');
        params.push(options.category);
    }

    // Filter by status
    if (options.status) {
        conditions.push('e.status = ?');
        params.push(options.status);
    }

    // Search in event name and description
    if (options.search) {
        conditions.push('(e.event_name LIKE ? OR e.description LIKE ?)');
        const searchTerm = `%${options.search}%`;
        params.push(searchTerm, searchTerm);
    }

    // Add WHERE clause if conditions exist
    if (conditions.length > 0) {
        query += ' WHERE ' + conditions.join(' AND ');
    }

    // Add GROUP BY
    query += ' GROUP BY e.event_id, e.event_name, e.description, e.event_date, e.location, e.category_id, e.ticket_price, e.available_tickets, e.image_url, e.status, e.created_at, e.updated_at, c.category_name';

    // Add sorting
    const validSortFields = ['event_date', 'event_name', 'ticket_price', 'created_at'];
    const sortField = validSortFields.includes(options.sort) ? options.sort : 'event_date';
    query += ` ORDER BY e.${sortField}`;

    const [rows] = await pool.query(query, params);
    return rows;
}

/**
 * Get event by ID
 * @param {number} eventId - Event ID
 * @returns {Promise<Object|null>} Event object or null
 */
async function getEventById(eventId) {
    const [rows] = await pool.query(`
        SELECT e.*, c.category_name,
               COUNT(r.registration_id) as registration_count,
               COALESCE(SUM(r.tickets_purchased), 0) as total_tickets_sold
        FROM events e
        LEFT JOIN categories c ON e.category_id = c.category_id
        LEFT JOIN registrations r ON e.event_id = r.event_id
        WHERE e.event_id = ?
        GROUP BY e.event_id, e.event_name, e.description, e.event_date, e.location, e.category_id, e.ticket_price, e.available_tickets, e.image_url, e.status, e.created_at, e.updated_at, c.category_name
    `, [eventId]);
    return rows[0] || null;
}

/**
 * Create a new event
 * @param {Object} eventData - Event data
 * @returns {Promise<Object>} Insert result
 */
async function createEvent(eventData) {
    const { event_name, description, event_date, location, category_id,
        ticket_price, available_tickets, image_url, status } = eventData;

    const [result] = await pool.query(`
        INSERT INTO events (event_name, description, event_date, location, category_id, 
                           ticket_price, available_tickets, image_url, status)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [event_name, description, event_date, location, category_id,
        ticket_price, available_tickets, image_url, status]);

    return result;
}

/**
 * Update an event
 * @param {number} eventId - Event ID
 * @param {Object} eventData - Event data
 * @returns {Promise<Object>} Update result
 */
async function updateEvent(eventId, eventData) {
    const { event_name, description, event_date, location, category_id,
        ticket_price, available_tickets, image_url, status } = eventData;

    const [result] = await pool.query(`
        UPDATE events 
        SET event_name = ?, description = ?, event_date = ?, location = ?, 
            category_id = ?, ticket_price = ?, available_tickets = ?, 
            image_url = ?, status = ?
        WHERE event_id = ?
    `, [event_name, description, event_date, location, category_id,
        ticket_price, available_tickets, image_url, status, eventId]);

    return result;
}

/**
 * Delete an event
 * @param {number} eventId - Event ID
 * @returns {Promise<Object>} Delete result
 */
async function deleteEvent(eventId) {
    const [result] = await pool.query(
        'DELETE FROM events WHERE event_id = ?',
        [eventId]
    );
    return result;
}

// ==================== REGISTRATION FUNCTIONS ====================

/**
 * Get all registrations
 * @returns {Promise<Array>} Array of registration objects
 */
async function getAllRegistrations() {
    const [rows] = await pool.query(`
        SELECT r.*, e.event_name, e.event_date
        FROM registrations r
        JOIN events e ON r.event_id = e.event_id
        ORDER BY r.registration_date DESC
    `);
    return rows;
}

/**
 * Get registrations by event ID
 * @param {number} eventId - Event ID
 * @returns {Promise<Array>} Array of registration objects
 */
async function getRegistrationsByEventId(eventId) {
    const [rows] = await pool.query(`
        SELECT * FROM registrations
        WHERE event_id = ?
        ORDER BY registration_date DESC
    `, [eventId]);
    return rows;
}

/**
 * Create a new registration
 * @param {Object} registrationData - Registration data
 * @returns {Promise<Object>} Insert result
 */
async function createRegistration(registrationData) {
    const { event_id, user_name, user_email, phone_number, tickets_purchased } = registrationData;

    const [result] = await pool.query(`
        INSERT INTO registrations (event_id, user_name, user_email, phone_number, tickets_purchased)
        VALUES (?, ?, ?, ?, ?)
    `, [event_id, user_name, user_email, phone_number, tickets_purchased]);

    return result;
}

/**
 * Get registration count for an event
 * @param {number} eventId - Event ID
 * @returns {Promise<number>} Registration count
 */
async function getRegistrationCount(eventId) {
    const [rows] = await pool.query(
        'SELECT COUNT(*) as count FROM registrations WHERE event_id = ?',
        [eventId]
    );
    return rows[0].count;
}

// Export all functions
module.exports = {
    // Category functions
    getAllCategories,
    getCategoryById,

    // Event functions
    getAllEvents,
    getEventById,
    createEvent,
    updateEvent,
    deleteEvent,

    // Registration functions
    getAllRegistrations,
    getRegistrationsByEventId,
    createRegistration,
    getRegistrationCount
};

