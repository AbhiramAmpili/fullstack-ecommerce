
import { Product } from "../models/Product.js";

const API_URL = "https://fakestoreapi.com/products";

export async function syncFakeStoreProducts() {
  try {
    const response = await fetch(API_URL, {
      signal: AbortSignal.timeout(15000)
    });

    if (!response.ok) {
      throw new Error(`API error: ${response.status}`);
    }

    const products = await response.json();

    if (!Array.isArray(products) || !products.length) {
      throw new Error("Invalid product data");
    }

    for (const item of products) {
      // Stable UUID for existing database relationships
      const productId =
        `f0000000-0000-4000-8000-${String(item.id).padStart(12, "0")}`;

      const product = {
        id: productId,
        name: item.title,
        image: item.image,

        priceCents: Math.round(item.price * 100),

        rating: {
          stars: Math.round(item.rating.rate * 2) / 2,
          count: item.rating.count
        },

        keywords: [
          item.category,
          item.title.replaceAll(",", " "),
          "fakestore"
        ]
      };

      await Product.upsert(product);
    }

    console.log(
      `FakeStoreAPI: ${products.length} products synchronized.`
    );

    return true;

  } catch (error) {
    console.error(
      "FakeStoreAPI synchronization failed:",
      error.message
    );

    return false;
  }
}
