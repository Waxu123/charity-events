# Charity Events Platform

PROG2002 Assessment 3 - Full Stack Web Application

## Project Overview

A comprehensive charity events management system with client-facing website and admin dashboard. Built with Node.js, Express, MySQL, and Bulma CSS framework.

## Features

### Client Website
- Browse all charity events
- Search and filter events by category
- View detailed event information
- Register for events
- View event registrations

### Admin Dashboard
- Manage events (Create, Read, Update, Delete)
- View statistics and analytics
- Filter events by category and status
- View event registrations
- Data integrity protection (cannot delete events with registrations)

## Technology Stack

- **Backend**: Node.js, Express.js
- **Database**: MySQL 8.0
- **Frontend**: HTML5, JavaScript (Vanilla), Bulma CSS Framework
- **Web Server**: Nginx
- **Containerization**: Docker & Docker Compose

## Project Structure

```
PROG2002/
├── api/                    # Backend API
│   ├── server.js          # Express server
│   ├── event_db.js        # Database module
│   ├── package.json       # Dependencies
│   └── Dockerfile         # API container config
├── client/                # Client website
│   ├── index.html         # Home page
│   ├── events.html        # Events listing
│   ├── event-detail.html  # Event details
│   ├── register.html      # Registration form
│   ├── css/               # Stylesheets
│   └── js/                # JavaScript files
├── admin/                 # Admin dashboard
│   ├── index.html         # Dashboard
│   ├── css/               # Admin styles
│   └── js/                # Admin scripts
├── database/              # Database files
│   └── init.sql           # Database schema and seed data
├── nginx/                 # Nginx configuration
│   └── nginx.conf         # Web server config
├── mysql_data/            # MySQL data persistence
└── docker-compose.yml     # Docker orchestration
```

## Installation & Setup

### Prerequisites
- Docker and Docker Compose installed
- Git (for version control)

### Quick Start

1. **Clone the repository**
   ```bash
   cd /mynas/data/编程/Node.js/PROG2002
   ```

2. **Start the application**
   ```bash
   docker-compose up -d
   ```

3. **Access the applications**
   - Client Website: http://localhost
   - Admin Dashboard: http://localhost:8080
   - API: http://localhost:3000/api

4. **Stop the application**
   ```bash
   docker-compose down
   ```

### Manual Setup (Without Docker)

1. **Install MySQL**
   - Import `database/init.sql`

2. **Setup API**
   ```bash
   cd api
   npm install
   # Update .env file with your database credentials
   npm start
   ```

3. **Configure Nginx**
   - Point to client and admin directories
   - Proxy API requests to http://localhost:3000

## API Endpoints

### Categories
- `GET /api/categories` - Get all categories
- `GET /api/categories/:id` - Get category by ID

### Events
- `GET /api/events` - Get all events (with filters)
- `GET /api/events/:id` - Get event by ID (includes registrations)
- `POST /api/events` - Create new event
- `PUT /api/events/:id` - Update event
- `DELETE /api/events/:id` - Delete event (only if no registrations)

### Registrations
- `GET /api/registrations` - Get all registrations
- `GET /api/registrations/event/:eventId` - Get registrations for event
- `POST /api/registrations` - Create new registration

## Database Schema

### Tables
1. **categories** - Event categories
2. **events** - Charity events
3. **registrations** - User registrations for events

### Relationships
- Events belong to Categories (Many-to-One)
- Registrations belong to Events (Many-to-One)
- One user can register for multiple events (unique constraint on event_id + user_email)

## Testing

### API Testing with Postman

1. **Get all events**
   ```
   GET http://localhost:3000/api/events
   ```

2. **Create event**
   ```
   POST http://localhost:3000/api/events
   Content-Type: application/json
   
   {
     "event_name": "Test Event",
     "description": "Test Description",
     "event_date": "2025-12-01",
     "location": "Test Location",
     "category_id": 1,
     "ticket_price": 50,
     "available_tickets": 100,
     "status": "active"
   }
   ```

3. **Register for event**
   ```
   POST http://localhost:3000/api/registrations
   Content-Type: application/json
   
   {
     "event_id": 1,
     "user_name": "John Doe",
     "user_email": "john@example.com",
     "phone_number": "555-0123",
     "tickets_purchased": 2
   }
   ```

## Features Implemented

### Assessment Requirements
- ✅ Database with events, categories, and registrations tables
- ✅ RESTful API with full CRUD operations
- ✅ Client website with event browsing and registration
- ✅ Admin dashboard for event management
- ✅ Event details page showing registrations
- ✅ Registration page with validation
- ✅ Data integrity (cannot delete events with registrations)
- ✅ Nginx web server configuration
- ✅ Docker deployment

### Additional Features
- Responsive design using Bulma CSS framework
- Real-time statistics on admin dashboard
- Search and filter functionality
- Form validation (client and server-side)
- Error handling and user feedback
- Clean and modern UI

## Development Notes

### CSS Framework Choice
This project uses **Bulma CSS** instead of common frameworks like Bootstrap. Bulma is a modern, lightweight CSS framework that provides:
- Clean and semantic HTML
- Flexbox-based grid system
- No JavaScript dependencies
- Easy customization

### Code Quality
- Comprehensive comments in all files
- Modular code structure
- RESTful API design principles
- Proper error handling
- Input validation

## Deployment

### Local Deployment (Docker)
```bash
docker-compose up -d
```

### Production Deployment (SCU cPanel)
1. Upload files to cPanel
2. Configure MySQL database
3. Update API .env file
4. Configure Nginx or Apache
5. Test all endpoints

## Troubleshooting

### Database Connection Issues
- Check MySQL container is running: `docker-compose ps`
- Verify credentials in `api/.env`
- Check database logs: `docker-compose logs mysql`

### API Not Responding
- Check API container: `docker-compose logs api`
- Verify port 3000 is not in use
- Check network connectivity

### Nginx Issues
- Check nginx logs: `docker-compose logs nginx`
- Verify configuration: `nginx -t`

## License

This project is created for educational purposes as part of PROG2002 Assessment 3.

## Author

Student Project - PROG2002 Assessment 3

## GenAI Usage Declaration

I acknowledge that I have not intentionally used GenAI to complete this assessment.

