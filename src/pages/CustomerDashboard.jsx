
import "./CustomerDashboard.css";
import { useState } from "react";

import {
  LayoutDashboard,
  ShoppingBag,
  Heart,
  User,
  LogOut,
  Menu,
  X,
  Flower2,
  ArrowRight,
  Trash2,
  ShoppingCart
} from "lucide-react";

export default function CustomerDashboard({
  user,
  onLogout,
  onContinueShopping,
  products = [],
  wishlist = [],
  onToggleWishlist,
  onRemoveWishlist
}) {
  const [activeTab, setActiveTab] = useState("Overview");
  const [menuOpen, setMenuOpen] = useState(false);

  const menuItems = [
    { name: "Overview", icon: LayoutDashboard },
    { name: "My Orders", icon: ShoppingBag },
    { name: "My Wishlist", icon: Heart },
    { name: "My Profile", icon: User }
  ];

  // FIND THE ACTUAL PRODUCTS SAVED IN THE WISHLIST
  const wishlistProducts = products.filter((product) =>
    wishlist.some(
      (wishlistId) => String(wishlistId) === String(product.id)
    )
  );

  const customerName =
    user?.displayName || user?.email || "Customer";

  return (
    <div className="customer-dashboard">

      {/* SIDEBAR */}
      <aside className={`customer-sidebar ${menuOpen ? "open" : ""}`}>

        <div className="customer-logo">
          <h2>FLEURÉ.</h2>
          <span>THE FLOWER BOUTIQUE</span>
        </div>

        <nav>
          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.name}
                className={activeTab === item.name ? "active" : ""}
                onClick={() => {
                  setActiveTab(item.name);
                  setMenuOpen(false);
                }}
              >
                <Icon size={19} />
                {item.name}

                {item.name === "My Wishlist" &&
                  wishlistProducts.length > 0 && (
                    <span className="wishlist-count">
                      {wishlistProducts.length}
                    </span>
                  )}
              </button>
            );
          })}
        </nav>

        <button className="customer-logout" onClick={onLogout}>
          <LogOut size={19} />
          Logout
        </button>

      </aside>

      {/* MAIN CONTENT */}
      <main className="customer-main">

        <header className="customer-topbar">

          <button
            className="customer-menu-button"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {menuOpen ? <X /> : <Menu />}
          </button>

          <div>
            <span>Welcome back,</span>
            <strong>{customerName}</strong>
          </div>

          <div className="customer-avatar">
            {customerName.charAt(0).toUpperCase()}
          </div>

        </header>

        <section className="customer-content">

          <span className="customer-eyebrow">
            YOUR FLEURÉ ACCOUNT
          </span>

          <h1>{activeTab}</h1>

          {/* OVERVIEW */}
          {activeTab === "Overview" && (
            <>
              <div className="customer-welcome">

                <div>
                  <span>A LITTLE LOVE, IN EVERY PETAL</span>

                  <h2>
                    Welcome to your little flower corner.
                  </h2>

                  <p>
                    Discover beautiful blooms and make every
                    moment special.
                  </p>

                  <button onClick={onContinueShopping}>
                    Explore Flowers <ArrowRight size={17} />
                  </button>
                </div>

                <Flower2 size={90} />

              </div>

              <div className="customer-stat-grid">

                <div className="customer-stat-card">
                  <ShoppingBag size={25} />
                  <h3>My Orders</h3>
                  <p>Track your flower purchases</p>
                </div>

                <div className="customer-stat-card">
                  <Heart size={25} />
                  <h3>{wishlistProducts.length} Saved Flowers</h3>
                  <p>Your favourite flowers</p>
                </div>

                <div className="customer-stat-card">
                  <User size={25} />
                  <h3>My Profile</h3>
                  <p>Manage your account</p>
                </div>

              </div>
            </>
          )}

          {/* MY ORDERS */}
          {activeTab === "My Orders" && (
            <div className="customer-placeholder">
              <ShoppingBag size={40} />

              <h2>Your orders will appear here.</h2>

              <p>
                You haven't connected checkout and order
                history yet.
              </p>

              <button onClick={onContinueShopping}>
                Start Shopping <ArrowRight size={17} />
              </button>
            </div>
          )}

          {/* MY WISHLIST */}
          {activeTab === "My Wishlist" && (
            <div className="customer-wishlist-section">

              <div className="wishlist-heading">
                <div>
                  <h2>Your Favourite Flowers</h2>
                  <p>
                    {wishlistProducts.length} saved flower(s)
                  </p>
                </div>

                <Heart size={28} />
              </div>

              {wishlistProducts.length === 0 ? (

                <div className="customer-placeholder">
                  <Heart size={40} />

                  <h2>Your wishlist is empty.</h2>

                  <p>
                    Save your favourite flowers and they
                    will appear here.
                  </p>

                  <button onClick={onContinueShopping}>
                    Explore Flowers <ArrowRight size={17} />
                  </button>
                </div>

              ) : (

                <div className="customer-wishlist-grid">

                  {wishlistProducts.map((product) => (

                    <article
                      className="customer-wishlist-card"
                      key={product.id}
                    >

                      <div className="customer-wishlist-image">

                        <img
                          src={
                            product.images?.[0] ||
                            product.image ||
                            "https://placehold.co/500x500?text=Flower"
                          }
                          alt={product.name}
                        />

                        <button
                          className="wishlist-remove-button"
                          title="Remove from wishlist"
                          onClick={() => {
                            if (onRemoveWishlist) {
                              onRemoveWishlist(product.id);
                            } else if (onToggleWishlist) {
                              onToggleWishlist(product.id);
                            }
                          }}
                        >
                          <Trash2 size={17} />
                        </button>

                      </div>

                      <div className="customer-wishlist-details">

                        <span>{product.category}</span>

                        <h3>{product.name}</h3>

                        <p className="wishlist-product-price">
                          ₹{Number(product.price || 0).toLocaleString("en-IN")}
                        </p>

                        <p className={
                          product.inStock
                            ? "wishlist-in-stock"
                            : "wishlist-out-stock"
                        }>
                          {product.inStock
                            ? "In Stock"
                            : "Out of Stock"}
                        </p>

                        <button
                          className="wishlist-shop-button"
                          onClick={onContinueShopping}
                        >
                          <ShoppingCart size={16} />
                          Explore Store
                        </button>

                      </div>

                    </article>

                  ))}

                </div>

              )}

            </div>
          )}

          {/* MY PROFILE */}
          {activeTab === "My Profile" && (
            <div className="customer-profile">

              <div className="profile-avatar">
                {customerName.charAt(0).toUpperCase()}
              </div>

              <h2>Account Information</h2>

              <div className="profile-field">
                <span>Name</span>
                <strong>
                  {user?.displayName || "Not provided"}
                </strong>
              </div>

              <div className="profile-field">
                <span>Email Address</span>
                <strong>
                  {user?.email || "Not available"}
                </strong>
              </div>

              <div className="profile-field">
                <span>Account ID</span>
                <strong>
                  {user?.uid || "Not available"}
                </strong>
              </div>

            </div>
          )}

        </section>

      </main>

    </div>
  );
}
