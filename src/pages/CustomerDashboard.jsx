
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

import "./CustomerDashboard.css";
import MyOrders from "./MyOrders";

export default function CustomerDashboard({
  user,
  onLogout,
  products = [],
  wishlist = [],
  onRemoveFromWishlist,
  onContinueShopping,
  onAddToCart
}) {
  const [activeTab, setActiveTab] = useState("Overview");
  const [menuOpen, setMenuOpen] = useState(false);

  const customerName =
    user?.displayName || user?.email || "Customer";

  // Dashboard navigation
  const menuItems = [
    { name: "Overview", icon: LayoutDashboard },
    { name: "My Orders", icon: ShoppingBag },
    { name: "My Wishlist", icon: Heart },
    { name: "My Profile", icon: User }
  ];

  // Get wishlist products
  const wishlistProducts = products.filter((product) =>
    wishlist.some(
      (wishlistId) =>
        String(wishlistId) === String(product.id)
    )
  );

  // Change dashboard tab
  function changeTab(tab) {
    setActiveTab(tab);
    setMenuOpen(false);
  }

  return (
    <div className="customer-dashboard">

      {/* Mobile Header */}
      <div className="customer-mobile-header">
        <button
          className="customer-menu-button"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle menu"
        >
          {menuOpen ? <X /> : <Menu />}
        </button>

        <div className="customer-mobile-brand">
          <Flower2 size={22} />
          <span>FLEURÉ.</span>
        </div>
      </div>

      {/* Sidebar */}
      <aside
        className={`customer-sidebar ${
          menuOpen ? "open" : ""
        }`}
      >

        <div className="customer-sidebar-brand">
          <Flower2 size={28} />

          <div>
            <h2>FLEURÉ.</h2>
            <span>THE FLOWER BOUTIQUE</span>
          </div>
        </div>

        {/* Customer Information */}
        <div className="customer-sidebar-profile">
          <div className="customer-avatar">
            {customerName.charAt(0).toUpperCase()}
          </div>

          <div>
            <h3>{customerName}</h3>
            <p>Customer Account</p>
          </div>
        </div>

        <p className="customer-menu-label">MENU</p>

        {/* Navigation */}
        <nav className="customer-navigation">
          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.name}
                className={`customer-nav-item ${
                  activeTab === item.name ? "active" : ""
                }`}
                onClick={() => changeTab(item.name)}
              >
                <Icon size={19} />
                <span>{item.name}</span>
              </button>
            );
          })}
        </nav>

        {/* Logout */}
        <button
          className="customer-logout-button"
          onClick={onLogout}
        >
          <LogOut size={19} />
          <span>Logout</span>
        </button>

      </aside>

      {/* Main Content */}
      <main className="customer-main">

        {/* Topbar */}
        <div className="customer-topbar">
          <div>
            <p>FLEURÉ CUSTOMER ACCOUNT</p>
            <h1>{activeTab}</h1>
          </div>

          <button
            className="customer-shop-button"
            onClick={onContinueShopping}
          >
            Continue Shopping
            <ArrowRight size={17} />
          </button>
        </div>

        {/* =========================
            OVERVIEW
        ========================= */}
        {activeTab === "Overview" && (
          <section className="customer-content">

            <div className="customer-welcome-card">
              <div>
                <span>WELCOME BACK</span>

                <h2>Hello, {customerName}!</h2>

                <p>
                  Your little corner for beautiful blooms
                  and thoughtful gifting.
                </p>

                <button onClick={onContinueShopping}>
                  Explore Flowers
                  <ArrowRight size={16} />
                </button>
              </div>

              <Flower2 size={90} />
            </div>

            {/* Statistics */}
            <div className="customer-stats-grid">

              <div className="customer-stat-card">
                <ShoppingBag size={25} />

                <h3>View</h3>

                <p>My Orders</p>

                <span>Track your purchases</span>
              </div>

              <div className="customer-stat-card">
                <Heart size={25} />

                <h3>{wishlistProducts.length}</h3>

                <p>Wishlist Items</p>

                <span>Your favourite flowers</span>
              </div>

            </div>

            {/* Quick Actions */}
            <div className="customer-section-heading">
              <h2>Quick Actions</h2>
            </div>

            <div className="customer-quick-actions">

              <button onClick={() => changeTab("My Orders")}>
                <ShoppingBag size={23} />
                <span>View My Orders</span>
                <ArrowRight size={17} />
              </button>

              <button onClick={() => changeTab("My Wishlist")}>
                <Heart size={23} />
                <span>View Wishlist</span>
                <ArrowRight size={17} />
              </button>

              <button onClick={() => changeTab("My Profile")}>
                <User size={23} />
                <span>My Profile</span>
                <ArrowRight size={17} />
              </button>

            </div>

          </section>
        )}

        {/* =========================
            MY ORDERS
        ========================= */}
        {activeTab === "My Orders" && (
          <section className="customer-content">
            <MyOrders user={user} />
          </section>
        )}

        {/* =========================
            MY WISHLIST
        ========================= */}
        {activeTab === "My Wishlist" && (
          <section className="customer-content">

            <div className="customer-section-heading">
              <div>
                <h2>Your Wishlist</h2>

                <p>
                  Flowers you have saved for later.
                </p>
              </div>
            </div>

            {wishlistProducts.length === 0 ? (
              <div className="customer-placeholder">
                <Heart size={40} />

                <h2>Your wishlist is empty</h2>

                <p>
                  Save your favourite flowers and find
                  them here.
                </p>

                <button onClick={onContinueShopping}>
                  Explore Flowers
                  <ArrowRight size={16} />
                </button>
              </div>
            ) : (
              <div className="customer-wishlist-grid">

                {wishlistProducts.map((product) => (
                  <div
                    className="customer-wishlist-card"
                    key={product.id}
                  >

                    <div className="customer-wishlist-image">
                      <img
                        src={product.image}
                        alt={product.name}
                      />
                    </div>

                    <div className="customer-wishlist-info">
                      <h3>{product.name}</h3>

                      <p>₹{product.price}</p>

                      <div className="customer-wishlist-actions">

                        <button
                          onClick={() =>
                            onAddToCart?.(product)
                          }
                        >
                          <ShoppingCart size={16} />
                          Add to Cart
                        </button>

                        <button
                          className="customer-remove-wishlist"
                          onClick={() =>
                            onRemoveFromWishlist?.(product.id)
                          }
                          aria-label="Remove from wishlist"
                        >
                          <Trash2 size={17} />
                        </button>

                      </div>
                    </div>

                  </div>
                ))}

              </div>
            )}

          </section>
        )}

        {/* =========================
            MY PROFILE
        ========================= */}
        {activeTab === "My Profile" && (
          <section className="customer-content">

            <div className="customer-profile-card">

              <div className="customer-profile-avatar">
                {customerName.charAt(0).toUpperCase()}
              </div>

              <h2>{customerName}</h2>

              <p>Your FLEURÉ account information</p>

              <div className="customer-profile-details">

                <div>
                  <span>Full Name</span>

                  <strong>
                    {user?.displayName || "Not provided"}
                  </strong>
                </div>

                <div>
                  <span>Email Address</span>

                  <strong>
                    {user?.email || "Not available"}
                  </strong>
                </div>

                <div>
                  <span>Account ID</span>

                  <strong>
                    {user?.uid || "Not available"}
                  </strong>
                </div>

              </div>

              <button
                className="customer-logout-profile"
                onClick={onLogout}
              >
                <LogOut size={17} />
                Logout
              </button>

            </div>

          </section>
        )}

      </main>
    </div>
  );
}
