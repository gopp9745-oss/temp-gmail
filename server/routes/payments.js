const express = require('express');
const Stripe = require('stripe');
const router = express.Router();
const { verifyToken } = require('../middleware/auth');

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

// Create checkout session for premium subscription
router.post('/create-checkout-session', verifyToken, async (req, res) => {
  try {
    const { priceId } = req.body;

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [
        {
          price: priceId || 'price_xxx', // Replace with actual Stripe price ID
          quantity: 1,
        },
      ],
      mode: 'subscription',
      success_url: `${process.env.CLIENT_URL}/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.CLIENT_URL}/cancel`,
      metadata: {
        userId: req.user.id.toString(),
        userEmail: req.user.email
      }
    });

    res.json({ url: session.url });
  } catch (error) {
    console.error('Checkout session error:', error);
    res.status(500).json({ error: 'Failed to create checkout session' });
  }
});

// Webhook handler for Stripe events
router.post('/webhook', express.raw({type:'application/json'}), async (req, res) => {
  const sig = req.headers['stripe-signature'];
  let event;

  try {
    event = stripe.webhooks.constructEvent(
      req.body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET
    );
  } catch (err) {
    console.error('Webhook signature verification failed:', err);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  const db = req.app.get('db');

  // Handle the event
  switch (event.type) {
    case 'checkout.session.completed':
      const session = event.data.object;
      const userId = session.metadata.userId;

      // Update user to premium
      await db.query(
        'UPDATE users SET role = $1 WHERE id = $2',
        ['premium', parseInt(userId)]
      );

      // Record payment
      await db.query(
        `INSERT INTO payments (user_id, amount, currency, status, stripe_payment_id)
         VALUES ($1, $2, $3, $4, $5)`,
        [parseInt(userId), session.amount_total, session.currency, 'completed', session.id]
      );

      console.log(`User ${userId} upgraded to premium`);
      break;

    case 'payment_intent.succeeded':
      const paymentIntent = event.data.object;
      console.log('PaymentIntent was successful!', paymentIntent.id);
      break;

    case 'payment_intent.payment_failed':
      const failedPayment = event.data.object;
      console.log('Payment failed:', failedPayment.id);
      
      // Update payment record
      await db.query(
        "UPDATE payments SET status = 'failed' WHERE stripe_payment_id = $1",
        [failedPayment.id]
      );
      break;

    default:
      console.log(`Unhandled event type ${event.type}`);
  }

  res.json({ received: true });
});

// Get user's payment history
router.get('/history', verifyToken, async (req, res) => {
  try {
    const db = req.app.get('db');
    const result = await db.query(
      'SELECT * FROM payments WHERE user_id = $1 ORDER BY created_at DESC',
      [req.user.id]
    );

    res.json({ payments: result.rows });
  } catch (error) {
    console.error('Payment history error:', error);
    res.status(500).json({ error: 'Failed to get payment history' });
  }
});

// Check premium status
router.get('/status', verifyToken, async (req, res) => {
  res.json({
    isPremium: req.user.role === 'premium',
    role: req.user.role
  });
});

module.exports = router;
