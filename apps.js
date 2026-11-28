// LOCAL STORAGE KEYS

const STORAGE_KEYS = {
    products: "products",
    customers: "customers",
    orders: "orders"
};


// GET DATA FROM LOCAL STORAGE

function readData(key) {

    try {

        const savedData = JSON.parse(localStorage.getItem(key));

        return Array.isArray(savedData) ? savedData : [];

    } catch (error) {

        return [];

    }

}


// GET ORDER AMOUNT

function getOrderAmount(order) {

    return Number(
        order.grandTotal ??
        order.finalTotal ??
        order.total ??
        order.totalAmount ??
        0
    ) || 0;

}


// GET ORDER DATE

function getOrderDate(order) {

    const value =
        order.date ||
        order.orderDate ||
        order.createdAt ||
        "";

    if (!value) return null;

    const parsedDate = new Date(value);

    return Number.isNaN(parsedDate.getTime())
        ? null
        : parsedDate;

}


// FORMAT CURRENCY

function formatCurrency(amount) {

    return "Rs. " + amount.toLocaleString("en-LK", {

        minimumFractionDigits: 2,
        maximumFractionDigits: 2

    });

}


// FORMAT DATE

function formatDate(dateValue) {

    if (!dateValue) return "—";

    return dateValue.toLocaleDateString("en-GB", {

        day: "2-digit",
        month: "short",
        year: "numeric"

    });

}


// UPDATE DASHBOARD

function updateDashboard() {

    const products = readData(STORAGE_KEYS.products);

    const customers = readData(STORAGE_KEYS.customers);

    const orders = readData(STORAGE_KEYS.orders);


    // UPDATE SUMMARY CARDS

    document.getElementById("totalProducts").textContent =
        products.length;

    document.getElementById("totalCustomers").textContent =
        customers.length;

    document.getElementById("totalOrders").textContent =
        orders.length;


    // CALCULATE TODAY'S SALES

    const today = new Date();

    const todaySales = orders.reduce((total, order) => {

        const orderDate = getOrderDate(order);

        if (!orderDate) return total;

        const isToday =

            orderDate.getDate() === today.getDate() &&

            orderDate.getMonth() === today.getMonth() &&

            orderDate.getFullYear() === today.getFullYear();


        return isToday
            ? total + getOrderAmount(order)
            : total;

    }, 0);


    document.getElementById("todaySales").textContent =
        formatCurrency(todaySales);


    // DISPLAY RECENT ORDERS

    renderRecentOrders(orders);

}


// RECENT ORDERS TABLE

function renderRecentOrders(orders) {

    const tableBody =
        document.getElementById("recentOrdersBody");

    tableBody.innerHTML = "";


    if (orders.length === 0) {

        tableBody.innerHTML = `

            <tr>

                <td colspan="5" class="empty-state">

                    No orders yet. Complete your first sale to see it here.

                </td>

            </tr>

        `;

        return;

    }


    const recentOrders = [...orders].reverse().slice(0, 5);


    recentOrders.forEach((order, index) => {

        const orderId =
            order.orderId ||
            order.id ||
            `O${String(index + 1).padStart(3, "0")}`;


        const customerName =

            order.customerName ||

            order.customer?.name ||

            (typeof order.customer === "string"
                ? order.customer
                : "") ||

            "Walk-in Customer";


        const orderDate = getOrderDate(order);

        const amount = getOrderAmount(order);

        const status = order.status || "Completed";


        const row = document.createElement("tr");


        const idCell = document.createElement("td");

        idCell.className = "order-id";

        idCell.textContent = orderId;


        const customerCell = document.createElement("td");

        customerCell.textContent = customerName;


        const dateCell = document.createElement("td");

        dateCell.textContent = formatDate(orderDate);


        const amountCell = document.createElement("td");

        amountCell.className = "amount";

        amountCell.textContent = formatCurrency(amount);


        const statusCell = document.createElement("td");

        const statusBadge = document.createElement("span");

        statusBadge.className = "status";

        statusBadge.textContent = status;

        statusCell.appendChild(statusBadge);


        row.append(

            idCell,
            customerCell,
            dateCell,
            amountCell,
            statusCell

        );


        tableBody.appendChild(row);

    });

}


// DISPLAY CURRENT DATE

function displayCurrentDate() {

    const now = new Date();


    document.getElementById("currentDate").textContent =

        now.toLocaleDateString("en-GB", {

            day: "2-digit",
            month: "short",
            year: "numeric"

        });


    document.getElementById("currentYear").textContent =
        now.getFullYear();

}


// PAGE LOAD

document.addEventListener("DOMContentLoaded", () => {

    displayCurrentDate();

    updateDashboard();

});


// UPDATE WHEN LOCAL STORAGE CHANGES IN ANOTHER TAB

window.addEventListener("storage", updateDashboard);

// PRODUCT ARRAY

let productList = JSON.parse(localStorage.getItem("products")) || [];


// SAVE PRODUCTS TO LOCAL STORAGE

function saveProducts() {

    localStorage.setItem("products", JSON.stringify(productList));

}


// FORMAT CURRENCY

function formatCurrency(amount) {

    return "Rs. " + Number(amount).toLocaleString("en-LK", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });

}


// DISPLAY CURRENT DATE

function displayDate() {

    const today = new Date();

    document.getElementById("currentDate").textContent =
        today.toLocaleDateString("en-GB", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });

    document.getElementById("currentYear").textContent =
        today.getFullYear();

}


// OPEN PRODUCT MODAL

function openProductModal() {

    document.getElementById("productModal").classList.add("show");

    document.getElementById("productForm").reset();

    document.getElementById("editIndex").value = "";

    document.getElementById("productId").disabled = false;

    document.getElementById("modalTitle").textContent =
        "Add New Product";

    document.getElementById("saveButton").textContent =
        "Save Product";

}


// CLOSE PRODUCT MODAL

function closeProductModal() {

    document.getElementById("productModal").classList.remove("show");

    document.getElementById("productForm").reset();

    document.getElementById("editIndex").value = "";

    document.getElementById("productId").disabled = false;

}


// DISPLAY MESSAGE

function showMessage(message, type = "success") {

    const container =
        document.getElementById("messageContainer");

    const messageBox = document.createElement("div");

    messageBox.className = "message";

    if (type === "error") {

        messageBox.classList.add("error");

    }

    messageBox.textContent = message;

    container.appendChild(messageBox);

    setTimeout(() => {

        messageBox.remove();

    }, 3000);

}


// ADD OR UPDATE PRODUCT

document.getElementById("productForm").addEventListener("submit", function(event) {

    event.preventDefault();


    const editIndex =
        document.getElementById("editIndex").value;


    const productId =
        document.getElementById("productId").value.trim();

    const productName =
        document.getElementById("productName").value.trim();

    const productCategory =
        document.getElementById("productCategory").value;

    const productPrice =
        Number(document.getElementById("productPrice").value);

    const productStock =
        Number(document.getElementById("productStock").value);


    // VALIDATION

    if (
        !productId ||
        !productName ||
        !productCategory ||
        !Number.isFinite(productPrice) ||
        !Number.isInteger(productStock) ||
        productPrice <= 0 ||
        productStock < 0
    ) {

        showMessage("Please enter valid product details.", "error");

        return;

    }


    // CHECK DUPLICATE PRODUCT ID

    const duplicateProduct = productList.some((product, index) => {

        return product.id.toLowerCase() === productId.toLowerCase()
            && index !== Number(editIndex);

    });


    if (duplicateProduct) {

        showMessage("Product ID already exists!", "error");

        return;

    }


    // PRODUCT OBJECT

    const product = {

        id: productId,

        name: productName,

        category: productCategory,

        price: productPrice,

        stock: productStock

    };


    // UPDATE PRODUCT

    if (editIndex !== "") {

        productList[Number(editIndex)] = product;

        showMessage("Product Updated Successfully!");

    }


    // ADD PRODUCT

    else {

        productList.push(product);

        showMessage("Product Added Successfully!");

    }


    saveProducts();

    displayProducts();

    closeProductModal();

});


// DISPLAY PRODUCTS

function displayProducts() {

    const tableBody =
        document.getElementById("productTableBody");

    tableBody.innerHTML = "";


    const searchValue =
        document.getElementById("searchInput").value.toLowerCase();

    const categoryValue =
        document.getElementById("categoryFilter").value;


    const filteredProducts = productList.filter(product => {

        const matchesSearch =

            product.id.toLowerCase().includes(searchValue) ||

            product.name.toLowerCase().includes(searchValue);


        const matchesCategory =

            categoryValue === "" ||

            product.category === categoryValue;


        return matchesSearch && matchesCategory;

    });


    // EMPTY TABLE

    if (filteredProducts.length === 0) {

        tableBody.innerHTML = `

            <tr>

                <td colspan="7" class="empty-state">

                    No products found.

                </td>

            </tr>

        `;

    }


    // DISPLAY TABLE ROWS

    filteredProducts.forEach(product => {

        const originalIndex = productList.indexOf(product);

        const row = document.createElement("tr");


        let stockClass = "in-stock";

        let stockText = "In Stock";


        if (product.stock === 0) {

            stockClass = "out-stock";

            stockText = "Out of Stock";

        }

        else if (product.stock <= 10) {

            stockClass = "low-stock";

            stockText = "Low Stock";

        }


        row.innerHTML = `

            <td class="product-id">
                ${escapeHTML(product.id)}
            </td>

            <td class="product-name">
                ${escapeHTML(product.name)}
            </td>

            <td>
                <span class="category-badge">
                    ${escapeHTML(product.category)}
                </span>
            </td>

            <td class="product-price">
                ${formatCurrency(product.price)}
            </td>

            <td>
                ${product.stock}
            </td>

            <td>
                <span class="stock-status ${stockClass}">
                    ${stockText}
                </span>
            </td>

            <td>

                <div class="action-buttons">

                    <button
                        class="edit-button"
                        onclick="editProduct(${originalIndex})"
                    >
                        Edit
                    </button>

                    <button
                        class="delete-button"
                        onclick="deleteProduct(${originalIndex})"
                    >
                        Delete
                    </button>

                </div>

            </td>

        `;


        tableBody.appendChild(row);

    });


    updateSummary();

    document.getElementById("productCount").textContent =
        filteredProducts.length + " Products";

}


// ESCAPE HTML

function escapeHTML(value) {

    return String(value).replace(/[&<>"']/g, function(character) {

        const entities = {

            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"

        };

        return entities[character];

    });

}


// EDIT PRODUCT

function editProduct(index) {

    const product = productList[index];


    document.getElementById("editIndex").value = index;

    document.getElementById("productId").value = product.id;

    document.getElementById("productName").value = product.name;

    document.getElementById("productCategory").value =
        product.category;

    document.getElementById("productPrice").value =
        product.price;

    document.getElementById("productStock").value =
        product.stock;


    document.getElementById("productId").disabled = true;


    document.getElementById("modalTitle").textContent =
        "Update Product";

    document.getElementById("saveButton").textContent =
        "Update Product";


    document.getElementById("productModal").classList.add("show");

}


// DELETE PRODUCT

function deleteProduct(index) {

    const product = productList[index];


    const confirmDelete = confirm(

        "Are you sure you want to delete " + product.name + "?"

    );


    if (confirmDelete) {

        productList.splice(index, 1);

        saveProducts();

        displayProducts();

        showMessage("Product Deleted Successfully!");

    }

}


// UPDATE SUMMARY CARDS

function updateSummary() {

    document.getElementById("totalProducts").textContent =
        productList.length;


    const categories = new Set(

        productList.map(product => product.category)

    );


    document.getElementById("totalCategories").textContent =
        categories.size;


    const lowStock = productList.filter(product => {

        return product.stock <= 10;

    });


    document.getElementById("lowStockProducts").textContent =
        lowStock.length;

}


// SEARCH PRODUCTS

document.getElementById("searchInput").addEventListener("input", function() {

    displayProducts();

});


// FILTER PRODUCTS

document.getElementById("categoryFilter").addEventListener("change", function() {

    displayProducts();

});


// INITIAL PAGE LOAD

document.addEventListener("DOMContentLoaded", function() {

    displayDate();

    displayProducts();

});

