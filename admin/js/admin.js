/**
 * Admin Dashboard JavaScript
 * PROG2002 Assessment 3
 * Handles event management operations
 */

let currentEditEventId = null;
let allEvents = [];
let allCategories = [];

// Load page when DOM is ready
document.addEventListener('DOMContentLoaded', function() {
    loadCategories();
    loadEvents();
    loadStatistics();
});

/**
 * Load categories
 */
async function loadCategories() {
    try {
        const response = await fetch(API_ENDPOINTS.categories);
        allCategories = await response.json();
        
        // Populate category filters
        const categoryFilter = document.getElementById('categoryFilter');
        const eventCategory = document.getElementById('eventCategory');
        
        allCategories.forEach(category => {
            // For filter dropdown
            const filterOption = document.createElement('option');
            filterOption.value = category.category_id;
            filterOption.textContent = category.category_name;
            categoryFilter.appendChild(filterOption);
            
            // For event form dropdown
            const formOption = document.createElement('option');
            formOption.value = category.category_id;
            formOption.textContent = category.category_name;
            eventCategory.appendChild(formOption);
        });
    } catch (error) {
        console.error('Error loading categories:', error);
        showNotification('Failed to load categories', 'danger');
    }
}

/**
 * Load events with filters
 */
async function loadEvents() {
    const eventsTableBody = document.getElementById('eventsTableBody');
    const loadingMessage = document.getElementById('loadingMessage');
    const noEventsMessage = document.getElementById('noEventsMessage');
    
    // Show loading
    loadingMessage.classList.remove('is-hidden');
    eventsTableBody.innerHTML = '';
    noEventsMessage.classList.add('is-hidden');
    
    try {
        // Build query parameters
        const params = new URLSearchParams();
        
        const category = document.getElementById('categoryFilter').value;
        const status = document.getElementById('statusFilter').value;
        
        if (category) params.append('category', category);
        if (status) params.append('status', status);
        
        const url = `${API_ENDPOINTS.events}?${params.toString()}`;
        const response = await fetch(url);
        
        if (!response.ok) {
            throw new Error('Failed to fetch events');
        }
        
        allEvents = await response.json();
        
        // Hide loading
        loadingMessage.classList.add('is-hidden');
        
        if (allEvents.length === 0) {
            noEventsMessage.classList.remove('is-hidden');
            return;
        }
        
        // Display events
        displayEvents(allEvents);
        
    } catch (error) {
        console.error('Error loading events:', error);
        loadingMessage.classList.add('is-hidden');
        showNotification('Failed to load events', 'danger');
    }
}

/**
 * Display events in table
 */
function displayEvents(events) {
    const eventsTableBody = document.getElementById('eventsTableBody');
    eventsTableBody.innerHTML = '';
    
    events.forEach(event => {
        const row = createEventRow(event);
        eventsTableBody.appendChild(row);
    });
}

/**
 * Create event table row
 */
function createEventRow(event) {
    const tr = document.createElement('tr');
    
    const statusClass = event.status === 'active' ? 'is-success' 
                      : event.status === 'past' ? 'is-warning' 
                      : 'is-danger';
    
    tr.innerHTML = `
        <td>${event.event_id}</td>
        <td><strong>${event.event_name}</strong></td>
        <td>${formatDate(event.event_date)}</td>
        <td><span class="tag is-info">${event.category_name || 'N/A'}</span></td>
        <td>${formatCurrency(event.ticket_price)}</td>
        <td>${event.available_tickets}</td>
        <td><span class="tag is-primary">${event.registration_count || 0}</span></td>
        <td><span class="tag ${statusClass}">${event.status}</span></td>
        <td>
            <div class="buttons are-small">
                <button class="button is-info" onclick="editEvent(${event.event_id})" title="Edit">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="button is-danger" onclick="deleteEvent(${event.event_id})" title="Delete">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        </td>
    `;
    
    return tr;
}

/**
 * Load statistics
 */
async function loadStatistics() {
    try {
        const eventsResponse = await fetch(API_ENDPOINTS.events);
        const events = await eventsResponse.json();
        
        const registrationsResponse = await fetch(API_ENDPOINTS.registrations);
        const registrations = await registrationsResponse.json();
        
        const totalEvents = events.length;
        const activeEvents = events.filter(e => e.status === 'active').length;
        const totalRegistrations = registrations.length;
        const totalRevenue = events.reduce((sum, event) => {
            return sum + (parseFloat(event.total_tickets_sold || 0) * parseFloat(event.ticket_price || 0));
        }, 0);
        
        displayStatistics({
            totalEvents,
            activeEvents,
            totalRegistrations,
            totalRevenue
        });
    } catch (error) {
        console.error('Error loading statistics:', error);
    }
}

/**
 * Display statistics
 */
function displayStatistics(stats) {
    const statsContainer = document.getElementById('statsContainer');
    
    statsContainer.innerHTML = `
        <div class="column is-3">
            <div class="box has-text-centered">
                <p class="heading">Total Events</p>
                <p class="title is-3 has-text-primary">${stats.totalEvents}</p>
            </div>
        </div>
        <div class="column is-3">
            <div class="box has-text-centered">
                <p class="heading">Active Events</p>
                <p class="title is-3 has-text-success">${stats.activeEvents}</p>
            </div>
        </div>
        <div class="column is-3">
            <div class="box has-text-centered">
                <p class="heading">Total Registrations</p>
                <p class="title is-3 has-text-info">${stats.totalRegistrations}</p>
            </div>
        </div>
        <div class="column is-3">
            <div class="box has-text-centered">
                <p class="heading">Total Revenue</p>
                <p class="title is-3 has-text-warning">$${stats.totalRevenue.toFixed(2)}</p>
            </div>
        </div>
    `;
}

/**
 * Show create event modal
 */
function showCreateEventModal() {
    currentEditEventId = null;
    document.getElementById('modalTitle').textContent = 'Create New Event';
    document.getElementById('eventForm').reset();
    document.getElementById('eventId').value = '';
    document.getElementById('registrationsSection').style.display = 'none';
    document.getElementById('eventModal').classList.add('is-active');
}

/**
 * Edit event
 */
async function editEvent(eventId) {
    try {
        const response = await fetch(`${API_ENDPOINTS.events}/${eventId}`);
        if (!response.ok) {
            throw new Error('Event not found');
        }
        
        const event = await response.json();
        currentEditEventId = eventId;
        
        // Populate form
        document.getElementById('modalTitle').textContent = 'Edit Event';
        document.getElementById('eventId').value = event.event_id;
        document.getElementById('eventName').value = event.event_name;
        document.getElementById('eventDescription').value = event.description;
        document.getElementById('eventDate').value = formatDateForInput(event.event_date);
        document.getElementById('eventCategory').value = event.category_id;
        document.getElementById('eventLocation').value = event.location;
        document.getElementById('eventPrice').value = event.ticket_price;
        document.getElementById('eventTickets').value = event.available_tickets;
        document.getElementById('eventImage').value = event.image_url || '';
        document.getElementById('eventStatus').value = event.status;
        
        // Show registrations if any
        if (event.registrations && event.registrations.length > 0) {
            displayEventRegistrations(event.registrations);
        } else {
            document.getElementById('registrationsSection').style.display = 'none';
        }
        
        // Show modal
        document.getElementById('eventModal').classList.add('is-active');
        
    } catch (error) {
        console.error('Error loading event:', error);
        showNotification('Failed to load event details', 'danger');
    }
}

/**
 * Display event registrations in modal
 */
function displayEventRegistrations(registrations) {
    const registrationsSection = document.getElementById('registrationsSection');
    const registrationsDisplay = document.getElementById('registrationsDisplay');
    
    registrationsSection.style.display = 'block';
    
    let html = `<p class="mb-2"><strong>Total Registrations: ${registrations.length}</strong></p>`;
    html += '<div class="table-container"><table class="table is-fullwidth is-striped is-narrow">';
    html += '<thead><tr><th>Name</th><th>Email</th><th>Tickets</th><th>Date</th></tr></thead><tbody>';
    
    registrations.forEach(reg => {
        html += `
            <tr>
                <td>${reg.user_name}</td>
                <td>${reg.user_email}</td>
                <td>${reg.tickets_purchased}</td>
                <td>${formatDate(reg.registration_date)}</td>
            </tr>
        `;
    });
    
    html += '</tbody></table></div>';
    registrationsDisplay.innerHTML = html;
}

/**
 * Save event (create or update)
 */
async function saveEvent() {
    // Get form data
    const eventData = {
        event_name: document.getElementById('eventName').value.trim(),
        description: document.getElementById('eventDescription').value.trim(),
        event_date: document.getElementById('eventDate').value,
        category_id: parseInt(document.getElementById('eventCategory').value),
        location: document.getElementById('eventLocation').value.trim(),
        ticket_price: parseFloat(document.getElementById('eventPrice').value) || 0,
        available_tickets: parseInt(document.getElementById('eventTickets').value) || 0,
        image_url: document.getElementById('eventImage').value.trim() || null,
        status: document.getElementById('eventStatus').value
    };
    
    // Validation
    if (!eventData.event_name || !eventData.description || !eventData.event_date || 
        !eventData.category_id || !eventData.location) {
        showNotification('Please fill in all required fields', 'warning');
        return;
    }
    
    try {
        let response;
        if (currentEditEventId) {
            // Update existing event
            response = await fetch(`${API_ENDPOINTS.events}/${currentEditEventId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(eventData)
            });
        } else {
            // Create new event
            response = await fetch(API_ENDPOINTS.events, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(eventData)
            });
        }
        
        const result = await response.json();
        
        if (response.ok) {
            showNotification(
                currentEditEventId ? 'Event updated successfully' : 'Event created successfully',
                'success'
            );
            closeEventModal();
            loadEvents();
            loadStatistics();
        } else {
            showNotification(result.error || 'Failed to save event', 'danger');
        }
    } catch (error) {
        console.error('Error saving event:', error);
        showNotification('Failed to save event. Please try again.', 'danger');
    }
}

/**
 * Delete event
 */
async function deleteEvent(eventId) {
    if (!confirmAction('Are you sure you want to delete this event? This action cannot be undone.')) {
        return;
    }
    
    try {
        const response = await fetch(`${API_ENDPOINTS.events}/${eventId}`, {
            method: 'DELETE'
        });
        
        const result = await response.json();
        
        if (response.ok) {
            showNotification('Event deleted successfully', 'success');
            loadEvents();
            loadStatistics();
        } else {
            showNotification(result.error || 'Failed to delete event', 'danger');
        }
    } catch (error) {
        console.error('Error deleting event:', error);
        showNotification('Failed to delete event. Please try again.', 'danger');
    }
}

/**
 * Close event modal
 */
function closeEventModal() {
    document.getElementById('eventModal').classList.remove('is-active');
    document.getElementById('eventForm').reset();
    currentEditEventId = null;
}

