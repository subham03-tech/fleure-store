
import { useEffect, useState } from "react";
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
  ShoppingCart,
  RefreshCw
} from "lucide-react";

import "./CustomerDashboard.css";

function formatOrderDate(value) {
  if (!value) return "Date unavailable";

  const date = value?._seconds
    ? new Date(value._seconds * 1000)
    : new Date(value);

  if (Number.isNaN(date.getTime())) return "Date unavailable";

  return date.toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short"
  });
}

function formatStatus(status) {
  if (!status) return "Processing";

  return String(status)
    .replaceAll("_", " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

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

  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [ordersError, setOrdersError] = useState("");
  const [reloadOrders, setReloadOrders] = useState(0);

  const customerName = user?.displayName || user?.email || "Customer";

  const menuItems = [
    { name: "Overview", icon: LayoutDashboard },
    { name: "My Orders", icon: ShoppingBag },
    { name: "My Wishlist", icon: Heart },
    { name: "My Profile", icon: User }
  ];

  const wishlistProducts = products.filter((product) =>
    wishlist.some(
      (wishlistId) => String(wishlistId) === String(product.id)
    )
  );

  // Fetch orders from the backend when the My Orders tab is opened.
  useEffect(() => {
    if (activeTab !== "My Orders" || !user) return;

    let cancelled = false;

    async function fetchOrders() {
      try {
        setOrdersLoading(true);
        setOrdersError("");

        const token = await user.getIdToken();

        const response = await fetch("/api/my-orders", {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`
          }
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || "Unable to load your orders."
          );
        }

        if (!cancelled) {
          setOrders(result.orders || []);
        }
      } catch (error) {
        if (!cancelled) {
          setOrdersError(error.message || "Something went wrong.");
        }
      } finally {
        if (!cancelled) {
          setOrdersLoading(false);
        }
      }
    }

    fetchOrders();

    return () => {
      cancelled = true;
    };
  }, [activeTab, user, reloadOrders]);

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
      <aside className={`customer-sidebar ${menuOpen ? "open" : ""}`}>

        <div className="customer-sidebar-brand">
          <Flower2 size={28} />
          <div>
            <h2>FLEURÉ.</h2>
            <span>THE FLOWER BOUTIQUE</span>
          </div>
        </div>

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

        {/* Overview */}
        {activeTab === "Overview" && (
          <section className="customer-content">

            <div className="customer-welcome-card">
              <div>
                <span>WELCOME BACK</span>
                <h2>Hello, {customerName}!</h2>
                <p>
                  Your little corner for beautiful blooms and thoughtful
                  gifting.
                </p>

                <button onClick={onContinueShopping}>
                  Explore Flowers <ArrowRight size={16} />
                </button>
              </div>

              <Flower2 size={90} />
            </div>

            <div className="customer-stats-grid">

              <div className="customer-stat-card">
                <ShoppingBag size={25} />
                <h3>{orders.length}</h3>
                <p>Orders Loaded</p>
                <span>Open My Orders to refresh</span>
              </div>

              <div className="customer-stat-card">
                <Heart size={25} />
                <h3>{wishlistProducts.length}</h3>
                <p>Wishlist Items</p>
                <span>Your favourite flowers</span>
              </div>

            </div>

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

        {/* My Orders */}
        {activeTab === "My Orders" && (
          <section className="customer-content">

            <div className="customer-section-heading">
              <div>
                <h2>Your Orders</h2>
                <p>View your purchases and their current status.</p>
              </div>

              <button
                className="customer-refresh-button"
                onClick={() => setReloadOrders((value) => value + 1)}
                disabled={ordersLoading}
              >
                <RefreshCw size={16} />
                Refresh
              </button>
            </div>

            {ordersLoading && (
              <div className="customer-placeholder">
                <RefreshCw size={35} />
                <h2>Loading your orders...</h2>
                <p>Please wait while we retrieve your order history.</p>
              </div>
            )}

            {!ordersLoading && ordersError && (
              <div className="customer-placeholder">
                <ShoppingBag size={40} />
                <h2>Unable to load orders</h2>
                <p>{ordersError}</p>

                <button
                  onClick={() => setReloadOrders((value) => value + 1)}
                >
                  Try Again <RefreshCw size={16} />
                </button>
              </div>
            )}

            {!ordersLoading && !ordersError && orders.length === 0 && (
              <div className="customer-placeholder">
                <ShoppingBag size={40} />
                <h2>No orders yet</h2>
                <p>
                  Your orders will appear here after you complete your
                  first purchase.
                </p>

                <button onClick={onContinueShopping}>
                  Start Shopping <ArrowRight size={16} />
                </button>
              </div>
            )}

            {!ordersLoading && !ordersError && orders.length > 0 && (
              <div className="customer-orders-list">

                {orders.map((order) => (
                  <article
                    className="customer-order-card"
                    key={order.id}
                  >
                    <div className="customer-order-header">
                      <div>
                        <span>ORDER ID</span>
                        <h3>{order.id}</h3>
                        <p>{formatOrderDate(order.createdAt)}</p>
                      </div>

                      <div className="customer-order-status">
                        <span>ORDER STATUS</span>
                        <strong>
                          {formatStatus(order.orderStatus)}
                        </strong>
                      </div>
                    </div>

                    <div className="customer-order-details">

                      <div>
                        <span>Payment Method</span>
                        <strong>
                          {formatStatus(order.paymentMethod)}
                        </strong>
                      </div>

                      <div>
                        <span>Payment Status</span>
                        <strong>
                          {formatStatus(order.paymentStatus)}
                        </strong>
                      </div>

                      <div>
                        <span>Total Amount</span>
                        <strong>
                          ₹{Number(order.total || 0).toLocaleString("en-IN")}
                        </strong>
                      </div>

                    </div>

                    <div className="customer-order-items">
                      <h4>Items in this order</h4>

                      {(order.items || []).map((item, index) => (
                        <div
                          className="customer-order-item"
                          key={item.productId || index}
                        >
                          <span>
                            {item.name || item.productName || "Flower Product"}
                          </span>

                          <span>
                            Qty: {item.quantity || 1}
                          </span>

                          {item.price !== undefined && (
                            <strong>
                              ₹{Number(item.price).toLocaleString("en-IN")}
                            </strong>
                          )}
                        </div>
                      ))}
                    </div>

                    {order.shipment?.trackingUrl && (
                      <a
                        className="customer-track-button"
                        href={order.shipment.trackingUrl}
                        target="_blank"
                        rel="noreferrer"
                      >
                        Track Shipment <ArrowRight size={16} />
                      </a>
                    )}

                  </article>
                ))}

              </div>
            )}

          </section>
        )}

        {/* My Wishlist */}
        {activeTab === "My Wishlist" && (
          <section className="customer-content">

            <div className="customer-section-heading">
              <div>
                <h2>Your Wishlist</h2>
                <p>Flowers you have saved for later.</p>
              </div>
            </div>

            {wishlistProducts.length === 0 ? (
              <div className="customer-placeholder">
                <Heart size={40} />
                <h2>Your wishlist is empty</h2>
                <p>Save your favourite flowers and find them here.</p>

                <button onClick={onContinueShopping}>
                  Explore Flowers <ArrowRight size={16} />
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
                          onClick={() => onAddToCart?.(product)}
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

        {/* My Profile */}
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
                  <strong>{user?.displayName || "Not provided"}</strong>
                </div>

                <div>
                  <span>Email Address</span>
                  <strong>{user?.email || "Not available"}</strong>
                </div>

                <div>
                  <span>Account ID</span>
                  <strong>{user?.uid || "Not available"}</strong>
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
