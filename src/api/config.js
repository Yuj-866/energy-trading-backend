const isProd = import.meta.env.MODE === "production";

const LOCAL_URL = "http://localhost:3000";
const PROD_URL = "https://<your-railway-app-name>.up.railway.app"; // 🔗 replace with your backend Railway URL

export const API_BASE_URL = isProd ? PROD_URL : LOCAL_URL;

export async function apiFetch(endpoint, options = {}) {
  const res = await fetch(`${API_BASE_URL}${endpoint}`, {
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
    ...options,
  });
  return res.json();
}
