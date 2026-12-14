
import { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Flower2,
  Heart,
  ShoppingBag
} from "lucide-react";

import "./OccasionPage.css";

const occasionList = [
  {
    name: "Birthday",
    description: "Make their special day even brighter.",
    image: "https://images.unsplash.com/photo-1490750967868-88aa4486c946?w=700"
  },
  {
    name: "Anniversary",
    description: "Celebrate love with beautiful blooms.",
    image: "https://images.unsplash.com/photo-1518895949257-7621c3c786d7?w=700"
  },
  {
    name: "Love & Romance",
    description: "Say what words sometimes cannot.",
    image: "https://images.unsplash.com/photo-1520763185298-1b434c91910f?w=700"
  },
  {
    name: "Wedding",
    description: "Flowers for the beginning of forever.",
    image: "https://images.unsplash.com/photo-1523438885200-e635ba2c371e?w=700"
  },
  {
    name: "Congratulations",
    description: "Celebrate every beautiful achievement.",
    image: "https://images.unsplash.com/photo-1525310072745-f49212b5ac6d?w=700"
  },
  {
    name: "Mother's Day",
    description: "A thoughtful gesture for someone special.",
    image: "https://images.unsplash.com/photo-1494972308805-463bc619d34e?w=700"
  },
  {
    name: "Thank You",
    description: "Express gratitude with fresh flowers.",
    image: "https://images.unsplash.com/photo-1490750967868-88aa4486c946?w=700"
  },
  {
    name: "Get Well Soon",
    description: "Send a little sunshine and positivity.",
    image: "https://images.unsplash.com/photo-1490750967868-88aa4486c946?w=700"
  },
  {
    name: "Sympathy",
    description: "Thoughtful flowers for moments of remembrance.",
    image: "https://images.unsplash.com/photo-1508610048659-a06b669e3321?w=700"
  }
];

export default function Occasion({
  products = [],
  productsLoading = false,
  productError = "",
  addToCart,
  toggleWishlist,
  wishlist = [],
  onSelectProduct,
  initialOccasion = "",
  onBack
}) {
  const [selectedOccasion, setSelectedOccasion] = useState(
    initialOccasion || ""
  );

  const availableOccasions = occasionList.filter((occasion) =>
    products.some((product) =>
      (product.occasions || []).includes(occasion.name)
    )
  );

  const occasionProducts = selectedOccasion
    ? products.filter((product) =>
        (product.occasions || []).includes(selectedOccasion)
      )
    : [];

  function selectOccasion(name) {
    setSelectedOccasion(name);

    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  }

  function goBack() {
    if (onBack) {
      onBack();
    } else {
      setSelectedOccasion("");
      window.scrollTo({
        top: 0,
        behavior: "smooth"
      });
    }
  }

  return (
    <main className="occasion-page">

      {onBack && (
        <button
          type="button"
          className="occasion-back-button"
          onClick={onBack}
        >
          <ArrowLeft size={17} />
          Back to Home
        </button>
      )}

      <section className="occasion-hero">
        <div className="occasion-hero-content">
          <span className="occasion-eyebrow">
            <Flower2 size={16} />
            EVERY MOMENT DESERVES FLOWERS
          </span>

          <h1>
            Flowers for life's <em>special moments.</em>
          </h1>

          <p>
            Discover thoughtful floral arrangements for every
            celebration, milestone and meaningful moment.
          </p>
        </div>
      </section>

      <section className="occasion-main">

        {selectedOccasion ? (
          <>
            <button
              className="occasion-back-button"
              onClick={goBack}
            >
              <ArrowLeft size={17} />
              All Occasions
            </button>

            <div className="occasion-section-heading">
              <span className="occasion-eyebrow">
                THE FLEURÉ COLLECTION
              </span>

              <h2>
                Flowers for <em>{selectedOccasion}</em>
              </h2>

              <p>
                Thoughtfully selected blooms for this special occasion.
              </p>
            </div>

            {productsLoading ? (
              <div className="occasion-message">
                Loading beautiful blooms...
              </div>
            ) : productError ? (
              <div className="occasion-message">
                {productError}
              </div>
            ) : occasionProducts.length === 0 ? (
              <div className="occasion-message">
                <Flower2 size={38} />
                <h3>No flowers available yet</h3>
                <p>
                  Our team has not assigned products to this occasion yet.
                  Please check back soon.
                </p>
              </div>
            ) : (
              <div className="occasion-product-grid">
                {occasionProducts.map((product) => (
                  <article
                    className="occasion-product-card"
                    key={product.id}
                  >
                    <div
                      className="occasion-product-image"
                      onClick={() => onSelectProduct?.(product)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(event) => {
                        if (event.key === "Enter") {
                          onSelectProduct?.(product);
                        }
                      }}
                    >
                      <img
                        src={
                          product.image ||
                          product.images?.[0] ||
                          "https://images.unsplash.com/photo-1490750967868-88aa4486c946?w=700"
                        }
                        alt={product.name}
                      />

                      {!product.inStock && (
                        <span className="occasion-stock-label">
                          OUT OF STOCK
                        </span>
                      )}

                      <button
                        className={`occasion-wishlist-button ${
                          wishlist.includes(product.id) ? "liked" : ""
                        }`}
                        onClick={(event) => {
                          event.stopPropagation();
                          toggleWishlist?.(product.id);
                        }}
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

                    <div className="occasion-product-info">
                      <span>{product.category}</span>

                      <h3
                        onClick={() => onSelectProduct?.(product)}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(event) => {
                          if (event.key === "Enter") {
                            onSelectProduct?.(product);
                          }
                        }}
                      >
                        {product.name}
                      </h3>

                      <p>{product.description}</p>

                      <div className="occasion-product-bottom">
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
                        className="occasion-add-button"
                        disabled={!product.inStock}
                        onClick={() => addToCart?.(product)}
                      >
                        <ShoppingBag size={16} />
                        {product.inStock ? "Add to Bag" : "Out of Stock"}
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </>
        ) : (
          <>
            <div className="occasion-section-heading">
              <span className="occasion-eyebrow">
                FIND THE PERFECT FLOWERS
              </span>

              <h2>
                Shop by <em>occasion.</em>
              </h2>

              <p>
                Choose a moment and discover the flowers selected for it.
              </p>
            </div>

            {productsLoading ? (
              <div className="occasion-message">
                Loading occasions...
              </div>
            ) : productError ? (
              <div className="occasion-message">
                {productError}
              </div>
            ) : availableOccasions.length === 0 ? (
              <div className="occasion-message">
                <Flower2 size={38} />
                <h3>Our occasions collection is coming soon.</h3>
                <p>
                  Products will appear here when the admin assigns them
                  to occasions.
                </p>
              </div>
            ) : (
              <div className="occasion-category-grid">
                {availableOccasions.map((occasion) => {
                  const count = products.filter((product) =>
                    (product.occasions || []).includes(occasion.name)
                  ).length;

                  const assignedProduct = products.find((product) =>
                    (product.occasions || []).includes(occasion.name)
                  );

                  return (
                    <button
                      className="occasion-category-card"
                      key={occasion.name}
                      onClick={() => selectOccasion(occasion.name)}
                    >
                      <div className="occasion-category-image">
                        <img
                          src={
                            assignedProduct?.image ||
                            assignedProduct?.images?.[0] ||
                            occasion.image
                          }
                          alt={occasion.name}
                        />
                      </div>

                      <div className="occasion-category-info">
                        <span>FIND YOUR FLOWERS</span>
                        <h3>{occasion.name}</h3>
                        <p>{occasion.description}</p>

                        <div>
                          <small>
                            {count} {count === 1 ? "product" : "products"}
                          </small>

                          <ArrowRight size={18} />
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </>
        )}

      </section>
    </main>
  );
}
