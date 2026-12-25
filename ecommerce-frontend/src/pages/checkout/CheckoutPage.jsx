import axios from 'axios';
import { useState, useEffect } from 'react';
import { OrderSummary } from './OrderSummary';
import { PaymentSummary } from './PaymentSummary';
import './checkout-header.css';
import './CheckoutPage.css';

export function CheckoutPage({ cart, loadCart }) {

  const [deliveryOptions, setDeliveryOptions] = useState([]);
  const [paymentSummary, setPaymentSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Calculate total cart quantity
  const totalItems = cart.reduce((total, item) => {
    return total + item.quantity;
  }, 0);

  // Fetch delivery options and payment calculations
  useEffect(() => {

    let active = true;

    const fetchCheckoutData = async () => {

      try {
        setLoading(true);
        setError('');

        const deliveryResponse = await axios.get(
          '/api/delivery-options?expand=estimatedDeliveryTime'
        );

        const paymentResponse = await axios.get(
          '/api/payment-summary'
        );

        if (active) {
          setDeliveryOptions(deliveryResponse.data);
          setPaymentSummary(paymentResponse.data);
        }

      } catch (error) {
        console.error(error);

        if (active) {
          setError('Unable to load checkout details.');
        }

      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    fetchCheckoutData();

    return () => {
      active = false;
    };

  }, [cart]);

  return (
    <>
      <title>Checkout</title>

      <div className="checkout-header">
        <div className="header-content">

          <div className="checkout-header-left-section">
            <a href="/">
              <img
                className="logo"
                src="/images/logo.png"
                alt="Store logo"
              />

              <img
                className="mobile-logo"
                src="/images/mobile-logo.png"
                alt="Store logo"
              />
            </a>
          </div>

          <div className="checkout-header-middle-section">
            Checkout (
              <a className="return-to-home-link" href="/">
                {totalItems} items
              </a>
            )
          </div>

          <div className="checkout-header-right-section">
            <img
              src="/images/icons/checkout-lock-icon.png"
              alt="Checkout"
            />
          </div>

        </div>
      </div>

      <div className="checkout-page">

        <div className="page-title">
          Review your order
        </div>

        {error && (
          <div className="checkout-error">
            {error}

            <button onClick={() => window.location.reload()}>
              Try Again
            </button>
          </div>
        )}

        {loading && (
          <p className="checkout-loading">
            Loading checkout details...
          </p>
        )}

        {!loading && !error && cart.length === 0 && (
          <div className="empty-checkout">
            <h2>Your cart is empty</h2>

            <p>Add some products before checking out.</p>

            <a href="/">Continue Shopping</a>
          </div>
        )}

        <div className="checkout-grid">

          <OrderSummary
            cart={cart}
            deliveryOptions={deliveryOptions}
            loadCart={loadCart}
          />

          <PaymentSummary
            paymentSummary={
              loading || error ? null : paymentSummary
            }
            loadCart={loadCart}
          />

        </div>
      </div>
    </>
  );
}