
import { Product } from '../models/Product.js';
import { readFile } from 'node:fs/promises';

const API_URL = 'https://fakestoreapi.com/products';

// Load products from the live API or backup file
async function loadProducts() {
  try {
    const response = await fetch(API_URL, {
      signal: AbortSignal.timeout(15000)
    });

    if (!response.ok) {
      throw new Error(`API error: ${response.status}`);
    }

    const products = await response.json();

    if (!Array.isArray(products) || !products.length) {
      throw new Error('Invalid product data');
    }

    console.log('Using live FakeStoreAPI products.');

    return products;

  } catch (error) {
    console.warn('FakeStoreAPI unavailable:', error.message);
    console.log('Loading backup products...');

    const backupFile = new URL(
      '../defaultData/fakeStoreProducts.json',
      import.meta.url
    );

    const data = await readFile(backupFile, 'utf8');
    const products = JSON.parse(data.replace(/^\uFEFF/, ''));

    if (!Array.isArray(products) || !products.length) {
      throw new Error('Invalid backup product data');
    }

    return products;
  }
}

// Synchronize products with the database
export async function syncFakeStoreProducts() {
  try {
    const products = await loadProducts();

    for (const item of products) {
      const productId =
        `f0000000-0000-4000-8000-${String(item.id).padStart(12, '0')}`;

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
          item.title.replaceAll(',', ' '),
          'fakestore'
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
      'Product synchronization failed:',
      error.message
    );

    return false;
  }
}
