let orders = JSON.parse(localStorage.getItem("orders")) || [];


// Current Date

document.getElementById("currentDate").textContent =
    new Date().toLocaleDateString("en-US", {
        day: "numeric",
        month: "long",
        year: "numeric"
    });


// Format Currency

function formatCurrency(amount) {
    return "Rs. " + Number(amount || 0).toLocaleString("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });
}


// Format Date

function formatDate(date) {
    if (!date) return "N/A";

    const parsedDate = new Date(date);

    if (isNaN(parsedDate.getTime())) return "N/A";

    return parsedDate.toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric"
    });
}


// Get Order Item Count

function getItemCount(order) {
    return (order.items || []).reduce((total, item) => {
        return total + Number(item.quantity || 0);
    }, 0);
}


// Update Summary Cards

function updateSummary() {

    const completed = orders.filter(order =>
        order.status === "Completed"
    );

    const today = new Date().toDateString();

    const todayOrders = orders.filter(order => {
        const orderDate = new Date(order.date || order.createdAt);

        return !isNaN(orderDate.getTime()) &&
            orderDate.toDateString() === today;
    });

    const revenue = completed.reduce((total, order) => {
        return total + Number(order.total || 0);
    }, 0);

    document.getElementById("totalOrders").textContent = orders.length;

    document.getElementById("totalRevenue").textContent =
        formatCurrency(revenue);

    document.getElementById("completedOrders").textContent =
        completed.length;

    document.getElementById("todayOrders").textContent =
        todayOrders.length;
}


// Display Orders

function displayOrders() {

    const tableBody = document.getElementById("ordersTableBody");
    const emptyState = document.getElementById("emptyState");

    const searchValue =
        document.getElementById("searchInput").value.toLowerCase();

    const statusValue =
        document.getElementById("statusFilter").value;

    tableBody.innerHTML = "";

    const filteredOrders = orders.filter(order => {

        const orderID = String(order.id || "").toLowerCase();

        const customerName =
            String(order.customerName || "").toLowerCase();

        const matchesSearch =
            orderID.includes(searchValue) ||
            customerName.includes(searchValue);

        const matchesStatus =
            statusValue === "all" ||
            order.status === statusValue;

        return matchesSearch && matchesStatus;
    });

    if (filteredOrders.length === 0) {
        emptyState.style.display = "block";
    } else {
        emptyState.style.display = "none";
    }

    filteredOrders.slice().reverse().forEach(order => {

        const row = document.createElement("tr");

        const status = String(order.status || "Completed").toLowerCase();

        const safeStatus = ["completed", "pending", "cancelled"].includes(status)
            ? status
            : "pending";

        row.innerHTML = `
            <td class="order-id">${escapeHTML(order.id || "N/A")}</td>

            <td class="customer-name">
                ${escapeHTML(order.customerName || "Walk-in Customer")}
            </td>

            <td>${formatDate(order.date || order.createdAt)}</td>

            <td>${getItemCount(order)} items</td>

            <td class="amount">${formatCurrency(order.total)}</td>

            <td>
                <span class="status ${safeStatus}">
                    ${escapeHTML(order.status || "Completed")}
                </span>
            </td>

            <td>
                <div class="action-buttons">
                    <button class="action-btn view-btn"
                        onclick="viewOrder('${escapeHTML(String(order.id))}')"
                        title="View Details">
                        <i class="fas fa-eye"></i>
                    </button>

                    <button class="action-btn delete-btn"
                        onclick="deleteOrder('${escapeHTML(String(order.id))}')"
                        title="Delete Order">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </td>
        `;

        tableBody.appendChild(row);
    });

    updateSummary();
}


// Escape HTML

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => {
        return {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        }[character];
    });
}


// View Order Details

function viewOrder(orderID) {

    const order = orders.find(item => String(item.id) === String(orderID));

    if (!order) return;

    const content = document.getElementById("orderDetailsContent");

    const items = order.items || [];

    let itemsHTML = "";

    items.forEach(item => {

        const quantity = Number(item.quantity || 0);
        const price = Number(item.price || 0);

        itemsHTML += `
            <tr>
                <td>${escapeHTML(item.name || "Product")}</td>
                <td>${quantity}</td>
                <td>${formatCurrency(price)}</td>
                <td>${formatCurrency(price * quantity)}</td>
            </tr>
        `;
    });

    const subtotal = Number(order.subtotal || 0);
    const tax = Number(order.tax || 0);
    const total = Number(order.total || 0);

    content.innerHTML = `

        <div class="detail-info">

            <div>
                <span>Order ID</span>
                <strong>${escapeHTML(order.id || "N/A")}</strong>
            </div>

            <div>
                <span>Customer</span>
                <strong>${escapeHTML(order.customerName || "Walk-in Customer")}</strong>
            </div>

            <div>
                <span>Order Date</span>
                <strong>${formatDate(order.date || order.createdAt)}</strong>
            </div>

            <div>
                <span>Status</span>
                <strong>${escapeHTML(order.status || "Completed")}</strong>
            </div>

        </div>


        <h3 style="font-size:15px; margin-bottom:12px;">Purchased Products</h3>

        <div style="overflow-x:auto;">

            <table class="detail-table">

                <thead>
                    <tr>
                        <th>PRODUCT</th>
                        <th>QTY</th>
                        <th>PRICE</th>
                        <th>TOTAL</th>
                    </tr>
                </thead>

                <tbody>
                    ${itemsHTML || `<tr><td colspan="4">No products found.</td></tr>`}
                </tbody>

            </table>

        </div>


        <div class="order-total">

            <div class="total-row">
                <span>Subtotal</span>
                <strong>${formatCurrency(subtotal)}</strong>
            </div>

            <div class="total-row">
                <span>Tax</span>
                <strong>${formatCurrency(tax)}</strong>
            </div>

            <div class="total-row final">
                <span>Total Amount</span>
                <strong>${formatCurrency(total)}</strong>
            </div>

        </div>
    `;

    document.getElementById("detailsModal").style.display = "flex";
}


// Close Details Modal

function closeDetailsModal() {
    document.getElementById("detailsModal").style.display = "none";
}


// Delete Order

function deleteOrder(orderID) {

    const confirmDelete = confirm(
        "Are you sure you want to delete this order?"
    );

    if (!confirmDelete) return;

    orders = orders.filter(order => String(order.id) !== String(orderID));

    localStorage.setItem("orders", JSON.stringify(orders));

    displayOrders();

    document.getElementById("successMessage").textContent =
        "Order Deleted Successfully!";

    document.getElementById("successOverlay").style.display = "flex";
}


// Close Success Popup

function closeSuccessPopup() {
    document.getElementById("successOverlay").style.display = "none";
}


// Search

document.getElementById("searchInput").addEventListener("input", displayOrders);


// Status Filter

document.getElementById("statusFilter").addEventListener("change", displayOrders);


// Close Modal When Clicking Outside

document.getElementById("detailsModal").addEventListener("click", function (event) {

    if (event.target === this) {
        closeDetailsModal();
    }

});


// Initial Display

displayOrders();