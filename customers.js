// SHOW SUCCESS POPUP

function showSuccessPopup(title, message) {

    document.getElementById("successTitle").textContent = title;
    document.getElementById("successMessage").textContent = message;

    document.getElementById("successOverlay").style.display = "flex";
}

// CLOSE SUCCESS POPUP

function closeSuccessPopup() {
    document.getElementById("successOverlay").style.display = "none";
}


function generateCustomerID() {

    let lastID = Number(localStorage.getItem("lastCustomerID")) || 0;

    customers.forEach(customer => {

        const match = String(customer.id).match(/^C(\d+)$/);

        if (match) {
            lastID = Math.max(lastID, Number(match[1]));
        }

    });

    lastID++;

    localStorage.setItem("lastCustomerID", lastID);

    return "C" + String(lastID).padStart(3, "0");
}

function showToast(title, message) {

    const toast = document.getElementById("successToast");
    const toastTitle = document.getElementById("toastTitle");
    const toastMessage = document.getElementById("toastMessage");

    toastTitle.textContent = title;
    toastMessage.textContent = message;

    toast.style.display = "flex";

    setTimeout(() => {
        toast.style.display = "none";
    }, 3000);
}
let customers = JSON.parse(localStorage.getItem("customers")) || [];

const customerForm = document.getElementById("customerForm");
const customerModal = document.getElementById("customerModal");

function saveCustomers() {
    localStorage.setItem("customers", JSON.stringify(customers));
}

function displayCustomers() {

    const table = document.getElementById("customerTable");
    const searchValue = document.getElementById("searchInput").value.toLowerCase();
    const emptyMessage = document.getElementById("emptyMessage");

    table.innerHTML = "";

    const filteredCustomers = customers.filter(customer =>
        customer.id.toLowerCase().includes(searchValue) ||
        customer.name.toLowerCase().includes(searchValue) ||
        customer.contact.toLowerCase().includes(searchValue)
    );

    filteredCustomers.forEach(customer => {

        const index = customers.findIndex(item => item.id === customer.id);

        table.innerHTML += `
            <tr>
                <td>${customer.id}</td>
                <td>${escapeHTML(customer.name)}</td>
                <td>${escapeHTML(customer.contact)}</td>
                <td>${escapeHTML(customer.email || "-")}</td>
                <td>${escapeHTML(customer.address)}</td>
                <td>
                    <button class="edit-btn" onclick="editCustomer(${index})">Edit</button>
                    <button class="delete-btn" onclick="deleteCustomer(${index})">Delete</button>
                </td>
            </tr>
        `;
    });

    document.getElementById("totalCustomers").textContent = customers.length;

    emptyMessage.style.display = filteredCustomers.length === 0 ? "block" : "none";
}

// Escape user-entered text before displaying it in HTML.
function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}

// OPEN CUSTOMER FORM

function openCustomerForm() {

    customerForm.reset();

    document.getElementById("customerIndex").value = "";
    document.getElementById("formTitle").textContent = "Add New Customer";
    document.getElementById("saveButton").textContent = "Add Customer";

    customerModal.style.display = "flex";
}

// CLOSE CUSTOMER FORM

function closeCustomerForm() {
    customerModal.style.display = "none";
}

// ADD / UPDATE CUSTOMER

customerForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const index = document.getElementById("customerIndex").value;

    const name = document.getElementById("customerName").value.trim();
    const contact = document.getElementById("customerContact").value.trim();
    const email = document.getElementById("customerEmail").value.trim();
    const address = document.getElementById("customerAddress").value.trim();

    if (!name || !contact || !address) {
        alert("Please fill in all required fields.");
        return;
    }

    if (!/^[0-9+\-\s()]{7,20}$/.test(contact)) {
        alert("Please enter a valid contact number.");
        return;
    }

const customerData = {
    id: index === "" ? generateCustomerID() : customers[index].id,
    name: name,
    contact: contact,
    email: email,
    address: address
};

if (index === "") {

    customers.push(customerData);

    saveCustomers();
    displayCustomers();
    closeCustomerForm();

    showSuccessPopup("Success!", "Customer Added Successfully!");

} else {

    customers[index] = customerData;

    saveCustomers();
    displayCustomers();
    closeCustomerForm();

    showSuccessPopup("Updated!", "Customer Updated Successfully!");
}

});

// EDIT CUSTOMER

function editCustomer(index) {

    const customer = customers[index];

    document.getElementById("customerIndex").value = index;
    document.getElementById("customerName").value = customer.name;
    document.getElementById("customerContact").value = customer.contact;
    document.getElementById("customerEmail").value = customer.email;
    document.getElementById("customerAddress").value = customer.address;

    document.getElementById("formTitle").textContent = "Update Customer";
    document.getElementById("saveButton").textContent = "Update Customer";

    customerModal.style.display = "flex";
}

// DELETE CUSTOMER

function deleteCustomer(index) {

    const confirmDelete = confirm("Are you sure you want to delete this customer?");

    if (confirmDelete) {

        customers.splice(index, 1);

        saveCustomers();
        displayCustomers();

       showSuccessPopup("Deleted!", "Customer Deleted Successfully!");
    }
}

// CLOSE MODAL WHEN CLICKING OUTSIDE

customerModal.addEventListener("click", function(event) {
    if (event.target === customerModal) {
        closeCustomerForm();
    }
});

// INITIAL DISPLAY

displayCustomers();