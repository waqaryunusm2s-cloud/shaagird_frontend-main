import React, { useState } from "react";
import { loadStripe } from "@stripe/stripe-js";

function StripePayment({ data }) {
  const makePayment = async () => {
    const stripe = await loadStripe(process.env.REACT_APP_PUBLISHABLE_KEY);
    const body = data;
    const headers = {
      "Content-Type": "application/json",
    };

    const response = await fetch(
      `${process.env.REACT_APP_LOCAL_API_URL}/payment/create-checkout-session`,
      {
        method: "POST",
        headers: headers,
        body: JSON.stringify(body),
      }
    );

    const session = await response.json();
    const result = stripe.redirectToCheckout({
      sessionId: session.id,
    });

    if (result.error) {
      console.log(result.error);
    }
  };
  let totalAmt = data.for_months * data.amount;
  return (
    <>
      <div className="mb-3">
        <span className="text-muted">Total Sponsoring Amount:</span>{" "}
        <b>₹{totalAmt ? totalAmt : data.amount}</b>
      </div>
      <button
        className="btn btn-primary"
        style={{ width: 230 }}
        onClick={makePayment}
      >
        Go To Checkout
      </button>
    </>
  );
}
export default StripePayment;
