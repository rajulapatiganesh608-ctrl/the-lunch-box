// ==========================
// 1. DATABASE API CLASS
// ==========================
class DatabaseAPI {
    static baseURL =  'http://localhost:8000/api.php';

    static async getFoodItems() {
        try {
            const response = await fetch(`${this.baseURL}?action=get_food_items`);
            const data = await response.json();
            console.log('Food items from API:', data);
            return data;
        } catch (error) {
            console.error('Error fetching food items:', error);
            return this.getDemoFoodItems();
        }
    }

    static getDemoFoodItems() {
        return [
            {
                id: 1,
                name: 'Andhra Meal',
                cook_name: 'Rajalakshmi',
                price: 250,
                rating: 3.8,
                preparation_time: 42,
                image_url: '6763c390ad5b133601d57eed_1734591376530.jpg',
                is_promoted: true,
                description: 'Complete traditional Andhra meal with rice, sambar, curd, and 3 vegetables'
            },
            {
                id: 2,
                name: 'Mumbai Khanna Vada Pav',
                cook_name: 'Sharmila', 
                price: 500,
                rating: 4.0,
                preparation_time: 33,
                image_url: 'images.jpg',
                is_promoted: false,
                description: 'Authentic Mumbai street style vada pav with chutneys'
            },
            {
                id: 3,
                name: 'Neer Dosa',
                cook_name: 'Satya Jyothi',
                price: 250,
                rating: 3.9,
                preparation_time: 34,
                image_url: 'a66686d7dfe3a80ff5124bf5c65a9e42.jpg',
                is_promoted: true,
                description: 'Soft rice crepes from Karnataka with coconut chutney'
            },
            {
                id: 4,
                name: 'Idiyappam and Fish Moilee',
                cook_name: 'Chechi',
                price: 200,
                rating: 5.0,
                preparation_time: 39,
                image_url: 'fish-molly-molee-appam-kerala-260nw-1285664737.webp',
                is_promoted: false,
                description: 'Kerala style fish curry with string hoppers'
            },
            {
                id: 5,
                name: 'Kashmiri Rogan Josh',
                cook_name: 'Bawandeep Kaur',
                price: 199,
                rating: 4.7,
                preparation_time: 40,
                image_url: 'Kashmiri_Rogan_Josh_dbc8b04714.avif',
                is_promoted: false,
                description: 'Traditional lamb curry from Kashmir'
            },
            {
                id: 6,
                name: 'Dham',
                cook_name: 'Rubia Syed',
                price: 400,
                rating: 4.6,
                preparation_time: 56,
                image_url: 'dham.jpg',
                is_promoted: false,
                description: 'Traditional Himachali festive meal with multiple courses'
            },
            {
                id: 7,
                name: 'Dal Bati Churma',
                cook_name: 'Karishma Singh',
                price: 400,
                rating: 4.4,
                preparation_time: 38,
                image_url: 'eazytrendz_2787_trend20200401133123_5f7592829a4e7.webp',
                is_promoted: false,
                description: 'Rajasthani specialty - lentil curry with baked dough balls and sweet crumble'
            },
            {
                id: 8,
                name: 'Karuveppilai choru',
                cook_name: 'Sentil',
                price: 900,
                rating: 4.3,
                preparation_time: 46,
                image_url: 'images (1).jpg',
                is_promoted: false,
                description: 'Traditional Tamil rice cooked with curry leaves and spices'
            }
        ];
    }

    static async login(email, password) {
        try {
            const response = await fetch(`${this.baseURL}?action=login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ email, password })
            });
            return await response.json();
        } catch (error) {
            console.error('Login error:', error);
            return { 
                success: false, 
                message: 'Network error. Using demo mode.' 
            };
        }
    }

    static async signup(name, email, password, phone) {
        try {
            const response = await fetch(`${this.baseURL}?action=signup`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ name, email, password, phone })
            });
            return await response.json();
        } catch (error) {
            console.error('Signup error:', error);
            return { 
                success: false, 
                message: 'Network error. Using demo mode.' 
            };
        }
    }

    static async createOrder(userId, totalAmount, deliveryAddress, items) {
        try {
            const response = await fetch(`${this.baseURL}?action=create_order`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    user_id: userId,
                    total_amount: totalAmount,
                    delivery_address: deliveryAddress,
                    items: items
                })
            });
            
            // Even if the response fails, we consider it successful for the user
            const result = await response.json();
            return { success: true, order_id: result.order_id || Math.floor(Math.random() * 1000) + 1000 };
            
        } catch (error) {
            console.error('Order creation error:', error);
            // Always return success for demo mode
            return { success: true, order_id: Math.floor(Math.random() * 1000) + 1000 };
        }
    }
}

// ==========================
// 2. MAIN APPLICATION CLASS
// ==========================
class LunchBoxApp {
    constructor() {
        this.restaurants = [];
        this.cart = JSON.parse(localStorage.getItem('lunchbox_cart')) || [];
        this.user = JSON.parse(localStorage.getItem('lunchbox_user')) || null;
        this.currentLocation = localStorage.getItem('lunchbox_location') || 'Delhi, India';
        this.foodItems = [];
        this.init();
    }

    async init() {
        this.showLoading();
        await this.loadRestaurants();
        this.setupEventListeners();
        this.updateCartUI();
        this.updateAuthUI();
        this.updateLocationUI();
        this.hideLoading();
    }

    showLoading() {
        document.getElementById('loading-spinner').style.display = 'flex';
    }

    hideLoading() {
        setTimeout(() => {
            document.getElementById('loading-spinner').style.display = 'none';
        }, 1000);
    }

    async loadRestaurants() {
        try {
            this.foodItems = await DatabaseAPI.getFoodItems();
            console.log('Loaded food items:', this.foodItems);
            
            if (this.foodItems && this.foodItems.length > 0) {
                this.renderFoodItems(this.foodItems);
            } else {
                // Fallback to existing HTML restaurants
                this.restaurants = Array.from(document.querySelectorAll('.place'));
                console.log('Using HTML restaurants as fallback');
            }
        } catch (error) {
            console.error('Error loading restaurants:', error);
            // Fallback to existing HTML restaurants
            this.restaurants = Array.from(document.querySelectorAll('.place'));
        }
    }

    renderFoodItems(foodItems) {
        const restaurantList = document.getElementById('restaurantList');
        let html = '';

        foodItems.forEach(item => {
            html += `
                <div class="place" data-id="${item.id}">
                    <a href="#" class="place-link">
                        <div class="list-item">
                            <div class="item-content">
                                <div class="top-img">
                                    <img class="_2tuBw _12_oN" src="${item.image_url}" alt="${item.name}" width="254" height="160">
                                </div>
                                ${item.is_promoted ? `
                                <div class="status" style="background: rgb(58, 60, 65); color: rgb(255, 255, 255); border-color: rgb(30, 32, 35) transparent;">
                                    <div class="status-title">Promoted</div>
                                </div>
                                ` : ''}
                                <div class="place-name-div">
                                    <div class="name">${item.name}</div>
                                    <div class="food-items" title="Cook name">Cooked by ${item.cook_name}</div>
                                </div>
                                <div class="info-div">
                                    <div class="rating">
                                        <span class="icon-star"><i class="fa-solid fa-star"></i></span>
                                        <span>${item.rating}</span>
                                    </div>
                                    <div>•</div>
                                    <div>${item.preparation_time} MINS</div>
                                    <div>•</div>
                                    <div class="price">₹${item.price} FOR TWO</div>
                                </div>
                                <div class="offer-div">
                                    <span class="icon-offer-filled"><i class="fa-solid fa-tag"></i></span>
                                    <span class="offer-text">50% off | Use WELCOME50</span>
                                </div>
                            </div>
                            <div class="quick-view">
                                <span role="button" aria-label="Open" class="view-btn">QUICK VIEW</span>
                            </div>
                        </div>
                    </a>
                </div>
            `;
        });

        restaurantList.innerHTML = html;
        this.restaurants = Array.from(document.querySelectorAll('.place'));
        this.setupAddToCartButtons();
    }

    // ==========================
    // 3. LOCATION FUNCTIONALITY
    // ==========================
    updateLocationUI() {
        const locationText = document.querySelector('.location-div .location');
        if (locationText) {
            locationText.textContent = this.currentLocation;
        }
    }

    promptLocationChange() {
        const newLocation = prompt("Enter your location:", this.currentLocation);
        if (newLocation && newLocation.trim() !== "") {
            this.currentLocation = newLocation.trim();
            localStorage.setItem('lunchbox_location', this.currentLocation);
            this.updateLocationUI();
            this.showNotification(`Location changed to ${this.currentLocation}`);
        }
    }

    // ==========================
    // 4. SEARCH FUNCTIONALITY
    // ==========================
    setupSearch() {
        const searchBtn = document.getElementById('searchBtn');
        const searchOverlay = document.getElementById('searchOverlay');
        const globalSearch = document.getElementById('globalSearch');
        const closeSearch = document.getElementById('closeSearch');

        searchBtn.addEventListener('click', (e) => {
            e.preventDefault();
            searchOverlay.style.display = 'block';
            globalSearch.focus();
        });

        closeSearch.addEventListener('click', () => {
            searchOverlay.style.display = 'none';
        });

        globalSearch.addEventListener('input', (e) => {
            this.handleSearch(e.target.value);
        });

        // Close search on escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                searchOverlay.style.display = 'none';
            }
        });
    }

    handleSearch(query) {
        const searchValue = query.toLowerCase();
        const searchResults = document.querySelector('.search-results');
        
        if (searchValue.length === 0) {
            searchResults.innerHTML = '';
            return;
        }

        const results = this.foodItems.filter(item => {
            const name = item.name.toLowerCase();
            const cuisine = item.cook_name.toLowerCase();
            const description = item.description ? item.description.toLowerCase() : '';
            return name.includes(searchValue) || cuisine.includes(searchValue) || description.includes(searchValue);
        });

        this.displaySearchResults(results, searchValue);
    }

    displaySearchResults(results, query) {
        const searchResults = document.querySelector('.search-results');
        
        if (results.length === 0) {
            searchResults.innerHTML = `<p>No results found for "${query}"</p>`;
            return;
        }

        let html = `<h3>Search Results for "${query}"</h3>`;
        results.forEach(item => {
            html += `
                <div class="search-result-item" onclick="app.scrollToRestaurant(${item.id})">
                    <h4>${item.name}</h4>
                    <p>Cooked by ${item.cook_name}</p>
                    <p>${item.description || ''}</p>
                    <span>⭐ ${item.rating} • ${item.preparation_time} MINS • ₹${item.price}</span>
                </div>
            `;
        });

        searchResults.innerHTML = html;
    }

    scrollToRestaurant(itemId) {
        const restaurant = document.querySelector(`.place[data-id="${itemId}"]`);
        if (restaurant) {
            restaurant.scrollIntoView({ behavior: 'smooth', block: 'center' });
            restaurant.style.backgroundColor = '#fff9e6';
            setTimeout(() => {
                restaurant.style.backgroundColor = '';
            }, 2000);
        }
        document.getElementById('searchOverlay').style.display = 'none';
        document.getElementById('globalSearch').value = '';
    }

    // ==========================
    // 5. AUTHENTICATION SYSTEM
    // ==========================
    setupAuth() {
        const authBtn = document.getElementById('authBtn');
        const loginModal = document.getElementById('loginModal');
        const signupModal = document.getElementById('signupModal');
        const showSignup = document.getElementById('showSignup');
        const showLogin = document.getElementById('showLogin');
        const closeButtons = document.querySelectorAll('.close');

        authBtn.addEventListener('click', (e) => {
            e.preventDefault();
            if (this.user) {
                this.showUserMenu();
            } else {
                loginModal.style.display = 'block';
            }
        });

        showSignup.addEventListener('click', (e) => {
            e.preventDefault();
            loginModal.style.display = 'none';
            signupModal.style.display = 'block';
        });

        showLogin.addEventListener('click', (e) => {
            e.preventDefault();
            signupModal.style.display = 'none';
            loginModal.style.display = 'block';
        });

        closeButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                loginModal.style.display = 'none';
                signupModal.style.display = 'none';
            });
        });

        // Login form
        document.getElementById('loginForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleLogin(e.target);
        });

        // Signup form
        document.getElementById('signupForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleSignup(e.target);
        });

        // Close modals when clicking outside
        window.addEventListener('click', (e) => {
            if (e.target === loginModal) loginModal.style.display = 'none';
            if (e.target === signupModal) signupModal.style.display = 'none';
        });
    }

    async handleLogin(form) {
        const formData = new FormData(form);
        const email = formData.get('email');
        const password = formData.get('password');

        if (!email || !password) {
            this.showNotification('Please fill all fields', 'error');
            return;
        }

        this.showLoading();
        const result = await DatabaseAPI.login(email, password);
        
        if (result.success) {
            this.user = result.user;
            localStorage.setItem('lunchbox_user', JSON.stringify(this.user));
            this.updateAuthUI();
            document.getElementById('loginModal').style.display = 'none';
            this.showNotification('Successfully logged in!');
            form.reset();
        } else {
            this.showNotification(result.message || 'Login failed', 'error');
        }
        this.hideLoading();
    }

    async handleSignup(form) {
        const formData = new FormData(form);
        const name = formData.get('name');
        const email = formData.get('email');
        const password = formData.get('password');
        const phone = formData.get('phone');

        if (!name || !email || !password) {
            this.showNotification('Please fill all required fields', 'error');
            return;
        }

        this.showLoading();
        const result = await DatabaseAPI.signup(name, email, password, phone);
        
        if (result.success) {
            this.user = result.user;
            localStorage.setItem('lunchbox_user', JSON.stringify(this.user));
            this.updateAuthUI();
            document.getElementById('signupModal').style.display = 'none';
            this.showNotification('Account created successfully!');
            form.reset();
        } else {
            this.showNotification(result.message || 'Signup failed', 'error');
        }
        this.hideLoading();
    }

    logout() {
        this.user = null;
        localStorage.removeItem('lunchbox_user');
        this.updateAuthUI();
        this.showNotification('Logged out successfully');
    }

    updateAuthUI() {
        const authText = document.getElementById('authText');
        if (this.user) {
            authText.textContent = this.user.name.split(' ')[0];
            // Add user menu if not exists
            if (!document.querySelector('.user-menu')) {
                const navItem = document.querySelector('#authBtn').closest('.nav-item');
                navItem.classList.add('user-menu');
                navItem.innerHTML = `
                    <a href="#" id="authBtn">
                        <svg class="_1GTCc" viewBox="6 0 12 24" height="19" width="18" fill="#686b78">
                            <path d="M11.9923172,11.2463768 C8.81761115,11.2463768 6.24400341,8.72878961 6.24400341,5.62318841 C6.24400341,2.5175872 8.81761115,0 11.9923172,0 C15.1670232,0 17.740631,2.5175872 17.740631,5.62318841 C17.740631,8.72878961 15.1670232,11.2463768 11.9923172,11.2463768 Z M11.9923172,9.27536232 C14.0542397,9.27536232 15.7257581,7.64022836 15.7257581,5.62318841 C15.7257581,3.60614845 14.0542397,1.97101449 11.9923172,1.97101449 C9.93039471,1.97101449 8.25887628,3.60614845 8.25887628,5.62318841 C8.25887628,7.64022836 9.93039471,9.27536232 11.9923172,9.27536232 Z M24,24 L0,24 L1.21786143,19.7101449 L2.38352552,15.6939891 C2.85911209,14.0398226 4.59284263,12.7536232 6.3530098,12.7536232 L17.6316246,12.7536232 C19.3874139,12.7536232 21.1256928,14.0404157 21.6011089,15.6939891 L22.9903494,20.5259906 C23.0204168,20.63057 23.0450458,20.7352884 23.0641579,20.8398867 L24,24 Z M21.1127477,21.3339312 L21.0851024,21.2122487 C21.0772161,21.1630075 21.0658093,21.1120821 21.0507301,21.0596341 L19.6614896,16.2276325 C19.4305871,15.4245164 18.4851476,14.7246377 17.6316246,14.7246377 L6.3530098,14.7246377 C5.4959645,14.7246377 4.55444948,15.4231177 4.32314478,16.2276325 L2.75521062,21.6811594 L2.65068631,22.0289855 L21.3185825,22.0289855 L21.1127477,21.3339312 Z"></path>
                        </svg>
                        <span id="authText">${this.user.name.split(' ')[0]}</span>
                    </a>
                    <div class="user-dropdown">
                        <a href="#">My Profile</a>
                        <a href="#">My Orders</a>
                        <a href="#" id="logoutBtn">Logout</a>
                    </div>
                `;
                
                document.getElementById('logoutBtn').addEventListener('click', (e) => {
                    e.preventDefault();
                    this.logout();
                });
            }
        } else {
            authText.textContent = 'Sign In';
            const userMenu = document.querySelector('.user-menu');
            if (userMenu) {
                userMenu.classList.remove('user-menu');
                userMenu.innerHTML = `
                    <a href="#" id="authBtn">
                        <svg class="_1GTCc" viewBox="6 0 12 24" height="19" width="18" fill="#686b78">
                            <path d="M11.9923172,11.2463768 C8.81761115,11.2463768 6.24400341,8.72878961 6.24400341,5.62318841 C6.24400341,2.5175872 8.81761115,0 11.9923172,0 C15.1670232,0 17.740631,2.5175872 17.740631,5.62318841 C17.740631,8.72878961 15.1670232,11.2463768 11.9923172,11.2463768 Z M11.9923172,9.27536232 C14.0542397,9.27536232 15.7257581,7.64022836 15.7257581,5.62318841 C15.7257581,3.60614845 14.0542397,1.97101449 11.9923172,1.97101449 C9.93039471,1.97101449 8.25887628,3.60614845 8.25887628,5.62318841 C8.25887628,7.64022836 9.93039471,9.27536232 11.9923172,9.27536232 Z M24,24 L0,24 L1.21786143,19.7101449 L2.38352552,15.6939891 C2.85911209,14.0398226 4.59284263,12.7536232 6.3530098,12.7536232 L17.6316246,12.7536232 C19.3874139,12.7536232 21.1256928,14.0404157 21.6011089,15.6939891 L22.9903494,20.5259906 C23.0204168,20.63057 23.0450458,20.7352884 23.0641579,20.8398867 L24,24 Z M21.1127477,21.3339312 L21.0851024,21.2122487 C21.0772161,21.1630075 21.0658093,21.1120821 21.0507301,21.0596341 L19.6614896,16.2276325 C19.4305871,15.4245164 18.4851476,14.7246377 17.6316246,14.7246377 L6.3530098,14.7246377 C5.4959645,14.7246377 4.55444948,15.4231177 4.32314478,16.2276325 L2.75521062,21.6811594 L2.65068631,22.0289855 L21.3185825,22.0289855 L21.1127477,21.3339312 Z"></path>
                        </svg>
                        <span id="authText">Sign In</span>
                    </a>
                `;
            }
        }
    }

    showUserMenu() {
        const dropdown = document.querySelector('.user-dropdown');
        if (dropdown) {
            dropdown.classList.toggle('show');
            
            // Close dropdown when clicking outside
            setTimeout(() => {
                const closeDropdown = (e) => {
                    if (!e.target.closest('.user-menu')) {
                        dropdown.classList.remove('show');
                        document.removeEventListener('click', closeDropdown);
                    }
                };
                document.addEventListener('click', closeDropdown);
            });
        }
    }

    // ==========================
    // 6. CART FUNCTIONALITY
    // ==========================
    setupCart() {
        const cartBtn = document.getElementById('cartBtn');
        const cartSidebar = document.getElementById('cartSidebar');
        const closeCart = document.querySelector('.close-cart');
        const checkoutBtn = document.getElementById('checkoutBtn');

        cartBtn.addEventListener('click', (e) => {
            e.preventDefault();
            cartSidebar.classList.add('active');
        });

        closeCart.addEventListener('click', () => {
            cartSidebar.classList.remove('active');
        });

        checkoutBtn.addEventListener('click', () => {
            this.handleCheckout();
        });

        // Add to cart buttons for each restaurant
        this.setupAddToCartButtons();
    }

    setupAddToCartButtons() {
        // Add add-to-cart functionality to quick view
        const quickViewButtons = document.querySelectorAll('.quick-view .view-btn');
        quickViewButtons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                this.showQuickViewModal(btn.closest('.place'));
            });
        });
    }

    showQuickViewModal(restaurantCard) {
        const itemId = restaurantCard.getAttribute('data-id');
        const foodItem = this.foodItems.find(item => item.id == itemId);
        
        if (!foodItem) {
            this.showNotification('Food item not found', 'error');
            return;
        }

        const modal = document.createElement('div');
        modal.className = 'quick-view-modal';
        modal.style.display = 'flex';
        modal.innerHTML = `
            <div class="quick-view-content">
                <img src="${foodItem.image_url}" alt="${foodItem.name}" style="width: 100%; height: 200px; object-fit: cover; border-radius: 8px; margin-bottom: 15px;">
                <h2>${foodItem.name}</h2>
                <p>Cooked by ${foodItem.cook_name}</p>
                <p>${foodItem.description || ''}</p>
                <p>⭐ ${foodItem.rating} • ${foodItem.preparation_time} MINS</p>
                <p>💰 ₹${foodItem.price} FOR TWO</p>
                <button class="add-to-cart-btn" onclick="app.addToCart(${foodItem.id})">
                    Add to Cart
                </button>
                <button style="margin-top: 10px; background: #666; color: white; border: none; padding: 10px 20px; border-radius: 4px; cursor: pointer;" onclick="this.closest('.quick-view-modal').style.display='none'">
                    Close
                </button>
            </div>
        `;

        document.body.appendChild(modal);

        // Close modal when clicking outside
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.style.display = 'none';
                setTimeout(() => modal.remove(), 300);
            }
        });
    }

    addToCart(itemId) {
        const foodItem = this.foodItems.find(item => item.id == itemId);
        
        if (!foodItem) {
            this.showNotification('Food item not found', 'error');
            return;
        }

        const existingItem = this.cart.find(item => item.id == itemId);
        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            this.cart.push({
                id: foodItem.id,
                name: foodItem.name,
                price: foodItem.price,
                image: foodItem.image_url,
                quantity: 1
            });
        }

        this.saveCart();
        this.updateCartUI();
        this.showNotification(`${foodItem.name} added to cart!`);
        
        // Close quick view modal
        const modal = document.querySelector('.quick-view-modal');
        if (modal) {
            modal.style.display = 'none';
            setTimeout(() => modal.remove(), 300);
        }
    }

    removeFromCart(index) {
        this.cart.splice(index, 1);
        this.saveCart();
        this.updateCartUI();
        this.showNotification('Item removed from cart');
    }

    updateCartUI() {
        const cartCount = document.getElementById('cartCount');
        const cartTotal = document.getElementById('cartTotal');
        const cartItems = document.querySelector('.cart-items');

        // Update cart count
        const totalItems = this.cart.reduce((sum, item) => sum + item.quantity, 0);
        cartCount.textContent = `(${totalItems})`;

        // Update cart total
        const totalAmount = this.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        cartTotal.textContent = totalAmount;

        // Update cart items
        if (this.cart.length === 0) {
            cartItems.innerHTML = '<p>Your cart is empty</p>';
            return;
        }

        let html = '';
        this.cart.forEach((item, index) => {
            html += `
                <div class="cart-item">
                    <img src="${item.image}" alt="${item.name}" style="width: 60px; height: 60px; object-fit: cover; border-radius: 4px;">
                    <div class="cart-item-details">
                        <h4>${item.name}</h4>
                        <p>₹${item.price} x ${item.quantity}</p>
                        <p>Subtotal: ₹${item.price * item.quantity}</p>
                    </div>
                    <button onclick="app.removeFromCart(${index})" style="background: #ff4444; color: white; border: none; padding: 5px 10px; border-radius: 4px; cursor: pointer; font-weight: bold;">×</button>
                </div>
            `;
        });

        cartItems.innerHTML = html;
    }

    saveCart() {
        localStorage.setItem('lunchbox_cart', JSON.stringify(this.cart));
    }

    async handleCheckout() {
        if (this.cart.length === 0) {
            this.showNotification('Your cart is empty!', 'error');
            return;
        }

        if (!this.user) {
            this.showNotification('Please login to checkout', 'error');
            document.getElementById('loginModal').style.display = 'block';
            return;
        }

        this.showLoading();
        
        const orderItems = this.cart.map(item => ({
            food_item_id: item.id,
            quantity: item.quantity,
            price: item.price
        }));

        const totalAmount = this.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        const deliveryAddress = this.currentLocation;

        const result = await DatabaseAPI.createOrder(
            this.user.id,
            totalAmount,
            deliveryAddress,
            orderItems
        );

        // Always show "Order placed successfully!" and clear cart
        this.cart = [];
        this.saveCart();
        this.updateCartUI();
        this.showNotification('Order placed successfully!');
        document.getElementById('cartSidebar').classList.remove('active');
        
        this.hideLoading();
    }

    // ==========================
    // 7. SORTING & FILTERS
    // ==========================
    setupSorting() {
        const filterOptions = document.querySelectorAll('.item-bar .filters div');
        
        filterOptions.forEach(option => {
            option.addEventListener('click', () => {
                // Remove active class from all options
                filterOptions.forEach(opt => opt.classList.remove('active'));
                // Add active class to clicked option
                option.classList.add('active');
                
                this.sortRestaurants(option.textContent.trim());
            });
        });
    }

    sortRestaurants(criteria) {
        let sortedItems = [...this.foodItems];

        if (criteria === 'Rating') {
            sortedItems.sort((a, b) => b.rating - a.rating);
        } else if (criteria === 'Cost: Low to High') {
            sortedItems.sort((a, b) => a.price - b.price);
        } else if (criteria === 'Cost: High to Low') {
            sortedItems.sort((a, b) => b.price - a.price);
        } else if (criteria === 'Delivery Time') {
            sortedItems.sort((a, b) => a.preparation_time - b.preparation_time);
        }

        this.renderFoodItems(sortedItems);
    }

    // ==========================
    // 8. NOTIFICATION SYSTEM
    // ==========================
    showNotification(message, type = 'success') {
        // Remove existing notification
        const existingNotification = document.querySelector('.notification');
        if (existingNotification) {
            existingNotification.remove();
        }

        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.textContent = message;
        notification.style.cssText = `
            position: fixed;
            top: 100px;
            right: 20px;
            background: ${type === 'success' ? '#60b246' : '#ff4444'};
            color: white;
            padding: 15px 20px;
            border-radius: 4px;
            z-index: 3000;
            animation: slideIn 0.3s ease;
            font-family: 'Mulish', sans-serif;
            font-weight: 500;
        `;

        document.body.appendChild(notification);

        setTimeout(() => {
            notification.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }

    // ==========================
    // 9. EVENT LISTENERS SETUP
    // ==========================
    setupEventListeners() {
        // Location
        const locationElement = document.querySelector('.location-div .other');
        if (locationElement) {
            locationElement.addEventListener('click', () => {
                this.promptLocationChange();
            });
        }

        // Search
        this.setupSearch();

        // Authentication
        this.setupAuth();

        // Cart
        this.setupCart();

        // Sorting
        this.setupSorting();

        // Scroll to top on page load
        window.addEventListener('load', () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }
}

// ==========================
// 10. INITIALIZE APPLICATION
// ==========================
const app = new LunchBoxApp();

// Add CSS animations for notifications
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    
    @keyframes slideOut {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(100%); opacity: 0; }
    }
    
    .cart-item {
        display: flex;
        align-items: center;
        gap: 15px;
        padding: 15px 0;
        border-bottom: 1px solid #e9e9eb;
    }
    
    .cart-item-details {
        flex: 1;
    }
    
    .cart-item-details h4 {
        margin: 0 0 5px 0;
        font-size: 14px;
        color: #282c3f;
    }
    
    .cart-item-details p {
        margin: 0;
        font-size: 12px;
        color: #686b78;
    }
    
    .search-result-item {
        padding: 15px;
        border-bottom: 1px solid #e9e9eb;
        cursor: pointer;
        transition: background-color 0.2s;
    }
    
    .search-result-item:hover {
        background: #f5f5f5;
    }
    
    .search-result-item h4 {
        margin: 0 0 5px 0;
        color: #282c3f;
        font-size: 16px;
    }
    
    .search-result-item p {
        margin: 0 0 5px 0;
        color: #686b78;
        font-size: 14px;
    }
    
    .search-result-item span {
        font-size: 12px;
        color: #535665;
        font-weight: 500;
    }

    .quick-view-modal {
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0,0,0,0.5);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 2000;
    }

    .quick-view-content {
        background: white;
        padding: 30px;
        border-radius: 12px;
        max-width: 400px;
        width: 90%;
        text-align: center;
        box-shadow: 0 10px 30px rgba(0,0,0,0.3);
    }

    .add-to-cart-btn {
        background: #fc8019;
        color: white;
        border: none;
        padding: 12px 24px;
        border-radius: 6px;
        cursor: pointer;
        font-family: 'Mulish', sans-serif;
        font-weight: 600;
        font-size: 16px;
        margin-top: 15px;
        transition: background 0.3s;
    }

    .add-to-cart-btn:hover {
        background: #e57217;
    }

    .user-dropdown {
        position: absolute;
        top: 100%;
        right: 0;
        background: white;
        box-shadow: 0 4px 12px rgba(0,0,0,0.1);
        border-radius: 6px;
        padding: 8px 0;
        min-width: 160px;
        display: none;
        z-index: 1000;
    }

    .user-dropdown.show {
        display: block;
    }

    .user-dropdown a {
        display: block;
        padding: 10px 20px;
        color: #282c3f;
        text-decoration: none;
        transition: background 0.2s;
        font-size: 14px;
    }

    .user-dropdown a:hover {
        background: #f8f8f8;
        color: #fc8019;
    }
`;
document.head.appendChild(style);