
/* global require, process */

const { initializeApp, cert } = require("firebase-admin/app");
const { getAuth } = require("firebase-admin/auth");

const serviceAccount = require("./serviceAccountKey.json");

// Initialize Firebase Admin
initializeApp({
  credential: cert(serviceAccount)
});

async function makeAdmin() {
  try {
    const email = process.argv[2];

    if (!email) {
      throw new Error("Please provide an admin email address.");
    }

    const auth = getAuth();

    // Find registered user
    const user = await auth.getUserByEmail(email);

    // Assign admin permission
    await auth.setCustomUserClaims(user.uid, {
      ...user.customClaims,
      admin: true
    });

    console.log("Admin access successfully assigned!");
    console.log("Admin email:", email);

  } catch (error) {
    console.error("Error:", error.message);
    process.exitCode = 1;
  }
}

makeAdmin();
