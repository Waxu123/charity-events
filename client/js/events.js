/**
 * Events Page - Client Side Script
 * PROG2002 Assessment 3
 * Manages event display with filtering and search capabilities
 */

// Initialize page when DOM content is fully loaded
document.addEventListener('DOMContentLoaded', function () {
    initializePage();
});

/**
 * Initialize the events page
 */
function initializePage() {
    fetchAndPopulateCategories();
    fetchAndDisplayEvents();
}

/**
 * Fetch categories from API and populate dropdown filter
 */
async function fetchAndPopulateCategories() {
    try {
        const apiResponse = await fetch(API_ENDPOINTS.categories);
        const categoriesData = await apiResponse.json();

        const categoryDropdown = document.getElementById('categoryFilter');

        categoriesData.forEach(cat => {
            const optionElement = document.createElement('option');
            optionElement.value = cat.category_id;
            optionElement.textContent = cat.category_name;
            categoryDropdown.appendChild(optionElement);
        });
    } catch (err) {
        console.error('Failed to load categories:', err);
    }
}

/**
 * Fetch and display events based on current filters
 */
async function fetchAndDisplayEvents() {
    // Get DOM elements
    const eventsContainer = document.getElementById('eventsGrid');
    const loadingIndicator = document.getElementById('loadingMessage');
    const errorIndicator = document.getElementById('errorMessage');
    const emptyStateMessage = document.getElementById('noEventsMessage');

    // Display loading state
    loadingIndicator.classList.remove('is-hidden');
    eventsContainer.innerHTML = '';
    errorIndicator.classList.add('is-hidden');
    emptyStateMessage.classList.add('is-hidden');

    try {
        // Construct query string from filter inputs
        const queryParams = new URLSearchParams();

        const searchTerm = document.getElementById('searchInput').value.trim();
        const selectedCategory = document.getElementById('categoryFilter').value;
        const sortOption = document.getElementById('sortFilter').value;

        if (searchTerm) queryParams.append('search', searchTerm);
        if (selectedCategory) queryParams.append('category', selectedCategory);
        if (sortOption) queryParams.append('sort', sortOption);

        const apiUrl = `${API_ENDPOINTS.events}?${queryParams.toString()}`;
        const apiResponse = await fetch(apiUrl);

        if (!apiResponse.ok) {
            throw new Error('Network response was not ok');
        }

        const eventsData = await apiResponse.json();

        // Hide loading state
        loadingIndicator.classList.add('is-hidden');

        if (eventsData.length === 0) {
            emptyStateMessage.classList.remove('is-hidden');
            return;
        }

        // Render events to page
        renderEventsGrid(eventsData);

    } catch (err) {
        console.error('Failed to load events:', err);
        loadingIndicator.classList.add('is-hidden');
        errorIndicator.classList.remove('is-hidden');
    }
}

/**
 * Render events into the grid layout
 */
function renderEventsGrid(eventsArray) {
    const gridContainer = document.getElementById('eventsGrid');
    gridContainer.innerHTML = '';

    eventsArray.forEach(eventItem => {
        const cardElement = buildEventCard(eventItem);
        gridContainer.appendChild(cardElement);
    });
}

/**
 * Build an event card DOM element
 */
function buildEventCard(eventData) {
    const columnDiv = document.createElement('div');
    columnDiv.className = 'column is-4';

    // Determine status badge based on event status
    const statusBadge = getStatusBadge(eventData.status);

    // Build card HTML structure
    columnDiv.innerHTML = `
        <div class="card">
            <div class="card-image">
                <figure class="image is-4by3">
                    <img src="${eventData.image_url || 'https://via.placeholder.com/800x600?text=Event'}"
                         alt="${eventData.event_name}"
                         onerror="this.src='https://via.placeholder.com/800x600?text=Event'">
                </figure>
            </div>
            <div class="card-content">
                <div class="media">
                    <div class="media-content">
                        <p class="title is-5">${eventData.event_name}</p>
                        <p class="subtitle is-6">
                            <span class="tag is-info">${eventData.category_name || 'General'}</span>
                            ${statusBadge}
                        </p>
                    </div>
                </div>
                <div class="content">
                    <p>${eventData.description.substring(0, 100)}...</p>
                    <div class="event-meta">
                        <p><i class="fas fa-calendar mr-2"></i>${formatDate(eventData.event_date)}</p>
                        <p><i class="fas fa-map-marker-alt mr-2"></i>${eventData.location}</p>
                        <p><i class="fas fa-ticket-alt mr-2"></i>${formatCurrency(eventData.ticket_price)}</p>
                        <p><i class="fas fa-users mr-2"></i>${eventData.registration_count || 0} registered</p>
                        <p><i class="fas fa-chair mr-2"></i>${eventData.available_tickets} tickets available</p>
                    </div>
                </div>
            </div>
            <footer class="card-footer">
                <a href="event-detail.html?id=${eventData.event_id}" class="card-footer-item">
                    <i class="fas fa-info-circle mr-2"></i>View Details
                </a>
                <a href="register.html?id=${eventData.event_id}" class="card-footer-item has-text-primary">
                    <i class="fas fa-user-plus mr-2"></i>Register
                </a>
            </footer>
        </div>
    `;

    return columnDiv;
}

/**
 * Get status badge HTML based on event status
 */
function getStatusBadge(status) {
    if (status === 'active') {
        return '<span class="tag is-success">Active</span>';
    } else if (status === 'past') {
        return '<span class="tag is-warning">Past</span>';
    } else {
        return '<span class="tag is-danger">Suspended</span>';
    }
}

