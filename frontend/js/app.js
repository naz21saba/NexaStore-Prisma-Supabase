const API_URL =
  window.location.protocol === "file:" ||
  window.location.hostname === "localhost" ||
  window.location.hostname === "127.0.0.1"
    ? "http://localhost:3000"
    : "__API_URL__";

// ---------------- CUSTOM TOAST POPUP ----------------
// Replaces the browser's default alert() with a styled popup.
function showToast(message, type) {
  const toast = document.createElement("div");

  toast.className = "store-toast " + type;

  let icon = "✓";

  if (type === "error") {
    icon = "!";
  }

  if (type === "info") {
    icon = "i";
  }

  toast.innerHTML =
    '<div class="toast-icon">' + icon + '</div>' +
    '<div>' + message + '</div>';

  document.body.appendChild(toast);

  setTimeout(function () {
    toast.classList.add("show");
  }, 50);

  setTimeout(function () {
    toast.classList.remove("show");

    setTimeout(function () {
      toast.remove();
    }, 300);
  }, 2500);
}


document.addEventListener("DOMContentLoaded", function () {
  if (document.getElementById("productList")) loadProducts();
  if (document.getElementById("reviewList")) { loadReviews(); setupReviewForm(); }
  if (document.getElementById("cartItems")) loadCart();
  if (document.getElementById("editCartItems")) loadEditCart();
  if (document.getElementById("loginForm")) setupLogin();
  if (document.getElementById("signupForm")) setupSignup();
  if (document.getElementById("checkoutForm")) { loadCheckoutSummary(); setupCheckout(); }
});

async function loadProducts() {
  try {
    const response = await fetch(API_URL + "/products");
    const products = await response.json();
    const productList = document.getElementById("productList");
    productList.innerHTML = "";

    const images = {
      1: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80",
      2: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80",
      3: "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=800&q=80",
      4: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80"
    };

    products.forEach(function (product) {
      const image = images[product.id] || "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=800&q=80";

      productList.innerHTML += `
        <div class="col">
          <div class="card h-100 border-0 shadow-sm rounded-4 overflow-hidden">
            <img src="${image}" class="card-img-top" alt="${product.name}">
            <div class="card-body">
              <span class="badge text-bg-light border mb-2">${product.category}</span>
              <h5 class="card-title fw-bold">${product.name}</h5>
              <p class="card-text text-secondary">${product.description || "Available from our NestJS API."}</p>
              <div class="d-flex justify-content-between align-items-center">
                <strong class="fs-5">$${product.price}</strong>
                <span class="text-warning">★★★★★</span>
              </div>
            </div>
            <div class="card-footer bg-white border-0 pb-3">
              <button class="btn btn-dark w-100 rounded-pill" onclick="addToCart(${product.id})">Add to Cart</button>
            </div>
          </div>
        </div>`;
    });
  } catch (error) {
    showToast("Cannot connect to NestJS backend. Start it with npm run start:dev.", "error");
  }
}

async function addToCart(productId) {
  try {
    const response = await fetch(API_URL + "/cart", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId: productId, quantity: 1 })
    });
    const data = await response.json();
    showToast(data.message, "success");
  } catch (error) {
    showToast("Could not add product to cart.", "error");
  }
}

async function loadReviews() {
  try {
    const response = await fetch(API_URL + "/reviews");
    const reviews = await response.json();
    const reviewList = document.getElementById("reviewList");
    reviewList.innerHTML = "";

    reviews.forEach(function (review) {
      let stars = "";
      for (let i = 1; i <= 5; i++) stars += i <= review.rating ? "★" : "☆";

      reviewList.innerHTML += `
        <div class="col-md-4">
          <div class="card h-100 border-0 shadow-sm rounded-4">
            <div class="card-body p-4">
              <div class="text-warning mb-3">${stars}</div>
              <p>“${review.comment}”</p>
              <strong>${review.name}</strong>
              <div class="small text-secondary">Customer review from NestJS API</div>
            </div>
          </div>
        </div>`;
    });
  } catch (error) {
    console.log("Could not load reviews.");
  }
}

function setupReviewForm() {
  const form = document.getElementById("reviewForm");
  if (!form) return;

  form.addEventListener("submit", async function (event) {
    event.preventDefault();
    const name = document.getElementById("reviewName").value;
    const comment = document.getElementById("reviewComment").value;
    const rating = document.getElementById("reviewRating").value;

    try {
      await fetch(API_URL + "/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name, comment: comment, rating: Number(rating) })
      });
      showToast("Review submitted successfully.", "success");
      form.reset();
      loadReviews();
    } catch (error) {
      showToast("Could not submit review.", "error");
    }
  });
}

async function loadCart() {
  try {
    const response = await fetch(API_URL + "/cart");
    const cart = await response.json();
    const cartItems = document.getElementById("cartItems");
    cartItems.innerHTML = "";

    if (cart.length === 0) {
      cartItems.innerHTML = '<div class="alert alert-info">Your cart is empty. Add a product from the home page.</div>';
      updateCartSummary(0);
      return;
    }

    let subtotal = 0;

    cart.forEach(function (item) {
      const itemTotal = item.price * item.quantity;
      subtotal += itemTotal;

      cartItems.innerHTML += `
        <div class="card border-0 shadow-sm rounded-4 mb-3">
          <div class="card-body">
            <div class="row align-items-center g-3">
              <div class="col-8 col-md-4">
                <h5 class="fw-bold mb-1">${item.name}</h5>
                <div class="text-secondary small">${item.category || "Product"}</div>
              </div>
              <div class="col-4 col-md-2"><div class="small text-secondary">Price</div><strong>$${item.price}</strong></div>
              <div class="col-4 col-md-2"><div class="small text-secondary">Qty</div><strong>${item.quantity}</strong></div>
              <div class="col-4 col-md-2"><div class="small text-secondary">Total</div><strong>$${itemTotal}</strong></div>
              <div class="col-4 col-md-2 text-end">
                <button class="btn btn-outline-danger btn-sm rounded-pill" onclick="removeCartItem(${item.id})">Remove</button>
              </div>
            </div>
          </div>
        </div>`;
    });

    updateCartSummary(subtotal);
  } catch (error) {
    showToast("Could not load cart.", "error");
  }
}

function updateCartSummary(subtotal) {
  const shipping = subtotal > 0 ? 10 : 0;
  const tax = subtotal > 0 ? 8 : 0;
  const total = subtotal + shipping + tax;
  document.getElementById("subtotal").innerText = "$" + subtotal;
  document.getElementById("shipping").innerText = "$" + shipping;
  document.getElementById("tax").innerText = "$" + tax;
  document.getElementById("cartTotal").innerText = "$" + total;
}

async function removeCartItem(id) {
  try {
    const response = await fetch(API_URL + "/cart/" + id, { method: "DELETE" });
    const data = await response.json();
    showToast(data.message, "success");
    loadCart();
  } catch (error) {
    showToast("Could not remove cart item.", "error");
  }
}

async function loadEditCart() {
  try {
    const response = await fetch(API_URL + "/cart");
    const cart = await response.json();
    const area = document.getElementById("editCartItems");
    area.innerHTML = "";

    if (cart.length === 0) {
      area.innerHTML = '<div class="alert alert-info">Your cart is empty.</div>';
      return;
    }

    cart.forEach(function (item) {
      area.innerHTML += `
        <div class="row align-items-center g-4 py-4 border-bottom">
          <div class="col-md-4"><h5 class="fw-bold">${item.name}</h5><span class="text-secondary">$${item.price} each</span></div>
          <div class="col-md-4">
            <label class="form-label">Quantity</label>
            <select class="form-select quantity-select" data-id="${item.id}">
              <option value="1" ${item.quantity === 1 ? "selected" : ""}>1</option>
              <option value="2" ${item.quantity === 2 ? "selected" : ""}>2</option>
              <option value="3" ${item.quantity === 3 ? "selected" : ""}>3</option>
              <option value="4" ${item.quantity === 4 ? "selected" : ""}>4</option>
            </select>
          </div>
          <div class="col-md-4">
            <label class="form-label">Action</label>
            <select class="form-select action-select" data-id="${item.id}">
              <option value="keep">Keep item</option>
              <option value="remove">Remove item</option>
            </select>
          </div>
        </div>`;
    });

    document.getElementById("editCartForm").addEventListener("submit", saveCartChanges);
  } catch (error) {
    showToast("Could not load cart for editing.", "error");
  }
}

async function saveCartChanges(event) {
  event.preventDefault();
  const quantitySelects = document.querySelectorAll(".quantity-select");

  try {
    for (const quantitySelect of quantitySelects) {
      const id = quantitySelect.dataset.id;
      const quantity = Number(quantitySelect.value);
      const actionSelect = document.querySelector('.action-select[data-id="' + id + '"]');

      if (actionSelect.value === "remove") {
        await fetch(API_URL + "/cart/" + id, { method: "DELETE" });
      } else {
        await fetch(API_URL + "/cart/" + id, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ quantity: quantity })
        });
      }
    }

    showToast("Cart updated successfully.", "success");
    window.location.href = "cart.html";
  } catch (error) {
    showToast("Could not update cart.", "error");
  }
}

function setupLogin() {
  const form = document.getElementById("loginForm");
  form.addEventListener("submit", async function (event) {
    event.preventDefault();
    const email = document.getElementById("loginEmail").value;
    const password = document.getElementById("loginPassword").value;

    try {
      const response = await fetch(API_URL + "/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email, password: password })
      });
      const data = await response.json();
      showToast(data.message, "success");
      if (data.message === "Login successful") window.location.href = "index.html";
    } catch (error) {
      showToast("Could not connect to login API.", "error");
    }
  });
}

function setupSignup() {
  const form = document.getElementById("signupForm");
  form.addEventListener("submit", async function (event) {
    event.preventDefault();
    const firstName = document.getElementById("firstName").value;
    const lastName = document.getElementById("lastName").value;
    const email = document.getElementById("signupEmail").value;
    const password = document.getElementById("signupPassword").value;
    const confirmPassword = document.getElementById("confirmPassword").value;

    if (password !== confirmPassword) {
      showToast("Passwords do not match.", "error");
      return;
    }

    try {
      const response = await fetch(API_URL + "/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: firstName + " " + lastName, email: email, password: password })
      });
      const data = await response.json();
      showToast(data.message, "success");
      if (data.message === "Signup successful") window.location.href = "login.html";
    } catch (error) {
      showToast("Could not connect to signup API.", "error");
    }
  });
}

async function loadCheckoutSummary() {
  try {
    const response = await fetch(API_URL + "/cart");
    const cart = await response.json();
    const area = document.getElementById("checkoutItems");
    area.innerHTML = "";
    let subtotal = 0;

    if (cart.length === 0) area.innerHTML = '<div class="alert alert-warning">Cart is empty. Add a product before checkout.</div>';

    cart.forEach(function (item) {
      const itemTotal = item.price * item.quantity;
      subtotal += itemTotal;
      area.innerHTML += `<div class="d-flex justify-content-between mb-3"><span>${item.name} × ${item.quantity}</span><strong>$${itemTotal}</strong></div>`;
    });

    const shipping = subtotal > 0 ? 10 : 0;
    const tax = subtotal > 0 ? 8 : 0;
    document.getElementById("checkoutShipping").innerText = "$" + shipping;
    document.getElementById("checkoutTax").innerText = "$" + tax;
    document.getElementById("checkoutTotal").innerText = "$" + (subtotal + shipping + tax);
  } catch (error) {
    showToast("Could not load checkout summary.", "error");
  }
}

function setupCheckout() {
  const form = document.getElementById("checkoutForm");
  form.addEventListener("submit", async function (event) {
    event.preventDefault();
    const firstName = document.getElementById("checkoutFirstName").value;
    const lastName = document.getElementById("checkoutLastName").value;
    const address = document.getElementById("checkoutAddress").value;

    try {
      const response = await fetch(API_URL + "/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ customerName: firstName + " " + lastName, address: address })
      });
      const data = await response.json();
      showToast(data.message, "success");
      if (data.message === "Order placed successfully") window.location.href = "index.html";
    } catch (error) {
      showToast("Could not place order.", "error");
    }
  });
}
