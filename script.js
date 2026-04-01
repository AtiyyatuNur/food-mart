'use strict';

// DOM Elements
const elements = {
  addToCartBtns: document.querySelectorAll('.add-to-cart-btn'),
  cartIcon: document.querySelector('.cart-icon'),
  cartCount: document.querySelector('.cart-count'),
  cartSection: document.getElementById('cartSection'),
  cartItems: document.getElementById('cart-items'),
  cartSummary: document.querySelector('.cart-summary'),
  subtotal: document.getElementById('subtotal'),
  discount: document.getElementById('discount'),
  amountDue: document.getElementById('amount-due'),
  checkoutBtn: document.querySelector('.checkout-btn'),
  foodSection: document.querySelector('.food'),
  header: document.querySelector('.header'),
  paymentSection: document.getElementById('paymentSection'),
  successSection: document.getElementById('successSection'),
  paymentForm: document.getElementById('paymentForm'),
  cancelPaymentBtn: document.getElementById('cancelPaymentBtn'),
  submitPaymentBtn: document.getElementById('submitPaymentBtn'),
  doneBtn: document.getElementById('doneBtn'),
  paymentOptions: document.querySelectorAll('.payment-option'),
  remitaPayment: document.getElementById('remitaPayment'),
  transferPayment: document.getElementById('transferPayment'),
  backToShopBtn: document.getElementById('backToShopBtn'),
  backToShopHeaderBtn: document.getElementById('backToShopHeaderBtn'),
};

// Cart state
let cart = [];
let selectedPaymentMethod = null;

// Utility Functions
function extractPrice(value) {
  return parseInt(value.split('-')[1]);
}

function extractQuantity(value) {
  return value.split('-')[0];
}

function formatCurrency(amount) {
  return `₦${amount.toLocaleString()}`;
}

function generateRRR() {
  return Math.floor(100000000000 + Math.random() * 900000000000).toString();
}

function saveCartToLocalStorage() {
  localStorage.setItem('cart', JSON.stringify(cart));
}

function loadCartFromLocalStorage() {
  const storedCart = localStorage.getItem('cart');
  if (storedCart) {
    cart = JSON.parse(storedCart);
    updateCartCount();
  }
}

// Cart Functions
function updateCartCount() {
  const totalItems = cart.reduce((sum, item) => sum + item.count, 0);
  elements.cartCount.textContent = totalItems;
}

function calculateTotals() {
  const subtotal = cart.reduce((sum, item) => sum + item.totalPrice, 0);

  let discount = 0;
  if (subtotal > 10000) {
    discount = subtotal * 0.07;
  } else if (subtotal > 5000) {
    discount = subtotal * 0.05;
  }

  const amountDue = subtotal - discount;

  elements.subtotal.textContent = formatCurrency(subtotal);
  elements.discount.textContent = `-${formatCurrency(discount)}`;
  elements.amountDue.textContent = formatCurrency(amountDue);

  return { subtotal, discount, amountDue };
}

function renderCart() {
  elements.cartItems.innerHTML = '';

  if (cart.length === 0) {
    elements.cartSummary.classList.add('hidden');
    elements.cartItems.innerHTML = `
      <div class="back-to-shop-container">
        <p class="empty-cart">Your cart is empty. Start shopping!</p>
      </div>
    `;
    return;
  }
  
  elements.cartSummary.classList.remove('hidden');

  cart.forEach((item, index) => {
    const cartItem = document.createElement('div');
    cartItem.classList.add('cart-item');

    const priceDisplay =
      item.count > 1
        ? `${formatCurrency(item.price)} × ${item.count} = ${formatCurrency(
            item.totalPrice
          )}`
        : formatCurrency(item.price);

    cartItem.innerHTML = `
      <div class="cart-item-info">
        <h4>${item.name} ${item.count > 1 ? 'x' + item.count : ''}</h4>
        <p>${item.quantity}</p>
        <p class="item-unit-price">${priceDisplay}</p>
      </div>
      <div class="cart-item-price">${formatCurrency(item.totalPrice)}</div>
      <button class="remove-btn" data-index="${index}">Remove</button>
    `;
    elements.cartItems.appendChild(cartItem);
  });

  document.querySelectorAll('.remove-btn').forEach((btn) => {
    btn.addEventListener('click', function () {
      removeFromCart(parseInt(this.dataset.index));
    });
  });

  calculateTotals();
}

function addToCart(itemName, quantity, price) {
  const existingItemIndex = cart.findIndex(
    (item) => item.name === itemName && item.quantity === quantity
  );

  if (existingItemIndex !== -1) {
    cart[existingItemIndex].count += 1;
    cart[existingItemIndex].totalPrice += price;
  } else {
    cart.push({
      name: itemName,
      quantity: quantity,
      price: price,
      count: 1,
      totalPrice: price,
    });
  }

  updateCartCount();
  saveCartToLocalStorage();
}

function removeFromCart(index) {
  if (cart[index].count > 1) {
    cart[index].count -= 1;
    cart[index].totalPrice -= cart[index].price;
  } else {
    cart.splice(index, 1);
  }
  updateCartCount();
  renderCart();
  saveCartToLocalStorage();
}

// View Functions
function showCart() {
  hideAllSections();
  elements.cartSection.classList.remove('hidden');
  elements.foodSection.style.display = 'none';
  renderCart();
  elements.cartSection.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

function hideCart() {
  elements.cartSection.classList.add('hidden');
  elements.foodSection.style.display = 'block';
  elements.header.style.display = 'block';
}

function showPayment() {
  const totals = calculateTotals();
  const formattedAmount = formatCurrency(totals.amountDue);

  hideAllSections();
  elements.cartSummary.classList.add('hidden');

  elements.paymentSection.classList.remove('hidden');

  document.getElementById('payment-total').textContent = formattedAmount;
  document.getElementById('bank-amount').textContent = formattedAmount;
  document.getElementById('note-amount').textContent = formattedAmount;
  document.getElementById('remita-amount').textContent = formattedAmount;

  selectedPaymentMethod = null;
  elements.submitPaymentBtn.disabled = true;
  elements.remitaPayment.style.display = 'none';
  elements.transferPayment.style.display = 'none';

  elements.paymentOptions.forEach((option) => {
    option.classList.remove('selected');
  });

  elements.paymentSection.scrollIntoView({
    behavior: 'smooth',
    block: 'start',
  });
}

function showSuccess(customerData) {
  const totals = calculateTotals();

  hideAllSections();
  elements.successSection.classList.remove('hidden');

  const paymentMethodText =
    selectedPaymentMethod === 'remita' ? 'Remita Payment' : 'Bank Transfer';

  document.getElementById('success-total').textContent = formatCurrency(
    totals.amountDue
  );
  document.getElementById('customer-name').textContent = customerData.fullName;
  document.getElementById('summary-name').textContent = customerData.fullName;
  document.getElementById('summary-phone').textContent = customerData.phone;
  document.getElementById('summary-address').textContent = customerData.address;
  document.querySelector(
    '.payment-method'
  ).innerHTML = ` <strong>Payment:</strong> ${paymentMethodText}`;
  document.getElementById('refNumber').textContent = `#TFM${Date.now()
    .toString()
    .slice(-6)}`;

  elements.successSection.scrollIntoView({
    behavior: 'smooth',
    block: 'center',
  });

  // Clear cart immediately after successful payment
  cart = [];
  updateCartCount();
  saveCartToLocalStorage();

  // Redirect to home page after 6 seconds
  setTimeout(() => {
    location.reload();
  }, 6000);
}

function backToCart() {
  elements.paymentSection.classList.add('hidden');
  elements.cartSection.classList.remove('hidden');
  elements.foodSection.style.display = 'none';
  elements.cartSummary.classList.remove('hidden');
  renderCart();
}

function hideAllSections() {
  elements.header.style.display = 'none';
  elements.foodSection.style.display = 'none';
  elements.cartSection.classList.add('hidden');
  elements.paymentSection.classList.add('hidden');
  elements.successSection.classList.add('hidden');
}

function resetApp() {
  cart = [];
  updateCartCount();
  saveCartToLocalStorage();
  location.reload();
}

// Event Listeners
elements.addToCartBtns.forEach((btn) => {
  btn.addEventListener('click', function () {
    const foodItem = this.closest('.food-item');
    const itemName = foodItem.querySelector('h3').textContent;
    const quantitySelect = foodItem.querySelector('.quantity-select');
    const selectedOption = quantitySelect.value;

    addToCart(
      itemName,
      extractQuantity(selectedOption),
      extractPrice(selectedOption)
    );
  });
});

elements.cartIcon.addEventListener('click', function () {
  if (elements.cartSection.classList.contains('hidden')) {
    showCart();
  } else {
    hideCart();
  }
});

elements.checkoutBtn.addEventListener('click', function () {
  if (cart.length === 0) return;
  showPayment();
});

elements.cancelPaymentBtn.addEventListener('click', backToCart);

elements.backToShopHeaderBtn.addEventListener('click', hideCart);

elements.backToShopBtn.addEventListener('click', hideCart);

elements.paymentOptions.forEach((option) => {
  option.addEventListener('click', function () {
    selectedPaymentMethod = this.dataset.method;

    elements.paymentOptions.forEach((opt) => opt.classList.remove('selected'));
    this.classList.add('selected');

    elements.remitaPayment.style.display = 'none';
    elements.transferPayment.style.display = 'none';

    if (selectedPaymentMethod === 'remita') {
      elements.remitaPayment.style.display = 'block';
      const rrr = generateRRR();
      document.getElementById('rrrCode').textContent = rrr;
    } else if (selectedPaymentMethod === 'transfer') {
      elements.transferPayment.style.display = 'block';
    }

    elements.submitPaymentBtn.disabled = false;
  });
});

elements.paymentForm.addEventListener('submit', function (e) {
  e.preventDefault();

  const customerData = {
    fullName: document.getElementById('fullName').value.trim(),
    phone: document.getElementById('phone').value.trim(),
    address: document.getElementById('address').value.trim(),
  };

  if (!customerData.fullName || !customerData.phone || !customerData.address) {
    alert('Please fill in all required fields!');
    return;
  }

  if (!selectedPaymentMethod) {
    alert('Please select a payment method!');
    return;
  }

  showSuccess(customerData);
});

elements.doneBtn.addEventListener('click', resetApp);

// Initialize
loadCartFromLocalStorage();
updateCartCount();
