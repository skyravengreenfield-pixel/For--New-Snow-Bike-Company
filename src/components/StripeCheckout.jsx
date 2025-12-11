import React, { useState } from 'react';
import { loadStripe } from '@stripe/stripe-js';
import { CreditCard, Lock, CheckCircle } from 'lucide-react';
import { calculateBookingCost, formatPrice } from '../services/payment';

// Initialize Stripe
const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY);

/**
 * Stripe Checkout Component
 * Handles payment processing for bookings and season passes
 */
export default function StripeCheckout({ bookingData, amount, description, metadata, onSuccess, onCancel }) {
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState(null);
  const [paymentComplete, setPaymentComplete] = useState(false);

  // Calculate pricing based on type
  const pricing = bookingData 
    ? calculateBookingCost(bookingData)
    : { total: amount, numDays: 1, numBikes: 0, bikeTotal: amount, gearTotal: 0, discount: 0 };
  
  const isSeasonPass = !bookingData && amount && description;

  /**
   * Handle payment with Stripe test mode
   * In production, this would create a real Checkout session
   */
  const handlePayment = async () => {
    setProcessing(true);
    setError(null);

    try {
      // Simulate payment processing (in test mode)
      // In production, you'd create a Checkout session via backend API
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Simulate successful payment
      setPaymentComplete(true);
      
      // Call success callback with payment details
      setTimeout(() => {
        onSuccess({
          paymentId: 'pi_test_' + Date.now(),
          amount: pricing.total,
          status: 'succeeded',
          timestamp: new Date().toISOString()
        });
      }, 1500);
      
    } catch (err) {
      setError(err.message || 'Payment failed. Please try again.');
      setProcessing(false);
    }
  };

  if (paymentComplete) {
    return (
      <div className="bg-black text-white p-6 rounded-3xl max-w-md mx-auto animate-fade-in">
        <div className="text-center space-y-4">
          <div className="w-20 h-20 bg-green-500/20 rounded-full flex items-center justify-center mx-auto">
            <CheckCircle className="text-green-500" size={40} />
          </div>
          <h2 className="text-2xl font-bold">Payment Successful!</h2>
          <p className="text-zinc-400">Your booking has been confirmed.</p>
          <div className="bg-zinc-900 rounded-2xl p-4 space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-zinc-500">Amount Paid</span>
              <span className="font-bold text-[#39ff14]">{formatPrice(pricing.total)}</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-black text-white p-6 rounded-3xl max-w-md mx-auto">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-[#39ff14] rounded-xl flex items-center justify-center">
            <CreditCard className="text-black" size={24} />
          </div>
          <div>
            <h2 className="text-xl font-bold">Complete Payment</h2>
            <p className="text-sm text-zinc-500">Secure checkout with Stripe</p>
          </div>
        </div>

        {/* Payment Summary */}
        <div className="bg-zinc-900 rounded-2xl p-4 space-y-3">
          <h3 className="font-bold text-sm text-zinc-400 uppercase">
            {isSeasonPass ? 'Season Pass' : 'Booking Summary'}
          </h3>
          
          {isSeasonPass ? (
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-zinc-400">Type</span>
                <span className="font-bold">{description}</span>
              </div>
              
              <div className="flex justify-between text-sm">
                <span className="text-zinc-400">Duration</span>
                <span className="font-bold">1 Season</span>
              </div>
              
              <div className="flex justify-between text-sm">
                <span className="text-zinc-400">Benefits</span>
                <span className="font-bold">1 Free Bike</span>
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-zinc-400">Location</span>
                <span className="font-bold">{bookingData.mountain}</span>
              </div>
              
              <div className="flex justify-between text-sm">
                <span className="text-zinc-400">Duration</span>
                <span className="font-bold">{pricing.numDays} day{pricing.numDays > 1 ? 's' : ''}</span>
              </div>
              
              <div className="flex justify-between text-sm">
                <span className="text-zinc-400">Bikes</span>
                <span className="font-bold">{pricing.numBikes} bike{pricing.numBikes > 1 ? 's' : ''}</span>
              </div>
            </div>
          )}

          <div className="border-t border-zinc-800 pt-3 space-y-2">
            {!isSeasonPass && (
              <>
                <div className="flex justify-between text-sm">
                  <span className="text-zinc-400">Bike Rental</span>
                  <span>{formatPrice(pricing.bikeTotal)}</span>
                </div>
                
                {pricing.gearTotal > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-zinc-400">Equipment</span>
                    <span>{formatPrice(pricing.gearTotal)}</span>
                  </div>
                )}
                
                {pricing.discount > 0 && (
                  <div className="flex justify-between text-sm text-[#39ff14]">
                    <span>Season Pass Discount</span>
                    <span>-{formatPrice(pricing.discount)}</span>
                  </div>
                )}
              </>
            )}
            
            <div className="flex justify-between text-lg font-bold pt-2 border-t border-zinc-800">
              <span>Total</span>
              <span className="text-[#39ff14]">{formatPrice(pricing.total)}</span>
            </div>
          </div>
        </div>

        {/* Test Mode Notice */}
        <div className="bg-blue-500/10 border border-blue-500/30 rounded-xl p-3 text-xs">
          <div className="flex items-start gap-2">
            <Lock className="text-blue-400 flex-shrink-0 mt-0.5" size={14} />
            <div className="text-blue-400">
              <p className="font-bold mb-1">Test Mode Active</p>
              <p>Use test card: <span className="font-mono">4242 4242 4242 4242</span></p>
              <p>Any future date, any CVC</p>
            </div>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-3 text-sm text-red-400">
            {error}
          </div>
        )}

        {/* Action Buttons */}
        <div className="space-y-3">
          <button
            onClick={handlePayment}
            disabled={processing}
            className={`w-full py-4 rounded-full font-bold transition-all flex items-center justify-center gap-2 ${
              processing 
                ? 'bg-zinc-800 text-zinc-500 cursor-not-allowed' 
                : 'bg-gradient-to-r from-[#32e612] to-[#89f573] text-black hover:brightness-110 shadow-[0_0_25px_rgba(57,255,20,0.4)]'
            }`}
          >
            {processing ? (
              <>
                <div className="w-5 h-5 border-2 border-zinc-600 border-t-transparent rounded-full animate-spin" />
                Processing...
              </>
            ) : (
              <>
                <Lock size={18} />
                Pay {formatPrice(pricing.total)}
              </>
            )}
          </button>

          {!processing && (
            <button
              onClick={onCancel}
              className="w-full py-4 rounded-full font-bold bg-transparent text-zinc-400 hover:text-white transition-all"
            >
              Cancel
            </button>
          )}
        </div>

        {/* Security Badge */}
        <div className="flex items-center justify-center gap-2 text-xs text-zinc-500">
          <Lock size={12} />
          <span>Secured by Stripe</span>
        </div>
      </div>
    </div>
  );
}
