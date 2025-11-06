let products = [];
let cart = [];
const whatsappNumber = "6281234567890"; // Replace with your WhatsApp number

// Fetch product data from the JSON file
fetch('products.json')
    .then(response => response.json())
    .then(data => {
        products = data;
        renderProducts();
    })
    .catch(error => console.error('Error fetching products:', error));

// Function to format price into Rupiah currency
const formatPrice = (price) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(price);
};

// Function to display a short message
const showMessage = (msg) => {
    const messageBox = document.getElementById('messageBox');
    messageBox.textContent = msg;
    messageBox.style.display = 'block';
    setTimeout(() => {
        messageBox.style.display = 'none';
    }, 2000);
};

// Function to copy text to clipboard
function copyToClipboard(text) {
    const tempInput = document.createElement('textarea');
    tempInput.value = text;
    document.body.appendChild(tempInput);
    tempInput.select();
    document.execCommand('copy');
    document.body.removeChild(tempInput);
    showMessage('Link copied to clipboard!');
}

// Render products from JavaScript data
const renderProducts = () => {
    const container = document.getElementById('products-container');
    container.innerHTML = products.map((product, index) => `
        <div class="product">
            <img src="${product.img}" alt="${product.name}">
            <h3>${product.name}</h3>
            <p>${formatPrice(product.price)}</p>
            <button class="btn buy-btn" onclick="addToCart('${product.name}', ${product.price})">Buy</button>
            <button class="btn" onclick="showProductDetail(${index})">View Details</button>
            <div class="share-options">
                <button class="icon-btn" onclick="shareProduct('${product.name}')">🔗</button>
            </div>
        </div>
    `).join('');
};

// Function to show product details
function showProductDetail(index) {
    const product = products[index];
    const modal = document.getElementById('detailModal');
    const content = document.getElementById('detailContent');

    content.innerHTML = `
        <h2>${product.name}</h2>
        <img src="${product.img}" alt="${product.name}">
        <p><strong>Price:</strong> ${formatPrice(product.price)}</p>
        <p>${product.description}</p>
        <button class="btn" onclick="document.getElementById('detailModal').style.display='none'">Close</button>
    `;
    modal.style.display = 'flex';
}

// Function when "Buy" button is clicked
function addToCart(name, price) {
    const item = cart.find(p => p.name === name);
    if (item) {
        item.qty++;
    } else {
        cart.push({ name, price, qty: 1 });
    }
    renderCart();
    showMessage('Product added to cart!');
}

// Function to increase quantity in cart
function increaseQty(index) {
    cart[index].qty++;
    renderCart();
}

// Function to decrease quantity in cart
function decreaseQty(index) {
    if (cart[index].qty > 1) {
        cart[index].qty--;
    } else {
        removeItem(index);
    }
    renderCart();
}

function renderCart() {
    const cartItems = document.getElementById('cartItems');
    const cartTotal = document.getElementById('cartTotal');
    cartItems.innerHTML = '';
    let total = 0;
    cart.forEach((item, i) => {
        total += item.price * item.qty;
        cartItems.innerHTML += `
            <div class="cart-item">
                <span>${item.name}</span>
                <div class="item-qty-control">
                    <button onclick="decreaseQty(${i})">-</button>
                    <span>${item.qty}</span>
                    <button onclick="increaseQty(${i})">+</button>
                </div>
                <span class="price">${formatPrice(item.price * item.qty)}</span>
            </div>
        `;
    });
    cartTotal.textContent = formatPrice(total);
}

function removeItem(index) {
    cart.splice(index, 1);
    renderCart();
}

function checkout() {
    if (cart.length === 0) {
        showMessage('Your cart is empty!');
        return;
    }
    
    showMessage('Your order is ready! Please continue on WhatsApp.');

    let text = 'Hello, I would like to order:%0A';
    cart.forEach(item => {
        text += `- ${item.name} x${item.qty} = ${formatPrice(item.price * item.qty)}%0A`;
    });
    const total = cart.reduce((acc, item) => acc + item.price * item.qty, 0);
    text += `Total: ${formatPrice(total)}`;
    
    setTimeout(() => {
        window.open(`https://wa.me/${whatsappNumber}?text=${text}`, '_blank');
    }, 1000);
}

function toggleCart() {
    const modal = document.getElementById('cartModal');
    modal.style.display = modal.style.display === 'flex' ? 'none' : 'flex';
}

// Function to close modal when clicking outside the box
function closeModalOnOutsideClick(event, modalId) {
    const modal = document.getElementById(modalId);
    if (event.target === modal) {
        modal.style.display = 'none';
    }
}

function shareProduct(productName) {
    const url = window.location.href + '?product=' + encodeURIComponent(productName);
    if (navigator.share) {
        navigator.share({ title: productName, url });
    } else {
        copyToClipboard(url);
    }
}

function shareCart() {
    let text = 'My cart:%0A';
    cart.forEach(item => {
        text += `- ${item.name} x${item.qty} = ${formatPrice(item.price * item.qty)}%0A`;
    });
    const total = cart.reduce((acc, item) => acc + item.price * item.qty, 0);
    text += `Total: ${formatPrice(total)}`;
    const url = window.location.href + '?cart';
    if (navigator.share) {
        navigator.share({ title: 'Cart', text, url });
    } else {
        copyToClipboard(url);
    }
}

function shareSite() {
    const url = window.location.href;
    if (navigator.share) {
        navigator.share({ title: 'Minimalist Shop', url });
    } else {
        copyToClipboard(url);
    }
}