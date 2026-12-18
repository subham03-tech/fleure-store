
import { useEffect, useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";

import {
  ShoppingBag, Heart, Menu, X, ArrowRight,
  Flower2, Camera, Plus, Minus, Leaf, Truck,
  ShieldCheck, Gift, ChevronDown, Check, MapPin,
  UserRound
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
import Checkout from "./pages/Checkout";
import { subscribeToNewsletter } from "./newsletterService";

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

// OCCASION IMAGES

const occasionImages = {
  "Birthday": "https://images.unsplash.com/photo-1530103862676-de8c9debad1d?w=900",
  "Anniversary": "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=900",
  "Love & Romance": "https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?w=900",
  "Wedding": "https://images.unsplash.com/photo-1519741497674-611481863552?w=900",
  "Congratulations": "https://images.unsplash.com/photo-1513151233558-d860c5398176?w=900",
  "Mother's Day": "https://images.unsplash.com/photo-1511895426328-dc8714191300?w=900",
  "Thank You": "https://images.unsplash.com/photo-1549465220-1a8b9238cd48?w=900",
  "Get Well Soon": "https://images.unsplash.com/photo-1513201099705-a9746e1e201f?w=900",
  "Sympathy": "https://images.unsplash.com/photo-1508615070457-7baeba4003ab?w=900"
};

const defaultOccasionImage =
  "https://images.unsplash.com/photo-1530103862676-de8c9debad1d?w=900";

// READ SAVED DELIVERY LOCATION

function readSavedLocation() {
  try {
    return JSON.parse(
      localStorage.getItem("fleureDeliveryLocation")
    ) || null;
  } catch {
    return null;
  }
}

const GUEST_WISHLIST_KEY = "fleureWishlist_guest";

function readWishlistStorage(key) {
  try {
    const saved = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

function mergeWishlists(first, second) {
  const combined = [...first, ...second];
  return combined.filter(
    (id, index) =>
      combined.findIndex((item) => String(item) === String(id)) === index
  );
}


// OCCASION PAGE

function OccasionPage({
  products,
  productsLoading,
  productError,
  selectedOccasion,
  onSelectOccasion,
  onSelectProduct,
  addToCart,
  toggleWishlist,
  wishlist
}) {
  const occasionOptions = [
    ...new Set(
      products.flatMap((product) =>
        Array.isArray(product.occasions)
          ? product.occasions
          : []
      )
    )
  ];

  const occasionProducts = products.filter((product) => {
    const productOccasions = Array.isArray(product.occasions)
      ? product.occasions
      : [];

    if (selectedOccasion) {
      return productOccasions.includes(selectedOccasion);
    }

    return productOccasions.length > 0;
  });

  return (
    <main className="occasion-page">
      <section
        className="section"
        style={{ paddingTop: "35px", paddingBottom: "55px" }}
      >
        <div className="section-heading" style={{ marginBottom: "25px" }}>
          <span className="eyebrow">FIND YOUR PERFECT FLOWERS</span>
          <h2>Flowers for every <em>occasion.</em></h2>
          <p>Choose a moment and discover the perfect floral arrangement.</p>
        </div>

        {productsLoading ? (
          <div className="empty-products">
            <Flower2 size={35} />
            <h3>Preparing your blooms...</h3>
            <p>Loading available occasions.</p>
          </div>
        ) : productError ? (
          <div className="empty-products">
            <Flower2 size={35} />
            <h3>Unable to load occasions</h3>
            <p>{productError}</p>
          </div>
        ) : occasionOptions.length === 0 ? (
          <div className="empty-products">
            <Flower2 size={35} />
            <h3>No occasions added yet.</h3>
            <p>Assign occasions to your products from the Admin Dashboard.</p>
          </div>
        ) : (
          <>
            <div
              className="occasion-filter-list"
              style={{
                display: "flex",
                flexWrap: "wrap",
                justifyContent: "center",
                gap: "12px",
                marginBottom: "35px"
              }}
            >
              <button
                type="button"
                onClick={() => onSelectOccasion("")}
                style={{
                  padding: "11px 21px",
                  borderRadius: "30px",
                  border: !selectedOccasion ? "1px solid #344b3b" : "1px solid #d8d2c8",
                  background: !selectedOccasion ? "#344b3b" : "#fff",
                  color: !selectedOccasion ? "#fff" : "#344b3b",
                  cursor: "pointer",
                  fontSize: "14px"
                }}
              >
                All Occasions
              </button>

              {occasionOptions.map((occasion) => (
                <button
                  type="button"
                  key={occasion}
                  onClick={() => onSelectOccasion(occasion)}
                  style={{
                    padding: "11px 21px",
                    borderRadius: "30px",
                    border: selectedOccasion === occasion ? "1px solid #344b3b" : "1px solid #d8d2c8",
                    background: selectedOccasion === occasion ? "#344b3b" : "#fff",
                    color: selectedOccasion === occasion ? "#fff" : "#344b3b",
                    cursor: "pointer",
                    fontSize: "14px",
                    transition: "all 0.25s ease"
                  }}
                >
                  {occasion}
                </button>
              ))}
            </div>

            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: "12px",
                marginBottom: "24px"
              }}
            >
              <div>
                <span className="eyebrow">
                  {selectedOccasion ? "YOUR SELECTED OCCASION" : "EXPLORE OUR COLLECTION"}
                </span>
                <h2 style={{ marginTop: "6px" }}>
                  {selectedOccasion || "All Occasion Flowers"}
                </h2>
                <p>
                  {occasionProducts.length} flower
                  {occasionProducts.length !== 1 ? "s" : ""} available
                </p>
              </div>

              {selectedOccasion && (
                <button className="text-button" onClick={() => onSelectOccasion("")}>
                  View all occasions
                </button>
              )}
            </div>

            {occasionProducts.length > 0 ? (
              <div className="product-grid">
                {occasionProducts.map((product) => (
                  <article className="product-card" key={product.id}>
                    <div
                      className="product-image"
                      onClick={() => onSelectProduct(product)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(event) => {
                        if (event.key === "Enter" || event.key === " ") {
                          event.preventDefault();
                          onSelectProduct(product);
                        }
                      }}
                    >
                      <img
                        src={product.image || product.images?.[0] || defaultOccasionImage}
                        alt={product.name}
                        onError={(event) => {
                          event.currentTarget.onerror = null;
                          event.currentTarget.src = defaultOccasionImage;
                        }}
                      />

                      {!product.inStock && (
                        <span className="stock-tag">OUT OF STOCK</span>
                      )}

                      <button
                        className={`wishlist-button ${wishlist.includes(product.id) ? "liked" : ""}`}
                        onClick={(event) => {
                          event.stopPropagation();
                          toggleWishlist(product.id);
                        }}
                        aria-label="Toggle wishlist"
                      >
                        <Heart
                          size={19}
                          fill={wishlist.includes(product.id) ? "currentColor" : "none"}
                        />
                      </button>

                      <button
                        className="quick-add"
                        disabled={!product.inStock}
                        onClick={(event) => {
                          event.stopPropagation();
                          addToCart(product);
                        }}
                      >
                        {product.inStock ? (
                          <>
                            <Plus size={17} /> Add to bag
                          </>
                        ) : "Out of stock"}
                      </button>
                    </div>

                    <div className="product-details">
                      <span className="product-category">{product.category}</span>

                      <h3
                        onClick={() => onSelectProduct(product)}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(event) => {
                          if (event.key === "Enter") onSelectProduct(product);
                        }}
                      >
                        {product.name}
                      </h3>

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
                ))}
              </div>
            ) : (
              <div className="empty-products">
                <Flower2 size={35} />
                <h3>No products for this occasion yet.</h3>
                <p>Assign products to this occasion from the Admin Dashboard.</p>
              </div>
            )}
          </>
        )}
      </section>
    </main>
  );
}

// OUR STORY PAGE

function StoryPage({ onExploreFlowers }) {
  return (
    <main className="story-page">
      <section className="story-page-hero">
        <div className="story-page-hero-content">
          <span className="eyebrow">THE HEART BEHIND FLEURÉ</span>
          <h1>Every flower has a story. <em>Here's ours.</em></h1>
          <p>
            A little flower boutique built around thoughtful gestures,
            meaningful moments and the beauty of nature.
          </p>
          <button className="primary-button" onClick={onExploreFlowers}>
            Explore our flowers <ArrowRight size={17} />
          </button>
        </div>

        <div className="story-page-hero-image">
          <img
            src="https://images.unsplash.com/photo-1487530811176-3780de880c2d?w=1200"
            alt="A carefully arranged bouquet of flowers"
          />
        </div>
      </section>

      <section className="story-page-intro">
        <span className="eyebrow">A NOTE FROM OUR STUDIO</span>
        <h2>More than flowers, <em>it's a feeling.</em></h2>
        <p>
          At FLEURÉ, we believe flowers are more than beautiful things.
          They are a way to say thank you, celebrate love, bring comfort
          and make ordinary days feel special.
        </p>
        <p>
          Every arrangement is chosen with care and presented with
          attention to the little details that make gifting meaningful.
        </p>
      </section>

      <section className="story-page-values">
        <div className="story-value">
          <Flower2 size={30} />
          <h3>Thoughtful by nature</h3>
          <p>We believe every bouquet should carry a feeling and a purpose.</p>
        </div>
        <div className="story-value">
          <Heart size={30} />
          <h3>Made with care</h3>
          <p>Every detail matters, from choosing the blooms to the final ribbon.</p>
        </div>
        <div className="story-value">
          <Gift size={30} />
          <h3>Moments that matter</h3>
          <p>We help make celebrations, surprises and everyday gestures memorable.</p>
        </div>
      </section>

      <section className="story-page-cta">
        <span className="eyebrow">LET SOMETHING BEAUTIFUL BLOOM</span>
        <h2>Find the flowers that <em>say it all.</em></h2>
        <button className="primary-button" onClick={onExploreFlowers}>
          Discover our collection <ArrowRight size={17} />
        </button>
      </section>
    </main>
  );
}

// CONTACT PAGE

function ContactPage() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    subject: "",
    message: ""
  });

  function handleSubmit(event) {
    event.preventDefault();

    const emailBody = [
      `Name: ${form.name}`,
      `Email: ${form.email}`,
      "",
      form.message
    ].join("\n");

    const mailto = `mailto:hello@fleure.com?subject=${encodeURIComponent(
      form.subject || "FLEURÉ website enquiry"
    )}&body=${encodeURIComponent(emailBody)}`;

    window.location.href = mailto;
  }

  return (
    <main className="contact-page">
      <section className="contact-page-hero">
        <span className="eyebrow">WE'RE HERE FOR YOU</span>
        <h1>Let's have a <em>little chat.</em></h1>
        <p>
          Questions about an order, a bouquet or a special occasion?
          We'd be happy to hear from you.
        </p>
      </section>

      <section className="contact-page-content">
        <div className="contact-information">
          <span className="eyebrow">GET IN TOUCH</span>
          <h2>We'd love to <em>hear from you.</em></h2>
          <p>
            Whether you need help choosing flowers or have a question
            about our collection, get in touch with our team.
          </p>

          <div className="contact-information-item">
            <span className="contact-icon"><UserRound size={20} /></span>
            <div>
              <h3>Email us</h3>
              <a href="mailto:hello@fleure.com">hello@fleure.com</a>
            </div>
          </div>

          <div className="contact-information-item">
            <span className="contact-icon"><Truck size={20} /></span>
            <div>
              <h3>Customer support hours</h3>
              <p>Monday – Saturday</p>
              <p>9 AM – 7 PM</p>
            </div>
          </div>

          <div className="contact-information-note">
            <Flower2 size={22} />
            <p>Every message matters to us. Thank you for choosing FLEURÉ.</p>
          </div>
        </div>

        <form className="contact-form" onSubmit={handleSubmit}>
          <h2>Send us a message</h2>
          <p>
            Fill in the details below and your email app will open
            with your message ready to send.
          </p>

          <label htmlFor="contact-name">Your name</label>
          <input
            id="contact-name"
            type="text"
            placeholder="Enter your name"
            value={form.name}
            onChange={(event) =>
              setForm({ ...form, name: event.target.value })
            }
            required
          />

          <label htmlFor="contact-email">Email address</label>
          <input
            id="contact-email"
            type="email"
            placeholder="Enter your email"
            value={form.email}
            onChange={(event) =>
              setForm({ ...form, email: event.target.value })
            }
            required
          />

          <label htmlFor="contact-subject">Subject</label>
          <input
            id="contact-subject"
            type="text"
            placeholder="What is this regarding?"
            value={form.subject}
            onChange={(event) =>
              setForm({ ...form, subject: event.target.value })
            }
            required
          />

          <label htmlFor="contact-message">Your message</label>
          <textarea
            id="contact-message"
            rows="5"
            placeholder="Write your message here..."
            value={form.message}
            onChange={(event) =>
              setForm({ ...form, message: event.target.value })
            }
            required
          />

          <button type="submit" className="primary-button">
            Prepare email <ArrowRight size={17} />
          </button>
        </form>
      </section>
    </main>
  );
}

function FAQPage() {
  const faqs = [
    {
      question: "How can I place an order?",
      answer: "Browse our flower collection, select your bouquet, add it to your cart, and complete checkout."
    },
    {
      question: "How can I check delivery availability?",
      answer: "Enter your six-digit PIN code on our website to check whether delivery is available in your area."
    },
    {
      question: "How long does delivery take?",
      answer: "Next-day delivery is available in selected locations. Other serviceable locations generally receive orders within 2–5 days."
    },
    {
      question: "Can I cancel my order?",
      answer: "Cancellation may be possible before your order enters preparation. Once flowers are arranged or dispatched, cancellation may not be possible."
    },
    {
      question: "What if my flowers arrive damaged?",
      answer: "Contact us within 24 hours of delivery with your order number and clear photographs. We will review your request for a possible replacement or refund."
    },
    {
      question: "Do you accept returns?",
      answer: "Because flowers are perishable, we generally do not accept returns for change of mind after delivery. This does not affect your applicable consumer rights."
    },
    {
      question: "How will I receive my refund?",
      answer: "Approved refunds are initiated to the original payment method. Processing time depends on your bank or payment provider."
    },
    {
      question: "How can I contact FLEURÉ?",
      answer: "You can email us at hello@fleure.com for assistance with your orders or other questions."
    }
  ];

  return (
    <main className="policy-page">
      <div className="policy-content">
        <span className="policy-eyebrow">WE ARE HERE TO HELP</span>
        <h1>Frequently Asked Questions</h1>
        <p className="policy-intro">
          Find answers to common questions about ordering,
          delivery, payments, and caring for your flowers.
        </p>

        <div className="faq-list">
          {faqs.map((faq, index) => (
            <details className="faq-item" key={index}>
              <summary>{faq.question}</summary>
              <p>{faq.answer}</p>
            </details>
          ))}
        </div>

        <section className="policy-section">
          <h2>Still Need Help?</h2>
          <p>
            Email us at hello@fleure.com and we will be happy
            to assist you.
          </p>
        </section>
      </div>
    </main>
  );
}

function ReturnsPage() {
  return (
    <main className="policy-page">
      <div className="policy-content">
        <span className="policy-eyebrow">FLEURÉ CUSTOMER CARE</span>

        <h1>Returns & Refunds</h1>

        <p className="policy-intro">
          Your happiness matters to us. If something goes wrong
          with your order, we're here to help.
        </p>

        <section className="policy-section">
          <h2>Damaged or Wilted Flowers</h2>
          <p>
            Contact us within 24 hours of delivery with your
            order number and clear photographs. After reviewing
            your request, we may offer a replacement or refund.
          </p>
        </section>

        <section className="policy-section">
          <h2>Incorrect Orders</h2>
          <p>
            If you receive the wrong bouquet or a missing item,
            contact us within 24 hours. We will review the issue
            and arrange a suitable replacement or refund.
          </p>
        </section>

        <section className="policy-section">
          <h2>Order Cancellation</h2>
          <p>
            Cancellation requests may be accepted before order
            preparation begins. Once flowers are arranged or
            dispatched, cancellation may not be possible.
          </p>
        </section>

        <section className="policy-section">
          <h2>Returns</h2>
          <p>
            Since flowers are perishable products, we generally
            do not accept returns for change of mind after delivery.
            This does not affect your applicable consumer rights.
          </p>
        </section>

        <section className="policy-section">
          <h2>Refund Processing</h2>
          <p>
            Approved refunds will be initiated to the original
            payment method. Processing time depends on your
            bank or payment provider.
          </p>
        </section>

        <section className="policy-section">
          <h2>Need Help?</h2>
          <p>
            Email: hello@fleure.com
          </p>
          <p>
            Please include your order number and photographs
            where relevant.
          </p>
        </section>
      </div>
    </main>
  );
}
function DeliveryPage() {
  return (
    <main className="policy-page">
      <div className="policy-content">
        <span className="policy-eyebrow">FLEURÉ CUSTOMER CARE</span>
        <h1>Delivery Information</h1>
        <p className="policy-intro">
          Every bouquet deserves to arrive fresh and on time.
          Here's what you need to know about our delivery service.
        </p>

        <section className="policy-section">
          <h2>Delivery Timelines</h2>
          <p>
            <strong>Next-day delivery:</strong> Available in selected
            serviceable locations.
          </p>
          <p>
            <strong>Standard delivery:</strong> Orders to other
            serviceable locations are generally delivered within
            2–5 days.
          </p>
        </section>

        <section className="policy-section">
          <h2>Check Your Delivery Location</h2>
          <p>
            Enter your PIN code on our website to check whether
            delivery is available in your area and which delivery
            timeline applies.
          </p>
        </section>

        <section className="policy-section">
          <h2>Need Help?</h2>
          <p>
            For delivery-related questions, contact us at
            hello@fleure.com.
          </p>
          <p>Our support hours are Monday–Saturday, 9 AM–7 PM.</p>
        </section>
      </div>
    </main>
  );
}

// WISHLIST PAGE

function WishlistPage({
  products,
  wishlist,
  productsLoading,
  productError,
  onRemove,
  onAddToCart,
  onSelectProduct
}) {
  const wishlistProducts = products.filter((product) =>
    wishlist.some((id) => String(id) === String(product.id))
  );

  return (
    <main className="wishlist-page">
      <section className="section" style={{ paddingTop: "45px", paddingBottom: "65px" }}>
        <div className="section-heading">
          <span className="eyebrow">YOUR FAVOURITE BLOOMS</span>
          <h2>Your <em>wishlist.</em></h2>
          <p>All the flowers you have saved in one place.</p>
        </div>

        {productsLoading ? (
          <div className="empty-products">
            <Flower2 size={35} />
            <h3>Preparing your blooms...</h3>
            <p>Loading your saved flowers.</p>
          </div>
        ) : productError ? (
          <div className="empty-products">
            <Flower2 size={35} />
            <h3>Wishlist could not be loaded</h3>
            <p>{productError}</p>
          </div>
        ) : wishlistProducts.length === 0 ? (
          <div className="empty-products">
            <Heart size={35} />
            <h3>Your wishlist is waiting to bloom.</h3>
            <p>Tap the heart on any flower to save it here.</p>
          </div>
        ) : (
          <>
            <div className="products-heading">
              <div>
                <span className="eyebrow">SAVED FOR LATER</span>
                <h2>{wishlistProducts.length} saved flower{wishlistProducts.length !== 1 ? "s" : ""}</h2>
              </div>
            </div>

            <div className="product-grid">
              {wishlistProducts.map((product) => (
                <article className="product-card" key={product.id}>
                  <div
                    className="product-image"
                    onClick={() => onSelectProduct(product)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(event) => {
                      if (event.key === "Enter" || event.key === " ") {
                        event.preventDefault();
                        onSelectProduct(product);
                      }
                    }}
                  >
                    <img
                      src={product.image || product.images?.[0] || defaultOccasionImage}
                      alt={product.name}
                      onError={(event) => {
                        event.currentTarget.onerror = null;
                        event.currentTarget.src = defaultOccasionImage;
                      }}
                    />

                    {!product.inStock && (
                      <span className="stock-tag">OUT OF STOCK</span>
                    )}

                    <button
                      type="button"
                      className="wishlist-button liked"
                      onClick={(event) => {
                        event.stopPropagation();
                        onRemove(product.id);
                      }}
                      aria-label={`Remove ${product.name} from wishlist`}
                      title="Remove from wishlist"
                    >
                      <Heart size={19} fill="currentColor" />
                    </button>

                    <button
                      type="button"
                      className="quick-add"
                      disabled={!product.inStock}
                      onClick={(event) => {
                        event.stopPropagation();
                        onAddToCart(product);
                      }}
                    >
                      {product.inStock ? (
                        <>
                          <Plus size={17} /> Add to bag
                        </>
                      ) : "Out of stock"}
                    </button>
                  </div>

                  <div className="product-details">
                    <span className="product-category">{product.category}</span>
                    <h3
                      onClick={() => onSelectProduct(product)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(event) => {
                        if (event.key === "Enter") onSelectProduct(product);
                      }}
                    >
                      {product.name}
                    </h3>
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
              ))}
            </div>
          </>
        )}
      </section>
    </main>
  );
}

// MAIN APP

function App() {
  const navigate = useNavigate();
  const location = useLocation();

  // FIREBASE PRODUCTS

  const [products, setProducts] = useState([]);
  const [productsLoading, setProductsLoading] = useState(true);
  const [productError, setProductError] = useState("");

  // CURRENT PAGE IS DERIVED FROM THE URL (NO DUPLICATE PAGE STATE)

  const currentPath = location.pathname;
  const showAdminLogin =
  currentPath === "/fleure-admin-access";
  const routeParams = new URLSearchParams(location.search);
  const showCheckout = currentPath === "/checkout";
  const showFlowersPage = currentPath === "/flowers";
  const showOccasionsPage = currentPath === "/occasions";
  const showStoryPage = currentPath === "/story";
  const showContactPage = currentPath === "/contact";
  const showWishlistPage = currentPath === "/wishlist";
  const showDeliveryPage = currentPath === "/delivery";
  const showReturnsPage = currentPath === "/returns";
  const showFAQPage = currentPath === "/faqs";
  const selectedOccasion = showOccasionsPage
    ? routeParams.get("occasion") || ""
    : "";
  const isProductRoute = currentPath.startsWith("/product/");

  // SHOPPING STATES

  const [cart, setCart] = useState([]);
  const [wishlist, setWishlist] = useState(() =>
    readWishlistStorage(GUEST_WISHLIST_KEY)
  );

  const [wishlistLoadedFor, setWishlistLoadedFor] = useState("guest");
  const [menuOpen, setMenuOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);

  // AUTHENTICATION STATES

  const [adminUser, setAdminUser] = useState(null);
  const [customerUser, setCustomerUser] = useState(null);

  const [showUserAuth, setShowUserAuth] = useState(false);
  const [showCustomerDashboard, setShowCustomerDashboard] = useState(false);

  const [loginMenuOpen, setLoginMenuOpen] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);
  // news setller
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [newsletterLoading, setNewsletterLoading] = useState(false);
  const [newsletterMessage, setNewsletterMessage] = useState("");

  // DELIVERY LOCATION STATES

  const [locationOpen, setLocationOpen] = useState(false);
  const [pinInput, setPinInput] = useState("");
  const [checkedArea, setCheckedArea] = useState(null);
  const [pinMessage, setPinMessage] = useState("");
  const [deliveryLocation, setDeliveryLocation] = useState(readSavedLocation);

  // CATEGORY SLIDESHOW STATE

  const [activeSlide, setActiveSlide] = useState(0);

  // ONLY PRODUCTS SELECTED BY ADMIN

  const homepageProducts = products
    .filter((product) => product.showOnHome === true)
    .slice(0, 8);

  // GET OCCASIONS FROM FIRESTORE PRODUCTS

  const availableOccasions = [
    ...new Set(
      products.flatMap((product) =>
        Array.isArray(product.occasions)
          ? product.occasions
          : []
      )
    )
  ];

  // ROUTE-BASED PAGE NAVIGATION

  function openOccasionPage(occasion = "") {
    const query = occasion
      ? `?occasion=${encodeURIComponent(occasion)}`
      : "";
    navigate(`/occasions${query}`);
    setMenuOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function openStoryPage() {
    navigate("/story");
    setMenuOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function openContactPage() {
    navigate("/contact");
    setMenuOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function openDeliveryPage() {
  navigate("/delivery");
  setMenuOpen(false);
  window.scrollTo({ top: 0, behavior: "smooth" });
  }
  function openReturnsPage() {
  navigate("/returns");
  setMenuOpen(false);
  window.scrollTo({ top: 0, behavior: "smooth" });
  }
  function openFAQPage() {
  navigate("/faqs");
  setMenuOpen(false);
  window.scrollTo({ top: 0, behavior: "smooth" });
  }
  function openWishlistPage() {
    navigate("/wishlist");
    setMenuOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function selectCategory() {
    navigate("/flowers");
    setMenuOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  const scrollToProducts = () => {
    navigate("/");
    setMenuOpen(false);
    window.setTimeout(() => {
      document.getElementById("bestsellers")?.scrollIntoView({
        behavior: "smooth",
        block: "start"
      });
    }, 150);
  };

  // CATEGORY SLIDESHOW TIMER

  
// LOAD PRODUCTS FROM FIRESTORE

useEffect(() => {
  async function loadProducts() {
    try {
      setProductsLoading(true);

      const data = await getProducts();

      setProducts(data);
      setProductError("");
    } catch (error) {
      console.error("Unable to load products:", error);
      setProductError("Unable to load products. Please try again.");
    } finally {
      setProductsLoading(false);
    }
  }

  loadProducts();
}, []);

// FIND THE PRODUCT REQUESTED BY THE CURRENT URL
const productId = isProductRoute
  ? decodeURIComponent(currentPath.split("/")[2] || "")
  : "";
const selectedProduct = isProductRoute
  ? products.find((product) => String(product.id) === productId) || null
  : null;




useEffect(() => {
  const unsubscribe = onAuthStateChanged(auth, async (user) => {
    if (!user) {
      setAdminUser(null);
      setCustomerUser(null);
      setShowCustomerDashboard(false);

      // LOAD GUEST WISHLIST
      setWishlist(readWishlistStorage(GUEST_WISHLIST_KEY));
      setWishlistLoadedFor("guest");

      setAuthChecked(true);
      return;
    }

    try {
      const token = await getIdTokenResult(user);

      if (token.claims.admin === true) {
        setAdminUser(user);
        setCustomerUser(null);
        setShowCustomerDashboard(false);

        // Admin does not use a customer wishlist.
        setWishlist([]);
        setWishlistLoadedFor("admin");
      } else {
        const customerKey = `fleureWishlist_${user.uid}`;

        // LOAD BOTH WISHLISTS
        const guestWishlist = readWishlistStorage(
          GUEST_WISHLIST_KEY
        );

        const customerWishlist = readWishlistStorage(
          customerKey
        );

        // MERGE GUEST ITEMS INTO CUSTOMER WISHLIST
        const mergedWishlist = mergeWishlists(
          guestWishlist,
          customerWishlist
        );

        setWishlist(mergedWishlist);
        setWishlistLoadedFor(user.uid);

        // SAVE MERGED WISHLIST TO CUSTOMER ACCOUNT STORAGE
        localStorage.setItem(
          customerKey,
          JSON.stringify(mergedWishlist)
        );

        // Clear guest copy after successful merge.
        localStorage.removeItem(GUEST_WISHLIST_KEY);

        setAdminUser(null);
        setCustomerUser(user);
        setShowCustomerDashboard(true);
      }
    } catch (error) {
      console.error("Authentication verification failed:", error);
      setAdminUser(null);
      setCustomerUser(null);
      setShowCustomerDashboard(false);
      setWishlist([]);
      setWishlistLoadedFor(null);
    } finally {
      setAuthChecked(true);
    }
  });

  return unsubscribe;
}, []);


// SAVE CUSTOMER WISHLIST
// SAVE GUEST AND CUSTOMER WISHLIST

useEffect(() => {
  if (!wishlistLoadedFor) return;

  let storageKey;

  if (wishlistLoadedFor === "guest") {
    storageKey = GUEST_WISHLIST_KEY;
  } else if (wishlistLoadedFor === "admin") {
    return;
  } else {
    storageKey = `fleureWishlist_${wishlistLoadedFor}`;
  }

  try {
    localStorage.setItem(
      storageKey,
      JSON.stringify(wishlist)
    );
  } catch (error) {
    console.error("Unable to save wishlist:", error);
  }
}, [wishlist, wishlistLoadedFor]);

  // CLOSE POPUPS WITH ESCAPE

  useEffect(() => {
    const handleEscape = (event) => {
      if (event.key === "Escape") {
        if (window.location.pathname.startsWith("/product/")) {
          navigate("/flowers");
        }
        setLocationOpen(false);
        setCartOpen(false);
        setLoginMenuOpen(false);
      }
    };

    window.addEventListener("keydown", handleEscape);

    return () => window.removeEventListener("keydown", handleEscape);
  }, [navigate]);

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
  setWishlist((current) => {
    const alreadyExists = current.some(
      (item) => String(item) === String(id)
    );

    if (alreadyExists) {
      return current.filter(
        (item) => String(item) !== String(id)
      );
    }

    return [...current, id];
  });
}


  // OPEN FULL PRODUCT DETAILS

  function openProductDetails(product) {
    setMenuOpen(false);
    setCartOpen(false);
    navigate(`/product/${encodeURIComponent(String(product.id))}`, {
      state: { from: location.pathname + location.search }
    });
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
      onBack={() => navigate("/")}
      onLoginSuccess={async (user) => {
        try {
          const token = await getIdTokenResult(user, true);

          if (token.claims.admin !== true) {
            await signOut(auth);
            setAdminUser(null);
            alert("Access denied. You are not an administrator.");
            navigate("/");
            return;
          }

          setAdminUser(user);
          setCustomerUser(null);
          navigate("/admin");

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
            try {
              const updatedProducts = await getProducts();
              setProducts(updatedProducts);
              setProductError("");
              await signOut(auth);
              setAdminUser(null);
              navigate("/");
            } catch (error) {
              console.error("Admin logout failed:", error);
              alert("Unable to refresh products. Please try again.");
            }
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
      products={products}
      wishlist={wishlist}

      onRemoveFromWishlist={(id) => {
        setWishlist((current) =>
          current.filter((item) => String(item) !== String(id))
        );
      }}

      onAddToCart={(product) => {
        addToCart(product);
      }}

      onLogout={async () => {
        await signOut(auth);
        setCustomerUser(null);
        setShowCustomerDashboard(false);
        setWishlist([]);
        setWishlistLoadedFor(null);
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
      
        {/* BRAND / HOME */}

        <a
          href="#home"
          className="brand"
          onClick={(event) => {
            event.preventDefault();
            navigate("/");
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
        >
          <span className="brand-name">FLEURÉ.</span>
          <span className="brand-subtitle">THE FLOWER BOUTIQUE</span>
        </a>

        <nav className={menuOpen ? "nav-links active" : "nav-links"}>

          {/* HOME */}

          <a
            href="#home"
            onClick={(event) => {
              event.preventDefault();
              navigate("/");
              setMenuOpen(false);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            
          >
            Home
          </a>

          {/* FLOWERS */}

          <a
            href="#flowers"
            onClick={(event) => {
              event.preventDefault();
              selectCategory();
            }}
          >
            Flowers
          </a>

          {/* OCCASIONS */}

          <a
            href="#occasions"
            onClick={(event) => {
              event.preventDefault();
              openOccasionPage();
            }}
          >
            Occasions
          </a>

          {/* OUR STORY */}

          <a
            href="#story"
            onClick={(event) => {
              event.preventDefault();
              openStoryPage();
            }}
          >
            Our Story
          </a>

          {/* CONTACT */}

          <a
            href="#contact"
            onClick={(event) => {
              event.preventDefault();
              openContactPage();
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

              </div>
            )}

          </div>
          {/* MOBILE WISHLIST */}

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

          {/* CART */}

          <div className="cart-actions">
            <button
              type="button"
              className="wishlist-cart-button"
              onClick={openWishlistPage}
              aria-label="Open wishlist"
              title="Wishlist"
            >
              <Heart size={19} />
              <span>{wishlist.length}</span>
            </button>

            <button
              type="button"
              className="cart-button"
              onClick={() => setCartOpen(true)}
            >
              <ShoppingBag size={19} />
              <span>Cart</span>
              <span className="cart-count">{cartCount}</span>
            </button>
          </div>

        </div>
      </header>

      
          {/* PAGE CONTENT */}

          {isProductRoute && productsLoading ? (
            <div className="auth-page">Loading flower details...</div>
          ) : isProductRoute && !selectedProduct ? (
            <Navigate to="/flowers" replace />
          ) : showCheckout ? (
          <Checkout
            user={customerUser}
            cart={cart}
            deliveryLocation={deliveryLocation}
            onBack={() => navigate("/")}
            onOrderSuccess={() => {
              setCart([]);
            }}
          />
          ) : selectedProduct ? (
            <ProductDetailsPage
              key={selectedProduct.id}
              product={selectedProduct}
              addToCart={addToCart}
              toggleWishlist={toggleWishlist}
              wishlist={wishlist}
              deliveryLocation={deliveryLocation}
              onChooseLocation={openLocationPopup}
              onBack={() => navigate(location.state?.from ? -1 : "/flowers")}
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
          onSelectProduct={openProductDetails}
        />
      ) : showOccasionsPage ? (
        <OccasionPage
          products={products}
          productsLoading={productsLoading}
          productError={productError}
          selectedOccasion={selectedOccasion}
          onSelectOccasion={(occasion) =>
            navigate(occasion
              ? `/occasions?occasion=${encodeURIComponent(occasion)}`
              : "/occasions")
          }
          onSelectProduct={openProductDetails}
          addToCart={addToCart}
          toggleWishlist={toggleWishlist}
          wishlist={wishlist}
        />
          ) : showStoryPage ? (
          <StoryPage onExploreFlowers={scrollToProducts} />
          ) : showContactPage ? (
            <ContactPage />
          ) : showDeliveryPage ? (
            <DeliveryPage />
          ) : showReturnsPage ? (
            <ReturnsPage />
          ) : showFAQPage ? (
            <FAQPage />
          ) : showWishlistPage ? (
            <WishlistPage
          products={products}
          wishlist={wishlist}
          productsLoading={productsLoading}
          productError={productError}
          onRemove={(id) =>
            setWishlist((current) =>
              current.filter((item) => String(item) !== String(id))
            )
          }
          onAddToCart={addToCart}
          onSelectProduct={openProductDetails}
        />
      ) : (
        <main>

          {/* HOMEPAGE CONTINUES IN PART 4 */}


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
                    "--drift": `${
                      (index % 2 === 0 ? 1 : -1) *
                      (30 + index * 3)
                    }px`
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
                    setActiveSlide(
                      (prev) => (prev + 1) % categories.length
                    )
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

          {/* HOMEPAGE PRODUCTS SELECTED BY ADMIN */}

          <section className="section products-section" id="bestsellers">

            <div className="products-heading reveal">

              <div>
                <span className="eyebrow">THE FLEURÉ COLLECTION</span>
                <h2>Our most <em>loved</em> blooms.</h2>
              </div>

              <button
                className="text-button"
                onClick={selectCategory}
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
              ) : homepageProducts.length > 0 ? (

                homepageProducts.map((product, index) => (
                  <article
                    className="product-card reveal reveal-up"
                    key={product.id}
                    style={{
                      transitionDelay: `${index * 110}ms`
                    }}
                  >

                    <div
                      className="product-image"
                      onClick={() => openProductDetails(product)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(event) => {
                        if (event.key === "Enter" || event.key === " ") {
                          event.preventDefault();
                          openProductDetails(product);
                        }
                      }}
                    >

                      <img
                        src={product.image}
                        alt={product.name}
                      />

                      <span className="product-tag">FLEURÉ PICK</span>

                      {!product.inStock && (
                        <span className="stock-tag">OUT OF STOCK</span>
                      )}

                      <button
                        className={`wishlist-button ${
                          wishlist.includes(product.id) ? "liked" : ""
                        }`}
                        onClick={(event) => {
                          event.stopPropagation();
                          toggleWishlist(product.id);
                        }}
                        aria-label="Toggle wishlist"
                      >
                        <Heart
                          size={19}
                          fill={
                            wishlist.includes(product.id)
                              ? "currentColor"
                              : "none"
                          }
                        />
                      </button>

                      <button
                        className="quick-add"
                        onClick={(event) => {
                          event.stopPropagation();
                          addToCart(product);
                        }}
                        disabled={!product.inStock}
                      >
                        {product.inStock ? (
                          <>
                            <Plus size={17} /> Add to bag
                          </>
                        ) : "Out of stock"}
                      </button>

                    </div>

                    <div className="product-details">

                      <span className="product-category">
                        {product.category}
                      </span>

                      <h3
                        onClick={() => openProductDetails(product)}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(event) => {
                          if (event.key === "Enter") {
                            openProductDetails(product);
                          }
                        }}
                      >
                        {product.name}
                      </h3>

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
                  <h3>Our featured blooms are coming soon.</h3>
                  <p>
                    No homepage products have been selected yet.
                    Please check back soon.
                  </p>
                </div>
              )}

            </div>
          </section>

          {/* OUR STORY SECTION ON HOMEPAGE */}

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

              <button
                type="button"
                className="story-link"
                onClick={openStoryPage}
              >
                Read our story <ArrowRight size={17} />
              </button>

            </div>
          </section>

          {/* HOMEPAGE OCCASIONS */}

          <section className="section occasions-section" id="occasions">

            <div className="section-heading reveal">
              <span className="eyebrow">FLOWERS FOR EVERY MOMENT</span>
              <h2>Make every occasion <em>special.</em></h2>
            </div>

            {productsLoading ? (
              <div className="empty-products">
                <Flower2 size={30} />
                <p>Loading occasions...</p>
              </div>
            ) : availableOccasions.length > 0 ? (
              <div className="occasion-grid">

                {availableOccasions.slice(0, 6).map((occasion, index) => (
                  <button
                    type="button"
                    key={occasion}
                    className="occasion-card reveal reveal-up"
                    style={{
                      transitionDelay: `${index * 120}ms`,
                      border: "none",
                      padding: 0,
                      cursor: "pointer",
                      background: "transparent"
                    }}
                    onClick={() => openOccasionPage(occasion)}
                  >
                    <img
                      src={occasionImages[occasion] || defaultOccasionImage}
                      alt={`${occasion} celebration`}
                      onError={(event) => {
                        event.currentTarget.onerror = null;
                        event.currentTarget.src = defaultOccasionImage;
                      }}
                    />

                    <span>{occasion}</span>
                  </button>
                ))}

              </div>
            ) : (
              <div className="empty-products">
                <Flower2 size={30} />
                <h3>Occasions are coming soon.</h3>
                <p>
                  Assign occasions to your products from the Admin Dashboard
                  to display them here.
                </p>
              </div>
            )}

            {availableOccasions.length > 0 && (
              <div style={{ textAlign: "center", marginTop: "30px" }}>
                <button
                  className="text-button"
                  onClick={() => openOccasionPage()}
                >
                  Explore all occasions <ArrowRight size={17} />
                </button>
              </div>
            )}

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
        onSubmit={async (event) => {
          event.preventDefault();

          setNewsletterLoading(true);
          setNewsletterMessage("");

          try {
            await subscribeToNewsletter(newsletterEmail);

            setNewsletterMessage("Thank you! You are now subscribed.");
            setNewsletterEmail("");
          } catch (error) {
            setNewsletterMessage(error.message);
          } finally {
            setNewsletterLoading(false);
          }
        }}
      >
        <input
          type="email"
          placeholder="Your email address"
          value={newsletterEmail}
          onChange={(event) => setNewsletterEmail(event.target.value)}
          required
  />

  <button type="submit" disabled={newsletterLoading}>
    {newsletterLoading ? "Subscribing..." : "Subscribe"}
    {!newsletterLoading && <ArrowRight size={16} />}
  </button>

  {newsletterMessage && (
    <p className="newsletter-message">
      {newsletterMessage}
    </p>
  )}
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

            <button
              type="button"
              className="footer-link"
              onClick={() => {
                navigate("/");
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
            >
              Home
            </button>

            <button
              type="button"
              className="footer-link"
              onClick={selectCategory}
            >
              All Flowers
            </button>

            <button
              type="button"
              className="footer-link"
              onClick={() => openOccasionPage()}
            >
              Occasions
            </button>

            <button
              type="button"
              className="footer-link"
              onClick={openStoryPage}
            >
              Our Story
            </button>
          </div>

          <div>
            <h4>HELP</h4>

            <button
              type="button"
              className="footer-link"
              onClick={openContactPage}
            >
              Contact Us
            </button>

           <button
            type="button"
            className="footer-link"
            onClick={openDeliveryPage}
          >
            Delivery Information
          </button>

            <button
              type="button"
              className="footer-link"
              onClick={openReturnsPage}
            >
              Returns & Refunds
            </button>

            <button
              type="button"
              className="footer-link"
             onClick={openFAQPage}
            >
              FAQs
            </button>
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

      {/* CART DRAWER */}

      {cartOpen && (
        <div
          className="cart-backdrop"
          onClick={() => setCartOpen(false)}
        >
          <div
            className="cart-panels"
            onClick={(event) => event.stopPropagation()}
          >
          <div className="cart-drawer">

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
                  onClick={() => {
                    setCartOpen(false);
                    selectCategory();
                  }}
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
                    <strong>
                      ₹{cartTotal.toLocaleString("en-IN")}
                    </strong>
                  </div>

                  <p>Delivery charges calculated at checkout.</p>

                 
              <button
                className="primary-button checkout-button"
                onClick={() => {
                  setCartOpen(false);
                  navigate("/checkout");
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
              >
                Proceed to checkout <ArrowRight size={17} />
              </button>

                </div>
              </>

            )}

          </div>
          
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
