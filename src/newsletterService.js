
const API_URL = import.meta.env.VITE_API_URL;

export async function subscribeToNewsletter(email) {
  const normalizedEmail = email.trim().toLowerCase();

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
    throw new Error("Please enter a valid email address.");
  }

  if (!API_URL) {
    throw new Error("Backend API URL is not configured.");
  }

  const response = await fetch(
    `${API_URL}/api/newsletter/subscribe`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        email: normalizedEmail
      })
    }
  );

  const result = await response.json();

  if (!response.ok) {
    throw new Error(
      result.message || "Unable to subscribe. Please try again."
    );
  }

  return true;
}
