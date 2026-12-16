
import {
  collection,
  getDocs,
  doc,
  updateDoc,
  serverTimestamp
} from "firebase/firestore";

import { db } from "./firebase";

const ordersCollection = collection(db, "orders");

// GET ALL ORDERS
export async function getOrders() {
  const snapshot = await getDocs(ordersCollection);

  const orders = snapshot.docs.map((item) => ({
    id: item.id,
    ...item.data()
  }));

  orders.sort((a, b) => {
    const dateA = a.createdAt?.toMillis?.() || 0;
    const dateB = b.createdAt?.toMillis?.() || 0;
    return dateB - dateA;
  });

  return orders;
}

// UPDATE ORDER
export async function updateOrder(id, updatedData) {
  await updateDoc(doc(db, "orders", id), {
    ...updatedData,
    updatedAt: serverTimestamp()
  });
}
