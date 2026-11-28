// ==============================
// POS DATA
// ==============================

let products = JSON.parse(localStorage.getItem("products")) || [];

let customers = JSON.parse(localStorage.getItem("customers")) || [];

let orders = JSON.parse(localStorage.getItem("orders")) || [];

let cart = [];

let selectedCategory = "All";


// TAX RATE

// Currently 0%. Change this if your coursework requires a tax rate.

const TAX_RATE = 0;


// ==============================
// HTML ELEMENTS
// ==============================

const productGrid = document.getElementById("productGrid");

const cartItems = document.getElementById("cartItems");

const searchProduct = document.getElementById("searchProduct");

const customerSelect = document.getElementById("customerSelect");

// ==============================
// PRODUCT EMOJIS
// ==============================

function getProductEmoji(product) {

    const name = product.name.toLowerCase().trim();
    const category = product.category.toLowerCase().trim();

    // CAKES & BAKERY

    if (name.includes("chocolate cake")) return "🎂";
    if (name.includes("cake")) return "🍰";
    if (name.includes("cupcake")) return "🧁";
    if (name.includes("donut") || name.includes("doughnut")) return "🍩";
    if (name.includes("bread")) return "🍞";
    if (name.includes("bun")) return "🥯";
    if (name.includes("croissant")) return "🥐";
    if (name.includes("cookie")) return "🍪";
    if (name.includes("biscuit")) return "🧇";
    if (name.includes("pie")) return "🥧";

    // DAIRY PRODUCTS

    if (name.includes("milk")) return "🥛";
    if (name.includes("cheese")) return "🧀";
    if (name.includes("butter")) return "🧈";
    if (name.includes("yogurt") || name.includes("yoghurt")) return "🥣";
    if (name.includes("ice cream")) return "🍦";
    if (name.includes("cream")) return "🥛";

    // GROCERY PRODUCTS

    if (name.includes("rice")) return "🍚";
    if (name.includes("sugar")) return "🍬";
    if (name.includes("flour")) return "🌾";
    if (name.includes("salt")) return "🧂";
    if (name.includes("oil")) return "🫗";
    if (name.includes("egg")) return "🥚";
    if (name.includes("noodles")) return "🍜";
    if (name.includes("pasta")) return "🍝";

    // BEVERAGES

    if (name.includes("water")) return "💧";
    if (name.includes("juice")) return "🧃";
    if (name.includes("cola") || name.includes("coke")) return "🥤";
    if (name.includes("coffee")) return "☕";
    if (name.includes("tea")) return "🍵";
    if (name.includes("energy drink")) return "⚡";

    // SNACKS & CHOCOLATES

    if (name.includes("chocolate")) return "🍫";
    if (name.includes("chips")) return "🍟";
    if (name.includes("popcorn")) return "🍿";
    if (name.includes("candy")) return "🍬";
    if (name.includes("peanut")) return "🥜";
    if (name.includes("sandwich")) return "🥪";

    // FRUITS

    if (name.includes("apple")) return "🍎";
    if (name.includes("banana")) return "🍌";
    if (name.includes("orange")) return "🍊";
    if (name.includes("grape")) return "🍇";
    if (name.includes("watermelon")) return "🍉";
    if (name.includes("mango")) return "🥭";
    if (name.includes("pineapple")) return "🍍";
    if (name.includes("strawberry")) return "🍓";

    // VEGETABLES

    if (name.includes("carrot")) return "🥕";
    if (name.includes("tomato")) return "🍅";
    if (name.includes("potato")) return "🥔";
    if (name.includes("onion")) return "🧅";
    if (name.includes("corn")) return "🌽";

    // HOUSEHOLD

    if (name.includes("soap")) return "🧼";
    if (name.includes("detergent")) return "🧺";
    if (name.includes("tissue")) return "🧻";
    if (name.includes("cleaner")) return "🧹";

    // PERSONAL CARE

    if (name.includes("shampoo")) return "🧴";
    if (name.includes("toothpaste")) return "🪥";
    if (name.includes("toothbrush")) return "🪥";
    if (name.includes("perfume")) return "🌸";
    if (name.includes("lotion")) return "🧴";

    // CATEGORY DEFAULTS

    switch (category) {

        case "grocery":
            return "🛍️";

        case "dairy":
            return "🥛";

        case "beverages":
            return "🥤";

        case "bakery":
            return "🍞";

        case "snacks":
            return "🍿";

        case "household":
            return "🧹";

        case "personal care":
            return "🧴";

        default:
            return "📦";
    }

}


// ==============================
// DISPLAY PRODUCTS
// ==============================

function displayProducts() {

    productGrid.innerHTML = "";

    const searchValue = searchProduct.value.toLowerCase();

    const filteredProducts = products.filter(product => {

        const matchesSearch = product.name.toLowerCase().includes(searchValue);

        const matchesCategory =
            selectedCategory === "All" ||
            product.category === selectedCategory;

        return matchesSearch && matchesCategory;

    });


    document.getElementById("productCount").textContent =
        filteredProducts.length + " Products";


    document.getElementById("emptyProducts").style.display =
        filteredProducts.length === 0 ? "block" : "none";


    filteredProducts.forEach(product => {

        const stock = Number(product.stock) || 0;

        const isOutOfStock = stock <= 0;

        const card = document.createElement("div");

        card.className = "product-card";

        if (isOutOfStock) {
            card.classList.add("out-of-stock");
        }


        const image = document.createElement("div");

        image.className = "product-image";

        image.textContent = getProductEmoji(product);


        const name = document.createElement("h3");

        name.textContent = product.name;


        const category = document.createElement("p");

        category.className = "product-category";

        category.textContent = product.category;


        const bottom = document.createElement("div");

        bottom.className = "product-bottom";


        const price = document.createElement("span");

        price.className = "product-price";

        price.textContent = "Rs. " + Number(product.price).toFixed(2);


        const stockText = document.createElement("span");

        stockText.className = "product-stock";

        stockText.textContent = "Stock: " + stock;


        bottom.append(price, stockText);


        const addButton = document.createElement("button");

        addButton.className = "add-product-btn";

        addButton.textContent = isOutOfStock ? "Out of Stock" : "+ Add to Cart";

        addButton.disabled = isOutOfStock;


        addButton.addEventListener("click", function() {

            addToCart(product.id);

        });


        card.append(image, name, category, bottom, addButton);

        productGrid.appendChild(card);

    });

}


// ==============================
// CATEGORY FILTER
// ==============================

document.querySelectorAll(".category-btn").forEach(button => {

    button.addEventListener("click", function() {

        document.querySelectorAll(".category-btn").forEach(btn => {
            btn.classList.remove("active");
        });

        this.classList.add("active");

        selectedCategory = this.dataset.category;

        displayProducts();

    });

});


// ==============================
// SEARCH PRODUCTS
// ==============================

searchProduct.addEventListener("input", displayProducts);


// ==============================
// ADD TO CART
// ==============================

function addToCart(productID) {

    const product = products.find(item => item.id === productID);

    if (!product) return;

    const existingItem = cart.find(item => item.id === productID);

    const currentQuantity = existingItem ? existingItem.quantity : 0;

    if (currentQuantity >= Number(product.stock)) {

        alert("Not enough stock available!");

        return;
    }


    if (existingItem) {

        existingItem.quantity++;

    } else {

        cart.push({

            id: product.id,

            name: product.name,

            price: Number(product.price),

            quantity: 1

        });

    }

    displayCart();

}


// ==============================
// DISPLAY CART
// ==============================

function displayCart() {

    cartItems.innerHTML = "";

    if (cart.length === 0) {

        cartItems.innerHTML = `
            <div class="empty-cart">

                <div>🛒</div>

                <h3>Your cart is empty</h3>

                <p>Add products to start a sale.</p>

            </div>
        `;

    }


    cart.forEach(item => {

        const product = products.find(product => product.id === item.id);

        const emoji = product ? getProductEmoji(product) : "📦";

        const cartItem = document.createElement("div");

        cartItem.className = "cart-item";


        const info = document.createElement("div");

        info.className = "cart-item-info";


        const image = document.createElement("div");

        image.className = "cart-item-image";

        image.textContent = emoji;


        const details = document.createElement("div");

        details.className = "cart-item-details";


        const name = document.createElement("h4");

        name.textContent = item.name;


        const price = document.createElement("p");

        price.textContent = "Rs. " + (item.price * item.quantity).toFixed(2);


        details.append(name, price);

        info.append(image, details);


        const controls = document.createElement("div");

        controls.className = "quantity-control";


        const minus = document.createElement("button");

        minus.textContent = "−";

        minus.addEventListener("click", function() {

            changeQuantity(item.id, -1);

        });


        const quantity = document.createElement("span");

        quantity.textContent = item.quantity;


        const plus = document.createElement("button");

        plus.textContent = "+";

        plus.addEventListener("click", function() {

            changeQuantity(item.id, 1);

        });


        controls.append(minus, quantity, plus);

        cartItem.append(info, controls);

        cartItems.appendChild(cartItem);

    });


    updateBill();

}


// ==============================
// CHANGE QUANTITY
// ==============================

function changeQuantity(productID, change) {

    const item = cart.find(item => item.id === productID);

    const product = products.find(product => product.id === productID);

    if (!item || !product) return;


    const newQuantity = item.quantity + change;


    if (newQuantity <= 0) {

        cart = cart.filter(item => item.id !== productID);

    } else if (newQuantity > Number(product.stock)) {

        alert("Not enough stock available!");

        return;

    } else {

        item.quantity = newQuantity;

    }

    displayCart();

}


// ==============================
// UPDATE BILL
// ==============================

function updateBill() {

    let subtotal = 0;

    let totalQuantity = 0;


    cart.forEach(item => {

        subtotal += item.price * item.quantity;

        totalQuantity += item.quantity;

    });


    const tax = subtotal * TAX_RATE;

    const total = subtotal + tax;


    document.getElementById("subtotal").textContent =
        "Rs. " + subtotal.toFixed(2);


    document.getElementById("taxAmount").textContent =
        "Rs. " + tax.toFixed(2);


    document.getElementById("totalAmount").textContent =
        "Rs. " + total.toFixed(2);


    document.getElementById("cartCount").textContent =
        totalQuantity;


    document.getElementById("checkoutBtn").disabled =
        cart.length === 0;

}


// ==============================
// LOAD CUSTOMERS
// ==============================

function loadCustomers() {

    customerSelect.innerHTML = `
        <option value="">Walk-in Customer</option>
    `;


    customers.forEach(customer => {

        const option = document.createElement("option");

        option.value = customer.id;

        option.textContent = customer.id + " - " + customer.name;

        customerSelect.appendChild(option);

    });

}


// ==============================
// CLEAR CART
// ==============================

document.getElementById("clearCartBtn").addEventListener("click", function() {

    if (cart.length === 0) {

        alert("Your cart is already empty!");

        return;

    }


    if (confirm("Are you sure you want to clear the cart?")) {

        cart = [];

        displayCart();

    }

});


// ==============================
// COMPLETE SALE
// ==============================

document.getElementById("checkoutBtn").addEventListener("click", function() {

    if (cart.length === 0) {

        alert("Please add products to the cart!");

        return;

    }


    // Check stock again before checkout

    for (const item of cart) {

        const product = products.find(product => product.id === item.id);

        if (!product || Number(product.stock) < item.quantity) {

            alert("Insufficient stock for " + item.name + "!");

            return;

        }

    }


    const subtotal = cart.reduce((sum, item) => {

        return sum + item.price * item.quantity;

    }, 0);


    const tax = subtotal * TAX_RATE;

    const total = subtotal + tax;


    const selectedCustomer = customers.find(customer =>
        customer.id === customerSelect.value
    );


    // GENERATE ORDER ID

    let lastOrderID = Number(localStorage.getItem("lastOrderID")) || 0;

    orders.forEach(order => {

        const match = String(order.id).match(/^ORD(\d+)$/);

        if (match) {

            lastOrderID = Math.max(lastOrderID, Number(match[1]));

        }

    });


    lastOrderID++;

    localStorage.setItem("lastOrderID", lastOrderID);


    const orderID = "ORD" + String(lastOrderID).padStart(3, "0");


    // CREATE ORDER

    const order = {

        id: orderID,

        customerID: selectedCustomer ? selectedCustomer.id : "Walk-in",

        customerName: selectedCustomer ? selectedCustomer.name : "Walk-in Customer",

        items: cart.map(item => ({

            id: item.id,

            name: item.name,

            price: item.price,

            quantity: item.quantity

        })),

        subtotal: subtotal,

        tax: tax,

        total: total,

        date: new Date().toISOString(),

        status: "Completed"

    };


    // SAVE ORDER

    orders.push(order);

    localStorage.setItem("orders", JSON.stringify(orders));


    // UPDATE PRODUCT STOCK

    cart.forEach(item => {

        const product = products.find(product => product.id === item.id);

        product.stock = Number(product.stock) - item.quantity;

    });


    localStorage.setItem("products", JSON.stringify(products));


    // CLEAR CART

    cart = [];

    displayProducts();

    displayCart();

    customerSelect.value = "";


    // SHOW SUCCESS POPUP

    showSuccessPopup(
        "Sale Completed!",
        "Order " + orderID + " has been saved successfully!"
    );

});


// ==============================
// SUCCESS POPUP
// ==============================

function showSuccessPopup(title, message) {

    document.getElementById("successTitle").textContent = title;

    document.getElementById("successMessage").textContent = message;

    document.getElementById("successOverlay").style.display = "flex";

}


function closeSuccessPopup() {

    document.getElementById("successOverlay").style.display = "none";

}


// ==============================
// INITIAL LOAD
// ==============================

loadCustomers();

displayProducts();

displayCart();