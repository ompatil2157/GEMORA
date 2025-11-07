document.addEventListener('DOMContentLoaded', () => {

    // --- State ---
    let cart = []; // Array to hold cart items { id, name, price, quantity, img }
    let isLoggedIn = false;
    let userAddress = {}; // To store address temporarily

    // --- Modal Selectors ---
    const loginModal = document.getElementById('login-modal');
    const cartModal = document.getElementById('cart-modal');
    
    // --- Button Selectors ---
    const loginBtn = document.getElementById('login-btn');
    const cartBtn = document.getElementById('cart-btn');
    const closeLoginBtn = document.getElementById('close-login');
    const closeCartBtn = document.getElementById('close-cart');
    const menuToggle = document.getElementById('menu-toggle');
    
    // --- Content Selectors ---
    const cartCountEl = document.getElementById('cart-count');
    const cartBody = document.getElementById('cart-body');
    const navLinks = document.getElementById('nav-links');
    const loginForm = document.getElementById('login-form');
    const toast = document.getElementById('toast');

    // --- Mobile Menu Toggle ---
    menuToggle.addEventListener('click', () => {
        navLinks.classList.toggle('active');
    });

    // --- Modal Logic ---
    loginBtn.addEventListener('click', () => {
        loginModal.style.display = 'block';
    });

    cartBtn.addEventListener('click', () => {
        renderCart();
        cartModal.style.display = 'block';
    });

    closeLoginBtn.addEventListener('click', () => {
        loginModal.style.display = 'none';
    });

    closeCartBtn.addEventListener('click', () => {
        cartModal.style.display = 'none';
    });

    window.addEventListener('click', (event) => {
        if (event.target == loginModal) {
            loginModal.style.display = 'none';
        }
        if (event.target == cartModal) {
            cartModal.style.display = 'none';
        }
    });

    // --- Mock Login ---
    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const mobileNumber = document.getElementById('mobile-number').value;
        if (mobileNumber.length >= 10) {
            isLoggedIn = true;
            loginModal.style.display = 'none';
            loginBtn.innerHTML = `<img src="https://img.icons8.com/material-rounded/24/000000/user.png" alt="Account"/>`; // Change icon or text
            showToast(`Logged in with ${mobileNumber}.\n(Simulation)`);
            loginForm.reset();
        } else {
            alert('Please enter a valid 10-digit mobile number.');
        }
    });

    // --- Add to Bag ---
    const addToBagButtons = document.querySelectorAll('.add-to-bag-btn');
    addToBagButtons.forEach(button => {
        button.addEventListener('click', (e) => {
            const id = e.target.dataset.id;
            const name = e.target.dataset.name;
            const price = parseFloat(e.target.dataset.price);
            const img = e.target.dataset.img; // Get the relative img URL

            // Check if item is already in cart
            const existingItem = cart.find(item => item.id === id);
            
            if (existingItem) {
                existingItem.quantity++;
            } else {
                cart.push({ id, name, price, quantity: 1, img });
            }

            updateCartCount();
            showToast(`${name} added to bag!`);
        });
    });

    // --- Cart Functions ---
    function updateCartCount() {
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        cartCountEl.textContent = totalItems;
    }

    function renderCart() {
        if (cart.length === 0) {
            cartBody.innerHTML = '<h3>Your Bag is Empty</h3><p>Looks like you haven\'t added anything yet.</p>';
            return;
        }

        let cartHTML = '<h2>My Bag</h2>';
        let total = 0;

        cart.forEach((item, index) => {
            cartHTML += `
                <div class="cart-item">
                    <img src="${item.img}" alt="${item.name}">
                    <div class="cart-item-info">
                        <h4>${item.name}</h4>
                        <p class="cart-item-price">₹${item.price.toFixed(2)}</p>
                        <p>Quantity: ${item.quantity}</p>
                        <button class="cart-item-remove" data-index="${index}">Remove</button>
                    </div>
                </div>
            `;
            total += item.price * item.quantity;
        });

        cartHTML += `
            <div class="cart-total">
                <p>Subtotal: ₹${total.toFixed(2)}</p>
            </div>
            <button class="cta-button" id="checkout-btn" style="width: 100%;">Proceed to Checkout</button>
        `;

        cartBody.innerHTML = cartHTML;

        // Add event listeners for remove buttons
        document.querySelectorAll('.cart-item-remove').forEach(button => {
            button.addEventListener('click', (e) => {
                const index = parseInt(e.target.dataset.index);
                removeFromCart(index);
            });
        });

        // Add event listener for checkout button
        document.getElementById('checkout-btn').addEventListener('click', startCheckout);
    }

    function removeFromCart(index) {
        cart.splice(index, 1);
        updateCartCount();
        renderCart();
    }
    
    // Improved Toast Notification
    let toastTimer;
    function showToast(message) {
        clearTimeout(toastTimer);
        toast.textContent = message;
        toast.className = "toast show";
        toastTimer = setTimeout(() => { 
            toast.className = toast.className.replace("show", ""); 
        }, 3000);
    }

    // --- Mock Checkout Flow ---

    // 1. Show Address Form
    function startCheckout() {
        cartBody.innerHTML = `
            <h2>Delivery Address</h2>
            <form id="address-form" class="checkout-form">
                <label for="name">Full Name</label>
                <input type="text" id="name" placeholder="Enter your full name" required>
                
                <label for="address">Address (enter any random address)</label>
                <textarea id="address" rows="3" placeholder="e.g., 123, MG Road, Camp" required></textarea>
                
                <label for="pincode">Pincode</label>
                <input type="text" id="pincode" placeholder="e.g., 411001" required>
                
                <label for="city">City</label>
                <input type="text" id="city" placeholder="e.g., Pune" required>
                
                <button type="submit" class="cta-button" style="width: 100%; margin-top: 20px;">Save Address & Continue</button>
            </form>
        `;

        document.getElementById('address-form').addEventListener('submit', (e) => {
            e.preventDefault();
            // Store address (in a real app, you'd save this)
            userAddress = {
                name: document.getElementById('name').value,
                address: document.getElementById('address').value,
                pincode: document.getElementById('pincode').value,
                city: document.getElementById('city').value
            };
            // Move to payment selection
            showPaymentSelection();
        });
    }

    // 2. NEW: Show Payment Selection
    function showPaymentSelection() {
        cartBody.innerHTML = `
            <h2>Select Payment Mode</h2>
            <form id="payment-selection-form" class="checkout-form">
                <div class="payment-option">
                    <input type="radio" id="pay-card" name="payment-mode" value="card" checked>
                    <label for="pay-card">Credit / Debit Card</label>
                    <img src="https://img.icons8.com/color/48/visa.png" alt="Visa"/>
                    <img src="https://img.icons8.com/color/48/mastercard.png" alt="Mastercard"/>
                </div>

                <div class="payment-option">
                    <input type="radio" id="pay-upi" name="payment-mode" value="upi">
                    <label for="pay-upi">UPI</label>
                    <img src="https://img.icons8.com/color/48/upi.png" alt="UPI"/>
                </div>

                <div class="payment-option">
                    <input type="radio" id="pay-wallet" name="payment-mode" value="wallets">
                    <label for="pay-wallet">Wallets</label>
                    <img src="https://img.icons8.com/color/48/paytm.png" alt="Paytm"/>
                </div>

                <div class="payment-option">
                    <input type="radio" id="pay-cod" name="payment-mode" value="cod">
                    <label for="pay-cod">Cash on Delivery (COD)</label>
                </div>
                
                <button type="submit" class="cta-button" style="width: 100%; margin-top: 20px;">Continue</button>
            </form>
        `;

        document.getElementById('payment-selection-form').addEventListener('submit', (e) => {
            e.preventDefault();
            const selectedMode = document.querySelector('input[name="payment-mode"]:checked').value;
            showPaymentDetails(selectedMode);
        });
    }

    // 3. NEW: Show Specific Payment Details Form
    function showPaymentDetails(mode) {
        let formHTML = '<h2>Payment Details</h2>';
        formHTML += `<form id="payment-details-form" class="checkout-form">`;

        switch(mode) {
            case 'card':
                formHTML += `
                    <p>Enter Card Details (Mock)</p>
                    <div class="payment-logos">
                        <img src="https://img.icons8.com/color/48/visa.png" alt="Visa"/>
                        <img src="https://img.icons8.com/color/48/mastercard.png" alt="Mastercard"/>
                        <img src="https://img.icons8.com/color/48/rupay.png" alt="Rupay"/>
                    </div>
                    <label for="card-number">Card Number (any 16 digits)</label>
                    <input type="text" id="card-number" placeholder="1234 5678 9012 3456" required>
                    <label for="card-name">Name on Card (any name)</label>
                    <input type="text" id="card-name" placeholder="Your Name" required>
                    <label for="card-expiry">Expiry (any MM/YY)</label>
                    <input type="text" id="card-expiry" placeholder="MM/YY" required>
                    <label for="card-cvv">CVV (any 3 digits)</label>
                    <input type="text" id="card-cvv" placeholder="123" required>
                `;
                break;
            case 'upi':
                formHTML += `
                    <p>Enter UPI ID (Mock)</p>
                    <label for="upi-id">UPI ID (VPA)</label>
                    <input type="text" id="upi-id" placeholder="yourname@bank" required>
                    <p class="small-text">You will receive a payment request on your UPI app.</p>
                `;
                break;
            case 'wallets':
                formHTML += `
                    <p>Select Wallet (Mock)</p>
                    <p>This is a simulation. Click "Pay Now" to continue.</p>
                    <div class="payment-logos">
                        <img src="https://img.icons8.com/color/48/paytm.png" alt="Paytm"/>
                        <img src="https://img.icons8.com/color/48/amazon-pay.png" alt="Amazon Pay"/>
                    </div>
                `;
                break;
            case 'cod':
                formHTML += `
                    <p>Cash on Delivery</p>
                    <p>You have selected to pay on delivery. Please confirm your order.</p>
                    <p class="small-text">Note: An OTP will be required to confirm this order.</p>
                `;
                break;
        }

        formHTML += `<button type="submit" class="cta-button" style="width: 100%; margin-top: 20px;">Proceed to Verify</button></form>`;
        cartBody.innerHTML = formHTML;

        // Add submit listener for this new form
        document.getElementById('payment-details-form').addEventListener('submit', (e) => {
            e.preventDefault();
            // All mock forms just lead to the OTP step
            showOtpStep();
        });
    }


    // 4. Show OTP Form
    function showOtpStep() {
        cartBody.innerHTML = `
            <h2>Verify Your Order</h2>
            <p>A 6-digit OTP has been "sent" to your registered mobile number.</p>
            <form id="otp-form" class="checkout-form">
                <label for="otp">Enter OTP (enter any 6 digits)</label>
                <input type="text" id="otp" placeholder="123456" maxlength="6" required>
                
                <button type="submit" class="cta-button" style="width: 100%; margin-top: 20px;">Confirm Order</button>
            </form>
        `;

        document.getElementById('otp-form').addEventListener('submit', (e) => {
            e.preventDefault();
            const otp = document.getElementById('otp').value;
            if (otp.length === 6) {
                placeOrder();
            } else {
                alert('Please enter a 6-digit OTP.');
            }
        });
    }

    // 5. Show Order Success
    function placeOrder() {
        // Generate the custom Order ID
        const randomPart = Math.floor(100000 + Math.random() * 900000);
        const orderId = `#GM1570${randomPart}`;

        cartBody.innerHTML = `
            <div class="order-success">
                <img src="https://img.icons8.com/fluency/96/ok.png" alt="Success"/>
                <h2>Order Placed Successfully!</h2>
                <p>Thank you for your purchase.</p>
                <p>Your Order ID is:</p>
                <h3 id="order-id">${orderId}</h3>
                <br>
                <p class="small-text">Shipping to:<br>
                ${userAddress.name}<br>
                ${userAddress.address}, ${userAddress.city} - ${userAddress.pincode}
                </I>
                <br>
                <button class="cta-button" id="continue-shopping">Continue Shopping</button>
            </div>
        `;

        // Clear the cart
        cart = [];
        updateCartCount();

        document.getElementById('continue-shopping').addEventListener('click', () => {
            cartModal.style.display = 'none';
        });
    }


    // ---------------------------------------------------
    // --- SLIDESHOW LOGIC ---
    // ---------------------------------------------------

    let slideIndex = 1;
    let slideTimer; // To store the timer

    // Start the slideshow
    showSlides(slideIndex);

    // Function to set the current slide (called by dots)
    function currentSlide(n) {
        clearTimeout(slideTimer); // Clear the automatic timer
        showSlides(slideIndex = n); // Show the clicked slide
    }
    
    // Function to advance slides (for the timer)
    function plusSlides() {
        clearTimeout(slideTimer); // Clear the previous timer
        showSlides(slideIndex += 1); // Show the next slide
    }

    // Main function to display slides
    function showSlides(n) {
        let i;
        let slides = document.getElementsByClassName("hero-slide");
        let dots = document.getElementsByClassName("dot");

        if (n > slides.length) { slideIndex = 1 } // Loop to start
        if (n < 1) { slideIndex = slides.length } // Loop to end
        
        // Hide all slides
        for (i = 0; i < slides.length; i++) {
            slides[i].style.display = "none";  
        }
        
        // Deactivate all dots
        for (i = 0; i < dots.length; i++) {
            dots[i].className = dots[i].className.replace(" active", "");
        }
        
        // Show the current slide and activate its dot
        if (slides.length > 0 && slides[slideIndex - 1]) {
            slides[slideIndex - 1].style.display = "block";  
            dots[slideIndex - 1].className += " active";
        }
        
        // Set a new timer to call plusSlides (which in turn calls this function)
        slideTimer = setTimeout(plusSlides, 4000); // Change image every 4 seconds
    }

    // --- Add click event listeners to dots ---
    document.querySelectorAll('.dot').forEach((dot, index) => {
        dot.addEventListener('click', () => {
            currentSlide(index + 1); // index is 0-based, slideIndex is 1-based
        });
    });

});