// Vercel Serverless Function: Send Booking Confirmation Email
// Path: /api/send-email.js

// Using SendGrid (you can swap for other providers)
const sgMail = require('@sendgrid/mail');

sgMail.setApiKey(process.env.SENDGRID_API_KEY);

module.exports = async (req, res) => {
  // Enable CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { to, subject, template, data } = req.body;

    if (!to || !template) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    let htmlContent;

    // Generate email HTML based on template
    switch (template) {
      case 'booking-confirmation':
        htmlContent = generateBookingConfirmationEmail(data);
        break;
      case 'payment-receipt':
        htmlContent = generatePaymentReceiptEmail(data);
        break;
      case 'waiver-confirmation':
        htmlContent = generateWaiverConfirmationEmail(data);
        break;
      default:
        return res.status(400).json({ error: 'Invalid template' });
    }

    const msg = {
      to,
      from: process.env.FROM_EMAIL || 'bookings@oneupsportz.com',
      subject: subject || getDefaultSubject(template, data),
      html: htmlContent
    };

    await sgMail.send(msg);

    console.log('✅ Email sent to:', to);

    return res.status(200).json({
      success: true,
      message: 'Email sent successfully'
    });

  } catch (error) {
    console.error('❌ Email error:', error);
    return res.status(500).json({
      error: 'Failed to send email',
      message: error.message
    });
  }
};

// Email template generators
function generateBookingConfirmationEmail(data) {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; }
        .header { background: linear-gradient(135deg, #32e612, #89f573); padding: 40px 20px; text-align: center; }
        .header h1 { color: #000; margin: 0; font-size: 28px; }
        .content { background: #f9f9f9; padding: 30px 20px; }
        .booking-card { background: white; border-radius: 10px; padding: 20px; margin: 20px 0; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
        .detail-row { display: flex; justify-between; padding: 12px 0; border-bottom: 1px solid #eee; }
        .detail-row:last-child { border-bottom: none; }
        .label { color: #666; }
        .value { font-weight: bold; color: #000; }
        .total { font-size: 24px; color: #32e612; font-weight: bold; text-align: right; margin-top: 10px; }
        .button { display: inline-block; background: #32e612; color: #000; padding: 15px 30px; text-decoration: none; border-radius: 25px; font-weight: bold; margin: 20px 0; }
        .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
      </style>
    </head>
    <body>
      <div class="header">
        <h1>🎉 Booking Confirmed!</h1>
        <p style="color: #000; margin: 10px 0;">Your adventure awaits at ${data.mountain}</p>
      </div>
      
      <div class="content">
        <p>Hi ${data.userName}!</p>
        <p>Your booking has been confirmed. Here are your details:</p>
        
        <div class="booking-card">
          <div class="detail-row">
            <span class="label">Booking ID</span>
            <span class="value">${data.bookingId}</span>
          </div>
          <div class="detail-row">
            <span class="label">Location</span>
            <span class="value">${data.mountain}</span>
          </div>
          <div class="detail-row">
            <span class="label">Dates</span>
            <span class="value">${data.dates}</span>
          </div>
          <div class="detail-row">
            <span class="label">Bikes</span>
            <span class="value">${data.bikes} bike${data.bikes > 1 ? 's' : ''}</span>
          </div>
          <div class="total">Total: $${data.amount}</div>
        </div>
        
        <h3>What to Bring:</h3>
        <ul>
          <li>Valid photo ID</li>
          <li>This confirmation email (digital or printed)</li>
          <li>Comfortable riding clothes and closed-toe shoes</li>
          <li>Water bottle and sunscreen</li>
        </ul>
        
        <div style="text-align: center;">
          <a href="https://oneupsportz.com/my-bookings" class="button">View My Booking</a>
        </div>
        
        <p style="margin-top: 30px;">Have questions? Reply to this email or call us at (555) 123-4567</p>
      </div>
      
      <div class="footer">
        <p><strong>OneUp Sportz</strong> | Premium Snow Bike Rentals</p>
        <p>Please arrive 15 minutes before your scheduled time for check-in.</p>
      </div>
    </body>
    </html>
  `;
}

function generatePaymentReceiptEmail(data) {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; }
        .receipt { border: 2px solid #32e612; border-radius: 10px; padding: 30px; margin: 20px 0; }
        .amount { font-size: 48px; font-weight: bold; color: #32e612; text-align: center; margin: 20px 0; }
      </style>
    </head>
    <body>
      <h2>Payment Receipt</h2>
      <div class="receipt">
        <p><strong>Payment ID:</strong> ${data.paymentId}</p>
        <p><strong>Date:</strong> ${new Date(data.timestamp).toLocaleDateString()}</p>
        <div class="amount">$${data.amount}</div>
        <p style="text-align: center; margin-top: 20px;">Thank you for your payment!</p>
      </div>
    </body>
    </html>
  `;
}

function generateWaiverConfirmationEmail(data) {
  return `
    <!DOCTYPE html>
    <html>
    <body style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
      <h2>✅ Waiver Signed Successfully</h2>
      <p>Hi ${data.name},</p>
      <p>Your liability waiver has been successfully signed and recorded.</p>
      <p><strong>Signed on:</strong> ${new Date(data.date).toLocaleDateString()}</p>
      <p>You're all set to ride! See you at the mountain.</p>
    </body>
    </html>
  `;
}

function getDefaultSubject(template, data) {
  switch (template) {
    case 'booking-confirmation':
      return `Booking Confirmed - ${data.mountain}`;
    case 'payment-receipt':
      return 'Payment Receipt - OneUp Sportz';
    case 'waiver-confirmation':
      return 'Waiver Signed - OneUp Sportz';
    default:
      return 'OneUp Sportz Notification';
  }
}
