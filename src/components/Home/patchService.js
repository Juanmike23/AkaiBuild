import axios from "axios";

export async function getLatestPatch() {
  try {
    // Use Netlify Function URL
    const res = await axios.get("/.netlify/functions/mlbb-patch");
    return res.data.patch;
  } catch (err) {
    console.error("Failed to get latest patch:", err);
    throw err;
  }
}