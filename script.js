/*
   AURA INTERACTIVE APPLICATION LOGIC
   Features: Navigation effects, Filtering, Cart State, Product Customizer, Form Validation
*/

document.addEventListener('DOMContentLoaded', () => {
  
  // --- PRODUCT DATA STORAGE ---
  const PRODUCTS = {
    1: {
      id: 1,
      title: "Ivory Brocade Heritage Chair",
      price: 72000,
      image: "images/sofa.webp",
      category: "Furniture",
      desc: "An architectural masterpiece wrapped in premium curly bouclé wool. Features solid oak timber legs in a light wax finish. Designed for reading nooks and elegant salons."
    },
    2: {
      id: 2,
      title: "Moradabad Beaten Brass Pendant",
      price: 7000,
      image: "images/light.webp",
      category: "Lighting",
      desc: "Minimalist spun-brass shade with a matte white frosted glass diffuser. Projects a soft, warm radial glow. Includes a adjustable thin braided black suspension cord."
    },
    3: {
      id: 3,
      title: "Khurja Mitti Terracotta Uruli",
      price: 1900,
      image: "images/flower pot.jpg",
      category: "Accessories",
      desc: "Hand-thrown sculptural stoneware vessel with a textured travertine finish. Perfectly scaled for dry botanicals or as an independent architectural object."
    }
  };

  // --- APPLICATION STATE ---
  let cart = [];

  // --- SELECTORS ---
  const mainNavbar = document.getElementById('mainNavbar');
  const cartBadgeCount = document.getElementById('cartBadgeCount');
  const cartDrawerCount = document.getElementById('cartDrawerCount');
  const emptyCartState = document.getElementById('emptyCartState');
  const cartItemsContainer = document.getElementById('cartItemsContainer');
  const cartFooterContainer = document.getElementById('cartFooterContainer');
  const cartSubtotal = document.getElementById('cartSubtotal');
  const cartShipping = document.getElementById('cartShipping');
  const cartTax = document.getElementById('cartTax');
  const cartGrandTotal = document.getElementById('cartGrandTotal');
  const btnCheckout = document.getElementById('btnCheckout');
  
  // Customizer Selectors
  const customizerImg = document.getElementById('customizerImg');
  const materialOptions = document.getElementById('materialOptions');
  const specTitle = document.getElementById('specTitle');
  const specDesc = document.getElementById('specDesc');
  const specPrice = document.getElementById('specPrice');
  const btnCustomizerAddToCart = document.getElementById('btnCustomizerAddToCart');

  // Search Overlay Selectors
  const searchBtn = document.getElementById('searchBtn');
  const searchOverlay = document.getElementById('searchOverlay');
  const closeSearchBtn = document.getElementById('closeSearchBtn');
  const searchInputField = document.getElementById('searchInputField');
  const searchResultsContainer = document.getElementById('searchResultsContainer');

  // Quick View Modal Selectors
  const quickViewModalElement = document.getElementById('quickViewModal');
  const modalProductImg = document.getElementById('modalProductImg');
  const modalProductCategory = document.getElementById('modalProductCategory');
  const modalProductTitle = document.getElementById('modalProductTitle');
  const modalProductPrice = document.getElementById('modalProductPrice');
  const modalProductDesc = document.getElementById('modalProductDesc');
  const modalQtyInput = document.getElementById('modalQtyInput');
  const modalQtyMinus = document.getElementById('modalQtyMinus');
  const modalQtyPlus = document.getElementById('modalQtyPlus');
  const modalAddToCartBtn = document.getElementById('modalAddToCartBtn');
  
  let activeQuickViewProduct = null;
  let bootstrapQuickViewModal = null;
  if (quickViewModalElement) {
    bootstrapQuickViewModal = new bootstrap.Modal(quickViewModalElement);
  }

  // Checkout Success Modal Selectors
  const checkoutSuccessModalElement = document.getElementById('checkoutSuccessModal');
  let bootstrapCheckoutSuccessModal = null;
  if (checkoutSuccessModalElement) {
    bootstrapCheckoutSuccessModal = new bootstrap.Modal(checkoutSuccessModalElement);
  }

  // --- STICKY NAV EFFECT ---
  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      mainNavbar.classList.add('navbar-scrolled');
    } else {
      mainNavbar.classList.remove('navbar-scrolled');
    }
  });

  // --- SEARCH OVERLAY CONTROLS ---
  if (searchBtn && searchOverlay && closeSearchBtn) {
    searchBtn.addEventListener('click', () => {
      searchOverlay.classList.remove('d-none');
      searchInputField.focus();
    });

    closeSearchBtn.addEventListener('click', () => {
      searchOverlay.classList.add('d-none');
      searchInputField.value = '';
      resetSearchResults();
    });

    // Close on Escape key
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !searchOverlay.classList.contains('d-none')) {
        searchOverlay.classList.add('d-none');
        searchInputField.value = '';
        resetSearchResults();
      }
    });

    // Search Filtering logic
    searchInputField.addEventListener('input', (e) => {
      const query = e.target.value.toLowerCase().trim();
      if (query.length === 0) {
        resetSearchResults();
        return;
      }

      // Filter products
      const matches = Object.values(PRODUCTS).filter(product => 
        product.title.toLowerCase().includes(query) || 
        product.category.toLowerCase().includes(query) ||
        product.desc.toLowerCase().includes(query)
      );

      renderSearchResults(matches);
    });

    // Support tags inside search
    document.querySelectorAll('.search-tag').forEach(tag => {
      tag.addEventListener('click', (e) => {
        e.preventDefault();
        const tagText = tag.textContent;
        searchInputField.value = tagText;
        searchInputField.dispatchEvent(new Event('input'));
      });
    });
  }

  function resetSearchResults() {
    searchResultsContainer.innerHTML = `
      <div class="suggested-searches">
        <span class="text-muted small-text me-2">Suggested:</span>
        <a href="#" class="badge bg-light text-dark search-tag">Chair</a>
        <a href="#" class="badge bg-light text-dark search-tag">Pendant</a>
        <a href="#" class="badge bg-light text-dark search-tag">Ceramic</a>
      </div>
    `;
    // Re-attach tags events
    searchResultsContainer.querySelectorAll('.search-tag').forEach(tag => {
      tag.addEventListener('click', (e) => {
        e.preventDefault();
        const tagText = tag.textContent;
        searchInputField.value = tagText;
        searchInputField.dispatchEvent(new Event('input'));
      });
    });
  }

  function renderSearchResults(matches) {
    if (matches.length === 0) {
      searchResultsContainer.innerHTML = `<p class="small-text text-muted my-2"><i class="fa-solid fa-circle-exclamation me-1"></i> No matching designs found in our studio collection.</p>`;
      return;
    }

    let html = `<div class="row g-2 mt-2">`;
    matches.forEach(item => {
      html += `
        <div class="col-md-4">
          <div class="d-flex align-items-center gap-2 p-2 bg-white border rounded search-result-item" style="cursor:pointer;" data-id="${item.id}">
            <img src="${item.image}" alt="${item.title}" style="width:40px; height:40px; object-fit:cover;" class="rounded bg-light">
            <div>
              <p class="m-0 font-weight-bold small-text text-dark text-truncate" style="max-width: 180px;">${item.title}</p>
              <span class="small-text text-muted">₹${item.price.toLocaleString("en-IN")}</span>
            </div>
          </div>
        </div>
      `;
    });
    html += `</div>`;
    searchResultsContainer.innerHTML = html;

    // Click to Quick View from Search
    searchResultsContainer.querySelectorAll('.search-result-item').forEach(item => {
      item.addEventListener('click', () => {
        const id = item.getAttribute('data-id');
        searchOverlay.classList.add('d-none');
        triggerQuickView(id);
      });
    });
  }

  // --- GALLERY FILTER CONTROLS ---
  const filterButtonGroup = document.getElementById('filterButtonGroup');
  const productCards = document.querySelectorAll('.product-card-wrapper');

  if (filterButtonGroup) {
    filterButtonGroup.addEventListener('click', (e) => {
      if (!e.target.classList.contains('filter-btn')) return;

      // Update button state
      filterButtonGroup.querySelectorAll('.filter-btn').forEach(btn => btn.classList.remove('active'));
      e.target.classList.add('active');

      const filterValue = e.target.getAttribute('data-filter');

      productCards.forEach(card => {
        const category = card.getAttribute('data-category');
        if (filterValue === 'all' || category === filterValue) {
          card.classList.remove('d-none');
          // Smooth fade in
          card.style.opacity = '0';
          setTimeout(() => {
            card.style.opacity = '1';
          }, 50);
        } else {
          card.classList.add('d-none');
        }
      });
    });
  }

  // --- CUSTOMIZER STUDIO LOGIC ---
  if (materialOptions) {
    materialOptions.addEventListener('click', (e) => {
      const btn = e.target.closest('.material-btn');
      if (!btn) return;

      // Update button state
      materialOptions.querySelectorAll('.material-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      // Fetch parameters
      const newImg = btn.getAttribute('data-image');
      const newTitle = btn.getAttribute('data-title');
      const newDesc = btn.getAttribute('data-desc');
      const newPrice = btn.getAttribute('data-price');

      // Apply transition to image
      customizerImg.classList.add('switching');

      setTimeout(() => {
        customizerImg.src = newImg;
        specTitle.textContent = newTitle;
        specDesc.textContent = newDesc;
        specPrice.textContent = `₹${parseFloat(newPrice).toLocaleString("en-IN")}`;
        
        customizerImg.classList.remove('switching');
      }, 300);
    });

    // Customizer Add to Cart
    btnCustomizerAddToCart.addEventListener('click', () => {
      const activeBtn = materialOptions.querySelector('.material-btn.active');
      const material = activeBtn.getAttribute('data-material');
      const title = activeBtn.getAttribute('data-title');
      const price = parseFloat(activeBtn.getAttribute('data-price'));
      const image = activeBtn.getAttribute('data-image');
      const id = `custom-${material}`; // Unique id for custom order

      addToCart(id, title, price, image, `Bespoke Build: ${material.toUpperCase()}`);
      openCartDrawer();
    });
  }

  // --- QUICK VIEW MODAL INTERACTIONS ---
  document.querySelectorAll('.btn-quick-view').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-product-id');
      triggerQuickView(id);
    });
  });

  function triggerQuickView(id) {
    const product = PRODUCTS[id];
    if (!product) return;

    activeQuickViewProduct = product;
    modalProductImg.src = product.image;
    modalProductImg.alt = product.title;
    modalProductCategory.textContent = product.category;
    modalProductTitle.textContent = product.title;
    modalProductPrice.textContent = `₹${product.price.toLocaleString("en-IN")}`;
    modalProductDesc.textContent = product.desc;
    modalQtyInput.value = 1;

    bootstrapQuickViewModal.show();
  }

  // Modal Quantity logic
  if (modalQtyMinus && modalQtyPlus && modalQtyInput) {
    modalQtyMinus.addEventListener('click', () => {
      let val = parseInt(modalQtyInput.value);
      if (val > 1) {
        modalQtyInput.value = val - 1;
      }
    });

    modalQtyPlus.addEventListener('click', () => {
      let val = parseInt(modalQtyInput.value);
      modalQtyInput.value = val + 1;
    });
  }

  // Modal Add to Cart
  if (modalAddToCartBtn) {
    modalAddToCartBtn.addEventListener('click', () => {
      if (!activeQuickViewProduct) return;
      const qty = parseInt(modalQtyInput.value);
      
      addToCart(
        activeQuickViewProduct.id, 
        activeQuickViewProduct.title, 
        activeQuickViewProduct.price, 
        activeQuickViewProduct.image, 
        null, 
        qty
      );

      bootstrapQuickViewModal.hide();
      openCartDrawer();
    });
  }

  // Card Add to Cart triggers directly
  document.querySelectorAll('.btn-add-cart-overlay').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const id = btn.getAttribute('data-product-id');
      const product = PRODUCTS[id];
      if (product) {
        addToCart(product.id, product.title, product.price, product.image);
        openCartDrawer();
      }
    });
  });

  // --- CART OPERATIONS ---
  function openCartDrawer() {
    const cartDrawerEl = document.getElementById('cartDrawer');
    const offcanvas = bootstrap.Offcanvas.getInstance(cartDrawerEl) || new bootstrap.Offcanvas(cartDrawerEl);
    offcanvas.show();
  }

  function addToCart(id, title, price, image, variant = null, qty = 1) {
    // Check if matching item is in cart
    const cartKey = variant ? `${id}-${variant}` : `${id}`;
    const existing = cart.find(item => item.cartKey === cartKey);

    if (existing) {
      existing.quantity += qty;
    } else {
      cart.push({
        cartKey: cartKey,
        id: id,
        title: title,
        price: price,
        image: image,
        variant: variant,
        quantity: qty
      });
    }
    
    // Animate badge change
    cartBadgeCount.classList.add('scale-bounce');
    setTimeout(() => cartBadgeCount.classList.remove('scale-bounce'), 300);

    renderCart();
  }

  function updateQty(cartKey, change) {
    const item = cart.find(item => item.cartKey === cartKey);
    if (!item) return;

    item.quantity += change;
    if (item.quantity <= 0) {
      removeItem(cartKey);
    } else {
      renderCart();
    }
  }

  function removeItem(cartKey) {
    cart = cart.filter(item => item.cartKey !== cartKey);
    renderCart();
  }

  function renderCart() {
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartBadgeCount.textContent = totalItems;
    cartDrawerCount.textContent = totalItems;

    if (cart.length === 0) {
      emptyCartState.classList.remove('d-none');
      cartItemsContainer.classList.add('d-none');
      cartFooterContainer.classList.add('d-none');
      return;
    }

    emptyCartState.classList.add('d-none');
    cartItemsContainer.classList.remove('d-none');
    cartFooterContainer.classList.remove('d-none');

    // Build Cart HTML items
    let html = '';
    cart.forEach(item => {
      html += `
        <div class="cart-item">
          <img src="${item.image}" alt="${item.title}" class="cart-item-img">
          <div class="cart-item-info">
            <h4 class="cart-item-title">${item.title}</h4>
            ${item.variant ? `<p class="cart-item-details m-0">${item.variant}</p>` : ''}
            <div class="cart-item-price">₹${item.price.toLocaleString("en-IN")}</div>
            <div class="cart-item-qty-container">
              <div class="qty-counter">
                <button class="qty-btn btn-qty-minus" data-key="${item.cartKey}"><i class="fa-solid fa-minus"></i></button>
                <input type="number" class="qty-input" value="${item.quantity}" readonly>
                <button class="qty-btn btn-qty-plus" data-key="${item.cartKey}"><i class="fa-solid fa-plus"></i></button>
              </div>
              <button class="btn-remove-item" data-key="${item.cartKey}">Remove</button>
            </div>
          </div>
        </div>
      `;
    });
    cartItemsContainer.innerHTML = html;

    // Attach listeners to cart items buttons
    cartItemsContainer.querySelectorAll('.btn-qty-minus').forEach(btn => {
      btn.addEventListener('click', () => {
        const key = btn.getAttribute('data-key');
        updateQty(key, -1);
      });
    });

    cartItemsContainer.querySelectorAll('.btn-qty-plus').forEach(btn => {
      btn.addEventListener('click', () => {
        const key = btn.getAttribute('data-key');
        updateQty(key, 1);
      });
    });

    cartItemsContainer.querySelectorAll('.btn-remove-item').forEach(btn => {
      btn.addEventListener('click', () => {
        const key = btn.getAttribute('data-key');
        removeItem(key);
      });
    });

    // Math calculations
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const shipping = subtotal >= 40000 ? 0 : 299; // Free shipping over $500
    const tax = Math.round(subtotal * 0.18); // 8.25% Sales tax
    const grandTotal = subtotal + shipping + tax;

    cartSubtotal.textContent = `₹${subtotal.toLocaleString("en-IN")}`;
    cartShipping.textContent = shipping === 0 ? "FREE" : `₹${shipping.toLocaleString("en-IN")}`;
    cartTax.textContent = `₹${tax.toLocaleString("en-IN")}`;
    cartGrandTotal.textContent = `₹${grandTotal.toLocaleString("en-IN")}`;
  }

  // Checkout Simulating Process
  if (btnCheckout) {
    btnCheckout.addEventListener('click', () => {
      const grandTotalString = cartGrandTotal.textContent;
      
      // Close Cart offcanvas
      const cartDrawerEl = document.getElementById('cartDrawer');
      const offcanvas = bootstrap.Offcanvas.getInstance(cartDrawerEl);
      if (offcanvas) offcanvas.hide();

      // Show success modal after brief check delay
      setTimeout(() => {
        document.getElementById('successOrderAmount').textContent = grandTotalString;
        document.getElementById('successOrderId').textContent = `VST-${Math.floor(100000 + Math.random() * 900000)}`;
        
        // Reset Cart
        cart = [];
        renderCart();

        bootstrapCheckoutSuccessModal.show();
      }, 500);
    });
  }

  // --- FORM VALIDATIONS & FEEDBACK ---
  
  // 1. Inquiry Form Submission Validation
  const inquiryForm = document.getElementById('inquiryForm');
  const btnInquirySubmit = document.getElementById('btnInquirySubmit');
  const inquirySpinner = document.getElementById('inquirySpinner');
  const inquirySuccessBanner = document.getElementById('inquirySuccessBanner');

  if (inquiryForm) {
    inquiryForm.addEventListener('submit', (e) => {
      e.preventDefault();
      
      const name = document.getElementById('inquiryName');
      const email = document.getElementById('inquiryEmail');
      const subject = document.getElementById('inquirySubject');
      const message = document.getElementById('inquiryMessage');
      
      let isValid = true;

      // Validate name (min 2 chars)
      if (name.value.trim().length < 2) {
        showInputError(name);
        isValid = false;
      } else {
        showInputSuccess(name);
      }

      // Validate email format
      if (!validateEmail(email.value)) {
        showInputError(email);
        isValid = false;
      } else {
        showInputSuccess(email);
      }

      // Validate subject select
      if (subject.value === "") {
        showInputError(subject);
        isValid = false;
      } else {
        showInputSuccess(subject);
      }

      // Validate message (min 10 chars)
      if (message.value.trim().length < 10) {
        showInputError(message);
        isValid = false;
      } else {
        showInputSuccess(message);
      }

      if (isValid) {
        // Show spinner and disable button
        btnInquirySubmit.disabled = true;
        inquirySpinner.classList.remove('d-none');
        btnInquirySubmit.querySelector('.btn-text').textContent = "Submitting Inquiry...";

        // Simulate async api network request
        setTimeout(() => {
          btnInquirySubmit.disabled = false;
          inquirySpinner.classList.add('d-none');
          btnInquirySubmit.querySelector('.btn-text').textContent = "Submit Design Inquiry";
          
          // Show success banner
          inquirySuccessBanner.classList.remove('d-none');
          
          // Clear inputs
          inquiryForm.reset();
          resetFormClasses(inquiryForm);
          
          // Hide success banner after 8 seconds
          setTimeout(() => {
            inquirySuccessBanner.classList.add('d-none');
          }, 8000);

        }, 1500);
      }
    });
  }

  // 2. Newsletter Form Submission Validation
  const newsletterForm = document.getElementById('newsletterForm');
  const newsletterEmailInput = document.getElementById('newsletterEmailInput');
  const btnNewsletterSubmit = document.getElementById('btnNewsletterSubmit');
  const newsletterSpinner = document.getElementById('newsletterSpinner');
  const newsletterSuccessBanner = document.getElementById('newsletterSuccessBanner');
  const newsletterFeedback = document.getElementById('newsletterFeedback');

  if (newsletterForm) {
    newsletterForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const emailVal = newsletterEmailInput.value.trim();

      if (!validateEmail(emailVal)) {
        newsletterEmailInput.classList.add('is-invalid');
        newsletterFeedback.classList.add('d-block');
      } else {
        newsletterEmailInput.classList.remove('is-invalid');
        newsletterFeedback.classList.remove('d-block');

        // Loading spinner transition
        btnNewsletterSubmit.disabled = true;
        newsletterSpinner.classList.remove('d-none');
        btnNewsletterSubmit.querySelector('.btn-text').textContent = '';

        setTimeout(() => {
          btnNewsletterSubmit.disabled = false;
          newsletterSpinner.classList.add('d-none');
          btnNewsletterSubmit.querySelector('.btn-text').textContent = 'Join';

          // Success notification UI
          newsletterSuccessBanner.classList.remove('d-none');
          newsletterForm.reset();

          // Hide after 6 seconds
          setTimeout(() => {
            newsletterSuccessBanner.classList.add('d-none');
          }, 6000);

        }, 1200);
      }
    });

    newsletterEmailInput.addEventListener('input', () => {
      if (validateEmail(newsletterEmailInput.value)) {
        newsletterEmailInput.classList.remove('is-invalid');
        newsletterFeedback.classList.remove('d-block');
      }
    });
  }

  // Helper validation styling functions
  function showInputError(inputEl) {
    inputEl.classList.add('is-invalid');
    inputEl.classList.remove('is-valid');
  }

  function showInputSuccess(inputEl) {
    inputEl.classList.remove('is-invalid');
    inputEl.classList.add('is-valid');
  }

  function resetFormClasses(formEl) {
    formEl.querySelectorAll('.form-control, .form-select').forEach(el => {
      el.classList.remove('is-valid', 'is-invalid');
    });
  }

  function validateEmail(email) {
    const re = /^(([^<>()[\]\\.,;:\s@\"]+(\.[^<>()[\]\\.,;:\s@\"]+)*)|(\".+\"))@(([^<>()[\]\\.,;:\s@\"]+\.)+[^<>()[\]\\.,;:\s@\"]{2,})$/i;
    return re.test(String(email).toLowerCase());
  }

});