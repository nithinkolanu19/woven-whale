// The one place the website hands an order to a payment provider.
//
// FOR THE BACKEND: replace the body of startPayment with the real flow, e.g.
//   1. POST the order to your server, which re-checks prices, stock and the coupon
//      and creates a Razorpay order.
//   2. Open Razorpay Checkout with the id it returns.
//   3. Resolve { ok: true, orderId } once the payment is verified on the server.
// The checkout page clears the bag and shows the thank-you message when ok is true.
//
// `order` looks like:
// { items: [{ slug, name, size, qty, price }], subtotal, discount, coupon, shipping, total, notes }
export async function startPayment(order) {
  void order;
  return { ok: false, notConnected: true };
}
