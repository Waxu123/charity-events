/**
 * Event Detail Page JavaScript
 * PROG2002 Assessment 3
 * Handles displaying event details and registrations
 */

let currentEventId = null;

// Load page when DOM is ready
document.addEventListener('DOMContentLoaded', function() {
    const urlParams = new URLSearchParams(window.location.search);
    currentEventId = urlParams.get('id');
    
    if (currentEventId) {
        loadEventDetails(currentEventId);
    } else {
        showError('Event ID not found');
    }
});

/**
 * Load event details
 */
async function loadEventDetails(eventId) {
    const eventDetails = document.getElementById('eventDetails');
    const loadingMessage = document.getElementById('loadingMessage');
    const errorMessage = document.getElementById('errorMessage');
    
    // Show loading
    loadingMessage.classList.remove('is-hidden');
    errorMessage.classList.add('is-hidden');
    
    try {
        const response = await fetch(`${API_ENDPOINTS.events}/${eventId}`);
        
        if (!response.ok) {
            throw new Error('Event not found');
        }
        
        const event = await response.json();
        
        // Hide loading
        loadingMessage.classList.add('is-hidden');
        
        // Display event details
        displayEventDetails(event);
        
        // Display registrations if any
        if (event.registrations && event.registrations.length > 0) {
            displayRegistrations(event.registrations);
        }
        
    } catch (error) {
        console.error('Error loading event details:', error);
        loadingMessage.classList.add('is-hidden');
        errorMessage.classList.remove('is-hidden');
    }
}

/**
 * Display event details
 */
function displayEventDetails(event) {
    const eventDetails = document.getElementById('eventDetails');
    
    const statusTag = event.status === 'active' 
        ? '<span class="tag is-success is-large">Active</span>' 
        : event.status === 'past'
        ? '<span class="tag is-warning is-large">Past</span>'
        : '<span class="tag is-danger is-large">Suspended</span>';
    
    eventDetails.innerHTML = `
        <div class="columns">
            <div class="column is-8">
                <div class="box">
                    <div class="level">
                        <div class="level-left">
                            <div class="level-item">
                                <h1 class="title is-2">${event.event_name}</h1>
                            </div>
                        </div>
                        <div class="level-right">
                            <div class="level-item">
                                ${statusTag}
                            </div>
                        </div>
                    </div>
                    
                    <div class="tags mb-4">
                        <span class="tag is-info is-medium">
                            <i class="fas fa-tag mr-2"></i>${event.category_name || 'General'}
                        </span>
                    </div>
                    
                    <figure class="image is-16by9 mb-4">
                        <img src="${event.image_url || 'https://via.placeholder.com/1200x675?text=Event'}" 
                             alt="${event.event_name}"
                             onerror="this.src='https://via.placeholder.com/1200x675?text=Event'">
                    </figure>
                    
                    <div class="content">
                        <h2 class="title is-4">About This Event</h2>
                        <p class="is-size-5">${event.description}</p>
                    </div>
                </div>
            </div>
            
            <div class="column is-4">
                <div class="box">
                    <h2 class="title is-4">Event Details</h2>
                    
                    <div class="content">
                        <div class="field">
                            <label class="label">
                                <i class="fas fa-calendar mr-2"></i>Date
                            </label>
                            <p class="is-size-5">${formatDate(event.event_date)}</p>
                        </div>
                        
                        <div class="field">
                            <label class="label">
                                <i class="fas fa-map-marker-alt mr-2"></i>Location
                            </label>
                            <p class="is-size-5">${event.location}</p>
                        </div>
                        
                        <div class="field">
                            <label class="label">
                                <i class="fas fa-ticket-alt mr-2"></i>Ticket Price
                            </label>
                            <p class="is-size-5 has-text-weight-bold">${formatCurrency(event.ticket_price)}</p>
                        </div>
                        
                        <div class="field">
                            <label class="label">
                                <i class="fas fa-chair mr-2"></i>Available Tickets
                            </label>
                            <p class="is-size-5">${event.available_tickets}</p>
                        </div>
                        
                        <div class="field">
                            <label class="label">
                                <i class="fas fa-users mr-2"></i>Total Registrations
                            </label>
                            <p class="is-size-5">${event.registration_count || 0}</p>
                        </div>
                        
                        <div class="field">
                            <label class="label">
                                <i class="fas fa-receipt mr-2"></i>Tickets Sold
                            </label>
                            <p class="is-size-5">${event.total_tickets_sold || 0}</p>
                        </div>
                    </div>
                    
                    <hr>
                    
                    <a href="register.html?id=${event.event_id}" class="button is-primary is-fullwidth is-large">
                        <i class="fas fa-user-plus mr-2"></i>Register Now
                    </a>
                    
                    <a href="events.html" class="button is-light is-fullwidth mt-3">
                        <i class="fas fa-arrow-left mr-2"></i>Back to Events
                    </a>
                </div>
            </div>
        </div>
    `;
}

/**
 * Display registrations
 */
function displayRegistrations(registrations) {
    const registrationsSection = document.getElementById('registrationsSection');
    const registrationsList = document.getElementById('registrationsList');
    
    registrationsSection.style.display = 'block';
    
    if (registrations.length === 0) {
        registrationsList.innerHTML = '<p class="has-text-centered">No registrations yet. Be the first to register!</p>';
        return;
    }
    
    let html = '<div class="table-container"><table class="table is-fullwidth is-striped">';
    html += `
        <thead>
            <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Tickets</th>
                <th>Registration Date</th>
            </tr>
        </thead>
        <tbody>
    `;
    
    registrations.forEach(reg => {
        html += `
            <tr>
                <td>${reg.user_name}</td>
                <td>${reg.user_email}</td>
                <td><span class="tag is-info">${reg.tickets_purchased}</span></td>
                <td>${formatDate(reg.registration_date)}</td>
            </tr>
        `;
    });
    
    html += '</tbody></table></div>';
    registrationsList.innerHTML = html;
}

/**
 * Show error message
 */
function showError(message) {
    const loadingMessage = document.getElementById('loadingMessage');
    const errorMessage = document.getElementById('errorMessage');
    
    loadingMessage.classList.add('is-hidden');
    errorMessage.classList.remove('is-hidden');
    errorMessage.querySelector('.delete').addEventListener('click', () => {
        window.location.href = 'events.html';
    });
}

