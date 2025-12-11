# Stripe Payment Setup Guide

## Quick Start (10 minutes)

### Step 1: Create Stripe Account (2 min)

1. Go to **https://dashboard.stripe.com/register**
2. Sign up with your email
3. Complete account setup (you can use test mode initially)

### Step 2: Get Your API Keys (1 min)

1. Go to **https://dashboard.stripe.com/test/apikeys**
2. You'll see two keys:
   - **Publishable key** (starts with `pk_test_...`) - Safe to use in frontend
   - **Secret key** (starts with `sk_test_...`) - Keep this private!

### Step 3: Add Keys to .env File (1 min)

Open your `.env` file and add these lines at the bottom:

```env
# Stripe Configuration
REACT_APP_STRIPE_PUBLISHABLE_KEY=pk_test_your_key_here
```

⚠️ **IMPORTANT**: 
- Only add the **publishable key** to `.env` 
- Never commit your secret key to git!
- The secret key will be used in a backend function (we'll set that up next)

### Step 4: Enable Payment Methods (2 min)

1. In Stripe Dashboard, go to **Settings** → **Payment methods**
2. Enable:
   - ✅ Card payments (Visa, Mastercard, etc.)
   - ✅ Apple Pay
   - ✅ Google Pay
   - ✅ Link (Stripe's one-click checkout)

### Step 5: Configure Business Info (optional, 2 min)

1. Go to **Settings** → **Business settings**
2. Add your business name: "OneUp Sportz"
3. Set currency: **USD**
4. Add support email

### Step 6: Test Mode vs Live Mode

🧪 **Test Mode** (what we'll use first):
- Uses test API keys (pk_test_ and sk_test_)
- Free to test unlimited times
- Use test card: `4242 4242 4242 4242`
- Any future expiry date and any CVC

🚀 **Live Mode** (for production):
- Requires business verification
- Uses live API keys (pk_live_ and sk_live_)
- Real money transactions
- Stripe takes 2.9% + $0.30 per transaction

## What We're Building

### Payment Flow:
1. **User books equipment** → Selects mountain, dates, bikes
2. **Calculate total** → Base price + gear + season pass discounts
3. **Stripe Checkout** → Secure hosted payment page
4. **Process payment** → Charge card, create booking
5. **Track commissions** → Record referral earnings in Firebase
6. **Send confirmation** → Email receipt (optional)

### Pricing Structure:
- **Base rental**: $50/bike/day
- **Helmet**: $10/day
- **Boots**: $15/day
- **Season pass discount**: 20% off rentals
- **Partner commission**: 15% of booking
- **Employee commission**: 10% of booking

## Security Best Practices

✅ **DO**:
- Use Stripe Checkout (hosted payment page)
- Store publishable key in frontend
- Validate payments on backend
- Use webhooks for payment confirmation
- Enable SCA (Strong Customer Authentication)

❌ **DON'T**:
- Store credit card numbers
- Handle card data directly
- Commit secret keys to git
- Trust client-side payment confirmation alone

## Next Steps

Once you add your Stripe publishable key to `.env`:

1. Restart your dev server: `npm start`
2. I'll integrate Stripe Checkout into your booking flow
3. We'll add commission tracking to Firebase
4. Test payments with Stripe's test cards

## Testing Cards

When in test mode, use these cards:

| Card Number | Scenario |
|------------|----------|
| 4242 4242 4242 4242 | Success |
| 4000 0000 0000 9995 | Declined |
| 4000 0025 0000 3155 | Requires authentication (3D Secure) |

Use any future expiry date and any 3-digit CVC.

## Helpful Links

- Stripe Dashboard: https://dashboard.stripe.com
- Test API Keys: https://dashboard.stripe.com/test/apikeys
- Stripe Docs: https://stripe.com/docs
- Stripe Checkout: https://stripe.com/docs/payments/checkout

---

Ready? Add your publishable key to `.env` and let me know!
