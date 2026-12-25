
import axios from 'axios';
import { useEffect, useState } from 'react';
import { Header } from '../../components/Header';
import { ProductsGrid } from './ProductsGrid';
import './HomePage.css';

const categories = [
  { label: 'All Products', value: 'all' },
  { label: 'Electronics', value: 'electronics' },
  { label: 'Jewelry', value: 'jewelery' },
  { label: 'Clothing', value: 'clothing' },
  { label: "Men's Clothing", value: "men's clothing" },
  { label: "Women's Clothing", value: "women's clothing" }
];

export function HomePage({ cart, loadCart }) {

  const [products, setProducts] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {

    const controller = new AbortController();

    const getHomeData = async () => {
      setLoading(true);
      setError('');

      try {
        const response = await axios.get(
          '/api/products',
          { signal: controller.signal }
        );

        if (!Array.isArray(response.data)) {
          throw new Error('Invalid product data');
        }

        setProducts(response.data);

      } catch (error) {

        if (!controller.signal.aborted) {
          console.error(error);
          setError('Unable to load products. Please try again.');
        }

      } finally {

        if (!controller.signal.aborted) {
          setLoading(false);
        }

      }
    };

    getHomeData();

    return () => controller.abort();

  }, [retryCount]);

  // Search and category filtering

  const filteredProducts = products.filter((product) => {

    const query = searchQuery.trim().toLowerCase();

    const productName =
      (product.name || '').toLowerCase();

    const productCategory =
      (product.category || '').toLowerCase();

    const keywords =
      (product.keywords || []).join(' ').toLowerCase();

    const matchesSearch =
      productName.includes(query) ||
      productCategory.includes(query) ||
      keywords.includes(query);

    let matchesCategory = false;

    if (activeCategory === 'all') {
      matchesCategory = true;

    } else if (activeCategory === 'clothing') {
      matchesCategory =
        productCategory.includes('clothing');

    } else {
      matchesCategory =
        productCategory === activeCategory;
    }

    return matchesSearch && matchesCategory;
  });

  const resetFilters = () => {
    setSearchQuery('');
    setActiveCategory('all');
  };

  return (
    <>
      <title>Ecommerce Project</title>

      <Header
  cart={cart}
  loadCart={loadCart}
  searchQuery={searchQuery}
  onSearchChange={setSearchQuery}
/>

      <div className="home-page">

        {/* CATEGORY FILTERS */}

        <section className="catalog-toolbar">

          <div className="catalog-heading">
            <h1>Explore Products</h1>
            <p>Discover something you'll love.</p>
          </div>

          <div className="category-filters">

            {categories.map((category) => (

              <button
                type="button"
                key={category.value}
                className={`category-button ${
                  activeCategory === category.value
                    ? 'active'
                    : ''
                }`}
                aria-pressed={
                  activeCategory === category.value
                }
                onClick={() =>
                  setActiveCategory(category.value)
                }
              >
                {category.label}
              </button>

            ))}

          </div>

          {!loading && !error && (
            <div className="catalog-results">

              <span aria-live="polite">
                Showing {filteredProducts.length} of{' '}
                {products.length} products
              </span>

              {(searchQuery || activeCategory !== 'all') && (
                <button
                  className="clear-filters"
                  onClick={resetFilters}
                >
                  Clear filters
                </button>
              )}

            </div>
          )}

        </section>

        {/* LOADING STATE */}

        {loading && (
          <div className="catalog-message">
            <div className="catalog-spinner" />
            <h2>Loading products...</h2>
          </div>
        )}

        {/* ERROR STATE */}

        {!loading && error && (
          <div className="catalog-message">
            <h2>Something went wrong</h2>
            <p>{error}</p>

            <button
              onClick={() =>
                setRetryCount((count) => count + 1)
              }
            >
              Try Again
            </button>
          </div>
        )}

        {/* NO RESULTS */}

        {!loading &&
          !error &&
          filteredProducts.length === 0 && (

          <div className="catalog-message">
            <div className="empty-search-icon">🔍</div>

            <h2>No products found</h2>

            <p>
              Try a different search or category.
            </p>

            <button onClick={resetFilters}>
              View All Products
            </button>
          </div>

        )}

        {/* PRODUCT GRID */}

        {!loading &&
          !error &&
          filteredProducts.length > 0 && (

          <ProductsGrid
            products={filteredProducts}
            loadCart={loadCart}
          />

        )}

      </div>
    </>
  );
}
