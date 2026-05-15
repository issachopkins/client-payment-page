/**
 * Vercel Serverless Function
 * File location: /api/create-checkout-session.js
 * 
 * This is the "backend" where you control the price.
 * To change the price for a new client:
 *   1. Edit the `unit_amount` below (in cents)
 *   2. Deploy to Vercel (takes ~10-30 seconds)
 *   3. Send the same payment page link to the new client
 */

const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

module.exports = async (req, res) => {
    // Only allow POST requests
    if (req.method !== 'POST') {
        res.setHeader('Allow', 'POST');
        return res.status(405).json({ error: 'Method Not Allowed' });
    }

    try {
        // ============================================
        // CHANGE THE PRICE HERE (in cents)
        // $1500 = 150000 cents
        // ============================================
        const amountInCents = 150000;           // ← EDIT THIS VALUE FOR NEW CLIENTS
        const currency = 'usd';

        // Optional: You can make amount dynamic via request body if you want more flexibility later
        // const { amount } = req.body;
        // if (amount) amountInCents = amount;

        const session = await stripe.checkout.sessions.create({
            payment_method_types: ['card'],
            mode: 'payment',
            
            line_items: [
                {
                    price_data: {
                        currency: currency,
                        product_data: {
                            name: 'Custom Development Project',
                            description: 'Full project delivery including design, development, testing, assets, and 30-day support as per our agreement.',
                            // You can add images here if you have a product image URL
                            // images: ['https://yourdomain.com/project-image.jpg'],
                        },
                        unit_amount: amountInCents,
                    },
                    quantity: 1,
                },
            ],

            // Where to send the customer after successful payment
            success_url: 'https://YOUR-DOMAIN.com/thank-you.html?session_id={CHECKOUT_SESSION_ID}',
            
            // Where to send them if they cancel
            cancel_url: 'https://YOUR-DOMAIN.com/simple-stripe-payment-page.html',

            // Optional but recommended metadata for your records
            metadata: {
                project_type: 'custom_development',
                invoice_id: 'PRJ-2026-001',
                // Add client name or project ID here when sending to specific clients
            },

            // Optional: Pre-fill customer email if you know it
            // customer_email: 'client@example.com',

            // Optional: Allow promotion codes
            allow_promotion_codes: false,

            // Optional: Billing address collection
            billing_address_collection: 'auto',
        });

        // Return the Stripe Checkout URL to the frontend
        res.status(200).json({ 
            url: session.url,
            sessionId: session.id 
        });

    } catch (error) {
        console.error('Stripe Checkout Error:', error);
        
        res.status(500).json({ 
            error: 'Unable to create checkout session',
            message: error.message 
        });
    }
};
