
import { useMemo, useState, useEffect } from "react";
import {
  Search, Heart, ShoppingBag, SlidersHorizontal,
  ArrowUpDown, Flower2, X
} from "lucide-react";

const flowerCategories = [
  "All Flowers", "Roses", "Lilies", "Orchids",
  "Tulips", "Sunflowers", "Gerberas",
  "Carnations", "Mixed Bouquets"
];

const flowerColors = [
  "All", "Pink", "Red", "White", "Purple", "Yellow", "Orange"
];

// Individual product image slideshow
function ProductHoverSlideshow({ product }) {
  const [isHovered, setIsHovered] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);

  // Supports multiple images and the existing single image field
  const images = [
    ...(Array.isArray(product.images) ? product.images : []),
    product.image
  ].filter((image, index, array) =>
    typeof image === "string" &&
    image.trim() !== "" &&
    array.indexOf(image) === index
  );

  useEffect(() => {
    if (!isHovered || images.length < 2) return;

    const slideshow = setInterval(() => {
      setCurrentIndex((previous) =>
        (previous + 1) % images.length
      );
    }, 1200);

    return () => clearInterval(slideshow);
  }, [isHovered, images.length]);

  const handleMouseLeave = () => {
    setIsHovered(false);
    setCurrentIndex(0);
  };

  return (
    <img
      src={images[currentIndex] || ""}
      alt={product.name}
      className="flowers-product-slide-image"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={handleMouseLeave}
      onError={(e) => {
        e.currentTarget.style.visibility = "hidden";
      }}
    />
  );
}

export default function FlowersPage({
  products,
  productsLoading,
  productError,
  addToCart,
  toggleWishlist,
  wishlist,
  setQuickViewProduct
}) {
  const [selectedCategory, setSelectedCategory] = useState("All Flowers");
  const [selectedColor, setSelectedColor] = useState("All");
  const [maxPrice, setMaxPrice] = useState(10000);
  const [sortBy, setSortBy] = useState("featured");
  const [search, setSearch] = useState("");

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

      const matchesSearch =
        (product.name || "").toLowerCase().includes(search.toLowerCase()) ||
        (product.category || "").toLowerCase().includes(search.toLowerCase());

      return matchesCategory && matchesColor &&
        matchesPrice && matchesSearch;
    });

    if (sortBy === "low") {
      result.sort((a, b) => Number(a.price) - Number(b.price));
    } else if (sortBy === "high") {
      result.sort((a, b) => Number(b.price) - Number(a.price));
    } else if (sortBy === "name") {
      result.sort((a, b) => a.name.localeCompare(b.name));
    }

    return result;
  }, [products, selectedCategory, selectedColor, maxPrice, sortBy, search]);

  return (
    <main className="flowers-page">

      <section className="flowers-page-heading">
        <span className="eyebrow">THE FLEURÉ COLLECTION</span>
        <h1>Flowers for every <em>feeling.</em></h1>
        <p>Discover beautiful blooms, thoughtfully arranged for every moment.</p>
      </section>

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

      <section className="flowers-shop-layout">

        <aside className="flowers-filter-sidebar">
          <div className="flowers-filter-title">
            <h2>Filter</h2>
            <SlidersHorizontal size={19} />
          </div>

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

          <div className="flowers-filter-group">
            <h3>Color</h3>

            <select
              value={selectedColor}
              onChange={(e) => setSelectedColor(e.target.value)}
            >
              {flowerColors.map((color) => (
                <option key={color} value={color}>{color}</option>
              ))}
            </select>
          </div>

          <div className="flowers-filter-group">
            <h3>Maximum Price</h3>

            <input
              type="range"
              min="500"
              max="10000"
              step="100"
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
            />

            <p>Up to ₹{maxPrice.toLocaleString("en-IN")}</p>
          </div>

          <button
            className="flowers-reset-button"
            onClick={() => {
              setSelectedCategory("All Flowers");
              setSelectedColor("All");
              setMaxPrice(10000);
              setSearch("");
              setSortBy("featured");
            }}
          >
            Reset Filters
          </button>
        </aside>

        <div className="flowers-products-area">

          <div className="flowers-products-heading">
            <div>
              <span className="eyebrow">MADE WITH LOVE</span>
              <h2>{selectedCategory}</h2>
              <p>{filteredProducts.length} flowers available</p>
            </div>

            <div className="flowers-sort">
              <ArrowUpDown size={17} />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option value="featured">Featured</option>
                <option value="low">Price: Low to High</option>
                <option value="high">Price: High to Low</option>
                <option value="name">Name</option>
              </select>
            </div>
          </div>

          <div className="flowers-search">
            <Search size={19} />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search flowers..."
            />
            {search && (
              <button onClick={() => setSearch("")}>
                <X size={17} />
              </button>
            )}
          </div>

          {productsLoading ? (
            <p className="flowers-message">Loading flowers...</p>
          ) : productError ? (
            <p className="flowers-message">{productError}</p>
          ) : filteredProducts.length === 0 ? (
            <p className="flowers-message">
              No flowers found. Try changing your filters.
            </p>
          ) : (
            <div className="flowers-product-grid">
              {filteredProducts.map((product) => (
                <article className="flowers-product-card" key={product.id}>
                  <div className="flowers-product-image">

                    <ProductHoverSlideshow product={product} />

                    <button
                      className="flowers-wishlist"
                      onClick={() => toggleWishlist(product.id)}
                      aria-label="Toggle wishlist"
                    >
                      <Heart
                        size={19}
                        fill={wishlist.includes(product.id) ? "currentColor" : "none"}
                      />
                    </button>

                    <button
                      className="flowers-quick-view"
                      onClick={() => setQuickViewProduct(product)}
                    >
                      Quick View
                    </button>
                  </div>

                  <div className="flowers-product-details">
                    <span>{product.category}</span>
                    <h3>{product.name}</h3>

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

                    <button
                      className="flowers-add-cart"
                      onClick={() => addToCart(product)}
                      disabled={!product.inStock}
                    >
                      <ShoppingBag size={17} />
                      {product.inStock ? "Add to Cart" : "Out of Stock"}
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
