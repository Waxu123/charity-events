-- Charity Events Database Schema
-- Created for PROG2002 Assessment 3

-- Drop tables if they exist
DROP TABLE IF EXISTS registrations;
DROP TABLE IF EXISTS events;
DROP TABLE IF EXISTS categories;

-- Create categories table
CREATE TABLE categories (
    category_id INT AUTO_INCREMENT PRIMARY KEY,
    category_name VARCHAR(100) NOT NULL UNIQUE,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Create events table
CREATE TABLE events (
    event_id INT AUTO_INCREMENT PRIMARY KEY,
    event_name VARCHAR(200) NOT NULL,
    description TEXT,
    event_date DATE NOT NULL,
    location VARCHAR(200),
    category_id INT,
    ticket_price DECIMAL(10, 2) DEFAULT 0.00,
    available_tickets INT DEFAULT 0,
    image_url VARCHAR(500),
    status ENUM('active', 'past', 'suspended') DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (category_id) REFERENCES categories(category_id) ON DELETE SET NULL,
    INDEX idx_event_date (event_date),
    INDEX idx_category (category_id),
    INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Create registrations table
CREATE TABLE registrations (
    registration_id INT AUTO_INCREMENT PRIMARY KEY,
    event_id INT NOT NULL,
    user_name VARCHAR(100) NOT NULL,
    user_email VARCHAR(150) NOT NULL,
    phone_number VARCHAR(20),
    tickets_purchased INT NOT NULL DEFAULT 1,
    registration_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (event_id) REFERENCES events(event_id) ON DELETE CASCADE,
    INDEX idx_event (event_id),
    INDEX idx_registration_date (registration_date),
    UNIQUE KEY unique_user_event (event_id, user_email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Insert sample categories
INSERT INTO categories (category_name, description) VALUES
('Education', 'Educational programs and scholarships'),
('Healthcare', 'Medical assistance and health awareness'),
('Environment', 'Environmental conservation and sustainability'),
('Children', 'Child welfare and development programs'),
('Elderly Care', 'Support for senior citizens'),
('Animal Welfare', 'Animal rescue and protection'),
('Disaster Relief', 'Emergency response and disaster recovery'),
('Community Development', 'Local community improvement projects');

-- Insert sample events
INSERT INTO events (event_name, description, event_date, location, category_id, ticket_price, available_tickets, image_url, status) VALUES
('Annual Charity Gala 2025', 'Join us for an elegant evening of fundraising for education. Enjoy fine dining, live music, and inspiring stories from scholarship recipients.', '2025-11-15', 'Grand Ballroom, City Hotel', 1, 150.00, 200, 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=800', 'active'),
('Community Health Fair', 'Free health screenings, wellness workshops, and medical consultations. Bringing healthcare to underserved communities.', '2025-10-20', 'Community Center, Downtown', 2, 0.00, 500, 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=800', 'active'),
('Beach Cleanup Drive', 'Help us protect our oceans! Join volunteers in cleaning up local beaches and learning about marine conservation.', '2025-10-25', 'Sunshine Beach', 3, 0.00, 150, 'https://images.unsplash.com/photo-1618477461853-cf6ed80faba5?w=800', 'active'),
('Kids Art Workshop', 'Creative art sessions for underprivileged children. All materials provided. Help nurture young talents!', '2025-11-05', 'Arts Center, Westside', 4, 25.00, 50, 'https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=800', 'active'),
('Senior Citizens Concert', 'A heartwarming musical performance dedicated to our elderly community members. Refreshments included.', '2025-11-10', 'Retirement Village Hall', 5, 20.00, 100, 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=800', 'active'),
('Pet Adoption Day', 'Meet adorable rescue animals looking for forever homes. Adoption counseling and pet care workshops available.', '2025-10-30', 'Animal Shelter, Northside', 6, 0.00, 300, 'https://images.unsplash.com/photo-1450778869180-41d0601e046e?w=800', 'active'),
('Flood Relief Fundraiser', 'Support families affected by recent floods. All proceeds go directly to relief efforts and rebuilding homes.', '2025-10-18', 'City Square', 7, 50.00, 250, 'https://images.unsplash.com/photo-1469571486292-0ba58a3f068b?w=800', 'active'),
('Neighborhood Garden Project', 'Help build a community garden! Learn sustainable farming and contribute to local food security.', '2025-11-20', 'Community Park, Eastside', 8, 15.00, 75, 'https://images.unsplash.com/photo-1464226184884-fa280b87c399?w=800', 'active'),
('Literacy Program Launch', 'Inaugural event for our adult literacy program. Volunteer tutors needed. Light refreshments served.', '2025-11-12', 'Public Library, Main Branch', 1, 0.00, 120, 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?w=800', 'active'),
('Mental Health Awareness Walk', 'Walk together to raise awareness about mental health. Guest speakers and support resources available.', '2025-10-22', 'Riverside Park', 2, 30.00, 400, 'https://images.unsplash.com/photo-1502086223501-7ea6ecd79368?w=800', 'active');

-- Insert sample registrations (at least 10 registrations across different events)
INSERT INTO registrations (event_id, user_name, user_email, phone_number, tickets_purchased, registration_date) VALUES
(1, 'John Smith', 'john.smith@email.com', '555-0101', 2, '2025-10-01 10:30:00'),
(1, 'Emma Wilson', 'emma.wilson@email.com', '555-0102', 1, '2025-10-02 14:20:00'),
(2, 'Michael Brown', 'michael.brown@email.com', '555-0103', 3, '2025-10-03 09:15:00'),
(2, 'Sarah Davis', 'sarah.davis@email.com', '555-0104', 2, '2025-10-04 16:45:00'),
(3, 'James Johnson', 'james.johnson@email.com', '555-0105', 1, '2025-10-05 11:00:00'),
(3, 'Lisa Anderson', 'lisa.anderson@email.com', '555-0106', 4, '2025-10-06 13:30:00'),
(4, 'Robert Taylor', 'robert.taylor@email.com', '555-0107', 2, '2025-10-07 10:00:00'),
(5, 'Jennifer Martinez', 'jennifer.martinez@email.com', '555-0108', 1, '2025-10-08 15:20:00'),
(6, 'David Garcia', 'david.garcia@email.com', '555-0109', 3, '2025-10-09 12:40:00'),
(7, 'Mary Rodriguez', 'mary.rodriguez@email.com', '555-0110', 2, '2025-10-10 14:10:00'),
(1, 'William Lee', 'william.lee@email.com', '555-0111', 1, '2025-10-11 09:30:00'),
(2, 'Patricia White', 'patricia.white@email.com', '555-0112', 2, '2025-10-11 11:45:00'),
(8, 'Christopher Harris', 'chris.harris@email.com', '555-0113', 1, '2025-10-10 16:00:00'),
(9, 'Barbara Clark', 'barbara.clark@email.com', '555-0114', 3, '2025-10-09 10:20:00'),
(10, 'Daniel Lewis', 'daniel.lewis@email.com', '555-0115', 2, '2025-10-08 13:50:00');

-- Create views for common queries
CREATE VIEW event_registration_summary AS
SELECT 
    e.event_id,
    e.event_name,
    e.event_date,
    e.location,
    c.category_name,
    COUNT(r.registration_id) as total_registrations,
    COALESCE(SUM(r.tickets_purchased), 0) as total_tickets_sold,
    e.available_tickets,
    e.ticket_price,
    COALESCE(SUM(r.tickets_purchased * e.ticket_price), 0) as total_revenue
FROM events e
LEFT JOIN categories c ON e.category_id = c.category_id
LEFT JOIN registrations r ON e.event_id = r.event_id
GROUP BY e.event_id, e.event_name, e.event_date, e.location, c.category_name, e.available_tickets, e.ticket_price;

