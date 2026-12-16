
import { useEffect, useState } from "react";
import {
  ShoppingBag,
  RefreshCw,
  Package,
  Truck,
  ArrowRight
} from "lucide-react";

import "./MyOrders.css";

// Format order date
function formatDate(value) {
  if (!value) return "Date unavailable";

  const date = value?._seconds
    ? new Date(value._seconds * 1000)
    : new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Date unavailable";
  }

  return date.toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short"
  });
}

// Format order status
function formatStatus(status) {
  return String(status || "Processing")
    .replaceAll("_", " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export default function MyOrders({ user }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(Boolean(user));
  const [error, setError] = useState("");
  const [refresh, setRefresh] = useState(0);

  // Fetch customer orders
  useEffect(() => {
    let cancelled = false;

    async function loadOrders() {
      if (!user) {
        return;
      }

      try {
        setLoading(true);
        setError("");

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
            result.message || "Could not load your orders."
          );
        }

        if (!cancelled) {
          setOrders(result.orders || []);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || "Something went wrong.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadOrders();

    return () => {
      cancelled = true;
    };
  }, [user, refresh]);

  return (
    <section className="my-orders-page">

      {/* Page Heading */}
      <div className="my-orders-heading">
        <div>
          <span>YOUR FLEURÉ ACCOUNT</span>
          <h2>My Orders</h2>
          <p>
            Every beautiful bloom you've ordered, in one place.
          </p>
        </div>

        <button
          onClick={() => setRefresh((value) => value + 1)}
          disabled={loading}
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="my-orders-empty">
          <RefreshCw size={35} />

          <h3>Loading your orders...</h3>

          <p>
            Please wait while we retrieve your order history.
          </p>
        </div>
      )}

      {/* Error State */}
      {!loading && error && (
        <div className="my-orders-empty">
          <Package size={38} />

          <h3>Unable to load orders</h3>

          <p>{error}</p>

          <button
            onClick={() => setRefresh((value) => value + 1)}
          >
            Try Again
          </button>
        </div>
      )}

      {/* Empty Orders State */}
      {!loading && !error && orders.length === 0 && (
        <div className="my-orders-empty">
          <ShoppingBag size={42} />

          <h3>No orders yet</h3>

          <p>
            Your flower orders will appear here after you
            complete your first purchase.
          </p>
        </div>
      )}

      {/* Orders List */}
      {!loading && !error && orders.length > 0 && (
        <div className="my-orders-list">

          {orders.map((order) => (
            <article
              className="my-order-card"
              key={order.id}
            >

              {/* Order Header */}
              <div className="my-order-top">

                <div>
                  <span>ORDER ID</span>

                  <h3>{order.id}</h3>

                  <p>{formatDate(order.createdAt)}</p>
                </div>

                <div className="my-order-status">
                  <span>ORDER STATUS</span>

                  <strong>
                    {formatStatus(order.orderStatus)}
                  </strong>
                </div>

              </div>

              {/* Products */}
              <div className="my-order-items">

                {(order.items || []).map((item, index) => (
                  <div
                    className="my-order-item"
                    key={item.productId || index}
                  >

                    <span>
                      {item.name ||
                        item.productName ||
                        "Flower Product"}
                    </span>

                    <span>
                      Qty: {item.quantity || 1}
                    </span>

                    <strong>
                      ₹{Number(item.price || 0).toLocaleString("en-IN")}
                    </strong>

                  </div>
                ))}

              </div>

              {/* Payment and Total */}
              <div className="my-order-summary">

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

              {/* Shipment Tracking */}
              {order.shipment?.trackingUrl && (
                <a
                  className="my-order-track"
                  href={order.shipment.trackingUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Truck size={17} />

                  Track Shipment

                  <ArrowRight size={16} />
                </a>
              )}

              {/* AWB Number */}
              {order.shipment?.awb && (
                <p className="my-order-awb">
                  AWB Number: <strong>{order.shipment.awb}</strong>
                </p>
              )}

            </article>
          ))}

        </div>
      )}

    </section>
  );
}
