/**
 * API Configuration for Admin Dashboard
 * PROG2002 Assessment 3
 */

// API Base URL - change this based on your environment
const API_BASE_URL = window.location.hostname === 'localhost' 
    ? 'http://localhost:3000/api' 
    : '/api';

// API Endpoints
const API_ENDPOINTS = {
    categories: `${API_BASE_URL}/categories`,
    events: `${API_BASE_URL}/events`,
    registrations: `${API_BASE_URL}/registrations`,
    health: `${API_BASE_URL}/health`
};

// Utility function to format date
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
}

// Utility function to format date for input field
function formatDateForInput(dateString) {
    const date = new Date(dateString);
    return date.toISOString().split('T')[0];
}

// Utility function to format currency
function formatCurrency(amount) {
    return amount > 0 ? `$${parseFloat(amount).toFixed(2)}` : 'Free';
}

// Utility function to show notification
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification is-${type}`;
    notification.innerHTML = `
        <button class="delete"></button>
        ${message}
    `;
    
    document.body.appendChild(notification);
    
    // Position notification
    notification.style.position = 'fixed';
    notification.style.top = '20px';
    notification.style.right = '20px';
    notification.style.zIndex = '9999';
    notification.style.minWidth = '300px';
    
    // Add delete functionality
    notification.querySelector('.delete').addEventListener('click', () => {
        notification.remove();
    });
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        notification.remove();
    }, 5000);
}

// Utility function to confirm action
function confirmAction(message) {
    return confirm(message);
}

