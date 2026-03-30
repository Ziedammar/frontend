const API_URL = 'http://localhost:3000/api';

async function loadTickets() {
    const filter = document.getElementById('ticketFilter').value;
    const url = filter === 'all' ? 
        `${API_URL}/tickets` : 
        `${API_URL}/tickets?status=${filter}`;
    
    try {
        const response = await fetch(url);
        const tickets = await response.json();
        
        const container = document.getElementById('ticketsList');
        container.innerHTML = tickets.map(ticket => `
            <div class="ticket-card" data-id="${ticket.id}">
                <div class="ticket-header">
                    <h3>Ticket #${ticket.id}</h3>
                    <span class="status-badge status-${ticket.status}">${ticket.status}</span>
                </div>
                <p><strong>Message:</strong> ${ticket.user_message}</p>
                ${ticket.screenshot_path ? `<p><strong>Screenshot:</strong> <a href="/uploads/${ticket.screenshot_path}" target="_blank">View</a></p>` : ''}
                <p><strong>Priority:</strong> ${ticket.priority}</p>
                <p><strong>Created:</strong> ${new Date(ticket.created_at).toLocaleString()}</p>
                ${ticket.resolution_notes ? `<p><strong>Resolution:</strong> ${ticket.resolution_notes}</p>` : ''}
                <div class="ticket-actions">
                    <select onchange="updateTicketStatus(${ticket.id}, this.value)">
                        <option value="open" ${ticket.status === 'open' ? 'selected' : ''}>Open</option>
                        <option value="in_progress" ${ticket.status === 'in_progress' ? 'selected' : ''}>In Progress</option>
                        <option value="resolved" ${ticket.status === 'resolved' ? 'selected' : ''}>Resolved</option>
                        <option value="closed" ${ticket.status === 'closed' ? 'selected' : ''}>Closed</option>
                    </select>
                    <button onclick="addResolution(${ticket.id})" class="btn-small">Add Resolution</button>
                    <button onclick="deleteTicket(${ticket.id})" class="btn-small btn-danger">Delete</button>
                </div>
            </div>
        `).join('');
    } catch (error) {
        console.error('Error loading tickets:', error);
    }
}

window.updateTicketStatus = async (id, status) => {
    try {
        const response = await fetch(`${API_URL}/tickets/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status })
        });
        
        if (response.ok) {
            loadTickets();
        } else {
            alert('Failed to update ticket status');
        }
    } catch (error) {
        console.error('Error updating ticket:', error);
        alert('Network error');
    }
};

window.addResolution = async (id) => {
    const resolution = prompt('Enter resolution notes:');
    if (resolution) {
        try {
            const response = await fetch(`${API_URL}/tickets/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ 
                    resolution_notes: resolution,
                    status: 'resolved'
                })
            });
            
            if (response.ok) {
                loadTickets();
            } else {
                alert('Failed to add resolution');
            }
        } catch (error) {
            console.error('Error adding resolution:', error);
            alert('Network error');
        }
    }
};

window.deleteTicket = async (id) => {
    if (confirm('Are you sure you want to delete this ticket?')) {
        try {
            const response = await fetch(`${API_URL}/tickets/${id}`, {
                method: 'DELETE'
            });
            
            if (response.ok) {
                loadTickets();
            } else {
                alert('Failed to delete ticket');
            }
        } catch (error) {
            console.error('Error deleting ticket:', error);
            alert('Network error');
        }
    }
};

// Event listener for ticket filter
if (document.getElementById('ticketFilter')) {
    document.getElementById('ticketFilter').addEventListener('change', loadTickets);
}

// Export for admin panel
if (typeof module !== 'undefined') {
    module.exports = { loadTickets };
}