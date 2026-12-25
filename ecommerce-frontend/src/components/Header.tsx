
import { useState, useEffect } from 'react';
import { Link } from 'react-router';
import { CartDrawer } from './CartDrawer';
import './header.css';

type HeaderProps = {
  cart: {
    productId: string;
    quantity: number;
    deliveryOptionId: string;
  }[];

  searchQuery?: string;
  onSearchChange?: (value: string) => void;
  loadCart?: () => Promise<void>;
};

export function Header({
  cart,
  searchQuery,
  onSearchChange,
  loadCart
}: HeaderProps) {

  // Control the shopping cart drawer
  const [isCartOpen, setIsCartOpen] = useState(false);

  const openCart = () => {
    setIsCartOpen(true);
  };

  const closeCart = () => {
    setIsCartOpen(false);
  };

  // Close cart when Escape is pressed
  useEffect(() => {

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsCartOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };

  }, []);

  // Calculate total cart quantity
  let totalQuantity = 0;

  cart.forEach((item) => {
    totalQuantity += item.quantity;
  });

  return (
    <>
      <div className="header">

        <div className="left-section">

          <Link to="/" className="header-link">

            <img
              className="logo"
              src="/images/logo-white.png"
              alt="Store logo"
            />

            <img
              className="mobile-logo"
              src="/images/mobile-logo-white.png"
              alt="Store logo"
            />

          </Link>

        </div>

        <div className="middle-section">

          <input
            className="search-bar"
            type="text"
            placeholder="Search products..."
            value={searchQuery}
            aria-label="Search products"
            onChange={(event) =>
              onSearchChange?.(event.target.value)
            }
          />

          <button
            className="search-button"
            type="button"
            aria-label="Search"
            onClick={() =>
              onSearchChange?.(searchQuery || '')
            }
          >
            <img
              className="search-icon"
              src="/images/icons/search-icon.png"
              alt=""
            />
          </button>

        </div>

        <div className="right-section">

          <Link
            className="orders-link header-link"
            to="/orders"
          >
            <span className="orders-text">Orders</span>
          </Link>

          {loadCart ? (

            <button
              className="cart-link header-link cart-toggle"
              onClick={openCart}
              aria-label="Open shopping cart"
              aria-expanded={isCartOpen}
            >
              <img
                className="cart-icon"
                src="/images/icons/cart-icon.png"
                alt=""
              />

              <div className="cart-quantity">
                {totalQuantity}
              </div>

              <div className="cart-text">Cart</div>
            </button>

          ) : (

            <Link
              className="cart-link header-link"
              to="/checkout"
            >
              <img
                className="cart-icon"
                src="/images/icons/cart-icon.png"
                alt="Cart"
              />

              <div className="cart-quantity">
                {totalQuantity}
              </div>

              <div className="cart-text">Cart</div>
            </Link>

          )}

        </div>

      </div>

      {loadCart && (
        <CartDrawer
          cart={cart}
          loadCart={loadCart}
          isOpen={isCartOpen}
          closeCart={closeCart}
        />
      )}

    </>
  );
}
