/**
 * Registration Page JavaScript
 * PROG2002 Assessment 3
 * Handles event registration form
 */

let currentEventId = null;

// Load page when DOM is ready
document.addEventListener('DOMContentLoaded', function() {
    const urlParams = new URLSearchParams(window.location.search);
    currentEventId = urlParams.get('id');
    
    if (currentEventId) {
        loadEventInfo(currentEventId);
    } else {
        document.getElementById('eventInfo').innerHTML = '<p class="notification is-danger">Event ID not found</p>';
    }
    
    // Bind form submit event
    document.getElementById('registrationForm').addEventListener('submit', handleRegistration);
});

/**
 * Load event information
 */
async function loadEventInfo(eventId) {
    try {
        const response = await fetch(`${API_ENDPOINTS.events}/${eventId}`);
        
        if (!response.ok) {
            throw new Error('Event not found');
        }
        
        const event = await response.json();
        displayEventInfo(event);
    } catch (error) {
        console.error('Error loading event info:', error);
        document.getElementById('eventInfo').innerHTML = '<p class="notification is-danger">Failed to load event information. Please try again later.</p>';
    }
}

/**
 * Display event information
 */
function displayEventInfo(event) {
    const eventInfo = document.getElementById('eventInfo');
    
    eventInfo.innerHTML = `
        <div class="content">
            <h3 class="title is-5">${event.event_name}</h3>
            <div class="event-info-details">
                <p><strong><i class="fas fa-calendar mr-2"></i>Date:</strong> ${formatDate(event.event_date)}</p>
                <p><strong><i class="fas fa-map-marker-alt mr-2"></i>Location:</strong> ${event.location}</p>
                <p><strong><i class="fas fa-ticket-alt mr-2"></i>Price:</strong> ${formatCurrency(event.ticket_price)}</p>
                <p><strong><i class="fas fa-chair mr-2"></i>Available Tickets:</strong> ${event.available_tickets}</p>
                <p><strong><i class="fas fa-tag mr-2"></i>Category:</strong> ${event.category_name || 'General'}</p>
            </div>
        </div>
    `;
}

/**
 * Handle registration form submission
 */
async function handleRegistration(e) {
    e.preventDefault();
    
    // Get form data
    const formData = {
        event_id: currentEventId,
        user_name: document.getElementById('userName').value.trim(),
        user_email: document.getElementById('userEmail').value.trim(),
        phone_number: document.getElementById('phoneNumber').value.trim(),
        tickets_purchased: parseInt(document.getElementById('ticketsPurchased').value)
    };
    
    // Client-side validation
    if (!formData.user_name || !formData.user_email || !formData.tickets_purchased) {
        showNotification('Please fill in all required fields', 'warning');
        return;
    }
    
    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.user_email)) {
        showNotification('Please enter a valid email address', 'warning');
        return;
    }
    
    // Validate tickets
    if (formData.tickets_purchased < 1) {
        showNotification('Number of tickets must be at least 1', 'warning');
        return;
    }
    
    // Disable submit button
    const submitButton = e.target.querySelector('button[type="submit"]');
    submitButton.classList.add('is-loading');
    submitButton.disabled = true;
    
    try {
        const response = await fetch(API_ENDPOINTS.registrations, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(formData)
        });
        
        const result = await response.json();
        
        if (response.ok) {
            showNotification('Registration successful! Thank you for your participation.', 'success');
            // Redirect to event details page after 2 seconds
            setTimeout(() => {
                window.location.href = `event-detail.html?id=${currentEventId}`;
            }, 2000);
        } else {
            showNotification(result.error || 'Registration failed. Please try again.', 'danger');
            submitButton.classList.remove('is-loading');
            submitButton.disabled = false;
        }
    } catch (error) {
        console.error('Registration error:', error);
        showNotification('Registration failed. Please check your network connection and try again.', 'danger');
        submitButton.classList.remove('is-loading');
        submitButton.disabled = false;
    }
}

