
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

  return snapshot.docs.map((item) => ({
    id: item.id,
    ...item.data()
  }));
}

// ADD PRODUCT
export async function addProduct(productData) {
  const product = {
    name: productData.name,
    category: productData.category,
    flowerType: productData.flowerType,
    description: productData.description,
    price: Number(productData.price),
    oldPrice: productData.oldPrice
      ? Number(productData.oldPrice)
      : null,
    colors: productData.colors || [],
    sizes: productData.sizes || [],
    image: productData.image || "",
    inStock: productData.inStock,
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
    name: productData.name,
    category: productData.category,
    flowerType: productData.flowerType,
    description: productData.description,
    price: Number(productData.price),
    oldPrice: productData.oldPrice
      ? Number(productData.oldPrice)
      : null,
    colors: productData.colors || [],
    sizes: productData.sizes || [],
    image: productData.image || "",
    inStock: productData.inStock,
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

  if (migrationSnapshot.exists()) {
    return;
  }

  const existingProducts = await getDocs(productsCollection);

  if (existingProducts.empty) {
    for (const product of defaultProducts) {
      const productData = { ...product };

      delete productData.id;

      await addDoc(productsCollection, {
        ...productData,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
    }
  }

  await setDoc(migrationRef, {
    completed: true,
    completedAt: serverTimestamp()
  });
}
