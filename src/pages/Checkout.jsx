
import { useMemo, useState } from "react";

import {
  ArrowLeft,
  ArrowRight,
  Flower2,
  MapPin,
  ShieldCheck,
  CreditCard,
  Truck,
  CheckCircle,
  LoaderCircle
} from "lucide-react";

import "./Checkout.css";

const DELIVERY_CHARGE = 40;

const initialForm = {
  name: "",
  email: "",
  phone: "",
  address: "",
  landmark: "",
  city: "",
  state: "",
  pincode: ""
};

async function readApiResponse(response) {
  const responseText = await response.text();

  let result = {};

  if (responseText.trim()) {
    try {
      result = JSON.parse(responseText);
    } catch {
      throw new Error(
        "The server returned an invalid response."
      );
    }
  }

  if (!response.ok) {
    throw new Error(
      result.message ||
      `Server error (${response.status}). Please try again.`
    );
  }

  if (!responseText.trim()) {
    throw new Error("The server returned an empty response.");
  }

  return result;
}

function Checkout({
  user,
  cart = [],
  deliveryLocation,
  onBack,
  onOrderSuccess
}) {
  const [form, setForm] = useState({
    ...initialForm,
    name: user?.displayName || "",
    email: user?.email || "",
    pincode: deliveryLocation?.pincode || ""
  });

  const [paymentMethod, setPaymentMethod] = useState("cod");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [orderId, setOrderId] = useState("");

  const subtotal = useMemo(
    () =>
      cart.reduce(
        (total, item) =>
          total +
          Number(item.price || 0) * Number(item.quantity || 0),
        0
      ),
    [cart]
  );

  const total = subtotal + DELIVERY_CHARGE;

  function updateForm(event) {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]:
        name === "phone" || name === "pincode"
          ? value.replace(/\D/g, "")
          : value
    }));

    setError("");
  }

  function validateForm() {
    if (!user) {
      return "Please log in before placing an order.";
    }

    if (!form.name.trim()) {
      return "Please enter your full name.";
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      return "Please enter a valid email address.";
    }

    if (
      user.email &&
      user.email.toLowerCase() !== form.email.trim().toLowerCase()
    ) {
      return "Your checkout email must match your logged-in account.";
    }

    if (!/^[6-9]\d{9}$/.test(form.phone)) {
      return "Please enter a valid 10-digit Indian mobile number.";
    }

    if (!form.address.trim()) {
      return "Please enter your delivery address.";
    }

    if (!form.city.trim()) {
      return "Please enter your city.";
    }

    if (!form.state.trim()) {
      return "Please enter your state.";
    }

    if (!/^\d{6}$/.test(form.pincode)) {
      return "Please enter a valid 6-digit PIN code.";
    }

    return "";
  }

  const orderData = {
    customer: {
      name: form.name.trim(),
      email: form.email.trim(),
      phone: form.phone
    },

    address: {
      address: form.address.trim(),
      landmark: form.landmark.trim(),
      city: form.city.trim(),
      state: form.state.trim(),
      pincode: form.pincode
    },

    items: cart.map((item) => ({
      productId: item.id,
      quantity: Number(item.quantity)
    })),

    paymentMethod
  };

  async function getAuthHeaders() {
    if (!user) {
      throw new Error("Please log in before placing an order.");
    }

    const token = await user.getIdToken();

    return {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`
    };
  }

  async function loadRazorpay() {
    if (window.Razorpay) {
      return true;
    }

    return new Promise((resolve) => {
      const script = document.createElement("script");

      script.src =
        "https://checkout.razorpay.com/v1/checkout.js";

      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);

      document.body.appendChild(script);
    });
  }

  // =====================================
  // CASH ON DELIVERY
  // =====================================

  async function placeCODOrder() {
    const headers = await getAuthHeaders();

    const response = await fetch("/api/orders", {
      method: "POST",
      headers,
      body: JSON.stringify(orderData)
    });

    const result = await readApiResponse(response);

    if (!result.success) {
      throw new Error(
        result.message || "Unable to place your order."
      );
    }

    setOrderId(result.orderId || "");
    setSuccess(true);

    onOrderSuccess?.(result);
  }

  // =====================================
  // RAZORPAY PAYMENT
  // =====================================

  async function placeRazorpayOrder() {
    const loaded = await loadRazorpay();

    if (!loaded) {
      throw new Error(
        "Unable to load Razorpay. Check your internet connection."
      );
    }

    const headers = await getAuthHeaders();

    const response = await fetch(
      "/api/payment/create-order",
      {
        method: "POST",
        headers,
        body: JSON.stringify(orderData)
      }
    );

    const result = await readApiResponse(response);

    if (!result.orderId || !result.keyId || !result.amount) {
      throw new Error(
        "Payment server returned incomplete order details."
      );
    }

    const options = {
      key: result.keyId,
      amount: result.amount,
      currency: result.currency || "INR",

      name: "FLEURÉ",
      description: "Flower order payment",

      order_id: result.orderId,

      prefill: {
        name: form.name,
        email: form.email,
        contact: form.phone
      },

      theme: {
        color: "#344b3b"
      },

      handler: async function (paymentResponse) {
        setLoading(true);
        setError("");

        try {
          const verifyHeaders = await getAuthHeaders();

          const verifyResponse = await fetch(
            "/api/payment/verify",
            {
              method: "POST",
              headers: verifyHeaders,

              body: JSON.stringify(paymentResponse)
            }
          );

          const verifyResult = await readApiResponse(
            verifyResponse
          );

          if (!verifyResult.success) {
            throw new Error(
              verifyResult.message ||
              "Payment verification failed."
            );
          }

          setOrderId(verifyResult.orderId || "");
          setSuccess(true);

          onOrderSuccess?.(verifyResult);
        } catch (err) {
          setError(
            err.message || "Payment verification failed."
          );
        } finally {
          setLoading(false);
        }
      },

      modal: {
        ondismiss: () => {
          setError(
            "Payment was cancelled. You can try again."
          );
        }
      }
    };

    const razorpay = new window.Razorpay(options);

    razorpay.on("payment.failed", (event) => {
      setError(
        event.error?.description ||
        "Payment failed. Please try again."
      );
    });

    razorpay.open();
  }

  // =====================================
  // PLACE ORDER
  // =====================================

  async function handleSubmit(event) {
    event.preventDefault();

    if (cart.length === 0) {
      setError("Your cart is empty.");
      return;
    }

    const validationError = validateForm();

    if (validationError) {
      setError(validationError);
      return;
    }

    setLoading(true);
    setError("");

    try {
      if (paymentMethod === "cod") {
        await placeCODOrder();
      } else {
        await placeRazorpayOrder();
      }
    } catch (err) {
      setError(
        err.message || "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  // =====================================
  // SUCCESS PAGE
  // =====================================

  if (success) {
    return (
      <main className="checkout-page">
        <div className="checkout-success">
          <CheckCircle size={60} />

          <span className="eyebrow">
            ORDER CONFIRMED
          </span>

          <h1>
            Thank you for choosing <em>FLEURÉ.</em>
          </h1>

          <p>
            Your order has been received. We'll take care
            of your blooms and delivery.
          </p>

          {orderId && (
            <p className="checkout-order-id">
              Order ID: {orderId}
            </p>
          )}

          <button
            className="checkout-primary-button"
            onClick={onBack}
          >
            Continue shopping <ArrowRight size={17} />
          </button>
        </div>
      </main>
    );
  }

  // =====================================
  // EMPTY CART
  // =====================================

  if (cart.length === 0) {
    return (
      <main className="checkout-page">
        <div className="checkout-empty">
          <Flower2 size={45} />

          <h2>Your flower bag is empty.</h2>

          <p>
            Add some beautiful blooms before proceeding to checkout.
          </p>

          <button
            className="checkout-primary-button"
            onClick={onBack}
          >
            Back to shopping
          </button>
        </div>
      </main>
    );
  }

  // =====================================
  // CHECKOUT PAGE
  // =====================================

  return (
    <main className="checkout-page">
      <div className="checkout-container">

        <button
          className="checkout-back"
          onClick={onBack}
        >
          <ArrowLeft size={17} />
          Back to shopping
        </button>

        <div className="checkout-heading">
          <span className="eyebrow">ALMOST THERE</span>

          <h1>
            Complete your <em>order.</em>
          </h1>

          <p>
            A few details, and your beautiful blooms will be on their way.
          </p>
        </div>

        <form
          className="checkout-layout"
          onSubmit={handleSubmit}
        >

          <div className="checkout-form-column">

            <section className="checkout-card">
              <div className="checkout-section-heading">
                <span>01</span>

                <div>
                  <h2>Contact information</h2>
                  <p>Who should we contact about this order?</p>
                </div>
              </div>

              <div className="checkout-fields">

                <div className="checkout-field full">
                  <label htmlFor="checkout-name">
                    Full name *
                  </label>

                  <input
                    id="checkout-name"
                    name="name"
                    value={form.name}
                    onChange={updateForm}
                    placeholder="Enter your full name"
                    required
                  />
                </div>

                <div className="checkout-field">
                  <label htmlFor="checkout-email">
                    Email address *
                  </label>

                  <input
                    id="checkout-email"
                    name="email"
                    type="email"
                    value={form.email}
                    onChange={updateForm}
                    placeholder="you@example.com"
                    required
                  />
                </div>

                <div className="checkout-field">
                  <label htmlFor="checkout-phone">
                    Mobile number *
                  </label>

                  <input
                    id="checkout-phone"
                    name="phone"
                    type="tel"
                    maxLength={10}
                    value={form.phone}
                    onChange={updateForm}
                    placeholder="10-digit mobile number"
                    required
                  />
                </div>

              </div>
            </section>

            <section className="checkout-card">
              <div className="checkout-section-heading">
                <span>02</span>

                <div>
                  <h2>Delivery address</h2>
                  <p>Where should we deliver your flowers?</p>
                </div>
              </div>

              {deliveryLocation && (
                <div className="checkout-saved-location">
                  <MapPin size={17} />

                  Saved delivery area: {deliveryLocation.area},{" "}
                  {deliveryLocation.pincode}
                </div>
              )}

              <div className="checkout-fields">

                <div className="checkout-field full">
                  <label htmlFor="checkout-address">
                    House / Street address *
                  </label>

                  <textarea
                    id="checkout-address"
                    name="address"
                    rows="3"
                    value={form.address}
                    onChange={updateForm}
                    placeholder="House number, building, street name"
                    required
                  />
                </div>

                <div className="checkout-field full">
                  <label htmlFor="checkout-landmark">
                    Landmark (optional)
                  </label>

                  <input
                    id="checkout-landmark"
                    name="landmark"
                    value={form.landmark}
                    onChange={updateForm}
                    placeholder="Nearby landmark"
                  />
                </div>

                <div className="checkout-field">
                  <label htmlFor="checkout-city">
                    City *
                  </label>

                  <input
                    id="checkout-city"
                    name="city"
                    value={form.city}
                    onChange={updateForm}
                    placeholder="Your city"
                    required
                  />
                </div>

                <div className="checkout-field">
                  <label htmlFor="checkout-state">
                    State *
                  </label>

                  <input
                    id="checkout-state"
                    name="state"
                    value={form.state}
                    onChange={updateForm}
                    placeholder="Your state"
                    required
                  />
                </div>

                <div className="checkout-field full">
                  <label htmlFor="checkout-pincode">
                    PIN code *
                  </label>

                  <input
                    id="checkout-pincode"
                    name="pincode"
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={form.pincode}
                    onChange={updateForm}
                    placeholder="6-digit PIN code"
                    required
                  />
                </div>

              </div>
            </section>

            <section className="checkout-card">
              <div className="checkout-section-heading">
                <span>03</span>

                <div>
                  <h2>Payment method</h2>
                  <p>Choose how you would like to pay.</p>
                </div>
              </div>

              <label
                className={`checkout-payment-option ${
                  paymentMethod === "cod" ? "selected" : ""
                }`}
              >
                <input
                  type="radio"
                  name="payment"
                  value="cod"
                  checked={paymentMethod === "cod"}
                  onChange={() => setPaymentMethod("cod")}
                />

                <Truck size={23} />

                <span>
                  <strong>Cash on Delivery</strong>
                  <small>Pay when your order arrives.</small>
                </span>
              </label>

              <label
                className={`checkout-payment-option ${
                  paymentMethod === "razorpay" ? "selected" : ""
                }`}
              >
                <input
                  type="radio"
                  name="payment"
                  value="razorpay"
                  checked={paymentMethod === "razorpay"}
                  onChange={() => setPaymentMethod("razorpay")}
                />

                <CreditCard size={23} />

                <span>
                  <strong>Pay Online with Razorpay</strong>
                  <small>
                    UPI, cards, net banking and supported wallets.
                  </small>
                </span>
              </label>
            </section>

          </div>

          <aside className="checkout-summary">
            <h2>Your order</h2>

            <div className="checkout-summary-items">
              {cart.map((item) => (
                <div
                  className="checkout-summary-item"
                  key={item.id}
                >
                  <img
                    src={item.image}
                    alt={item.name}
                  />

                  <div>
                    <strong>{item.name}</strong>
                    <small>
                      Quantity: {item.quantity}
                    </small>
                  </div>

                  <strong>
                    ₹{(
                      Number(item.price || 0) *
                      item.quantity
                    ).toLocaleString("en-IN")}
                  </strong>
                </div>
              ))}
            </div>

            <div className="checkout-price-row">
              <span>Subtotal</span>

              <strong>
                ₹{subtotal.toLocaleString("en-IN")}
              </strong>
            </div>

            <div className="checkout-price-row">
              <span>Delivery charge</span>
              <strong>₹{DELIVERY_CHARGE}</strong>
            </div>

            <div className="checkout-price-total">
              <span>Total payable</span>

              <strong>
                ₹{total.toLocaleString("en-IN")}
              </strong>
            </div>

            {error && (
              <div className="checkout-error" role="alert">
                {error}
              </div>
            )}

            <button
              type="submit"
              className="checkout-primary-button checkout-place-order"
              disabled={loading}
            >
              {loading ? (
                <>
                  <LoaderCircle
                    className="checkout-spinner"
                    size={18}
                  />
                  Processing...
                </>
              ) : (
                <>
                  {paymentMethod === "cod"
                    ? "Place order"
                    : "Pay now"}

                  <ArrowRight size={17} />
                </>
              )}
            </button>

            <div className="checkout-security">
              <ShieldCheck size={18} />

              <span>
                Secure checkout. Your information is protected.
              </span>
            </div>

          </aside>

        </form>
      </div>
    </main>
  );
}

export default Checkout;
