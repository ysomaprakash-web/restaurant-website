let cart = [];

// ===== NAVBAR SCROLL =====
window.addEventListener('scroll', () => {
    const header = document.getElementById('navbar');
    if (window.scrollY > 50) {
        header.classList.add('scrolled');
    } else {
        header.classList.remove('scrolled');
    }
});

// ===== HAMBURGER MENU =====
function toggleMenu() {
    const nav = document.getElementById('nav-links');
    nav.classList.toggle('open');
}

// Close menu when nav link clicked
document.addEventListener('DOMContentLoaded', () => {
    const links = document.querySelectorAll('nav a');
    links.forEach(link => {
        link.addEventListener('click', () => {
            document.getElementById('nav-links').classList.remove('open');
        });
    });

    // Set min date for booking to today
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('date').min = today;
});

// ===== CATEGORY FILTER =====
function filterMenu(category) {
    // Update active tab
    document.querySelectorAll('.tab').forEach(tab => tab.classList.remove('active'));
    event.target.classList.add('active');

    // Show/hide cards
    const cards = document.querySelectorAll('.card');
    cards.forEach(card => {
        if (category === 'all' || card.dataset.category === category) {
            card.classList.remove('hidden');
        } else {
            card.classList.add('hidden');
        }
    });
}

// ===== CART =====
function addToCart(name, price) {
    let item = cart.find(i => i.name === name);
    if (item) {
        item.quantity++;
    } else {
        cart.push({ name: name, price: price, quantity: 1 });
    }
    displayCart();
    updateBadge();

    // Show toast
    showToast(`✅ ${name} added to cart!`);
}

function displayCart() {
    const cartDiv = document.getElementById('cart-items');
    const cartSummary = document.getElementById('cart-summary');

    if (cart.length === 0) {
        cartDiv.innerHTML = `
            <div class="empty-cart">
                <p>🍽 Your cart is empty</p>
                <a href="#menu" class="btn">Browse Menu</a>
            </div>`;
        cartSummary.style.display = 'none';
        return;
    }

    let subtotal = 0;
    cartDiv.innerHTML = '';

    cart.forEach((item, index) => {
        const itemTotal = item.price * item.quantity;
        subtotal += itemTotal;

        cartDiv.innerHTML += `
        <div class="cart-item">
            <span class="cart-item-name">${item.name}</span>
            <div class="cart-item-controls">
                <button onclick="decrease(${index})">−</button>
                <span class="qty-display">${item.quantity}</span>
                <button onclick="increase(${index})">+</button>
            </div>
            <span class="cart-item-price">₹${itemTotal}</span>
            <button class="remove-btn" onclick="removeItem(${index})">🗑 Remove</button>
        </div>`;
    });

    const gst = Math.round(subtotal * 0.05);
    const total = subtotal + gst;

    document.getElementById('subtotal').textContent = '₹' + subtotal;
    document.getElementById('gst').textContent = '₹' + gst;
    document.getElementById('total').textContent = '₹' + total;
    cartSummary.style.display = 'block';
}

function increase(index) {
    cart[index].quantity++;
    displayCart();
    updateBadge();
}

function decrease(index) {
    if (cart[index].quantity > 1) {
        cart[index].quantity--;
    } else {
        cart.splice(index, 1);
    }
    displayCart();
    updateBadge();
}

function removeItem(index) {
    const name = cart[index].name;
    cart.splice(index, 1);
    displayCart();
    updateBadge();
    showToast(`🗑 ${name} removed from cart`);
}

function updateBadge() {
    const badge = document.getElementById('cart-badge');
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    badge.textContent = totalItems;
}

// ===== BOOKING VALIDATION =====
function confirmBooking() {
    const name = document.getElementById('name').value.trim();
    const phone = document.getElementById('phone').value.trim();
    const date = document.getElementById('date').value;
    const time = document.getElementById('time').value;
    const msg = document.getElementById('booking-msg');

    if (!name) {
        showMsg(msg, '⚠ Please enter your name!', 'error');
        return;
    }
    if (!phone || phone.length < 10) {
        showMsg(msg, '⚠ Please enter a valid phone number!', 'error');
        return;
    }
    if (!date) {
        showMsg(msg, '⚠ Please select a date!', 'error');
        return;
    }
    if (!time) {
        showMsg(msg, '⚠ Please select a time!', 'error');
        return;
    }

    showMsg(msg, `✅ Booking confirmed for ${name} on ${date} at ${time}! See you soon 🎉`, 'success');
}

function showMsg(el, text, type) {
    el.textContent = text;
    el.className = 'booking-msg ' + type;
    setTimeout(() => {
        el.style.display = 'none';
        el.className = 'booking-msg';
    }, 5000);
}

// ===== WHATSAPP ORDER =====
function sendWhatsApp() {
    if (cart.length === 0) {
        alert('🛒 Your cart is empty! Please add items first.');
        return;
    }

    const name = document.getElementById('name').value.trim();
    const phone = document.getElementById('phone').value.trim();
    const date = document.getElementById('date').value;
    const time = document.getElementById('time').value;
    const guests = document.getElementById('guests').value;

    if (!name || !phone || !date || !time) {
        alert('⚠ Please fill in your booking details first (Name, Phone, Date, Time)!');
        document.getElementById('booking').scrollIntoView({ behavior: 'smooth' });
        return;
    }

    let subtotal = 0;
    let orderLines = '';
    cart.forEach((item, i) => {
        subtotal += item.price * item.quantity;
        orderLines += `${i + 1}. ${item.name} x${item.quantity} = ₹${item.price * item.quantity}%0A`;
    });

    const gst = Math.round(subtotal * 0.05);
    const total = subtotal + gst;

    const message =
        `🍽 *NEW ORDER - Royal Restaurant*%0A%0A` +
        `*Order Details:*%0A${orderLines}%0A` +
        `Subtotal: ₹${subtotal}%0A` +
        `GST (5%%): ₹${gst}%0A` +
        `*Total: ₹${total}*%0A%0A` +
        `*Customer Details:*%0A` +
        `Name: ${name}%0A` +
        `Phone: ${phone}%0A` +
        `Date: ${date}%0A` +
        `Time: ${time}%0A` +
        `Guests: ${guests}%0A%0A` +
        `Payment: Done ✅`;

    // ⚠ IMPORTANT: Replace 919876543210 with YOUR restaurant's WhatsApp number
    const restaurantNumber = '919876543210';
    const url = `https://wa.me/${restaurantNumber}?text=${message}`;
    window.open(url, '_blank');
}

// ===== TOAST NOTIFICATION =====
function showToast(msg) {
    let toast = document.getElementById('toast');
    if (!toast) {
        toast = document.createElement('div');
        toast.id = 'toast';
        toast.style.cssText = `
            position: fixed; bottom: 30px; left: 50%; transform: translateX(-50%);
            background: #1c1c1c; color: white; padding: 14px 28px;
            border-radius: 50px; font-family: 'Nunito', sans-serif;
            font-weight: 700; font-size: 14px; z-index: 9999;
            border: 1px solid rgba(255,215,0,0.3);
            box-shadow: 0 8px 30px rgba(0,0,0,0.5);
            transition: opacity 0.3s;
        `;
        document.body.appendChild(toast);
    }
    toast.textContent = msg;
    toast.style.opacity = '1';
    clearTimeout(window._toastTimer);
    window._toastTimer = setTimeout(() => { toast.style.opacity = '0'; }, 2500);
}
