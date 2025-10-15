/**
 * Home Page JavaScript
 * PROG2002 Assessment 3
 * Handles loading and displaying featured events on the home page
 */

// Load page when DOM is ready
document.addEventListener('DOMContentLoaded', function() {
    loadCategories();
    loadFeaturedEvents();
});

/**
 * Load categories into the filter dropdown
 */
async function loadCategories() {
    try {
        const response = await fetch(API_ENDPOINTS.categories);
        const categories = await response.json();
        
        const categoryFilter = document.getElementById('categoryFilter');
        categories.forEach(category => {
            const option = document.createElement('option');
            option.value = category.category_id;
            option.textContent = category.category_name;
            categoryFilter.appendChild(option);
        });
    } catch (error) {
        console.error('Error loading categories:', error);
    }
}

/**
 * Load featured events
 */
async function loadFeaturedEvents() {
    const eventsGrid = document.getElementById('eventsGrid');
    const loadingMessage = document.getElementById('loadingMessage');
    const errorMessage = document.getElementById('errorMessage');
    
    // Show loading
    loadingMessage.classList.remove('is-hidden');
    eventsGrid.innerHTML = '';
    errorMessage.classList.add('is-hidden');
    
    try {
        // Build query parameters
        const params = new URLSearchParams();
        
        const category = document.getElementById('categoryFilter').value;
        const sort = document.getElementById('sortFilter').value;
        
        if (category) params.append('category', category);
        if (sort) params.append('sort', sort);
        params.append('status', 'active');
        
        const url = `${API_ENDPOINTS.events}?${params.toString()}`;
        const response = await fetch(url);
        
        if (!response.ok) {
            throw new Error('Failed to fetch events');
        }
        
        const events = await response.json();
        
        // Hide loading
        loadingMessage.classList.add('is-hidden');
        
        if (events.length === 0) {
            eventsGrid.innerHTML = `
                <div class="column is-12">
                    <div class="notification is-warning">
                        <p class="has-text-centered">No events found. Check back soon!</p>
                    </div>
                </div>
            `;
            return;
        }
        
        // Display events (limit to 6 for home page)
        const featuredEvents = events.slice(0, 6);
        displayEvents(featuredEvents);
        
    } catch (error) {
        console.error('Error loading events:', error);
        loadingMessage.classList.add('is-hidden');
        errorMessage.classList.remove('is-hidden');
    }
}

/**
 * Display events in the grid
 */
function displayEvents(events) {
    const eventsGrid = document.getElementById('eventsGrid');
    eventsGrid.innerHTML = '';
    
    events.forEach(event => {
        const eventCard = createEventCard(event);
        eventsGrid.appendChild(eventCard);
    });
}

/**
 * Create an event card element
 */
function createEventCard(event) {
    const column = document.createElement('div');
    column.className = 'column is-4';
    
    const statusTag = event.status === 'active' 
        ? '<span class="tag is-success">Active</span>' 
        : '<span class="tag is-warning">Past</span>';
    
    column.innerHTML = `
        <div class="card">
            <div class="card-image">
                <figure class="image is-4by3">
                    <img src="${event.image_url || 'https://via.placeholder.com/800x600?text=Event'}" 
                         alt="${event.event_name}"
                         onerror="this.src='https://via.placeholder.com/800x600?text=Event'">
                </figure>
            </div>
            <div class="card-content">
                <div class="media">
                    <div class="media-content">
                        <p class="title is-5">${event.event_name}</p>
                        <p class="subtitle is-6">
                            <span class="tag is-info">${event.category_name || 'General'}</span>
                            ${statusTag}
                        </p>
                    </div>
                </div>
                <div class="content">
                    <p>${event.description.substring(0, 100)}...</p>
                    <div class="event-meta">
                        <p><i class="fas fa-calendar mr-2"></i>${formatDate(event.event_date)}</p>
                        <p><i class="fas fa-map-marker-alt mr-2"></i>${event.location}</p>
                        <p><i class="fas fa-ticket-alt mr-2"></i>${formatCurrency(event.ticket_price)}</p>
                        <p><i class="fas fa-users mr-2"></i>${event.registration_count || 0} registered</p>
                    </div>
                </div>
            </div>
            <footer class="card-footer">
                <a href="event-detail.html?id=${event.event_id}" class="card-footer-item">
                    <i class="fas fa-info-circle mr-2"></i>View Details
                </a>
                <a href="register.html?id=${event.event_id}" class="card-footer-item has-text-primary">
                    <i class="fas fa-user-plus mr-2"></i>Register
                </a>
            </footer>
        </div>
    `;
    
    return column;
}

