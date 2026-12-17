
import "./FlowersPage.css";
import { useMemo, useState, useEffect } from "react";
import {
  Search,
  Heart,
  ShoppingBag,
  SlidersHorizontal,
  ArrowUpDown,
  Flower2,
  X,
  ChevronDown
} from "lucide-react";

const flowerCategories = [
  "All Flowers",
  "Roses",
  "Lilies",
  "Orchids",
  "Tulips",
  "Sunflowers",
  "Gerberas",
  "Carnations",
  "Mixed Bouquets"
];

const flowerColors = [
  "All",
  "Pink",
  "Red",
  "White",
  "Purple",
  "Yellow",
  "Orange"
];

// PRODUCT IMAGE SLIDESHOW
function ProductHoverSlideshow({ product, onSelectProduct }) {
  const [isHovered, setIsHovered] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);

  const images = useMemo(() => {
    const allImages = [
      ...(Array.isArray(product.images) ? product.images : []),
      product.image
    ];

    return [
      ...new Set(
        allImages
          .filter(
            (url) => typeof url === "string" && url.trim() !== ""
          )
          .map((url) => url.trim())
      )
    ];
  }, [product.images, product.image]);

  useEffect(() => {
    if (!isHovered || images.length < 2) return;

    const slideshow = setInterval(() => {
      setCurrentIndex((previous) => (previous + 1) % images.length);
    }, 1500);

    return () => clearInterval(slideshow);
  }, [isHovered, images.length]);

  const handleMouseLeave = () => {
    setIsHovered(false);
    setCurrentIndex(0);
  };

  if (images.length === 0) {
    return (
      <div className="flowers-no-image">
        <Flower2 size={42} />
        <span>No image available</span>
      </div>
    );
  }

  return (
    <img
      src={images[currentIndex % images.length] || images[0]}
      alt={product.name}
      className="flowers-product-slide-image"
      loading="lazy"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={handleMouseLeave}
      onClick={() => onSelectProduct(product)}
      style={{ cursor: "pointer" }}
      onError={(event) => {
        event.currentTarget.onerror = null;
        event.currentTarget.style.visibility = "hidden";
      }}
    />
  );
}

// MAIN FLOWERS PAGE
export default function FlowersPage({
  products = [],
  productsLoading,
  productError,
  addToCart,
  toggleWishlist,
  wishlist = [],
  onSelectProduct
}) {
  const [selectedCategory, setSelectedCategory] = useState("All Flowers");
  const [selectedColor, setSelectedColor] = useState("All");
  const [maxPrice, setMaxPrice] = useState(10000);
  const [sortBy, setSortBy] = useState("featured");
  const [search, setSearch] = useState("");

  // MOBILE FILTER DROPDOWN
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);

  // FILTER AND SORT PRODUCTS
  const filteredProducts = useMemo(() => {
    let result = products.filter((product) => {
      const matchesCategory =
        selectedCategory === "All Flowers" ||
        product.category === selectedCategory;

      const matchesColor =
        selectedColor === "All" ||
        (product.colors || []).includes(selectedColor);

      const matchesPrice =
        Number(product.price || 0) <= maxPrice;

      const searchText = search.toLowerCase();

      const matchesSearch =
        (product.name || "").toLowerCase().includes(searchText) ||
        (product.category || "").toLowerCase().includes(searchText) ||
        (product.flowerType || "").toLowerCase().includes(searchText);

      return (
        matchesCategory &&
        matchesColor &&
        matchesPrice &&
        matchesSearch
      );
    });

    if (sortBy === "low") {
      result.sort((a, b) => Number(a.price) - Number(b.price));
    } else if (sortBy === "high") {
      result.sort((a, b) => Number(b.price) - Number(a.price));
    } else if (sortBy === "name") {
      result.sort((a, b) =>
        (a.name || "").localeCompare(b.name || "")
      );
    }

    return result;
  }, [
    products,
    selectedCategory,
    selectedColor,
    maxPrice,
    sortBy,
    search
  ]);

  // RESET ALL FILTERS
  const resetFilters = () => {
    setSelectedCategory("All Flowers");
    setSelectedColor("All");
    setMaxPrice(10000);
    setSearch("");
    setSortBy("featured");
  };

  // OPEN PRODUCT DETAILS
  const openProductDetails = (product) => {
    if (typeof onSelectProduct === "function") {
      onSelectProduct(product);
      window.scrollTo({
        top: 0,
        behavior: "smooth"
      });
    }
  };

  return (
    <main className="flowers-page">

      {/* PAGE HEADING */}
      <section className="flowers-page-heading">
        <span className="eyebrow">THE FLEURÉ COLLECTION</span>

        <h1>
          Flowers for every <em>feeling.</em>
        </h1>

        <p>
          Discover beautiful blooms, thoughtfully arranged for every moment.
        </p>
      </section>

      {/* CATEGORY STRIP */}
      <section className="flowers-category-strip">
        <h2>Shop by Category</h2>

        <div className="flowers-category-list">
          {flowerCategories.map((name) => (
            <button
              key={name}
              className={selectedCategory === name ? "selected" : ""}
              onClick={() => setSelectedCategory(name)}
            >
              <Flower2 size={17} />
              {name}
            </button>
          ))}
        </div>
      </section>

      {/* SHOP LAYOUT */}
      <section className="flowers-shop-layout">

        {/* MOBILE FILTER DROPDOWN BUTTON */}
        <button
          className="flowers-mobile-filter-toggle"
          onClick={() =>
            setIsMobileFilterOpen((previous) => !previous)
          }
          aria-expanded={isMobileFilterOpen}
          aria-controls="flowers-filter-sidebar"
        >
          <span>
            <SlidersHorizontal size={19} />
            Filters
          </span>

          <ChevronDown
            size={20}
            className={isMobileFilterOpen ? "filter-chevron-open" : ""}
          />
        </button>

        {/* FILTER SIDEBAR */}
        <aside
          id="flowers-filter-sidebar"
          className={`flowers-filter-sidebar ${
            isMobileFilterOpen ? "mobile-filter-open" : ""
          }`}
        >

          <div className="flowers-filter-title">
            <h2>Filter</h2>
            <SlidersHorizontal size={19} />
          </div>

          {/* CATEGORY FILTER */}
          <div className="flowers-filter-group">
            <h3>Flower Type</h3>

            {flowerCategories.map((name) => (
              <label key={name}>
                <input
                  type="radio"
                  name="flowerCategory"
                  checked={selectedCategory === name}
                  onChange={() => setSelectedCategory(name)}
                />

                {name}
              </label>
            ))}
          </div>

          {/* COLOR FILTER */}
          <div className="flowers-filter-group">
            <h3>Color</h3>

            <select
              value={selectedColor}
              onChange={(event) => setSelectedColor(event.target.value)}
            >
              {flowerColors.map((color) => (
                <option key={color} value={color}>
                  {color}
                </option>
              ))}
            </select>
          </div>

          {/* PRICE FILTER */}
          <div className="flowers-filter-group">
            <h3>Maximum Price</h3>

            <input
              type="range"
              min="500"
              max="10000"
              step="100"
              value={maxPrice}
              onChange={(event) =>
                setMaxPrice(Number(event.target.value))
              }
            />

            <p>
              Up to ₹{maxPrice.toLocaleString("en-IN")}
            </p>
          </div>

          <button
            className="flowers-reset-button"
            onClick={resetFilters}
          >
            Reset Filters
          </button>

        </aside>

        {/* PRODUCTS AREA */}
        <div className="flowers-products-area">

          {/* PRODUCTS HEADING */}
          <div className="flowers-products-heading">

            <div>
              <span className="eyebrow">MADE WITH LOVE</span>

              <h2>{selectedCategory}</h2>

              <p>
                {filteredProducts.length} flowers available
              </p>
            </div>

            {/* SORTING */}
            <div className="flowers-sort">
              <ArrowUpDown size={17} />

              <select
                value={sortBy}
                onChange={(event) => setSortBy(event.target.value)}
              >
                <option value="featured">Featured</option>
                <option value="low">Price: Low to High</option>
                <option value="high">Price: High to Low</option>
                <option value="name">Name</option>
              </select>
            </div>

          </div>

          {/* SEARCH */}
          <div className="flowers-search">
            <Search size={19} />

            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search flowers..."
            />

            {search && (
              <button onClick={() => setSearch("")}>
                <X size={17} />
              </button>
            )}
          </div>

          {/* LOADING / ERROR / EMPTY / PRODUCTS */}
          {productsLoading ? (
            <p className="flowers-message">
              Loading flowers...
            </p>
          ) : productError ? (
            <p className="flowers-message">
              {productError}
            </p>
          ) : filteredProducts.length === 0 ? (
            <p className="flowers-message">
              No flowers found. Try changing your filters.
            </p>
          ) : (

            <div className="flowers-product-grid">

              {filteredProducts.map((product) => (

                <article
                  className="flowers-product-card"
                  key={product.id}
                >

                  {/* PRODUCT IMAGE */}
                  <div className="flowers-product-image">

                    <ProductHoverSlideshow
                      product={product}
                      onSelectProduct={openProductDetails}
                    />

                    {/* WISHLIST */}
                    <button
                      className="flowers-wishlist"
                      onClick={() => toggleWishlist(product.id)}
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

                  </div>

                  {/* PRODUCT DETAILS */}
                  <div className="flowers-product-details">

                    <span>{product.category}</span>

                    <h3
                      onClick={() => openProductDetails(product)}
                      style={{ cursor: "pointer" }}
                    >
                      {product.name}
                    </h3>

                    {/* PRICE */}
                    <div className="flowers-product-price">

                      <strong>
                        ₹{Number(product.price || 0).toLocaleString("en-IN")}
                      </strong>

                      {product.oldPrice && (
                        <del>
                          ₹{Number(product.oldPrice).toLocaleString("en-IN")}
                        </del>
                      )}

                    </div>
                    
                    {/* ADD TO CART */}
                    <button
                      className="flowers-add-cart"
                      onClick={() => addToCart(product)}
                      disabled={!product.inStock}
                    >
                      <ShoppingBag size={17} />

                      {product.inStock
                        ? "Add to Cart"
                        : "Out of Stock"}
                    </button>

                  </div>

                </article>

              ))}

            </div>
          )}

        </div>

      </section>

    </main>
  );
}
