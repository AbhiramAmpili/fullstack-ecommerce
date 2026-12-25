
import axios from 'axios';
import { useState } from 'react';
import { Link } from 'react-router';
import { formatMoney } from '../utils/money';
import './CartDrawer.css';

export function CartDrawer({ cart, loadCart, isOpen, closeCart }) {

  const [error, setError] = useState('');
  const [updating, setUpdating] = useState(false);

  // Update product quantity
  const updateQuantity = async (productId, quantity) => {

    if (quantity < 1) return;

    setUpdating(true);
    setError('');

    try {
      await axios.put(`/api/cart-items/${productId}`, {
        quantity: quantity
      });

      await loadCart();

    } catch (error) {
      setError('Unable to update quantity.');

    } finally {
      setUpdating(false);
    }
  };

  // Remove product from cart
  const removeProduct = async (productId) => {

    setUpdating(true);
    setError('');

    try {
      await axios.delete(`/api/cart-items/${productId}`);

      await loadCart();

    } catch (error) {
      setError('Unable to remove product.');

    } finally {
      setUpdating(false);
    }
  };

  // Calculate total quantity and subtotal
  let totalQuantity = 0;
  let subtotal = 0;

  cart.forEach((item) => {
    totalQuantity += item.quantity;

    if (item.product) {
      subtotal += item.product.priceCents * item.quantity;
    }
  });

  return (
    <>
      {/* Dark background */}
      {isOpen && (
        <div
          className="cart-overlay"
          onClick={closeCart}
        />
      )}

      {/* Shopping cart drawer */}
      <aside
        className={`cart-drawer ${isOpen ? 'open' : ''}`}
        aria-label="Shopping cart"
        inert={!isOpen}
      >

        <div className="drawer-header">
          <div>
            <h2>Your Cart</h2>
            <p>{totalQuantity} items</p>
          </div>

          <button
            className="drawer-close"
            onClick={closeCart}
            aria-label="Close cart"
          >
            ×
          </button>
        </div>

        {error && (
          <p className="drawer-error">{error}</p>
        )}

        <div className="drawer-products">

          {/* Empty cart */}
          {cart.length === 0 && (
            <div className="drawer-empty">
              <span>🛒</span>
              <h3>Your cart is empty</h3>
              <p>Add something you love!</p>

              <button onClick={closeCart}>
                Continue Shopping
              </button>
            </div>
          )}

          {/* Display cart products */}
          {cart.map((item) => (

            item.product && (

              <div
                className="drawer-product"
                key={item.productId}
              >

                <img
                  src={item.product.image}
                  alt={item.product.name}
                  className="drawer-product-image"
                />

                <div className="drawer-product-info">

                  <h4>{item.product.name}</h4>

                  <p className="drawer-price">
                    {formatMoney(item.product.priceCents)}
                  </p>

                  <div className="drawer-quantity">

                    <button
                      disabled={updating || item.quantity <= 1}
                      onClick={() =>
                        updateQuantity(
                          item.productId,
                          item.quantity - 1
                        )
                      }
                    >
                      −
                    </button>

                    <span>{item.quantity}</span>

                    <button
                      disabled={updating}
                      onClick={() =>
                        updateQuantity(
                          item.productId,
                          item.quantity + 1
                        )
                      }
                    >
                      +
                    </button>

                  </div>

                  <p className="drawer-item-total">
                    Total: {formatMoney(
                      item.product.priceCents * item.quantity
                    )}
                  </p>

                  <button
                    className="drawer-remove"
                    disabled={updating}
                    onClick={() =>
                      removeProduct(item.productId)
                    }
                  >
                    Remove
                  </button>

                </div>
              </div>
            )
          ))}

        </div>

        {/* Cart summary */}
        {cart.length > 0 && (
          <div className="drawer-summary">

            <div className="drawer-summary-row">
              <span>Total Items</span>
              <span>{totalQuantity}</span>
            </div>

            <div className="drawer-summary-row drawer-total">
              <strong>Subtotal</strong>
              <strong>{formatMoney(subtotal)}</strong>
            </div>

            <p className="drawer-note">
              Shipping and taxes calculated at checkout.
            </p>

            <Link
              to="/checkout"
              className="drawer-checkout"
              onClick={closeCart}
            >
              Proceed to Checkout →
            </Link>

            <button
              className="drawer-continue"
              onClick={closeCart}
            >
              Continue Shopping
            </button>

          </div>
        )}

      </aside>
    </>
  );
}
