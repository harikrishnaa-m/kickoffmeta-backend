//import dotenv file
require("dotenv").config();
const Stripe = require("stripe");
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

//for competition
exports.createCheckoutSession = async (req, res) => {
  const { amount, format } = req.body;

  if (!amount) {
    return res.status(400).json({ error: "Amount is required" });
  }

  try {
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      line_items: [
        {
          price_data: {
            currency: "inr",
            product_data: {
              name: `Competition Fee - ${format || "Tournament"}`,
            },
            unit_amount: amount, // amount in paise
          },
          quantity: 1,
        },
      ],
      mode: "payment",
      success_url: "http://localhost:5173/paymentsuccess",
      cancel_url: "http://localhost:5173/paymenterror",
    });

    res.json({ id: session.id });
  } catch (error) {
    console.error("Stripe Error:", error);
    res.status(500).json({ error: "Failed to create Stripe session" });
  }
};

//for registration
exports.createCheckoutSession1 = async (req, res) => {
  const { amount, title } = req.body;

  if (!amount) {
    return res.status(400).json({ error: "Amount is required" });
  }

  try {
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      line_items: [
        {
          price_data: {
            currency: "inr",
            product_data: {
              name: `Registration Fee - ${title || "Tournament"}`,
            },
            unit_amount: amount, // amount in paise
          },
          quantity: 1,
        },
      ],
      mode: "payment",
      success_url: "http://localhost:5173/paymentsuccess",
      cancel_url: "http://localhost:5173/paymenterror",
    });

    res.json({ id: session.id });
  } catch (error) {
    console.error("Stripe Error:", error);
    res.status(500).json({ error: "Failed to create Stripe session" });
  }
};
