import axios from 'axios';
import { useState, useRef } from 'react';
import { useNavigate } from 'react-router';
import { formatMoney } from '../../utils/money';

export function PaymentSummary({ paymentSummary, loadCart }) {
  const navigate = useNavigate();
  const dialogRef = useRef(null);

  const [loading, setLoading] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState(false);
  const [error, setError] = useState('');

  // Open checkout confirmation
  const openConfirmation = () => {
    setError('');
    dialogRef.current.showModal();
  };

  // Close checkout confirmation
  const closeConfirmation = () => {
    dialogRef.current.close();
  };

  // Create a new order
  const createOrder = async () => {
    if (loading || orderSuccess) return;

    try {
      setLoading(true);
      setError('');

      await axios.post('/api/orders');

      setOrderSuccess(true);

      // Refresh the shopping cart
      try {
        await loadCart();
      } catch {
        setError('Order placed. Please refresh to update your cart.');
      }

    } catch (error) {
      console.error(error);
      setError('Unable to confirm the order. Check your orders before retrying.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="payment-summary">

      <div className="payment-summary-title">
        Payment Summary
      </div>

      {paymentSummary && (
        <>
          <div className="payment-summary-row">
            <div>Items ({paymentSummary.totalItems}):</div>
            <div className="payment-summary-money">
              {formatMoney(paymentSummary.productCostCents)}
            </div>
          </div>

          <div className="payment-summary-row">
            <div>Shipping &amp; handling:</div>
            <div className="payment-summary-money">
              {formatMoney(paymentSummary.shippingCostCents)}
            </div>
          </div>

          <div className="payment-summary-row subtotal-row">
            <div>Total before tax:</div>
            <div className="payment-summary-money">
              {formatMoney(paymentSummary.totalCostBeforeTaxCents)}
            </div>
          </div>

          <div className="payment-summary-row">
            <div>Estimated tax (10%):</div>
            <div className="payment-summary-money">
              {formatMoney(paymentSummary.taxCents)}
            </div>
          </div>

          <div className="payment-summary-row total-row">
            <div>Order total:</div>
            <div className="payment-summary-money">
              {formatMoney(paymentSummary.totalCostCents)}
            </div>
          </div>

          <button
            className="place-order-button button-primary"
            onClick={openConfirmation}
            disabled={paymentSummary.totalItems === 0 || orderSuccess}
          >
            Place your order
          </button>

          <p className="demo-payment-note">
            Secure demo checkout. No real payment required.
          </p>
        </>
      )}

      {/* Checkout confirmation modal */}

      <dialog
        ref={dialogRef}
        className="order-confirmation-modal"
        aria-labelledby="confirmation-title"
        onCancel={(event) => {
          if (loading || orderSuccess) {
            event.preventDefault();
          }
        }}
      >
        {orderSuccess ? (
          <>
            <div className="order-success-icon">✓</div>

            <h2 id="confirmation-title">
              Order Placed Successfully!
            </h2>

            <p>
              Thank you for shopping with us.
              Your order has been confirmed.
            </p>

            {error && (
              <p className="checkout-error">{error}</p>
            )}

            <button
              className="confirm-order-btn"
              onClick={() => navigate('/orders')}
            >
              View My Orders
            </button>
          </>
        ) : (
          <>
            <div className="order-confirm-icon">🛒</div>

            <h2 id="confirmation-title">
              Confirm Your Order
            </h2>

            <p>
              Are you ready to place your order?
            </p>

            <div className="confirmation-total">
              <span>Total Amount</span>

              <strong>
                {formatMoney(paymentSummary?.totalCostCents || 0)}
              </strong>
            </div>

            <p className="demo-payment-note">
              This is a simulated purchase.
            </p>

            {error && (
              <p className="checkout-error">{error}</p>
            )}

            <button
              className="confirm-order-btn"
              onClick={createOrder}
              disabled={loading || !paymentSummary?.totalItems}
            >
              {loading ? 'Placing Order...' : 'Confirm Order'}
            </button>

            <button
              className="cancel-order-btn"
              onClick={closeConfirmation}
              disabled={loading}
            >
              Cancel
            </button>
          </>
        )}
      </dialog>

    </div>
  );
}