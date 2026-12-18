
const crypto = require("crypto");
const Razorpay = require("razorpay");
const express = require("express");
const axios = require("axios");
const cors = require("cors");
const nodemailer = require("nodemailer");
const PDFDocument = require("pdfkit");

require("dotenv").config();

const {
  initializeApp,
  cert,
  getApps
} = require("firebase-admin/app");

const {
  getFirestore,
  FieldValue
} = require("firebase-admin/firestore");

const {
  getAuth
} = require("firebase-admin/auth");

// =====================================
// APP CONFIGURATION
// =====================================

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json({ limit: "1mb" }));


// =====================================
// FIREBASE ADMIN INITIALIZATION
// =====================================

const serviceAccount = process.env.FIREBASE_SERVICE_ACCOUNT_JSON
  ? JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_JSON)
  : require("./serviceAccountKey.json");

const firebaseApp = getApps().length
  ? getApps()[0]
  : initializeApp({
      credential: cert(serviceAccount)
    });

const db = getFirestore(firebaseApp);
const firebaseAuth = getAuth(firebaseApp);

// =====================================
// FIREBASE AUTHENTICATION
// =====================================

async function verifyFirebaseUser(req, res, next) {
  try {
    const authorization = req.headers.authorization || "";

    if (!authorization.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Please log in to continue."
      });
    }

    const token = authorization.split(" ")[1];

    const decodedToken = await firebaseAuth.verifyIdToken(
      token,
      true
    );

    req.authUser = decodedToken;
    next();
  } catch (error) {
    console.error("Authentication error:", error.message);

    return res.status(401).json({
      success: false,
      message: "Your login session is invalid. Please log in again."
    });
  }
}

// =====================================
// RAZORPAY CONFIGURATION
// =====================================

if (
  !process.env.RAZORPAY_KEY_ID ||
  !process.env.RAZORPAY_KEY_SECRET
) {
  throw new Error("Razorpay credentials are missing from backend/.env");
}

if (!process.env.RAZORPAY_KEY_ID.startsWith("rzp_test_")) {
  throw new Error("This backend is configured for Razorpay Test Mode only.");
}

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET
});

// =====================================
// GMAIL CONFIGURATION
// =====================================

const mailer = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.GMAIL_USER,
    pass: process.env.GMAIL_APP_PASSWORD
  }
});

// =====================================
// GENERATE PDF INVOICE
// =====================================

function generateInvoicePDF(orderId, order) {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({
        size: "A4",
        margin: 0,
        bufferPages: true
      });

      const chunks = [];

      doc.on("data", (chunk) => chunks.push(chunk));
      doc.on("end", () => resolve(Buffer.concat(chunks)));
      doc.on("error", reject);

      const pageWidth = 595.28;
      const pageHeight = 841.89;

      const left = 48;
      const right = 547;
      const contentWidth = right - left;

      const green = "#355443";
      const dark = "#263B30";
      const muted = "#78847B";
      const cream = "#F8F7F1";
      const paleGreen = "#EEF2EC";
      const border = "#DDE3DB";

      const money = (value) =>
        `Rs. ${Number(value || 0).toFixed(2)}`;

      const invoiceNumber =
        `FLEURE-${orderId.slice(-8).toUpperCase()}`;

      const orderDate = order.createdAt?.toDate
        ? order.createdAt.toDate().toLocaleDateString("en-IN")
        : new Date().toLocaleDateString("en-IN");

      let tableY = 0;

      // ---------------------------------
      // PAGE HEADER
      // ---------------------------------

      function drawPageHeader(isFirstPage) {
        doc.rect(0, 0, pageWidth, pageHeight).fill("#FFFFFF");

        if (isFirstPage) {
          doc.rect(0, 0, pageWidth, 190).fill(cream);

          doc
            .font("Helvetica-Bold")
            .fontSize(27)
            .fillColor(green)
            .text("FLEURÉ", left, 42);

          doc
            .font("Helvetica")
            .fontSize(8)
            .fillColor(muted)
            .text("THE FLOWER BOUTIQUE", left + 2, 75);

          doc
            .font("Helvetica")
            .fontSize(9)
            .fillColor(muted)
            .text("EVERY FLOWER TELLS A STORY", left + 2, 91);

          doc
            .font("Helvetica-Bold")
            .fontSize(25)
            .fillColor(dark)
            .text("INVOICE", 360, 45, {
              width: 185,
              align: "right"
            });

          doc
            .font("Helvetica")
            .fontSize(9)
            .fillColor(muted)
            .text(`Invoice No. ${invoiceNumber}`, 330, 82, {
              width: 215,
              align: "right"
            });

          doc
            .font("Helvetica")
            .fontSize(9)
            .fillColor(muted)
            .text(`Order Date: ${orderDate}`, 330, 99, {
              width: 215,
              align: "right"
            });

          doc
            .moveTo(left, 145)
            .lineTo(right, 145)
            .strokeColor(border)
            .stroke();

          doc
            .font("Helvetica-Bold")
            .fontSize(10)
            .fillColor(green)
            .text("THANK YOU FOR YOUR ORDER", left, 159);
        } else {
          doc
            .font("Helvetica-Bold")
            .fontSize(18)
            .fillColor(green)
            .text("FLEURÉ", left, 35);

          doc
            .font("Helvetica-Bold")
            .fontSize(13)
            .fillColor(dark)
            .text("INVOICE - CONTINUED", 300, 40, {
              width: 245,
              align: "right"
            });

          doc
            .moveTo(left, 75)
            .lineTo(right, 75)
            .strokeColor(border)
            .stroke();
        }
      }

      // ---------------------------------
      // TABLE HEADER
      // ---------------------------------

      function drawTableHeader(y) {
        doc.roundedRect(left, y, contentWidth, 32, 5).fill(green);

        doc
          .font("Helvetica-Bold")
          .fontSize(9)
          .fillColor("#FFFFFF")
          .text("PRODUCT", 60, y + 11)
          .text("QTY", 335, y + 11)
          .text("PRICE", 395, y + 11)
          .text("AMOUNT", 470, y + 11);

        return y + 32;
      }

      // ---------------------------------
      // FIRST PAGE CUSTOMER INFORMATION
      // ---------------------------------

      drawPageHeader(true);

      const infoY = 220;

      doc.roundedRect(left, infoY, 240, 130, 8).fill(paleGreen);
      doc.roundedRect(307, infoY, 240, 130, 8).fill(cream);

      doc
        .font("Helvetica-Bold")
        .fontSize(10)
        .fillColor(green)
        .text("BILL TO", left + 15, infoY + 16);

      doc
        .font("Helvetica-Bold")
        .fontSize(11)
        .fillColor(dark)
        .text(order.customer?.name || "Customer", left + 15, infoY + 39, {
          width: 210
        });

      doc
        .font("Helvetica")
        .fontSize(9)
        .fillColor("#4F5B52")
        .text(order.customer?.email || "", left + 15, infoY + 60, {
          width: 210
        })
        .text(order.customer?.phone || "", left + 15, infoY + 77);

      doc
        .font("Helvetica-Bold")
        .fontSize(10)
        .fillColor(green)
        .text("DELIVER TO", 322, infoY + 16);

      doc
        .font("Helvetica")
        .fontSize(9)
        .fillColor("#4F5B52")
        .text(order.address?.address || "", 322, infoY + 39, {
          width: 210,
          height: 30,
          ellipsis: true
        });

      doc
        .font("Helvetica")
        .fontSize(9)
        .fillColor("#4F5B52")
        .text(
          [order.address?.city, order.address?.state]
            .filter(Boolean)
            .join(", "),
          322,
          infoY + 72,
          { width: 210 }
        )
        .text(
          `PIN: ${order.address?.pincode || ""}`,
          322,
          infoY + 91
        );

      if (order.address?.landmark) {
        doc.text(
          `Landmark: ${order.address.landmark}`,
          322,
          infoY + 107,
          { width: 210, ellipsis: true }
        );
      }

      doc
        .font("Helvetica-Bold")
        .fontSize(13)
        .fillColor(dark)
        .text("Order Summary", left, 374);

      tableY = drawTableHeader(390);

      // ---------------------------------
      // PRODUCT ROWS
      // ---------------------------------

      const items = Array.isArray(order.items) ? order.items : [];

      if (items.length === 0) {
        doc
          .font("Helvetica")
          .fontSize(10)
          .fillColor(muted)
          .text("No product details available.", left, tableY + 12);

        tableY += 36;
      }

      items.forEach((item, index) => {
        const rowHeight = 36;
        const contentBottom = 680;

        if (tableY + rowHeight > contentBottom) {
          doc.addPage();
          drawPageHeader(false);
          tableY = drawTableHeader(95);
        }

        if (index % 2 === 0) {
          doc
            .rect(left, tableY, contentWidth, rowHeight)
            .fill("#F8F9F6");
        }

        const quantity = Number(item.quantity || 0);
        const price = Number(item.price || 0);
        const amount = price * quantity;

        doc
          .font("Helvetica")
          .fontSize(9)
          .fillColor(dark)
          .text(String(item.name || "Product"), 60, tableY + 12, {
            width: 250,
            ellipsis: true
          })
          .text(String(quantity), 335, tableY + 12)
          .text(money(price), 395, tableY + 12)
          .text(money(amount), 470, tableY + 12);

        doc
          .moveTo(left, tableY + rowHeight)
          .lineTo(right, tableY + rowHeight)
          .strokeColor(border)
          .lineWidth(0.5)
          .stroke();

        tableY += rowHeight;
      });

      // ---------------------------------
      // TOTALS AND PAYMENT INFORMATION
      // ---------------------------------

      let totalsY = Math.max(tableY + 25, 535);

      // Keep totals together on a fresh page when needed.
      if (totalsY + 205 > 750) {
        doc.addPage();
        drawPageHeader(false);
        totalsY = 110;
      }

      doc
        .font("Helvetica")
        .fontSize(10)
        .fillColor(muted)
        .text("Subtotal", 330, totalsY, { width: 105 })
        .text(money(order.subtotal), 440, totalsY, {
          width: 100,
          align: "right"
        });

      doc
        .font("Helvetica")
        .fontSize(10)
        .fillColor(muted)
        .text("Delivery Charge", 330, totalsY + 24, {
          width: 105
        })
        .text(money(order.deliveryCharge), 440, totalsY + 24, {
          width: 100,
          align: "right"
        });

      doc.roundedRect(320, totalsY + 52, 225, 48, 7).fill(paleGreen);

      doc
        .font("Helvetica-Bold")
        .fontSize(12)
        .fillColor(green)
        .text("TOTAL", 335, totalsY + 69);

      doc
        .font("Helvetica-Bold")
        .fontSize(15)
        .fillColor(dark)
        .text(money(order.total), 410, totalsY + 66, {
          width: 120,
          align: "right"
        });

      const paymentY = totalsY + 120;

      doc
        .font("Helvetica-Bold")
        .fontSize(10)
        .fillColor(green)
        .text("PAYMENT INFORMATION", left, paymentY);

      doc
        .font("Helvetica")
        .fontSize(9)
        .fillColor("#4F5B52")
        .text(
          `Method: ${
            order.paymentMethod === "cod"
              ? "Cash on Delivery"
              : "Razorpay"
          }`,
          left,
          paymentY + 22
        )
        .text(
          `Status: ${order.paymentStatus || "Pending"}`,
          left,
          paymentY + 39
        );

      // ---------------------------------
      // FOOTER ON EVERY PAGE
      // ---------------------------------

      const pageRange = doc.bufferedPageRange();

      for (
        let pageIndex = pageRange.start;
        pageIndex < pageRange.start + pageRange.count;
        pageIndex++
      ) {
        doc.switchToPage(pageIndex);

        doc
          .moveTo(left, 785)
          .lineTo(right, 785)
          .strokeColor(border)
          .lineWidth(1)
          .stroke();

        doc
          .font("Helvetica-Bold")
          .fontSize(11)
          .fillColor(green)
          .text("Thank you for choosing FLEURÉ.", left, 800, {
            width: contentWidth,
            align: "center"
          });

        doc
          .font("Helvetica")
          .fontSize(8)
          .fillColor(muted)
          .text(
            "Every flower tells a beautiful story.",
            left,
            817,
            {
              width: contentWidth,
              align: "center"
            }
          );
      }

      doc.end();
    } catch (error) {
      reject(error);
    }
  });
}

// =====================================
// SEND INVOICE EMAIL
// =====================================

async function sendInvoiceEmail(orderId, order) {
  const orderRef = db.collection("orders").doc(orderId);

  try {
    const canSend = await db.runTransaction(async (transaction) => {
      const snapshot = await transaction.get(orderRef);

      if (!snapshot.exists) {
        throw new Error("Order not found.");
      }

      const currentOrder = snapshot.data();

      if (currentOrder.invoiceEmailStatus === "Sent") {
        return false;
      }

      if (currentOrder.invoiceEmailStatus === "Sending") {
        const attemptedAt =
          currentOrder.invoiceEmailAttemptedAt?.toMillis?.() || 0;

        if (Date.now() - attemptedAt < 10 * 60 * 1000) {
          return false;
        }
      }

      transaction.update(orderRef, {
        invoiceEmailStatus: "Sending",
        invoiceEmailAttemptedAt: FieldValue.serverTimestamp()
      });

      return true;
    });

    if (!canSend) {
      console.log("Invoice email skipped:", orderId);
      return;
    }

    if (
      !process.env.GMAIL_USER ||
      !process.env.GMAIL_APP_PASSWORD
    ) {
      throw new Error("Gmail credentials are missing from backend/.env");
    }

    const customerEmail = order.customer?.email;

    if (
      !customerEmail ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail)
    ) {
      throw new Error("Customer email address is invalid.");
    }

    const pdfBuffer = await generateInvoicePDF(orderId, order);

    const invoiceNumber =
      `FLEURE-${orderId.slice(-8).toUpperCase()}`;

    await mailer.sendMail({
      from: `"FLEURÉ Flower Boutique" <${process.env.GMAIL_USER}>`,
      to: customerEmail,
      subject: `Your FLEURÉ Invoice - ${invoiceNumber}`,

      text:
        `Hello ${order.customer?.name || "Customer"},\n\n` +
        "Thank you for shopping with FLEURÉ.\n" +
        "Your invoice is attached to this email.\n\n" +
        `Invoice Number: ${invoiceNumber}\n` +
        `Order ID: ${orderId}\n` +
        `Total Amount: Rs. ${Number(order.total).toFixed(2)}\n\n` +
        "Thank you,\nFLEURÉ Team",

      attachments: [
        {
          filename: `${invoiceNumber}.pdf`,
          content: pdfBuffer,
          contentType: "application/pdf"
        }
      ]
    });

    await orderRef.update({
      invoiceEmailStatus: "Sent",
      invoiceEmailSentAt: FieldValue.serverTimestamp(),
      invoiceEmailError: FieldValue.delete()
    });

    console.log("Invoice email sent successfully:", orderId);
  } catch (error) {
    console.error("Invoice email error:", error.message);

    try {
      await orderRef.update({
        invoiceEmailStatus: "Failed",
        invoiceEmailError: String(error.message).slice(0, 300)
      });
    } catch (updateError) {
      console.error(
        "Could not update invoice email status:",
        updateError.message
      );
    }
  }
}

// =====================================
// SHIPROCKET CONFIGURATION
// =====================================

const SHIPROCKET_BASE_URL =
  "https://apiv2.shiprocket.in/v1/external";

let shiprocketToken = null;
let shiprocketTokenExpiry = 0;
let shiprocketLoginPromise = null;

async function getShiprocketToken() {
  if (
    !process.env.SHIPROCKET_EMAIL ||
    !process.env.SHIPROCKET_PASSWORD
  ) {
    throw new Error("Shiprocket credentials are missing from backend/.env");
  }

  if (
    shiprocketToken &&
    Date.now() < shiprocketTokenExpiry
  ) {
    return shiprocketToken;
  }

  if (!shiprocketLoginPromise) {
    shiprocketLoginPromise = axios
      .post(`${SHIPROCKET_BASE_URL}/auth/login`, {
        email: process.env.SHIPROCKET_EMAIL,
        password: process.env.SHIPROCKET_PASSWORD
      })
      .then((response) => {
        const token = response.data?.token;

        if (!token) {
          throw new Error("Shiprocket did not return an authentication token.");
        }

        shiprocketToken = token;
        shiprocketTokenExpiry =
          Date.now() + 9 * 24 * 60 * 60 * 1000;

        return shiprocketToken;
      })
      .finally(() => {
        shiprocketLoginPromise = null;
      });
  }

  return shiprocketLoginPromise;
}

// =====================================
// SHIPROCKET CONNECTION TEST
// =====================================

app.get("/api/shiprocket/test", async (req, res) => {
  try {
    await getShiprocketToken();

    return res.json({
      success: true,
      message: "Shiprocket connected successfully!"
    });
  } catch (error) {
    console.error(
      "Shiprocket authentication error:",
      error.response?.data || error.message
    );

    return res.status(500).json({
      success: false,
      message: "Shiprocket authentication failed. Check your API credentials."
    });
  }
});

// =====================================
// CUSTOMER AND ADDRESS VALIDATION
// =====================================

function validateCustomerAndAddress(customer, address) {
  return Boolean(
    customer &&
    typeof customer.name === "string" &&
    customer.name.trim() &&
    typeof customer.email === "string" &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customer.email.trim()) &&
    typeof customer.phone === "string" &&
    /^[6-9]\d{9}$/.test(customer.phone) &&
    address &&
    typeof address.address === "string" &&
    address.address.trim() &&
    typeof address.city === "string" &&
    address.city.trim() &&
    typeof address.state === "string" &&
    address.state.trim() &&
    /^\d{6}$/.test(String(address.pincode || ""))
  );
}

// =====================================
// CHECK AUTHENTICATED EMAIL
// =====================================

function validateAuthenticatedEmail(customer, authUser) {
  const authenticatedEmail = authUser.email
    ? authUser.email.trim().toLowerCase()
    : "";

  const submittedEmail = customer.email.trim().toLowerCase();

  if (
    authenticatedEmail &&
    authenticatedEmail !== submittedEmail
  ) {
    return false;
  }

  return true;
}

// =====================================
// FETCH PRODUCTS AND CALCULATE TOTAL
// =====================================

async function calculateOrder(items) {
  if (
    !Array.isArray(items) ||
    items.length === 0 ||
    items.length > 50
  ) {
    throw new Error("Your cart is empty or invalid.");
  }

  const orderItems = await Promise.all(
    items.map(async (item) => {
      const productId = String(item.productId || "");
      const quantity = Number(item.quantity);

      if (
        !productId ||
        !Number.isSafeInteger(quantity) ||
        quantity < 1 ||
        quantity > 20
      ) {
        throw new Error("Invalid product or quantity.");
      }

      const snapshot = await db
        .collection("products")
        .doc(productId)
        .get();

      if (!snapshot.exists) {
        throw new Error("A product in your cart no longer exists.");
      }

      const product = snapshot.data();

      if (product.inStock === false) {
        throw new Error(`${product.name} is currently out of stock.`);
      }

      const price = Number(product.price);

      if (
        !Number.isFinite(price) ||
        price <= 0 ||
        !Number.isSafeInteger(Math.round(price * 100))
      ) {
        throw new Error(`Invalid price for ${product.name}.`);
      }

      return {
        productId,
        name: product.name,
        price,
        quantity,
        image: product.image || product.images?.[0] || ""
      };
    })
  );

  const subtotal = orderItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  const deliveryCharge = 40;
  const total = subtotal + deliveryCharge;

  if (
    !Number.isFinite(total) ||
    !Number.isSafeInteger(Math.round(total * 100)) ||
    total <= 0
  ) {
    throw new Error("Invalid order total.");
  }

  return {
    orderItems,
    subtotal,
    deliveryCharge,
    total
  };
}

// =====================================
// PREPARE CUSTOMER DATA
// =====================================

function prepareCustomerData(customer, address, authUser) {
  return {
    userId: authUser.uid,

    customer: {
      name: customer.name.trim(),
      email: (
        authUser.email || customer.email
      ).trim().toLowerCase(),
      phone: customer.phone.trim()
    },

    address: {
      address: address.address.trim(),
      landmark: String(address.landmark || "").trim(),
      city: address.city.trim(),
      state: address.state.trim(),
      pincode: String(address.pincode)
    }
  };
}

// =====================================
// NEWSLETTER SUBSCRIPTION
// =====================================

app.post("/api/newsletter/subscribe", async (req, res) => {
  try {
    const email = String(req.body.email || "")
      .trim()
      .toLowerCase();

    if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      email.length > 254
    ) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address."
      });
    }

    // Generate a consistent, non-reversible document ID
    const emailHash = crypto
      .createHash("sha256")
      .update(email)
      .digest("hex");

    const subscriberRef = db
      .collection("newsletterSubscribers")
      .doc(emailHash);

    const result = await db.runTransaction(async (transaction) => {
      const subscriber = await transaction.get(subscriberRef);

      if (subscriber.exists) {
        return false;
      }

      transaction.create(subscriberRef, {
        email,
        subscribedAt: FieldValue.serverTimestamp(),
        status: "active"
      });

      return true;
    });

    if (!result) {
      return res.status(409).json({
        success: false,
        message: "You are already subscribed!"
      });
    }

    return res.status(201).json({
      success: true,
      message: "Thank you! You are now subscribed."
    });

  } catch (error) {
    console.error("Newsletter subscription error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to subscribe right now. Please try again."
    });
  }
});

// =====================================
// HOME ROUTE
// =====================================

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "FLEURÉ backend is running!"
  });
});

// =====================================
// FIREBASE CONNECTION TEST
// =====================================

app.get("/api/test-firebase", async (req, res) => {
  try {
    await db.collection("backendTest").limit(1).get();

    return res.json({
      success: true,
      message: "Firebase connected successfully!"
    });
  } catch (error) {
    console.error("Firebase error:", error);

    return res.status(500).json({
      success: false,
      message: "Firebase connection failed."
    });
  }
});

// =====================================
// CUSTOMER - FETCH MY ORDERS
// =====================================

app.get(
  "/api/my-orders",
  verifyFirebaseUser,
  async (req, res) => {
    try {
      const snapshot = await db
        .collection("orders")
        .where("userId", "==", req.authUser.uid)
        .get();

      const orders = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data()
      }));

      orders.sort((a, b) => {
        const dateA = a.createdAt?.toMillis?.() || 0;
        const dateB = b.createdAt?.toMillis?.() || 0;

        return dateB - dateA;
      });

      return res.json({
        success: true,
        orders
      });
    } catch (error) {
      console.error("Fetch customer orders error:", error);

      return res.status(500).json({
        success: false,
        message: "Unable to load your orders."
      });
    }
  }
);

// =====================================
// CASH ON DELIVERY ORDER
// =====================================

app.post(
  "/api/orders",
  verifyFirebaseUser,
  async (req, res) => {
    try {
      const {
        customer,
        address,
        items,
        paymentMethod
      } = req.body;

      if (!validateCustomerAndAddress(customer, address)) {
        return res.status(400).json({
          success: false,
          message: "Please provide valid customer and delivery details."
        });
      }

      if (!validateAuthenticatedEmail(customer, req.authUser)) {
        return res.status(400).json({
          success: false,
          message: "The checkout email must match your logged-in account."
        });
      }

      if (paymentMethod !== "cod") {
        return res.status(400).json({
          success: false,
          message: "Invalid payment method."
        });
      }

      const {
        orderItems,
        subtotal,
        deliveryCharge,
        total
      } = await calculateOrder(items);

      const orderRef = db.collection("orders").doc();

      const orderData = {
        ...prepareCustomerData(customer, address, req.authUser),

        items: orderItems,
        subtotal,
        deliveryCharge,
        total,

        paymentMethod: "cod",
        paymentStatus: "Pending",
        orderStatus: "Order Placed",

        invoiceEmailStatus: "Not Sent",
        createdAt: FieldValue.serverTimestamp()
      };

      await orderRef.set(orderData);

      // Invoice email is sent after saving the order.
      sendInvoiceEmail(orderRef.id, orderData).catch((error) => {
        console.error("COD invoice background error:", error);
      });

      return res.status(201).json({
        success: true,
        message: "Your order has been placed successfully!",
        orderId: orderRef.id,
        subtotal,
        deliveryCharge,
        total
      });
    } catch (error) {
      console.error("COD order error:", error);

      return res.status(400).json({
        success: false,
        message: error.message || "Unable to place your order."
      });
    }
  }
);

// =====================================
// RAZORPAY - CREATE PAYMENT ORDER
// =====================================

app.post(
  "/api/payment/create-order",
  verifyFirebaseUser,
  async (req, res) => {
    try {
      const {
        customer,
        address,
        items
      } = req.body;

      if (!validateCustomerAndAddress(customer, address)) {
        return res.status(400).json({
          success: false,
          message: "Invalid customer or delivery details."
        });
      }

      if (!validateAuthenticatedEmail(customer, req.authUser)) {
        return res.status(400).json({
          success: false,
          message: "The checkout email must match your logged-in account."
        });
      }

      const {
        orderItems,
        subtotal,
        deliveryCharge,
        total
      } = await calculateOrder(items);

      const amountInPaise = Math.round(total * 100);

      const razorpayOrder = await razorpay.orders.create({
        amount: amountInPaise,
        currency: "INR",
        receipt: `fleure_${Date.now()}`
      });

      const orderRef = db.collection("orders").doc();

      await orderRef.set({
        ...prepareCustomerData(customer, address, req.authUser),

        items: orderItems,
        subtotal,
        deliveryCharge,
        total,

        paymentMethod: "razorpay",
        paymentStatus: "Pending",
        orderStatus: "Payment Pending",

        invoiceEmailStatus: "Not Sent",
        razorpayOrderId: razorpayOrder.id,

        createdAt: FieldValue.serverTimestamp()
      });

      return res.status(201).json({
        success: true,
        orderId: razorpayOrder.id,
        keyId: process.env.RAZORPAY_KEY_ID,
        amount: razorpayOrder.amount,
        currency: razorpayOrder.currency,
        internalOrderId: orderRef.id
      });
    } catch (error) {
      console.error("Razorpay order creation error:", error);

      return res.status(400).json({
        success: false,
        message: error.message || "Unable to create payment order."
      });
    }
  }
);

// =====================================
// RAZORPAY - VERIFY PAYMENT
// =====================================

app.post(
  "/api/payment/verify",
  verifyFirebaseUser,
  async (req, res) => {
    try {
      const {
        razorpay_order_id,
        razorpay_payment_id,
        razorpay_signature
      } = req.body;

      if (
        !razorpay_order_id ||
        !razorpay_payment_id ||
        !razorpay_signature
      ) {
        return res.status(400).json({
          success: false,
          message: "Payment verification details are incomplete."
        });
      }

      const expectedSignature = crypto
        .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
        .update(`${razorpay_order_id}|${razorpay_payment_id}`)
        .digest("hex");

      const expectedBuffer = Buffer.from(expectedSignature);
      const receivedBuffer = Buffer.from(razorpay_signature);

      if (
        expectedBuffer.length !== receivedBuffer.length ||
        !crypto.timingSafeEqual(expectedBuffer, receivedBuffer)
      ) {
        return res.status(400).json({
          success: false,
          message: "Payment signature is invalid."
        });
      }

      const snapshot = await db
        .collection("orders")
        .where("razorpayOrderId", "==", razorpay_order_id)
        .limit(1)
        .get();

      if (snapshot.empty) {
        return res.status(404).json({
          success: false,
          message: "Order not found."
        });
      }

      const orderDoc = snapshot.docs[0];
      const order = orderDoc.data();

      if (order.userId !== req.authUser.uid) {
        return res.status(403).json({
          success: false,
          message: "You are not authorized to access this order."
        });
      }

      // Already-paid order: do not verify or charge it again.
      if (order.paymentStatus === "Paid") {
        if (order.razorpayPaymentId !== razorpay_payment_id) {
          return res.status(409).json({
            success: false,
            message: "This order has already been paid."
          });
        }

        sendInvoiceEmail(orderDoc.id, order).catch((error) => {
          console.error("Invoice retry error:", error);
        });

        return res.json({
          success: true,
          message: "Payment was already verified.",
          orderId: orderDoc.id
        });
      }

      const payment = await razorpay.payments.fetch(
        razorpay_payment_id
      );

      if (
        payment.order_id !== razorpay_order_id ||
        payment.amount !== Math.round(Number(order.total) * 100) ||
        payment.currency !== "INR" ||
        payment.status !== "captured"
      ) {
        return res.status(400).json({
          success: false,
          message: "Payment has not been successfully captured."
        });
      }

      await orderDoc.ref.update({
        paymentStatus: "Paid",
        orderStatus: "Order Placed",
        razorpayPaymentId: razorpay_payment_id,
        paidAt: FieldValue.serverTimestamp()
      });

      const updatedOrderSnapshot = await orderDoc.ref.get();
      const updatedOrder = updatedOrderSnapshot.data();

      sendInvoiceEmail(orderDoc.id, updatedOrder).catch((error) => {
        console.error("Razorpay invoice email error:", error);
      });

      return res.json({
        success: true,
        message: "Payment verified successfully!",
        orderId: orderDoc.id
      });
    } catch (error) {
      console.error("Payment verification error:", error);

      return res.status(500).json({
        success: false,
        message: "Unable to verify payment. Please contact support."
      });
    }
  }
);

// =====================================
// SERVER ERROR HANDLER
// =====================================

app.use((err, req, res, next) => {
  console.error("Server error:", err);

  if (res.headersSent) {
    return next(err);
  }

  return res.status(500).json({
    success: false,
    message: "Internal server error."
  });
});

// Start a local server only when running `node server.js`.
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`FLEURÉ backend running on port ${PORT}`);
  });
}

// Export the Express app for Vercel.
module.exports = app;
