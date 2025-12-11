/**
 * Email Service
 * Handles sending booking confirmations and receipts
 * 
 * PRODUCTION NOTE: This requires a backend API endpoint
 * Options:
 * 1. Firebase Functions (recommended)
 * 2. Vercel Serverless Functions
 * 3. Custom Node.js backend
 */

/**
 * Send booking confirmation email
 */
export async function sendBookingConfirmation(bookingData) {
  try {
    // In production, this would call your backend API
    // const response = await fetch('/api/send-booking-confirmation', {
    //   method: 'POST',
    //   headers: { 'Content-Type': 'application/json' },
    //   body: JSON.stringify(bookingData)
    // });
    // return await response.json();
    
    // For now, log to console (development mode)
    console.log('📧 Booking Confirmation Email:', {
      to: bookingData.userEmail,
      subject: `Booking Confirmed - ${bookingData.mountain}`,
      bookingId: bookingData.id,
      dates: bookingData.dates,
      total: bookingData.amountPaid
    });
    
    return {
      success: true,
      message: 'Email sent successfully'
    };
  } catch (error) {
    console.error('❌ Failed to send email:', error);
    return {
      success: false,
      error: error.message
    };
  }
}

/**
 * Send payment receipt email
 */
export async function sendPaymentReceipt(paymentData) {
  try {
    console.log('📧 Payment Receipt Email:', {
      to: paymentData.email,
      subject: 'Payment Receipt - OneUp Sportz',
      amount: paymentData.amount,
      paymentId: paymentData.paymentId
    });
    
    return {
      success: true,
      message: 'Receipt sent successfully'
    };
  } catch (error) {
    console.error('❌ Failed to send receipt:', error);
    return {
      success: false,
      error: error.message
    };
  }
}

/**
 * Send waiver confirmation email
 */
export async function sendWaiverConfirmation(waiverData) {
  try {
    console.log('📧 Waiver Confirmation Email:', {
      to: waiverData.email,
      subject: 'Waiver Signed - OneUp Sportz',
      signerName: waiverData.name,
      date: waiverData.date
    });
    
    return {
      success: true,
      message: 'Confirmation sent successfully'
    };
  } catch (error) {
    console.error('❌ Failed to send waiver confirmation:', error);
    return {
      success: false,
      error: error.message
    };
  }
}

/**
 * Generate email templates
 */
export const EmailTemplates = {
  /**
   * Booking confirmation email template
   */
  bookingConfirmation: (booking) => `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #32e612, #89f573); padding: 30px; text-align: center; border-radius: 10px; }
        .header h1 { color: black; margin: 0; }
        .content { background: #f9f9f9; padding: 30px; margin-top: 20px; border-radius: 10px; }
        .booking-details { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; }
        .detail-row { display: flex; justify-between; padding: 10px 0; border-bottom: 1px solid #eee; }
        .total { font-size: 24px; font-weight: bold; color: #32e612; }
        .footer { text-align: center; margin-top: 30px; color: #666; font-size: 12px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>🎉 Booking Confirmed!</h1>
          <p style="color: black; margin: 10px 0 0 0;">Get ready to ride at ${booking.mountain}</p>
        </div>
        
        <div class="content">
          <h2>Hi ${booking.userName}!</h2>
          <p>Your booking has been confirmed. Here are your details:</p>
          
          <div class="booking-details">
            <div class="detail-row">
              <span>Booking ID:</span>
              <strong>${booking.id}</strong>
            </div>
            <div class="detail-row">
              <span>Location:</span>
              <strong>${booking.mountain}</strong>
            </div>
            <div class="detail-row">
              <span>Dates:</span>
              <strong>${booking.dates.join(', ')}</strong>
            </div>
            <div class="detail-row">
              <span>Bikes:</span>
              <strong>${booking.bikes}</strong>
            </div>
            <div class="detail-row">
              <span>Total Paid:</span>
              <span class="total">$${booking.amountPaid}</span>
            </div>
          </div>
          
          <h3>What to Bring:</h3>
          <ul>
            <li>Valid ID</li>
            <li>This confirmation email</li>
            <li>Comfortable riding clothes</li>
            <li>Water bottle</li>
          </ul>
          
          <h3>Check-In Information:</h3>
          <p>Please arrive 15 minutes before your scheduled time at our ${booking.mountain} location.</p>
          
          <p style="margin-top: 30px;">Questions? Reply to this email or call us at (555) 123-4567</p>
        </div>
        
        <div class="footer">
          <p>OneUp Sportz | Snow Bike Rentals</p>
          <p>This is an automated confirmation. Please do not reply to this email.</p>
        </div>
      </div>
    </body>
    </html>
  `,

  /**
   * Payment receipt email template
   */
  paymentReceipt: (payment) => `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #32e612; padding: 20px; text-align: center; }
        .receipt { background: white; padding: 30px; margin: 20px 0; border: 2px solid #32e612; }
        .amount { font-size: 36px; font-weight: bold; color: #32e612; text-align: center; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Payment Receipt</h1>
        </div>
        <div class="receipt">
          <p>Payment ID: ${payment.paymentId}</p>
          <p>Date: ${new Date(payment.timestamp).toLocaleDateString()}</p>
          <div class="amount">$${payment.amount}</div>
          <p style="text-align: center; margin-top: 20px;">Thank you for your payment!</p>
        </div>
      </div>
    </body>
    </html>
  `
};
