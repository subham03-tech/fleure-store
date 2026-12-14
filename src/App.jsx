
import { useEffect, useState } from "react";
import {
  Search, Eye, ShoppingBag, Heart, Menu, X, ArrowRight,
  Flower2, Camera, Plus, Minus, Leaf, Truck, ShieldCheck,
  Gift, ChevronDown, Check, MapPin, UserRound
} from "lucide-react";

import {
  onAuthStateChanged,
  getIdTokenResult,
  signOut
} from "firebase/auth";

import { auth } from "./firebase";
import { getProducts } from "./productService";

import AdminLogin from "./components/AdminLogin";
import AdminDashboard from "./pages/AdminDashboard";
import UserAuth from "./components/UserAuth";
import CustomerDashboard from "./pages/CustomerDashboard";
import { findDeliveryArea } from "./deliveryAreas";
import FlowersPage from "./pages/FlowersPage";
import ProductDetailsPage from "./components/ProductDetailsPage";
import "./App.css";

// FLOWER CATEGORIES

const categories = [
  {
    name: "Roses",
    image: "https://images.pexels.com/photos/1003914/pexels-photo-1003914.jpeg?cs=srgb&dl=pexels-samerdaboul-1003914.jpg&fm=jpg"
  },
  {
    name: "Lilies",
    image: "https://i.pinimg.com/originals/69/f1/7c/69f17ca20982cdf69074eef09d40e70d.jpg?nii=t"
  },
  {
    name: "Orchids",
    image: "https://images.stockcake.com/public/9/9/9/999e6453-434c-446f-bfef-74eb2f58e1b9_large/radiant-purple-orchids-stockcake.jpg"
  },
  {
    name: "Tulips",
    image: "https://images.unsplash.com/photo-1490750967868-88aa4486c946?w=600"
  },
  {
    name: "Sunflowers",
    image: "https://images.pexels.com/photos/54267/sunflower-blossom-bloom-flowers-54267.jpeg?cs=srgb&dl=pexels-pixabay-54267.jpg&fm=jpg"
  },
  {
    name: "Gerberas",
    image: "https://img.pikbest.com/wp/202345/background-image-gerberas-backgrounds-images_9581582.jpg!bw700"
  },
  {
    name: "Carnations",
    image: "https://png.pngtree.com/thumb_back/fw800/background/20230518/pngtree-carnations-in-vase-against-a-dark-background-image_2534811.jpg"
  },
  {
    name: "Mixed Bouquets",
    image: "https://images.pexels.com/photos/36089538/pexels-photo-36089538.jpeg?auto=compress&cs=tinysrgb&h=627&fit=crop&w=1200"
  }
];

function readSavedLocation() {
  try {
    return JSON.parse(localStorage.getItem("fleureDeliveryLocation")) || null;
  } catch {
    return null;
  }
}

function App() {
  // FIREBASE PRODUCTS
  const [products, setProducts] = useState([]);
  const [productsLoading, setProductsLoading] = useState(true);
  const [productError, setProductError] = useState("");
  const [showFlowersPage, setShowFlowersPage] = useState(false);

  // SHOPPING STATES
  const [cart, setCart] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [search, setSearch] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);

  // QUICK VIEW STATE - FIXED
  const [quickViewProduct, setQuickViewProduct] = useState(null);

  // AUTHENTICATION STATES
  const [adminUser, setAdminUser] = useState(null);
  const [customerUser, setCustomerUser] = useState(null);

  const [showAdminLogin, setShowAdminLogin] = useState(false);
  const [showUserAuth, setShowUserAuth] = useState(false);
  const [showCustomerDashboard, setShowCustomerDashboard] = useState(false);

  const [loginMenuOpen, setLoginMenuOpen] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);

  // DELIVERY LOCATION STATES
  const [locationOpen, setLocationOpen] = useState(false);
  const [pinInput, setPinInput] = useState("");
  const [checkedArea, setCheckedArea] = useState(null);
  const [pinMessage, setPinMessage] = useState("");
  const [deliveryLocation, setDeliveryLocation] = useState(readSavedLocation);

  // CATEGORY SLIDESHOW STATE
  const [activeSlide, setActiveSlide] = useState(0);

  const scrollToProducts = () => {
    setShowFlowersPage(false);

    setTimeout(() => {
      document.getElementById("bestsellers")?.scrollIntoView({
        behavior: "smooth",
        block: "start"
      });
    }, 100);
  };

  // CATEGORY SLIDESHOW TIMER
  useEffect(() => {
    const interval = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % categories.length);
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  // VERIFY FIREBASE AUTHENTICATION
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        setAdminUser(null);
        setCustomerUser(null);
        setShowCustomerDashboard(false);
        setAuthChecked(true);
        return;
      }

      try {
        const token = await getIdTokenResult(user);

        if (token.claims.admin === true) {
          setAdminUser(user);
          setCustomerUser(null);
          setShowCustomerDashboard(false);
        } else {
          setAdminUser(null);
          setCustomerUser(user);
          setShowCustomerDashboard(true);
        }
      } catch (error) {
        console.error("Authentication verification failed:", error);
        setAdminUser(null);
        setCustomerUser(null);
        setShowCustomerDashboard(false);
      } finally {
        setAuthChecked(true);
      }
    });

    return unsubscribe;
  }, []);

  // LOAD PRODUCTS FROM FIRESTORE
  useEffect(() => {
    let active = true;

    async function loadProducts() {
      try {
        const data = await getProducts();

        if (active) {
          setProducts(data);
          setProductError("");
        }
      } catch (error) {
        console.error("Error loading products:", error);

        if (active) {
          setProductError("Unable to load products. Please try again.");
        }
      } finally {
        if (active) {
          setProductsLoading(false);
        }
      }
    }

    loadProducts();

    return () => {
      active = false;
    };
  }, []);

  // CLOSE POPUPS WITH ESCAPE
  useEffect(() => {
    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setSelectedProduct(null);
        setQuickViewProduct(null);
        setLocationOpen(false);
        setCartOpen(false);
        setLoginMenuOpen(false);
      }
    };

    window.addEventListener("keydown", handleEscape);

    return () => window.removeEventListener("keydown", handleEscape);
  }, []);

  // CLOSE LOGIN DROPDOWN WHEN CLICKING OUTSIDE
  useEffect(() => {
    if (!loginMenuOpen) return;

    const handleOutsideClick = (event) => {
      if (!event.target.closest(".login-menu-wrap")) {
        setLoginMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);

    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, [loginMenuOpen]);

  // REVEAL ANIMATIONS
  useEffect(() => {
    const elements = document.querySelectorAll(".reveal");

    if (!("IntersectionObserver" in window)) {
      elements.forEach((element) => element.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries, currentObserver) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            currentObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );

    elements.forEach((element) => observer.observe(element));

    return () => observer.disconnect();
  }, []);

  // CART TOTALS
  const cartCount = cart.reduce(
    (total, item) => total + item.quantity,
    0
  );

  const cartTotal = cart.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );

  // ADD TO CART
  function addToCart(product) {
    if (!product.inStock) return;

    setCart((current) => {
      const existing = current.find((item) => item.id === product.id);

      if (existing) {
        return current.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }

      return [...current, { ...product, quantity: 1 }];
    });
  }

  // CHANGE CART QUANTITY
  function changeQuantity(id, amount) {
    setCart((current) =>
      current
        .map((item) =>
          item.id === id
            ? { ...item, quantity: item.quantity + amount }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  }

  // WISHLIST
  function toggleWishlist(id) {
    setWishlist((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id]
    );
  }

  // OPEN FLOWER COLLECTION
  function selectCategory() {
    setShowFlowersPage(true);
    setMenuOpen(false);
    setSearchOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // PIN CODE FUNCTIONS
  function openLocationPopup() {
    setPinInput(deliveryLocation?.pincode || "");
    setCheckedArea(null);
    setPinMessage("");
    setLocationOpen(true);
  }

  function handlePinCheck() {
    const pin = pinInput.trim();

    if (!/^\d{6}$/.test(pin)) {
      setCheckedArea(null);
      setPinMessage("Please enter a valid 6-digit PIN code.");
      return;
    }

    const matchedArea = findDeliveryArea(pin);

    if (matchedArea) {
      setCheckedArea(matchedArea);
      setPinMessage("Delivery is available at your location!");
    } else {
      setCheckedArea(null);
      setPinMessage("Sorry, delivery is not available at your location.");
    }
  }

  function confirmDelivery() {
    if (!checkedArea) return;

    setDeliveryLocation(checkedArea);

    localStorage.setItem(
      "fleureDeliveryLocation",
      JSON.stringify(checkedArea)
    );

    setLocationOpen(false);
    setPinInput("");
    setCheckedArea(null);
    setPinMessage("");
  }

  // RETURN TO STOREFRONT
  function continueShopping() {
    setShowCustomerDashboard(false);
    setShowUserAuth(false);
  }

  // WAIT FOR FIREBASE AUTH CHECK
  if (!authChecked) {
    return <div className="auth-page">Loading FLEURÉ...</div>;
  }

  // ADMIN LOGIN
  if (showAdminLogin) {
    return (
      <AdminLogin
        onBack={() => setShowAdminLogin(false)}
        onLoginSuccess={async (user) => {
          try {
            const token = await getIdTokenResult(user, true);

            if (token.claims.admin !== true) {
              await signOut(auth);
              setAdminUser(null);
              alert("Access denied. You are not an administrator.");
              return;
            }

            setAdminUser(user);
            setCustomerUser(null);
            setShowAdminLogin(false);
          } catch (error) {
            console.error("Admin login verification failed:", error);
            alert("Unable to verify administrator access.");
          }
        }}
      />
    );
  }

  // ADMIN DASHBOARD
  if (adminUser) {
    return (
      <AdminDashboard
        user={adminUser}
        onLogout={async () => {
          await signOut(auth);
          setAdminUser(null);
          setShowAdminLogin(false);
        }}
      />
    );
  }

  // CUSTOMER LOGIN
  if (showUserAuth) {
    return (
      <UserAuth
        onBack={() => setShowUserAuth(false)}
        onLoginSuccess={(user) => {
          setCustomerUser(user);
          setShowUserAuth(false);
          setShowCustomerDashboard(true);
        }}
      />
    );
  }

  // CUSTOMER DASHBOARD
  if (customerUser && showCustomerDashboard) {
    return (
      <CustomerDashboard
        user={customerUser}
        onLogout={async () => {
          await signOut(auth);
          setCustomerUser(null);
          setShowCustomerDashboard(false);
        }}
        onContinueShopping={continueShopping}
      />
    );
  }

  return (
    <div className="store">

      {/* ANNOUNCEMENT */}
      <div className="announcement">
        <Leaf size={14} />
        <span>Beautiful blooms, delivered with love.</span>
        <span className="announcement-extra">
          Complimentary greeting card with every order
        </span>
      </div>

      {/* NAVBAR */}
      <header className="navbar">

        <button
          className="mobile-menu icon-button"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle menu"
        >
          {menuOpen ? <X /> : <Menu />}
        </button>

        <a
          href="#home"
          className="brand"
          onClick={() => {
            setShowFlowersPage(false);
            setMenuOpen(false);
          }}
        >
          <span className="brand-name">FLEURÉ.</span>
          <span className="brand-subtitle">THE FLOWER BOUTIQUE</span>
        </a>

        <nav className={menuOpen ? "nav-links active" : "nav-links"}>

          <a
            href="#home"
            onClick={() => {
              setShowFlowersPage(false);
              setMenuOpen(false);
            }}
          >
            Home
          </a>

          <a
            href="#flowers"
            onClick={(event) => {
              event.preventDefault();
              setShowFlowersPage(true);
              setMenuOpen(false);
              setSearchOpen(false);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          >
            Flowers
          </a>

          <a
            href="#occasions"
            onClick={() => {
              setShowFlowersPage(false);
              setMenuOpen(false);
            }}
          >
            Occasions
          </a>

          <a
            href="#about"
            onClick={() => {
              setShowFlowersPage(false);
              setMenuOpen(false);
            }}
          >
            Our Story
          </a>

          <a
            href="#footer"
            onClick={() => {
              setShowFlowersPage(false);
              setMenuOpen(false);
            }}
          >
            Contact
          </a>

        </nav>

        <div className="nav-actions">

          {/* LOGIN MENU */}
          <div className="login-menu-wrap">

            <button
              type="button"
              className="login-icon-button"
              onClick={() => setLoginMenuOpen((open) => !open)}
              aria-label="Open login options"
              aria-expanded={loginMenuOpen}
              title="Account"
            >
              <UserRound size={21} />
            </button>

            {loginMenuOpen && (
              <div className="login-dropdown">

                {customerUser ? (
                  <button
                    type="button"
                    onClick={() => {
                      setShowCustomerDashboard(true);
                      setLoginMenuOpen(false);
                    }}
                  >
                    My Account
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setShowUserAuth(true);
                      setLoginMenuOpen(false);
                    }}
                  >
                    Customer Login
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setShowAdminLogin(true);
                    setLoginMenuOpen(false);
                  }}
                >
                  Admin Login
                </button>

              </div>
            )}

          </div>

          {/* DELIVERY LOCATION */}
          <button
            className="delivery-location-button"
            onClick={openLocationPopup}
          >
            <MapPin size={19} />

            <span>
              <small>Where to deliver?</small>

              <strong>
                {deliveryLocation
                  ? `${deliveryLocation.area} - ${deliveryLocation.pincode}`
                  : "Select your location"}
              </strong>
            </span>

            <ChevronDown size={15} />
          </button>

          {/* SEARCH */}
          <button
            className="icon-button"
            onClick={() => setSearchOpen(!searchOpen)}
            aria-label="Search flowers"
          >
            <Search size={20} />
          </button>

          {/* WISHLIST */}
          <button
            className="icon-button wishlist-nav"
            onClick={scrollToProducts}
            aria-label="View flowers"
          >
            <Heart size={20} />
          </button>

          {/* CART */}
          <button
            className="cart-button"
            onClick={() => setCartOpen(true)}
            aria-label="Open cart"
          >
            <ShoppingBag size={19} />
            <span>Cart</span>
            <span className="cart-count" key={cartCount}>
              {cartCount}
            </span>
          </button>

        </div>
      </header>

      {/* SEARCH PANEL */}
      {searchOpen && (
        <div className="search-panel">
          <Search size={19} />

          <input
            autoFocus
            placeholder="Search your favourite flowers..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />

          <button
            onClick={() => {
              setSearch("");
              setSearchOpen(false);
            }}
            aria-label="Close search"
          >
            <X size={19} />
          </button>
        </div>
      )}

      {/* PAGE CONTENT */}
      {selectedProduct ? (
        <ProductDetailsPage
          product={selectedProduct}
          addToCart={addToCart}
          toggleWishlist={toggleWishlist}
          wishlist={wishlist}
          deliveryLocation={deliveryLocation}
          onChooseLocation={openLocationPopup}
          onBack={() => setSelectedProduct(null)}
          onOpenCart={() => setCartOpen(true)}
        />
      ) : showFlowersPage ? (
        <FlowersPage
          products={products}
          productsLoading={productsLoading}
          productError={productError}
          addToCart={addToCart}
          toggleWishlist={toggleWishlist}
          wishlist={wishlist}
          onSelectProduct={setSelectedProduct}
        />
      ) : (

        <main>

          {/* HERO SECTION */}
          <section className="hero" id="home">

            <div className="petal-layer" aria-hidden="true">
              {Array.from({ length: 14 }).map((_, index) => (
                <span
                  key={index}
                  className="falling-petal"
                  style={{
                    left: `${(index * 37) % 100}%`,
                    animationDelay: `${(index * 0.8) % 7}s`,
                    animationDuration: `${7 + (index % 5) * 2}s`,
                    "--drift": `${(index % 2 === 0 ? 1 : -1) * (30 + index * 3)}px`
                  }}
                />
              ))}
            </div>

            <div className="hero-image"></div>
            <div className="hero-overlay"></div>

            <div className="hero-content hero-entrance">

              <span className="eyebrow">
                <Flower2 size={16} />
                A LITTLE LOVE, IN EVERY PETAL
              </span>

              <h1>
                Where flowers<br />
                <em>tell your story.</em>
              </h1>

              <p>
                Thoughtfully curated blooms for life's beautiful moments.
                Handcrafted with love, delivered with care.
              </p>

              <button
                className="primary-button"
                onClick={scrollToProducts}
              >
                Explore our flowers <ArrowRight size={17} />
              </button>

              <div className="hero-note">
                <span className="note-line"></span>
                MADE WITH LOVE, ALWAYS
              </div>

            </div>
          </section>

          {/* BENEFITS */}
          <section className="benefits reveal">
            <div><Truck /><span>Fresh flower delivery</span></div>
            <div><Flower2 /><span>Handcrafted arrangements</span></div>
            <div><Gift /><span>Thoughtful gifting</span></div>
            <div><ShieldCheck /><span>Secure checkout</span></div>
          </section>

          {/* CATEGORIES */}
          <section className="section categories-section" id="collections">

            <div className="section-heading reveal">
              <span className="eyebrow">DISCOVER YOUR BLOOMS</span>
              <h2>Find your <em>favourite</em> flowers.</h2>
              <p>Every flower has a story. Find one that speaks to you.</p>
            </div>

            <div className="category-slideshow-section">

              <div className="category-slideshow">

                <img
                  key={activeSlide}
                  src={categories[activeSlide].image}
                  alt={categories[activeSlide].name}
                  className="category-slide-image"
                  onError={(event) => {
                    event.currentTarget.onerror = null;
                    event.currentTarget.src =
                      "https://images.unsplash.com/photo-1490750967868-88aa4486c946?w=1200";
                  }}
                />

                <div className="category-slide-overlay">
                  <span>DISCOVER OUR FLOWERS</span>
                  <h2>{categories[activeSlide].name}</h2>

                  <button onClick={selectCategory}>
                    Explore Collection <ArrowRight size={18} />
                  </button>
                </div>

                <button
                  className="slide-arrow slide-prev"
                  onClick={() =>
                    setActiveSlide(
                      (prev) => (prev - 1 + categories.length) % categories.length
                    )
                  }
                  aria-label="Previous category"
                >
                  ‹
                </button>

                <button
                  className="slide-arrow slide-next"
                  onClick={() =>
                    setActiveSlide((prev) => (prev + 1) % categories.length)
                  }
                  aria-label="Next category"
                >
                  ›
                </button>

              </div>

              <div className="category-slide-dots">
                {categories.map((category, index) => (
                  <button
                    key={category.name}
                    className={activeSlide === index ? "active" : ""}
                    onClick={() => setActiveSlide(index)}
                    aria-label={`Show ${category.name}`}
                  />
                ))}
              </div>

            </div>
          </section>

          {/* BESTSELLER PRODUCTS */}
          <section className="section products-section" id="bestsellers">

            <div className="products-heading reveal">

              <div>
                <span className="eyebrow">THE FLEURÉ COLLECTION</span>
                <h2>Our most <em>loved</em> blooms.</h2>
              </div>

              <button
                className="text-button"
                onClick={() => {
                  setShowFlowersPage(true);
                  setMenuOpen(false);
                  setSearchOpen(false);
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
              >
                View all flowers <ArrowRight size={17} />
              </button>

            </div>

            <div className="product-grid">

              {productsLoading ? (
                <div className="empty-products">
                  <Flower2 size={35} />
                  <h3>Preparing your blooms...</h3>
                  <p>Loading our flower collection.</p>
                </div>
              ) : productError ? (
                <div className="empty-products">
                  <Flower2 size={35} />
                  <h3>Products could not be loaded</h3>
                  <p>{productError}</p>
                </div>
              ) : products.length > 0 ? (

                products.slice(0, 8).map((product, index) => (
                  <article
                    className="product-card reveal reveal-up"
                    key={product.id}
                    style={{ transitionDelay: `${index * 110}ms` }}
                  >

                    <div className="product-image">

                      <img src={product.image} alt={product.name} />

                      <span className="product-tag">FLEURÉ PICK</span>

                      {!product.inStock && (
                        <span className="stock-tag">OUT OF STOCK</span>
                      )}

                      <button
                        className="quick-view-trigger"
                        onClick={() => setQuickViewProduct(product)}
                        aria-label={`Quick view ${product.name}`}
                      >
                        <Eye size={16} /> Quick View
                      </button>

                      <button
                        className={`wishlist-button ${wishlist.includes(product.id) ? "liked" : ""}`}
                        onClick={() => toggleWishlist(product.id)}
                        aria-label="Toggle wishlist"
                      >
                        <Heart
                          size={19}
                          fill={wishlist.includes(product.id) ? "currentColor" : "none"}
                        />
                      </button>

                      <button
                        className="quick-add"
                        onClick={() => addToCart(product)}
                        disabled={!product.inStock}
                      >
                        {product.inStock ? (
                          <><Plus size={17} /> Add to bag</>
                        ) : "Out of stock"}
                      </button>

                    </div>

                    <div className="product-details">
                      <span className="product-category">{product.category}</span>
                      <h3>{product.name}</h3>
                      <p>{product.description}</p>

                      <div className="price-row">
                        <span className="price">
                          ₹{Number(product.price || 0).toLocaleString("en-IN")}
                        </span>

                        {product.oldPrice && (
                          <span className="old-price">
                            ₹{Number(product.oldPrice).toLocaleString("en-IN")}
                          </span>
                        )}
                      </div>
                    </div>

                  </article>
                ))

              ) : (
                <div className="empty-products">
                  <Flower2 size={35} />
                  <h3>No flowers available</h3>
                  <p>Our collection will be updated soon.</p>
                </div>
              )}

            </div>
          </section>

          {/* OUR STORY */}
          <section className="story-section" id="about">

            <div className="story-image reveal reveal-left">
              <img
                src="https://images.unsplash.com/photo-1487530811176-3780de880c2d?w=900"
                alt="Beautiful floral arrangement"
              />
            </div>

            <div className="story-content reveal reveal-right">
              <span className="eyebrow">A NOTE FROM OUR STUDIO</span>

              <h2>
                More than flowers,<br />
                <em>it's a feeling.</em>
              </h2>

              <p>
                At FLEURÉ, we believe the smallest gestures can create the most
                beautiful memories. Each bouquet is thoughtfully arranged to
                make ordinary days feel extraordinary.
              </p>

              <p>
                From the first petal to the final ribbon, every detail matters.
              </p>

              <a href="#collections" className="story-link">
                Discover our collection <ArrowRight size={17} />
              </a>
            </div>

          </section>

          {/* OCCASIONS */}
          <section className="section occasions-section" id="occasions">

            <div className="section-heading reveal">
              <span className="eyebrow">FLOWERS FOR EVERY MOMENT</span>
              <h2>Make every occasion <em>special.</em></h2>
            </div>

            <div className="occasion-grid">

              <a href="#collections" className="occasion-card reveal reveal-up">
                <img
                  src="https://images.unsplash.com/photo-1518895949257-7621c3c786d7?w=700"
                  alt="Romantic flowers"
                />
                <span>Love & Romance</span>
              </a>

              <a
                href="#collections"
                className="occasion-card reveal reveal-up"
                style={{ transitionDelay: "120ms" }}
              >
                <img
                  src="https://images.unsplash.com/photo-1490750967868-88aa4486c946?w=700"
                  alt="Birthday flowers"
                />
                <span>Birthday Blooms</span>
              </a>

              <a
                href="#collections"
                className="occasion-card reveal reveal-up"
                style={{ transitionDelay: "240ms" }}
              >
                <img
                  src="https://images.unsplash.com/photo-1520763185298-1b434c91910f?w=700"
                  alt="Celebration flowers"
                />
                <span>Little Celebrations</span>
              </a>

            </div>
          </section>

          {/* NEWSLETTER */}
          <section className="newsletter reveal reveal-up">

            <Flower2 size={27} />
            <span className="eyebrow">LET LOVE BLOOM</span>

            <h2>
              A little floral <em>inspiration</em> in your inbox.
            </h2>

            <p>
              Join our garden of flower lovers and discover beautiful blooms.
            </p>

            <form
              className="newsletter-form"
              onSubmit={(event) => {
                event.preventDefault();
                alert("Thank you for joining the FLEURÉ community!");
                event.target.reset();
              }}
            >
              <input
                type="email"
                placeholder="Your email address"
                required
              />

              <button type="submit">
                Subscribe <ArrowRight size={16} />
              </button>
            </form>

          </section>

        </main>
      )}

      {/* FOOTER */}
      <footer className="footer" id="footer">

        <div className="footer-main reveal">

          <div className="footer-brand">
            <h2>FLEURÉ.</h2>
            <span>THE FLOWER BOUTIQUE</span>

            <p>
              Bringing a little more beauty, love and nature into everyday life.
            </p>

            <a href="#home" aria-label="Instagram">
              <Camera size={19} />
            </a>
          </div>

          <div>
            <h4>EXPLORE</h4>
            <a href="#home">Home</a>
            <a href="#collections">All Flowers</a>
            <a href="#occasions">Occasions</a>
            <a href="#about">Our Story</a>
          </div>

          <div>
            <h4>HELP</h4>
            <a href="#footer">Contact Us</a>
            <a href="#footer">Delivery Information</a>
            <a href="#footer">Returns & Refunds</a>
            <a href="#footer">FAQs</a>
          </div>

          <div>
            <h4>GET IN TOUCH</h4>
            <p>hello@fleure.com</p>
            <p>Monday – Saturday</p>
            <p>9 AM – 7 PM</p>
          </div>

        </div>

        <div className="footer-bottom">
          <span>© 2026 FLEURÉ. All rights reserved.</span>
          <span>Made with love, in every petal.</span>
        </div>

      </footer>

      {/* QUICK VIEW POPUP */}
      {quickViewProduct && (
        <div
          className="quick-view-backdrop"
          onClick={() => setQuickViewProduct(null)}
        >
          <div
            className="quick-view-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="quick-view-title"
            onClick={(event) => event.stopPropagation()}
          >

            <button
              className="quick-view-close"
              onClick={() => setQuickViewProduct(null)}
              aria-label="Close quick view"
            >
              <X size={20} />
            </button>

            <div className="quick-view-image">
              <img
                src={quickViewProduct.image}
                alt={quickViewProduct.name}
              />
            </div>

            <div className="quick-view-details">

              <span className="eyebrow">
                {quickViewProduct.category}
              </span>

              <h2 id="quick-view-title">
                {quickViewProduct.name}
              </h2>

              <p>{quickViewProduct.description}</p>

              <div className="quick-view-price">

                <strong>
                  ₹{Number(quickViewProduct.price || 0).toLocaleString("en-IN")}
                </strong>

                {quickViewProduct.oldPrice && (
                  <span>
                    ₹{Number(quickViewProduct.oldPrice).toLocaleString("en-IN")}
                  </span>
                )}

              </div>

              <div className="quick-view-options">

                <p>
                  <strong>Colours:</strong>{" "}
                  {(quickViewProduct.colors || []).join(", ") || "Not specified"}
                </p>

                <p>
                  <strong>Available sizes:</strong>{" "}
                  {(quickViewProduct.sizes || []).join(", ") || "Not specified"}
                </p>

                <p className={quickViewProduct.inStock ? "in-stock" : "out-stock"}>
                  {quickViewProduct.inStock
                    ? "Available in stock"
                    : "Currently out of stock"}
                </p>

              </div>

              <button
                className="primary-button"
                disabled={!quickViewProduct.inStock}
                onClick={() => {
                  addToCart(quickViewProduct);
                  setQuickViewProduct(null);
                  setCartOpen(true);
                }}
              >
                <ShoppingBag size={17} />
                {quickViewProduct.inStock ? "Add to bag" : "Out of stock"}
              </button>

              <button
                className="quick-view-wishlist"
                onClick={() => toggleWishlist(quickViewProduct.id)}
              >
                <Heart
                  size={17}
                  fill={
                    wishlist.includes(quickViewProduct.id)
                      ? "currentColor"
                      : "none"
                  }
                />

                {wishlist.includes(quickViewProduct.id)
                  ? "Saved to wishlist"
                  : "Add to wishlist"}
              </button>

            </div>
          </div>
        </div>
      )}

      {/* CART DRAWER */}
      {cartOpen && (
        <div
          className="cart-backdrop"
          onClick={() => setCartOpen(false)}
        >
          <div
            className="cart-drawer"
            onClick={(event) => event.stopPropagation()}
          >

            <div className="cart-header">
              <h2>Your flower bag ({cartCount})</h2>

              <button
                className="icon-button"
                onClick={() => setCartOpen(false)}
                aria-label="Close cart"
              >
                <X />
              </button>
            </div>

            {cart.length === 0 ? (

              <div className="empty-cart">
                <Flower2 size={45} />
                <h3>Your bag is waiting to bloom.</h3>
                <p>Discover something beautiful for someone special.</p>

                <button
                  className="primary-button"
                  onClick={() => setCartOpen(false)}
                >
                  Explore flowers
                </button>
              </div>

            ) : (

              <>
                <div className="cart-items">

                  {cart.map((item) => (
                    <div className="cart-item" key={item.id}>

                      <img src={item.image} alt={item.name} />

                      <div className="cart-item-info">
                        <h4>{item.name}</h4>

                        <p>
                          ₹{Number(item.price || 0).toLocaleString("en-IN")}
                        </p>

                        <div className="quantity-control">

                          <button
                            onClick={() => changeQuantity(item.id, -1)}
                            aria-label={`Remove one ${item.name}`}
                          >
                            <Minus size={14} />
                          </button>

                          <span>{item.quantity}</span>

                          <button
                            onClick={() => changeQuantity(item.id, 1)}
                            aria-label={`Add one ${item.name}`}
                          >
                            <Plus size={14} />
                          </button>

                        </div>
                      </div>
                    </div>
                  ))}

                </div>

                <div className="cart-total">

                  <div>
                    <span>Subtotal</span>
                    <strong>₹{cartTotal.toLocaleString("en-IN")}</strong>
                  </div>

                  <p>Delivery charges calculated at checkout.</p>

                  <button
                    className="primary-button checkout-button"
                    onClick={() =>
                      alert("Checkout will be connected in the next development step.")
                    }
                  >
                    Proceed to checkout <ArrowRight size={17} />
                  </button>

                </div>
              </>

            )}

          </div>
        </div>
      )}

      {/* PIN CODE VERIFICATION POPUP */}
      {locationOpen && (
        <div
          className="location-backdrop"
          onClick={() => setLocationOpen(false)}
        >
          <div
            className="location-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="location-title"
            onClick={(event) => event.stopPropagation()}
          >

            <button
              className="location-close"
              onClick={() => setLocationOpen(false)}
              aria-label="Close location popup"
            >
              <X size={20} />
            </button>

            <div className="location-heading">
              <MapPin size={23} />
              <h3 id="location-title">
                Let's Personalize Your Experience!
              </h3>
            </div>

            <p className="location-subtitle">
              Find the perfect flowers for you or your loved ones.
            </p>

            <div className="country-select">
              <span>🇮🇳</span>
              <strong>India</strong>
              <ChevronDown size={19} />
            </div>

            <div className="pin-input-wrap">

              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                placeholder="Enter PIN code"
                value={pinInput}
                onChange={(event) => {
                  const value = event.target.value
                    .replace(/\D/g, "")
                    .slice(0, 6);

                  setPinInput(value);
                  setCheckedArea(null);
                  setPinMessage("");
                }}
                onKeyDown={(event) => {
                  if (event.key === "Enter") handlePinCheck();
                }}
              />

              <button
                className="pin-check-button"
                onClick={handlePinCheck}
                disabled={pinInput.length !== 6}
              >
                Check
              </button>

            </div>

            {pinMessage && (
              <div
                className={`pin-message ${
                  checkedArea ? "pin-success" : "pin-error"
                }`}
              >

                {checkedArea ? <Check size={19} /> : <X size={19} />}

                <div>
                  <strong>{pinMessage}</strong>

                  {checkedArea && (
                    <div className="pin-area-details">
                      {checkedArea.area}, {checkedArea.zone}
                    </div>
                  )}
                </div>

              </div>
            )}

            <button
              className="location-confirm-button"
              disabled={!checkedArea}
              onClick={confirmDelivery}
            >
              Confirm Location
            </button>

            <p className="location-note">
              Delivery availability is based on our listed serviceable PIN codes.
            </p>

          </div>
        </div>
      )}

    </div>
  );
}

export default App;
