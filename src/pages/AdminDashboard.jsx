import "./AdminDashboard.css";

import { useEffect, useState } from "react";

import {
  LayoutDashboard,
  Package,
  ShoppingBag,
  Users,
  LogOut,
  Menu,
  X,
  Plus,
  Search,
  Pencil,
  Trash2,
  ImagePlus,
  XCircle,
  RefreshCw,
  Home,
  CalendarHeart
} from "lucide-react";

import {
  getProducts,
  addProduct,
  updateProduct,
  deleteProduct
} from "../productService";

// OCCASIONS AVAILABLE IN THE STORE
const availableOccasions = [
  "Birthday",
  "Anniversary",
  "Love & Romance",
  "Wedding",
  "Congratulations",
  "Mother's Day",
  "Thank You",
  "Get Well Soon"
];

export default function AdminDashboard({ user, onLogout }) {
  const [activeTab, setActiveTab] = useState("Overview");
  const [menuOpen, setMenuOpen] = useState(false);

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [search, setSearch] = useState("");

  const initialForm = {
    name: "",
    category: "Roses",
    flowerType: "Rose",
    description: "",
    price: "",
    oldPrice: "",
    colors: "",
    sizes: "Small, Medium, Large",
    image: "",
    image2: "",
    image3: "",
    inStock: true,
    showOnHome: false,
    occasions: []
  };

  const [formData, setFormData] = useState(initialForm);

  const menuItems = [
    { name: "Overview", icon: LayoutDashboard },
    { name: "Products", icon: Package },
    { name: "Orders", icon: ShoppingBag },
    { name: "Customers", icon: Users }
  ];

  // LOAD PRODUCTS
  async function loadProducts() {
    try {
      setLoading(true);
      setError("");

      const data = await getProducts();
      setProducts(data);
    } catch (err) {
      console.error("Product loading error:", err);
      setError("Unable to load products. Check Firebase permissions.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let ignore = false;

    async function fetchProducts() {
      try {
        const data = await getProducts();

        if (!ignore) {
          setProducts(data);
          setError("");
        }
      } catch (err) {
        console.error("Product loading error:", err);

        if (!ignore) {
          setError("Unable to load products. Check Firebase permissions.");
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    fetchProducts();

    return () => {
      ignore = true;
    };
  }, []);

  // FORM INPUT HANDLING
  function handleChange(event) {
    const { name, value, type, checked } = event.target;

    setFormData((current) => ({
      ...current,
      [name]: type === "checkbox" ? checked : value
    }));
  }

  // MULTIPLE OCCASION SELECTION
  function handleOccasionChange(occasion) {
    setFormData((current) => {
      const alreadySelected = current.occasions.includes(occasion);

      return {
        ...current,
        occasions: alreadySelected
          ? current.occasions.filter((item) => item !== occasion)
          : [...current.occasions, occasion]
      };
    });
  }

  // OPEN ADD FORM
  function openAddForm() {
    setEditingProduct(null);
    setFormData({ ...initialForm, occasions: [] });
    setError("");
    setShowForm(true);
  }

  // OPEN EDIT FORM
  function openEditForm(product) {
    setEditingProduct(product);

    setFormData({
      name: product.name || "",
      category: product.category || "Roses",
      flowerType: product.flowerType || "",
      description: product.description || "",
      price: product.price ?? "",
      oldPrice: product.oldPrice ?? "",
      colors: (product.colors || []).join(", "),
      sizes: (product.sizes || []).join(", "),
      image: product.image || product.images?.[0] || "",
      image2: product.images?.[1] || "",
      image3: product.images?.[2] || "",
      inStock: product.inStock ?? true,
      showOnHome: product.showOnHome ?? false,
      occasions: Array.isArray(product.occasions)
        ? product.occasions
        : []
    });

    setError("");
    setShowForm(true);
  }

  // SAVE PRODUCT
  async function handleSubmit(event) {
    event.preventDefault();

    if (
      !formData.name.trim() ||
      !formData.price ||
      Number(formData.price) <= 0
    ) {
      alert("Please enter a product name and valid price.");
      return;
    }

    if (!formData.image.trim()) {
      alert("Please enter a product image URL.");
      return;
    }

    if (
      formData.oldPrice &&
      Number(formData.oldPrice) <= Number(formData.price)
    ) {
      alert("Original price should be greater than selling price.");
      return;
    }

    // HOMEPAGE PRODUCT LIMIT
    const selectedHomeProducts = products.filter(
      (product) => product.showOnHome
    ).length;

    const alreadySelected = editingProduct?.showOnHome === true;

    if (
      formData.showOnHome &&
      !alreadySelected &&
      selectedHomeProducts >= 8
    ) {
      alert("You can select a maximum of 8 homepage products.");
      return;
    }

    const productData = {
      ...formData,
      name: formData.name.trim(),
      description: formData.description.trim(),
      image: formData.image.trim(),

      images: [formData.image, formData.image2, formData.image3]
        .map((url) => url.trim())
        .filter(Boolean),

      price: Number(formData.price),

      oldPrice: formData.oldPrice
        ? Number(formData.oldPrice)
        : null,

      colors: formData.colors
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean),

      sizes: formData.sizes
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean),

      occasions: formData.occasions
    };

    // FORM-ONLY FIELDS
    delete productData.image2;
    delete productData.image3;

    try {
      setSaving(true);
      setError("");

      if (editingProduct) {
        await updateProduct(editingProduct.id, productData);
      } else {
        await addProduct(productData);
      }

      await loadProducts();

      setShowForm(false);
      setEditingProduct(null);
      setFormData({ ...initialForm, occasions: [] });

      alert(
        editingProduct
          ? "Product updated successfully!"
          : "Product added successfully!"
      );
    } catch (err) {
      console.error("Product save error:", err);
      setError(err.message || "Unable to save product.");
    } finally {
      setSaving(false);
    }
  }

  // DELETE PRODUCT
  async function handleDelete(product) {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${product.name}"?`
    );

    if (!confirmed) return;

    try {
      setError("");

      await deleteProduct(product.id);

      setProducts((current) =>
        current.filter((item) => item.id !== product.id)
      );

      alert("Product deleted successfully!");
    } catch (err) {
      console.error("Product deletion error:", err);
      setError(err.message || "Unable to delete product.");
    }
  }

  // DEMO PRODUCTS
  async function addDemoProducts() {
    const demoProducts = [
      {
        name: "Blush Romance Roses",
        category: "Roses",
        flowerType: "Pink Roses",
        price: 1499,
        oldPrice: 1799,
        description: "A romantic bouquet of soft pink roses.",
        colors: ["Pink"],
        sizes: ["Medium", "Large"],
        occasions: ["Anniversary", "Love & Romance"]
      },
      {
        name: "Classic Red Roses",
        category: "Roses",
        flowerType: "Red Roses",
        price: 1299,
        oldPrice: 1599,
        description: "Classic red roses for unforgettable moments.",
        colors: ["Red"],
        sizes: ["Small", "Medium", "Large"],
        occasions: ["Birthday", "Anniversary", "Love & Romance"]
      },
      {
        name: "Pure White Lilies",
        category: "Lilies",
        flowerType: "White Lily",
        price: 1899,
        oldPrice: 2199,
        description: "Elegant white lilies with a graceful finish.",
        colors: ["White"],
        sizes: ["Medium", "Large"],
        occasions: ["Wedding", "Thank You"]
      },
      {
        name: "Golden Sunshine",
        category: "Sunflowers",
        flowerType: "Sunflower",
        price: 999,
        oldPrice: 1199,
        description: "Bright sunflowers to bring happiness.",
        colors: ["Yellow"],
        sizes: ["Small", "Medium"],
        occasions: ["Birthday", "Congratulations", "Get Well Soon"]
      },
      {
        name: "Purple Orchid Elegance",
        category: "Orchids",
        flowerType: "Orchid",
        price: 2299,
        oldPrice: 2599,
        description: "Premium purple orchids for a luxurious gift.",
        colors: ["Purple"],
        sizes: ["Medium", "Large"],
        occasions: ["Anniversary", "Wedding"]
      },
      {
        name: "Tulip Love Story",
        category: "Tulips",
        flowerType: "Tulips",
        price: 1699,
        oldPrice: 1999,
        description: "A colourful arrangement of fresh tulips.",
        colors: ["Pink", "Yellow"],
        sizes: ["Medium", "Large"],
        occasions: ["Birthday", "Love & Romance"]
      },
      {
        name: "Pastel Dream Bouquet",
        category: "Mixed Bouquets",
        flowerType: "Mixed Flowers",
        price: 1999,
        oldPrice: 2399,
        description: "A dreamy mix of soft pastel flowers.",
        colors: ["Pink", "White", "Peach"],
        sizes: ["Medium", "Large"],
        occasions: ["Wedding", "Birthday", "Anniversary"]
      },
      {
        name: "Sunset Gerberas",
        category: "Gerberas",
        flowerType: "Gerbera",
        price: 899,
        oldPrice: 1099,
        description: "Vibrant gerberas inspired by sunset colours.",
        colors: ["Orange", "Yellow"],
        sizes: ["Small", "Medium"],
        occasions: ["Birthday", "Congratulations"]
      },
      {
        name: "Sweet Carnation Wishes",
        category: "Carnations",
        flowerType: "Carnation",
        price: 1199,
        oldPrice: 1399,
        description: "Soft carnations arranged for a thoughtful gift.",
        colors: ["Pink", "White"],
        sizes: ["Medium", "Large"],
        occasions: ["Mother's Day", "Thank You"]
      },
      {
        name: "Royal Rose Box",
        category: "Roses",
        flowerType: "Red Roses",
        price: 2499,
        oldPrice: 2899,
        description: "A premium rose arrangement in a gift box.",
        colors: ["Red"],
        sizes: ["Large"],
        occasions: ["Anniversary", "Love & Romance"]
      },
      {
        name: "Lavender Lily Charm",
        category: "Lilies",
        flowerType: "Lily",
        price: 1799,
        oldPrice: 2099,
        description: "Beautiful lilies in calming lavender tones.",
        colors: ["Lavender", "White"],
        sizes: ["Medium", "Large"],
        occasions: ["Thank You", "Get Well Soon"]
      },
      {
        name: "Sunshine Smile Bouquet",
        category: "Mixed Bouquets",
        flowerType: "Mixed Flowers",
        price: 1399,
        oldPrice: 1699,
        description: "A cheerful bouquet in sunny shades.",
        colors: ["Yellow", "Orange"],
        sizes: ["Medium"],
        occasions: ["Birthday", "Congratulations"]
      },
      {
        name: "Pink Orchid Luxe",
        category: "Orchids",
        flowerType: "Orchid",
        price: 2599,
        oldPrice: 2999,
        description: "Elegant pink orchids for special occasions.",
        colors: ["Pink"],
        sizes: ["Large"],
        occasions: ["Anniversary", "Mother's Day"]
      },
      {
        name: "Peach Rose Delight",
        category: "Roses",
        flowerType: "Peach Roses",
        price: 1599,
        oldPrice: 1899,
        description: "Delicate peach roses with a warm finish.",
        colors: ["Peach"],
        sizes: ["Medium", "Large"],
        occasions: ["Birthday", "Thank You"]
      },
      {
        name: "Tulip Garden Mix",
        category: "Tulips",
        flowerType: "Tulips",
        price: 2199,
        oldPrice: 2499,
        description: "A lively mix of seasonal tulips.",
        colors: ["Pink", "Purple", "Yellow"],
        sizes: ["Large"],
        occasions: ["Wedding", "Birthday"]
      },
      {
        name: "White Rose Serenity",
        category: "Roses",
        flowerType: "White Roses",
        price: 1499,
        oldPrice: 1799,
        description: "Pure white roses for elegant celebrations.",
        colors: ["White"],
        sizes: ["Medium", "Large"],
        occasions: ["Wedding", "Sympathy"]
      },
      {
        name: "Coral Gerbera Glow",
        category: "Gerberas",
        flowerType: "Gerbera",
        price: 999,
        oldPrice: 1199,
        description: "Coral gerberas with a bright modern look.",
        colors: ["Coral", "Orange"],
        sizes: ["Small", "Medium"],
        occasions: ["Birthday", "Congratulations"]
      },
      {
        name: "Blossom Carnation Box",
        category: "Carnations",
        flowerType: "Carnation",
        price: 1899,
        oldPrice: 2199,
        description: "A lovely box filled with fresh carnations.",
        colors: ["Pink", "Red"],
        sizes: ["Medium", "Large"],
        occasions: ["Mother's Day", "Anniversary"]
      },
      {
        name: "Midnight Purple Bouquet",
        category: "Mixed Bouquets",
        flowerType: "Mixed Flowers",
        price: 2099,
        oldPrice: 2499,
        description: "A rich arrangement of purple-toned blooms.",
        colors: ["Purple", "White"],
        sizes: ["Large"],
        occasions: ["Wedding", "Anniversary"]
      },
      {
        name: "Sunny Day Sunflowers",
        category: "Sunflowers",
        flowerType: "Sunflower",
        price: 1199,
        oldPrice: 1499,
        description: "Fresh sunflowers arranged in a cheerful bouquet.",
        colors: ["Yellow"],
        sizes: ["Medium", "Large"],
        occasions: ["Birthday", "Congratulations", "Get Well Soon"]
      },
      {
        name: "Forever Rose Collection",
        category: "Roses",
        flowerType: "Mixed Roses",
        price: 2799,
        oldPrice: 3299,
        description: "A premium collection of colourful roses.",
        colors: ["Red", "Pink", "White"],
        sizes: ["Large"],
        occasions: ["Anniversary", "Love & Romance"]
      },
      {
        name: "Elegant Lily Basket",
        category: "Lilies",
        flowerType: "Lily",
        price: 2399,
        oldPrice: 2799,
        description: "An elegant lily arrangement in a basket.",
        colors: ["White", "Pink"],
        sizes: ["Large"],
        occasions: ["Wedding", "Mother's Day"]
      },
      {
        name: "Orchid Garden Basket",
        category: "Orchids",
        flowerType: "Orchid",
        price: 2899,
        oldPrice: 3299,
        description: "A statement basket of beautiful orchids.",
        colors: ["Purple", "Pink"],
        sizes: ["Large"],
        occasions: ["Wedding", "Anniversary"]
      },
      {
        name: "Rainbow Flower Surprise",
        category: "Mixed Bouquets",
        flowerType: "Mixed Flowers",
        price: 1799,
        oldPrice: 2099,
        description: "A colourful surprise bouquet for every occasion.",
        colors: ["Mixed"],
        sizes: ["Medium", "Large"],
        occasions: ["Birthday", "Congratulations"]
      },
      {
        name: "The Grand Celebration",
        category: "Mixed Bouquets",
        flowerType: "Premium Mixed Flowers",
        price: 3499,
        oldPrice: 3999,
        description: "A grand premium arrangement for celebrations.",
        colors: ["Pink", "Red", "White"],
        sizes: ["Large"],
        occasions: ["Wedding", "Anniversary", "Congratulations"]
      }
    ];

    const imageUrl =
      "https://images.unsplash.com/photo-1490750967868-88aa4486c946?auto=format&fit=crop&w=900&q=85";

    const existingNames = new Set(
      products.map((product) => product.name.toLowerCase())
    );

    const newProducts = demoProducts.filter(
      (product) => !existingNames.has(product.name.toLowerCase())
    );

    if (newProducts.length === 0) {
      alert("All 25 demo products are already in your store.");
      return;
    }

    const confirmed = window.confirm(
      `Add ${newProducts.length} demo products to your store?`
    );

    if (!confirmed) return;

    try {
      setSaving(true);
      setError("");

      for (const product of newProducts) {
        await addProduct({
          ...product,
          image: imageUrl,
          inStock: true,
          showOnHome: false
        });
      }

      await loadProducts();

      alert(`${newProducts.length} demo products added successfully!`);
    } catch (err) {
      console.error("Demo product error:", err);
      setError(
        err.message || "Unable to add demo products. Please try again."
      );
    } finally {
      setSaving(false);
    }
  }

  // SEARCH
  const filteredProducts = products.filter((product) =>
    `${product.name} ${product.category} ${(product.occasions || []).join(" ")}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const totalProducts = products.length;

  const availableProducts = products.filter(
    (item) => item.inStock
  ).length;

  const unavailableProducts = totalProducts - availableProducts;

  const homepageProducts = products.filter(
    (product) => product.showOnHome
  );

  const occasionAssignedProducts = products.filter(
    (product) => product.occasions?.length > 0
  ).length;

  return (
    <div className="admin-dashboard">

      {/* SIDEBAR */}
      <aside className={`admin-sidebar ${menuOpen ? "open" : ""}`}>

        <div className="admin-logo">
          <h2>FLEURÉ.</h2>
          <span>STORE ADMINISTRATION</span>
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

        <button className="admin-logout" onClick={onLogout}>
          <LogOut size={19} />
          Logout
        </button>

      </aside>

      {/* MAIN CONTENT */}
      <main className="admin-main">

        <header className="admin-topbar">

          <button
            className="admin-menu-button"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {menuOpen ? <X /> : <Menu />}
          </button>

          <div>
            <span>Welcome back,</span>
            <strong>{user?.email || "Administrator"}</strong>
          </div>

        </header>

        <section className="admin-content">

          <span className="admin-eyebrow">
            FLEURÉ MANAGEMENT
          </span>

          <h1>{activeTab}</h1>

          {error && (
            <div className="admin-error">
              {error}
            </div>
          )}

          {/* OVERVIEW */}
          {activeTab === "Overview" && (
            <>
              <p className="admin-description">
                Manage your flower store from one place.
              </p>

              <div className="admin-stat-grid">

                <div className="admin-stat-card">
                  <Package size={27} />
                  <h3>{totalProducts}</h3>
                  <p>Total Products</p>
                </div>

                <div className="admin-stat-card">
                  <ShoppingBag size={27} />
                  <h3>0</h3>
                  <p>Total Orders</p>
                </div>

                <div className="admin-stat-card">
                  <Users size={27} />
                  <h3>0</h3>
                  <p>Total Customers</p>
                </div>

                <div className="admin-stat-card">
                  <Package size={27} />
                  <h3>{availableProducts}</h3>
                  <p>Available Products</p>
                </div>

                <div className="admin-stat-card">
                  <Home size={27} />
                  <h3>{homepageProducts.length}/8</h3>
                  <p>Homepage Products</p>
                </div>

                <div className="admin-stat-card">
                  <CalendarHeart size={27} />
                  <h3>{occasionAssignedProducts}</h3>
                  <p>Products With Occasions</p>
                </div>

              </div>

              <div className="admin-placeholder">
                <h2>Welcome to FLEURÉ Management</h2>

                <p>
                  You currently have {totalProducts} products in your store
                  and {unavailableProducts} out of stock.
                </p>

                <p>
                  <Home size={16} /> Homepage products selected:{" "}
                  <strong>{homepageProducts.length}/8</strong>
                </p>

                <p>
                  <CalendarHeart size={16} /> Products assigned to occasions:{" "}
                  <strong>{occasionAssignedProducts}</strong>
                </p>

                <button onClick={() => setActiveTab("Products")}>
                  Manage Products
                </button>
              </div>
            </>
          )}

          {/* PRODUCTS */}
          {activeTab === "Products" && (
            <div className="admin-products">

              <div className="admin-products-toolbar">

                <div className="admin-search">
                  <Search size={18} />

                  <input
                    type="text"
                    placeholder="Search products or occasions..."
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                  />
                </div>

                <button
                  className="admin-add-button"
                  onClick={openAddForm}
                >
                  <Plus size={18} />
                  Add Product
                </button>

                <button
                  className="admin-add-button"
                  onClick={addDemoProducts}
                  disabled={saving}
                >
                  {saving ? "Adding..." : "Add 25 Demo Products"}
                </button>

                <button
                  className="admin-refresh-button"
                  onClick={loadProducts}
                  disabled={loading || saving}
                  aria-label="Refresh products"
                >
                  <RefreshCw size={18} />
                </button>

              </div>

              <div className="admin-product-count">
                Showing {filteredProducts.length} products
                {" · "}
                Homepage: {homepageProducts.length}/8
              </div>

              {loading ? (
                <div className="admin-placeholder">
                  Loading products...
                </div>
              ) : filteredProducts.length === 0 ? (
                <div className="admin-placeholder">
                  <Package size={40} />
                  <h2>No products found</h2>
                  <p>Add your first flower product to your store.</p>

                  <button onClick={openAddForm}>
                    <Plus size={17} /> Add First Product
                  </button>
                </div>
              ) : (
                <div className="admin-product-grid">

                  {filteredProducts.map((product) => (
                    <article
                      className="admin-product-card"
                      key={product.id}
                    >

                      <div className="admin-product-image">

                        {(product.images?.[0] || product.image) ? (
                          <img
                            src={product.images?.[0] || product.image}
                            alt={product.name}
                          />
                        ) : (
                          <ImagePlus size={35} />
                        )}

                        <span
                          className={
                            product.inStock
                              ? "stock-available"
                              : "stock-unavailable"
                          }
                        >
                          {product.inStock ? "In Stock" : "Out of Stock"}
                        </span>

                        {product.showOnHome && (
                          <span className="homepage-product-badge">
                            <Home size={13} /> Homepage
                          </span>
                        )}

                      </div>

                      <div className="admin-product-details">

                        <span>{product.category}</span>
                        <h3>{product.name}</h3>
                        <p>{product.description}</p>

                        {product.occasions?.length > 0 && (
                          <div className="admin-product-occasions">
                            <strong>Occasions:</strong>
                            <p>{product.occasions.join(" · ")}</p>
                          </div>
                        )}

                        <div className="admin-product-price">
                          ₹{Number(product.price).toLocaleString("en-IN")}

                          {product.oldPrice && (
                            <del>
                              ₹{Number(product.oldPrice).toLocaleString("en-IN")}
                            </del>
                          )}
                        </div>

                        <div className="admin-product-actions">

                          <button onClick={() => openEditForm(product)}>
                            <Pencil size={16} />
                            Edit
                          </button>

                          <button
                            onClick={() => handleDelete(product)}
                            className="delete-product-button"
                          >
                            <Trash2 size={16} />
                            Delete
                          </button>

                        </div>

                      </div>

                    </article>
                  ))}

                </div>
              )}

            </div>
          )}

          {/* ORDERS */}
          {activeTab === "Orders" && (
            <div className="admin-placeholder">
              <ShoppingBag size={40} />
              <h2>Order Management</h2>

              <p>
                Customer orders will appear here after checkout and order
                storage are connected.
              </p>
            </div>
          )}

          {/* CUSTOMERS */}
          {activeTab === "Customers" && (
            <div className="admin-placeholder">
              <Users size={40} />
              <h2>Customer Management</h2>

              <p>
                Registered customer details will appear here once we connect
                customer records to Firestore.
              </p>
            </div>
          )}

        </section>

      </main>

      {/* ADD / EDIT PRODUCT MODAL */}
      {showForm && (
        <div
          className="admin-modal-backdrop"
          onClick={() => !saving && setShowForm(false)}
        >

          <div
            className="admin-product-modal"
            onClick={(event) => event.stopPropagation()}
          >

            <div className="admin-modal-header">

              <div>
                <span>FLEURÉ INVENTORY</span>
                <h2>
                  {editingProduct ? "Edit Product" : "Add New Product"}
                </h2>
              </div>

              <button
                onClick={() => setShowForm(false)}
                disabled={saving}
                aria-label="Close form"
              >
                <XCircle size={23} />
              </button>

            </div>

            <form onSubmit={handleSubmit}>

              <div className="admin-form-grid">

                <div className="admin-form-field">
                  <label>Product Name *</label>

                  <input
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="e.g. Pink Rose Bouquet"
                    required
                  />
                </div>

                <div className="admin-form-field">
                  <label>Flower Category *</label>

                  <select
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                  >
                    <option>Roses</option>
                    <option>Lilies</option>
                    <option>Orchids</option>
                    <option>Tulips</option>
                    <option>Sunflowers</option>
                    <option>Gerberas</option>
                    <option>Carnations</option>
                    <option>Mixed Bouquets</option>
                  </select>
                </div>

                <div className="admin-form-field">
                  <label>Flower Type</label>

                  <input
                    name="flowerType"
                    value={formData.flowerType}
                    onChange={handleChange}
                    placeholder="e.g. Rose"
                  />
                </div>

                <div className="admin-form-field">
                  <label>Selling Price (₹) *</label>

                  <input
                    name="price"
                    type="number"
                    min="1"
                    value={formData.price}
                    onChange={handleChange}
                    placeholder="1299"
                    required
                  />
                </div>

                <div className="admin-form-field">
                  <label>Original Price (₹)</label>

                  <input
                    name="oldPrice"
                    type="number"
                    min="1"
                    value={formData.oldPrice}
                    onChange={handleChange}
                    placeholder="1599"
                  />
                </div>

                <div className="admin-form-field">
                  <label>Available Colours</label>

                  <input
                    name="colors"
                    value={formData.colors}
                    onChange={handleChange}
                    placeholder="Pink, White, Red"
                  />

                  <small>Separate colours using commas.</small>
                </div>

                <div className="admin-form-field">
                  <label>Available Sizes</label>

                  <input
                    name="sizes"
                    value={formData.sizes}
                    onChange={handleChange}
                    placeholder="Small, Medium, Large"
                  />

                  <small>Separate sizes using commas.</small>
                </div>

                <div className="admin-form-field admin-full-width">
                  <label>Product Description</label>

                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    placeholder="Describe your beautiful flower arrangement..."
                    rows="3"
                  />
                </div>

                {/* PRODUCT IMAGES */}
                <div className="admin-form-field admin-full-width">
                  <label>Product Images</label>

                  <small>
                    Add up to 3 image URLs. The first image is the main image.
                  </small>

                  <div className="admin-image-url-field">
                    <label htmlFor="product-image-1">
                      Main Image URL *
                    </label>

                    <input
                      id="product-image-1"
                      name="image"
                      type="url"
                      value={formData.image}
                      onChange={handleChange}
                      placeholder="Paste the main product image URL"
                      required
                    />

                    {formData.image && (
                      <img
                        className="admin-image-preview"
                        src={formData.image}
                        alt="Main product preview"
                      />
                    )}
                  </div>

                  <div className="admin-image-url-field">
                    <label htmlFor="product-image-2">
                      Second Image URL (optional)
                    </label>

                    <input
                      id="product-image-2"
                      name="image2"
                      type="url"
                      value={formData.image2}
                      onChange={handleChange}
                      placeholder="Paste the second product image URL"
                    />

                    {formData.image2 && (
                      <img
                        className="admin-image-preview"
                        src={formData.image2}
                        alt="Second product preview"
                      />
                    )}
                  </div>

                  <div className="admin-image-url-field">
                    <label htmlFor="product-image-3">
                      Third Image URL (optional)
                    </label>

                    <input
                      id="product-image-3"
                      name="image3"
                      type="url"
                      value={formData.image3}
                      onChange={handleChange}
                      placeholder="Paste the third product image URL"
                    />

                    {formData.image3 && (
                      <img
                        className="admin-image-preview"
                        src={formData.image3}
                        alt="Third product preview"
                      />
                    )}
                  </div>
                </div>

                {/* STOCK OPTION */}
                <div className="admin-form-field admin-full-width">
                  <label className="admin-stock-checkbox">
                    <input
                      type="checkbox"
                      name="inStock"
                      checked={formData.inStock}
                      onChange={handleChange}
                    />
                    Product is available in stock
                  </label>
                </div>

                {/* HOMEPAGE OPTION */}
                <div className="admin-form-field admin-full-width">
                  <label className="admin-stock-checkbox">
                    <input
                      type="checkbox"
                      name="showOnHome"
                      checked={formData.showOnHome}
                      onChange={handleChange}
                      disabled={
                        !formData.showOnHome &&
                        products.filter((product) => product.showOnHome).length >= 8
                      }
                    />

                    Show this product on homepage
                  </label>

                  <small>
                    Select up to 8 products to display on your homepage.
                    Currently selected: {homepageProducts.length}/8
                  </small>
                </div>

                {/* NEW: OCCASION SELECTION */}
                <div className="admin-form-field admin-full-width">
                  <label>
                    <CalendarHeart size={17} />
                    Select Product Occasions
                  </label>

                  <small>
                    Select every occasion where this bouquet should appear.
                    You can select multiple occasions.
                  </small>

                  <div className="admin-occasion-options">
                    {availableOccasions.map((occasion) => (
                      <label
                        key={occasion}
                        className={`admin-occasion-option ${
                          formData.occasions.includes(occasion)
                            ? "selected"
                            : ""
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={formData.occasions.includes(occasion)}
                          onChange={() => handleOccasionChange(occasion)}
                        />

                        <span>{occasion}</span>
                      </label>
                    ))}
                  </div>

                  <small>
                    Selected: {formData.occasions.length} occasion(s)
                  </small>
                </div>

              </div>

              <div className="admin-form-actions">

                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  disabled={saving}
                  className="admin-cancel-button"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="admin-save-button"
                >
                  {saving
                    ? "Saving..."
                    : editingProduct
                      ? "Update Product"
                      : "Save Product"}
                </button>

              </div>

            </form>

          </div>

        </div>
      )}

    </div>
  );
}
