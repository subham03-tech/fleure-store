
import {
  collection,
  addDoc,
  getDocs,
  doc,
  updateDoc,
  deleteDoc,
  serverTimestamp,
  getDoc,
  setDoc
} from "firebase/firestore";

import { db } from "./firebase";

const productsCollection = collection(db, "products");

// GET ALL PRODUCTS
export async function getProducts() {
  const snapshot = await getDocs(productsCollection);

  return snapshot.docs.map((item) => {
    const data = item.data();

    return {
      id: item.id,
      ...data,
      showOnHome: data.showOnHome ?? false,
      occasions: Array.isArray(data.occasions)
        ? [...new Set(data.occasions)]
        : [],
      images: Array.isArray(data.images)
        ? data.images
        : data.image
          ? [data.image]
          : []
    };
  });
}

// PREPARE PRODUCT DATA
function prepareProductData(productData) {
  // CLEAN PRODUCT IMAGES
  const images = [
    productData.image,
    ...(Array.isArray(productData.images) ? productData.images : [])
  ]
    .filter(Boolean)
    .map((url) => String(url).trim())
    .filter(Boolean);

  const uniqueImages = [...new Set(images)];

  // CLEAN OCCASIONS
  const occasions = Array.isArray(productData.occasions)
    ? [
        ...new Set(
          productData.occasions
            .filter(Boolean)
            .map((occasion) => String(occasion).trim())
            .filter(Boolean)
        )
      ]
    : [];

  // PREPARED PRODUCT
  return {
    name: String(productData.name || "").trim(),

    category: productData.category || "Roses",

    flowerType: productData.flowerType || "",

    description: String(productData.description || "").trim(),

    price: Number(productData.price),

    oldPrice: productData.oldPrice
      ? Number(productData.oldPrice)
      : null,

    colors: Array.isArray(productData.colors)
      ? productData.colors
      : [],

    sizes: Array.isArray(productData.sizes)
      ? productData.sizes
      : [],

    image: uniqueImages[0] || "",

    images: uniqueImages,

    inStock: productData.inStock ?? true,

    showOnHome: productData.showOnHome ?? false,

    // ADMIN-SELECTED OCCASIONS
    occasions
  };
}

// ADD PRODUCT
export async function addProduct(productData) {
  const product = {
    ...prepareProductData(productData),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp()
  };

  const result = await addDoc(productsCollection, product);

  return {
    id: result.id,
    ...product
  };
}

// UPDATE PRODUCT
export async function updateProduct(id, productData) {
  const updatedData = {
    ...prepareProductData(productData),
    updatedAt: serverTimestamp()
  };

  await updateDoc(doc(db, "products", id), updatedData);

  return {
    id,
    ...updatedData
  };
}

// DELETE PRODUCT
export async function deleteProduct(id) {
  await deleteDoc(doc(db, "products", id));
}

// ONE-TIME DEMO PRODUCT MIGRATION
export async function seedDemoProducts(defaultProducts) {
  const migrationRef = doc(db, "settings", "demoProductsSeed");

  const migrationSnapshot = await getDoc(migrationRef);

  // STOP IF MIGRATION WAS ALREADY COMPLETED
  if (migrationSnapshot.exists()) {
    return;
  }

  const existingProducts = await getDocs(productsCollection);

  // ADD DEFAULT PRODUCTS ONLY IF STORE IS EMPTY
  if (existingProducts.empty) {
    for (const product of defaultProducts) {
      const productData = { ...product };

      delete productData.id;

      await addDoc(productsCollection, {
        ...prepareProductData(productData),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
    }
  }

  // SAVE MIGRATION STATUS
  await setDoc(migrationRef, {
    completed: true,
    completedAt: serverTimestamp()
  });
}
