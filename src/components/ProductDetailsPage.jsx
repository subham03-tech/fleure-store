
import {  useMemo, useState } from "react";
import {
  ShoppingBag,
  Heart,
  MapPin,
  ChevronRight,
  Gift,
  ShieldCheck,
  Truck
} from "lucide-react";

import "./ProductDetailsPage.css";

export default function ProductDetailsPage({
  product,
  addToCart,
  toggleWishlist,
  wishlist = [],
  deliveryLocation,
  onChooseLocation,
  onBack,
  onOpenCart
}) {
  const images = useMemo(() => {
    const allImages = [
      ...(Array.isArray(product.images) ? product.images : []),
      product.image
    ];

    return [...new Set(
      allImages
        .filter((url) => typeof url === "string" && url.trim())
        .map((url) => url.trim())
    )];
  }, [product.images, product.image]);

  const [activeImage, setActiveImage] = useState(0);

  const isWishlisted = wishlist.includes(product.id);

  function handleAddToCart() {
    if (!product.inStock) return;
    addToCart(product);
    onOpenCart();
  }

  function handleBuyNow() {
    if (!product.inStock) return;
    addToCart(product);
    onOpenCart();
  }

  return (
    <main className="product-details-page">

      <div className="product-breadcrumb">
        <button onClick={onBack}>Home</button>
        <ChevronRight size={15} />
        <button onClick={onBack}>Flowers</button>
        <ChevronRight size={15} />
        <span>{product.name}</span>
      </div>

      <section className="product-details-layout">

        <div className="product-gallery">

          <div className="product-thumbnail-list">
            {images.map((image, index) => (
              <button
                key={`${image}-${index}`}
                className={activeImage === index ? "active" : ""}
                onClick={() => setActiveImage(index)}
                aria-label={`View product image ${index + 1}`}
              >
                <img src={image} alt={`${product.name} ${index + 1}`} />
              </button>
            ))}
          </div>

          <div className="product-main-image">

            {images.length > 0 ? (
              <img
                src={images[activeImage] || images[0]}
                alt={product.name}
              />
            ) : (
              <div className="product-image-placeholder">
                No image available
              </div>
            )}

            <button
              className={`product-detail-wishlist ${isWishlisted ? "liked" : ""}`}
              onClick={() => toggleWishlist(product.id)}
              aria-label="Toggle wishlist"
            >
              <Heart
                size={21}
                fill={isWishlisted ? "currentColor" : "none"}
              />
            </button>

          </div>
        </div>

        <div className="product-information">

          <span className="eyebrow">
            {product.category || "FLEURÉ COLLECTION"}
          </span>

          <h1>{product.name}</h1>

          <p className="product-description">
            {product.description ||
              "A thoughtfully arranged floral creation, made with love."}
          </p>

          <div className="product-detail-price">
            <strong>
              ₹{Number(product.price || 0).toLocaleString("en-IN")}
            </strong>

            {product.oldPrice && (
              <del>
                ₹{Number(product.oldPrice).toLocaleString("en-IN")}
              </del>
            )}
          </div>

          <div className="product-detail-divider" />

          <h3>Choose Delivery Preference</h3>

          <div className="product-delivery-label">
            <MapPin size={18} />
            <span>Delivery Location</span>
          </div>

          <button
            className="product-delivery-button"
            onClick={onChooseLocation}
          >
            <span>
              {deliveryLocation
                ? `${deliveryLocation.area} - ${deliveryLocation.pincode}`
                : "Enter pincode, locality, etc."}
            </span>
            <ChevronRight size={18} />
          </button>

          <div className="product-detail-divider" />

          <h3>Special FLEURÉ Benefits</h3>

          <div className="product-benefits-list">

            <div>
              <Gift size={21} />
              <span>
                <strong>Complimentary greeting card</strong>
                <small>With every flower order</small>
              </span>
            </div>

            <div>
              <Truck size={21} />
              <span>
                <strong>Fresh flower delivery</strong>
                <small>Carefully prepared for delivery</small>
              </span>
            </div>

            <div>
              <ShieldCheck size={21} />
              <span>
                <strong>Secure shopping</strong>
                <small>Shop with confidence</small>
              </span>
            </div>

          </div>

          <div className="product-detail-actions">

            <button
              className="product-detail-add"
              onClick={handleAddToCart}
              disabled={!product.inStock}
            >
              <ShoppingBag size={19} />
              {product.inStock ? "Add to Cart" : "Out of Stock"}
            </button>

            <button
              className="product-detail-buy"
              disabled={!product.inStock}
              onClick={handleBuyNow}
            >
              Buy Now
            </button>

          </div>

          <p className="product-stock-message">
            {product.inStock
              ? "This product is available."
              : "This product is currently unavailable."}
          </p>

        </div>
      </section>
    </main>
  );
}
