document.addEventListener('DOMContentLoaded', function() {
    initCarousel();
    initBackToTop();
    initCart();
    initScrollAnimations();
    initFilter();
    initFormValidation();
    initTabs();
    initVideoPlayer();
    initCountdown();
    addDecorations();
});

let cart = JSON.parse(localStorage.getItem('helloKittyCart')) || [];

function initCarousel() {
    const carousel = document.querySelector('.carousel-inner');
    const items = document.querySelectorAll('.carousel-item');
    const indicators = document.querySelectorAll('.indicator');
    const prevBtn = document.querySelector('.carousel-prev');
    const nextBtn = document.querySelector('.carousel-next');
    
    if (!carousel || items.length === 0) return;
    
    let currentIndex = 0;
    const totalItems = items.length;
    
    function updateCarousel() {
        carousel.style.transform = `translateX(-${currentIndex * 100}%)`;
        
        indicators.forEach((indicator, index) => {
            indicator.classList.toggle('active', index === currentIndex);
        });
    }
    
    function nextSlide() {
        currentIndex = (currentIndex + 1) % totalItems;
        updateCarousel();
    }
    
    function prevSlide() {
        currentIndex = (currentIndex - 1 + totalItems) % totalItems;
        updateCarousel();
    }
    
    function goToSlide(index) {
        currentIndex = index;
        updateCarousel();
    }
    
    if (nextBtn) nextBtn.addEventListener('click', nextSlide);
    if (prevBtn) prevBtn.addEventListener('click', prevSlide);
    
    indicators.forEach((indicator, index) => {
        indicator.addEventListener('click', () => goToSlide(index));
    });
    
    let autoplayInterval = setInterval(nextSlide, 5000);
    
    const carouselContainer = document.querySelector('.carousel');
    if (carouselContainer) {
        carouselContainer.addEventListener('mouseenter', () => {
            clearInterval(autoplayInterval);
        });
        
        carouselContainer.addEventListener('mouseleave', () => {
            autoplayInterval = setInterval(nextSlide, 5000);
        });
    }
}

function initBackToTop() {
    const backToTopBtn = document.getElementById('backToTop');
    if (!backToTopBtn) return;
    
    window.addEventListener('scroll', () => {
        if (window.pageYOffset > 300) {
            backToTopBtn.classList.add('show');
        } else {
            backToTopBtn.classList.remove('show');
        }
    });
    
    backToTopBtn.addEventListener('click', () => {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });
}

function initCart() {
    const addToCartBtns = document.querySelectorAll('.add-to-cart');
    
    addToCartBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const id = this.getAttribute('data-id');
            const name = this.getAttribute('data-name');
            const price = parseFloat(this.getAttribute('data-price'));
            const image = this.getAttribute('data-image');
            
            addToCart({ id, name, price, image });
            showToast('商品已添加到购物车！');
        });
    });
}

function addToCart(product) {
    const existingItem = cart.find(item => item.id === product.id);
    
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({ ...product, quantity: 1 });
    }
    
    localStorage.setItem('helloKittyCart', JSON.stringify(cart));
    updateCartDisplay();
}

function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    localStorage.setItem('helloKittyCart', JSON.stringify(cart));
    updateCartDisplay();
    renderCartItems();
}

function updateCartQuantity(productId, newQuantity) {
    if (newQuantity <= 0) {
        removeFromCart(productId);
        return;
    }
    
    const item = cart.find(item => item.id === productId);
    if (item) {
        item.quantity = newQuantity;
        localStorage.setItem('helloKittyCart', JSON.stringify(cart));
        updateCartDisplay();
        renderCartItems();
    }
}

function updateCartDisplay() {
    const cartCount = cart.reduce((total, item) => total + item.quantity, 0);
    const cartCountElements = document.querySelectorAll('.cart-count');
    
    cartCountElements.forEach(element => {
        element.textContent = cartCount;
        element.style.display = cartCount > 0 ? 'block' : 'none';
    });
}

function renderCartItems() {
    const cartContainer = document.getElementById('cartItems');
    const cartTotal = document.getElementById('cartTotal');
    
    if (!cartContainer) return;
    
    if (cart.length === 0) {
        cartContainer.innerHTML = `
            <div style="text-align: center; padding: 60px 20px; color: #8D6E63;">
                <div style="font-size: 60px; margin-bottom: 20px;">🛒</div>
                <h3 style="margin-bottom: 15px;">购物车是空的</h3>
                <p style="margin-bottom: 25px;">快去挑选你喜欢的Hello Kitty商品吧！</p>
                <a href="products.html" class="btn">去购物</a>
            </div>
        `;
        if (cartTotal) cartTotal.textContent = '¥0';
        return;
    }
    
    let total = 0;
    cartContainer.innerHTML = cart.map(item => {
        const itemTotal = item.price * item.quantity;
        total += itemTotal;
        
        return `
            <div class="cart-item">
                <img src="${item.image}" alt="${item.name}">
                <div class="cart-item-info">
                    <h4 style="margin-bottom: 8px; color: #5D4037;">${item.name}</h4>
                    <p style="color: #FF85B3; font-weight: bold; margin-bottom: 10px;">¥${item.price}</p>
                    <div class="quantity-controls">
                        <button class="quantity-btn" onclick="updateCartQuantity('${item.id}', ${item.quantity - 1})">-</button>
                        <span style="min-width: 30px; text-align: center; font-weight: bold;">${item.quantity}</span>
                        <button class="quantity-btn" onclick="updateCartQuantity('${item.id}', ${item.quantity + 1})">+</button>
                    </div>
                </div>
                <div style="text-align: right;">
                    <p style="color: #FF85B3; font-weight: bold; font-size: 18px; margin-bottom: 10px;">¥${itemTotal.toFixed(2)}</p>
                    <button class="btn btn-secondary" onclick="removeFromCart('${item.id}')" style="padding: 8px 16px; font-size: 12px;">删除</button>
                </div>
            </div>
        `;
    }).join('');
    
    if (cartTotal) cartTotal.textContent = `¥${total.toFixed(2)}`;
}

function initScrollAnimations() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);
    
    const animatedElements = document.querySelectorAll('.product-card, .cart-container, .form-container');
    
    animatedElements.forEach(element => {
        element.style.opacity = '0';
        element.style.transform = 'translateY(30px)';
        element.style.transition = 'all 0.6s ease';
        observer.observe(element);
    });
}

function initFilter() {
    const filterBtns = document.querySelectorAll('.filter-btn');
    const productCards = document.querySelectorAll('.product-card');
    
    filterBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const filter = this.getAttribute('data-filter');
            
            filterBtns.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            
            productCards.forEach(card => {
                if (filter === 'all' || card.getAttribute('data-category') === filter) {
                    card.style.display = 'block';
                    card.style.animation = 'fadeIn 0.5s ease';
                } else {
                    card.style.display = 'none';
                }
            });
        });
    });
}

function initFormValidation() {
    const forms = document.querySelectorAll('form');
    
    forms.forEach(form => {
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const inputs = form.querySelectorAll('input[required], textarea[required]');
            let isValid = true;
            
            inputs.forEach(input => {
                const errorMessage = input.parentNode.querySelector('.error-message');
                
                if (!input.value.trim()) {
                    showFieldError(input, '此字段为必填项');
                    isValid = false;
                } else if (input.type === 'email' && !isValidEmail(input.value)) {
                    showFieldError(input, '请输入有效的邮箱地址');
                    isValid = false;
                } else if (input.type === 'password' && input.value.length < 6) {
                    showFieldError(input, '密码至少需要6个字符');
                    isValid = false;
                } else {
                    clearFieldError(input);
                }
            });
            
            if (isValid) {
                const formType = form.getAttribute('data-form-type');
                if (formType === 'login') {
                    handleLogin(form);
                } else if (formType === 'register') {
                    handleRegister(form);
                } else {
                    showToast('表单提交成功！');
                    form.reset();
                }
            }
        });
        
        const inputs = form.querySelectorAll('input');
        inputs.forEach(input => {
            input.addEventListener('input', function() {
                if (this.parentNode.querySelector('.error-message').style.display === 'block') {
                    clearFieldError(this);
                }
            });
        });
    });
}

function showFieldError(input, message) {
    const errorElement = input.parentNode.querySelector('.error-message');
    if (errorElement) {
        errorElement.textContent = message;
        errorElement.style.display = 'block';
    }
    input.style.borderColor = '#FF5757';
}

function clearFieldError(input) {
    const errorElement = input.parentNode.querySelector('.error-message');
    if (errorElement) {
        errorElement.style.display = 'none';
    }
    input.style.borderColor = '#FFD1EA';
}

function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

function handleLogin(form) {
    const email = form.querySelector('input[type="email"]').value;
    const password = form.querySelector('input[type="password"]').value;
    
    const users = JSON.parse(localStorage.getItem('helloKittyUsers')) || [];
    const user = users.find(u => u.email === email && u.password === password);
    
    if (user) {
        localStorage.setItem('helloKittyCurrentUser', JSON.stringify(user));
        showToast('登录成功！正在跳转...');
        setTimeout(() => {
            window.location.href = 'user.html';
        }, 1500);
    } else {
        showToast('邮箱或密码错误，请重试！', 'error');
    }
}

function handleRegister(form) {
    const username = form.querySelector('input[name="username"]').value;
    const email = form.querySelector('input[type="email"]').value;
    const password = form.querySelector('input[name="password"]').value;
    const confirmPassword = form.querySelector('input[name="confirmPassword"]').value;
    
    if (password !== confirmPassword) {
        showToast('两次输入的密码不一致！', 'error');
        return;
    }
    
    const users = JSON.parse(localStorage.getItem('helloKittyUsers')) || [];
    const existingUser = users.find(u => u.email === email);
    
    if (existingUser) {
        showToast('该邮箱已被注册！', 'error');
        return;
    }
    
    const newUser = {
        id: Date.now().toString(),
        username,
        email,
        password,
        avatar: 'images/user-avatar.jpg',
        createdAt: new Date().toISOString()
    };
    
    users.push(newUser);
    localStorage.setItem('helloKittyUsers', JSON.stringify(users));
    
    showToast('注册成功！正在跳转登录页面...');
    setTimeout(() => {
        window.location.href = 'login.html';
    }, 1500);
}

function initTabs() {
    const tabBtns = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');
    
    tabBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const targetTab = this.getAttribute('data-tab');
            
            tabBtns.forEach(b => b.classList.remove('active'));
            tabContents.forEach(c => c.classList.remove('active'));
            
            this.classList.add('active');
            const targetContent = document.getElementById(targetTab);
            if (targetContent) {
                targetContent.classList.add('active');
            }
        });
    });
}

function initVideoPlayer() {
    const videoThumbnails = document.querySelectorAll('.video-thumbnail');
    
    videoThumbnails.forEach(thumbnail => {
        thumbnail.addEventListener('click', function() {
            const videoSrc = this.getAttribute('data-video');
            if (videoSrc) {
                openVideoModal(videoSrc);
            }
        });
    });
}

function openVideoModal(videoSrc) {
    const modal = document.createElement('div');
    modal.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0, 0, 0, 0.9);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 10000;
        padding: 20px;
    `;
    
    modal.innerHTML = `
        <div style="position: relative; max-width: 800px; width: 100%;">
            <button onclick="this.closest('div').remove()" style="
                position: absolute;
                top: -40px;
                right: 0;
                background: #FFB6D9;
                color: white;
                border: none;
                width: 35px;
                height: 35px;
                border-radius: 50%;
                cursor: pointer;
                font-size: 18px;
                z-index: 10001;
            ">×</button>
            <video controls autoplay style="width: 100%; border-radius: 10px;">
                <source src="${videoSrc}" type="video/mp4">
                您的浏览器不支持视频播放。
            </video>
        </div>
    `;
    
    document.body.appendChild(modal);
    
    modal.addEventListener('click', function(e) {
        if (e.target === modal) {
            modal.remove();
        }
    });
}

function initCountdown() {
    const countdownElements = document.querySelectorAll('.countdown-timer');
    
    countdownElements.forEach(element => {
        const targetDate = new Date(element.getAttribute('data-target-date')).getTime();
        
        const updateCountdown = () => {
            const now = new Date().getTime();
            const distance = targetDate - now;
            
            if (distance < 0) {
                element.innerHTML = '<div style="text-align: center; color: #FF85B3; font-size: 24px;">活动已结束</div>';
                return;
            }
            
            const days = Math.floor(distance / (1000 * 60 * 60 * 24));
            const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
            const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
            const seconds = Math.floor((distance % (1000 * 60)) / 1000);
            
            element.innerHTML = `
                <div class="countdown">
                    <div class="countdown-item">
                        <span class="countdown-number">${days}</span>
                        <span class="countdown-label">天</span>
                    </div>
                    <div class="countdown-item">
                        <span class="countdown-number">${hours}</span>
                        <span class="countdown-label">时</span>
                    </div>
                    <div class="countdown-item">
                        <span class="countdown-number">${minutes}</span>
                        <span class="countdown-label">分</span>
                    </div>
                    <div class="countdown-item">
                        <span class="countdown-number">${seconds}</span>
                        <span class="countdown-label">秒</span>
                    </div>
                </div>
            `;
        };
        
        updateCountdown();
        setInterval(updateCountdown, 1000);
    });
}

function showToast(message, type = 'success') {
    const toast = document.getElementById('toast');
    if (!toast) return;
    
    toast.textContent = message;
    toast.className = 'toast show';
    
    if (type === 'error') {
        toast.style.background = '#FF5757';
    } else {
        toast.style.background = '#FFB6D9';
    }
    
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

function addDecorations() {
    const decorations = [
        { element: 'div', text: '💖', className: 'heart-decoration', count: 5 },
        { element: 'div', text: '✨', className: 'star-decoration', count: 8 }
    ];
    
    decorations.forEach(decoration => {
        for (let i = 0; i < decoration.count; i++) {
            const element = document.createElement(decoration.element);
            element.className = decoration.className;
            element.textContent = decoration.text;
            element.style.left = Math.random() * 100 + '%';
            element.style.top = Math.random() * 100 + '%';
            element.style.animationDelay = Math.random() * 3 + 's';
            document.body.appendChild(element);
        }
    });
}

function searchProducts(query) {
    const productCards = document.querySelectorAll('.product-card');
    let foundCount = 0;
    
    productCards.forEach(card => {
        const title = card.querySelector('.product-title').textContent.toLowerCase();
        const description = card.querySelector('.product-description').textContent.toLowerCase();
        const searchQuery = query.toLowerCase();
        
        if (title.includes(searchQuery) || description.includes(searchQuery)) {
            card.style.display = 'block';
            foundCount++;
        } else {
            card.style.display = 'none';
        }
    });
    
    const searchResults = document.getElementById('searchResults');
    if (searchResults) {
        if (foundCount === 0) {
            searchResults.innerHTML = `
                <div style="text-align: center; padding: 60px 20px; color: #8D6E63;">
                    <div style="font-size: 60px; margin-bottom: 20px;">🔍</div>
                    <h3>未找到相关商品</h3>
                    <p>试试其他关键词吧</p>
                </div>
            `;
        } else {
            searchResults.innerHTML = `<p style="text-align: center; color: #8D6E63; margin-bottom: 30px;">找到 ${foundCount} 件相关商品</p>`;
        }
    }
}

window.updateCartQuantity = updateCartQuantity;
window.removeFromCart = removeFromCart;
window.searchProducts = searchProducts;