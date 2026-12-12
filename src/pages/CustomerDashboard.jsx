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
  ArrowRight
} from "lucide-react";

export default function CustomerDashboard({ user, onLogout, onContinueShopping }) {
  const [activeTab, setActiveTab] = useState("Overview");
  const [menuOpen, setMenuOpen] = useState(false);

  const menuItems = [
    { name: "Overview", icon: LayoutDashboard },
    { name: "My Orders", icon: ShoppingBag },
    { name: "My Wishlist", icon: Heart },
    { name: "My Profile", icon: User }
  ];

  return (
    <div className="customer-dashboard">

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
              </button>
            );
          })}
        </nav>

        <button className="customer-logout" onClick={onLogout}>
          <LogOut size={19} />
          Logout
        </button>

      </aside>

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
            <strong>{user?.displayName || user?.email || "Customer"}</strong>
          </div>

          <div className="customer-avatar">
            {(user?.displayName || user?.email || "C")
              .charAt(0).toUpperCase()}
          </div>

        </header>

        <section className="customer-content">

          <span className="customer-eyebrow">
            YOUR FLEURÉ ACCOUNT
          </span>

          <h1>{activeTab}</h1>

          {activeTab === "Overview" && (
            <>
              <div className="customer-welcome">
                <div>
                  <span>A LITTLE LOVE, IN EVERY PETAL</span>
                  <h2>Welcome to your little flower corner.</h2>
                  <p>
                    Discover beautiful blooms and make every moment special.
                  </p>

                  <button
                    onClick={onContinueShopping}
                  >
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
                  <h3>My Wishlist</h3>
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

          {activeTab === "My Orders" && (
            <div className="customer-placeholder">
              <ShoppingBag size={40} />
              <h2>Your orders will appear here.</h2>
              <p>You haven't connected checkout and order history yet.</p>
              <button onClick={onContinueShopping}>
                Start Shopping <ArrowRight size={17} />
              </button>
            </div>
          )}

          {activeTab === "My Wishlist" && (
            <div className="customer-placeholder">
              <Heart size={40} />
              <h2>Your favourite flowers.</h2>
              <p>Your saved products will appear here.</p>
              <button onClick={onContinueShopping}>
                Explore Flowers <ArrowRight size={17} />
              </button>
            </div>
          )}

          {activeTab === "My Profile" && (
            <div className="customer-profile">

              <div className="profile-avatar">
                {(user?.displayName || user?.email || "C")
                  .charAt(0).toUpperCase()}
              </div>

              <h2>Account Information</h2>

              <div className="profile-field">
                <span>Name</span>
                <strong>{user?.displayName || "Not provided"}</strong>
              </div>

              <div className="profile-field">
                <span>Email Address</span>
                <strong>{user?.email || "Not available"}</strong>
              </div>

              <div className="profile-field">
                <span>Account ID</span>
                <strong>{user?.uid || "Not available"}</strong>
              </div>

            </div>
          )}

        </section>

      </main>
    </div>
  );
}
