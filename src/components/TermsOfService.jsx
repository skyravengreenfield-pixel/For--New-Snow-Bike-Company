import React from 'react';
import { ArrowLeft } from 'lucide-react';

export default function TermsOfService({ onBack }) {
  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white px-4 py-8 pb-32">
      <div className="max-w-3xl mx-auto">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-zinc-400 hover:text-white mb-8 transition-colors"
        >
          <ArrowLeft size={20} />
          <span>Back</span>
        </button>

        <h1 className="text-4xl font-black mb-2">
          Terms of <span className="text-[#39ff14]">Service</span>
        </h1>
        <p className="text-zinc-400 text-sm mb-8">Last Updated: December 8, 2025</p>

        <div className="space-y-8 text-zinc-300">
          <section>
            <h2 className="text-2xl font-bold text-white mb-4">1. Acceptance of Terms</h2>
            <p>
              By accessing and using OneUp Sportz ("Service"), you accept and agree to be bound by the 
              terms and conditions of this agreement. If you do not agree to these terms, you may not 
              use the Service.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">2. Description of Service</h2>
            <p className="mb-3">OneUp Sportz provides:</p>
            <ul className="list-disc list-inside ml-4 space-y-2">
              <li>Snow bike rental booking platform</li>
              <li>Equipment rental services at various mountain locations</li>
              <li>Online payment processing</li>
              <li>Season pass memberships</li>
              <li>Event registration and management</li>
              <li>Referral and partnership programs</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">3. User Accounts</h2>
            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-semibold text-[#39ff14] mb-2">Account Registration</h3>
                <ul className="list-disc list-inside ml-4 space-y-1">
                  <li>You must be at least 18 years old to create an account</li>
                  <li>You must provide accurate and complete information</li>
                  <li>You are responsible for maintaining account security</li>
                  <li>You may not share your account credentials</li>
                  <li>One account per person</li>
                </ul>
              </div>
              
              <div>
                <h3 className="text-lg font-semibold text-[#39ff14] mb-2">Account Termination</h3>
                <p>
                  We reserve the right to suspend or terminate accounts that violate these terms, 
                  engage in fraudulent activity, or for any reason at our discretion.
                </p>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">4. Bookings and Reservations</h2>
            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-semibold text-[#39ff14] mb-2">Booking Policy</h3>
                <ul className="list-disc list-inside ml-4 space-y-2">
                  <li>All bookings are subject to availability</li>
                  <li>Prices are displayed in USD and include applicable taxes</li>
                  <li>Payment is required at time of booking</li>
                  <li>Confirmation emails are sent after successful payment</li>
                  <li>You must arrive 15 minutes before your scheduled time</li>
                </ul>
              </div>
              
              <div>
                <h3 className="text-lg font-semibold text-[#39ff14] mb-2">Cancellation Policy</h3>
                <ul className="list-disc list-inside ml-4 space-y-2">
                  <li><strong>More than 48 hours:</strong> Full refund</li>
                  <li><strong>24-48 hours:</strong> 50% refund</li>
                  <li><strong>Less than 24 hours:</strong> No refund</li>
                  <li><strong>No-show:</strong> No refund</li>
                  <li>Weather cancellations: Full credit or refund at our discretion</li>
                </ul>
              </div>
              
              <div>
                <h3 className="text-lg font-semibold text-[#39ff14] mb-2">Modifications</h3>
                <p>
                  Booking modifications are subject to availability and may incur fees. Contact us at 
                  least 24 hours in advance to request changes.
                </p>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">5. Payment Terms</h2>
            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-semibold text-[#39ff14] mb-2">Payment Processing</h3>
                <ul className="list-disc list-inside ml-4 space-y-2">
                  <li>All payments are processed securely through Stripe</li>
                  <li>We accept major credit and debit cards</li>
                  <li>You authorize us to charge your payment method</li>
                  <li>We do not store your full credit card information</li>
                </ul>
              </div>
              
              <div>
                <h3 className="text-lg font-semibold text-[#39ff14] mb-2">Pricing</h3>
                <ul className="list-disc list-inside ml-4 space-y-2">
                  <li>Prices are subject to change without notice</li>
                  <li>Promotional codes may have restrictions and expiration dates</li>
                  <li>Season pass pricing and benefits may be adjusted annually</li>
                  <li>All sales are final unless covered by cancellation policy</li>
                </ul>
              </div>
              
              <div>
                <h3 className="text-lg font-semibold text-[#39ff14] mb-2">Refunds</h3>
                <p>
                  Refunds are processed to the original payment method within 5-10 business days. 
                  Refund eligibility is determined by our cancellation policy and circumstances.
                </p>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">6. Equipment Rental Terms</h2>
            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-semibold text-[#39ff14] mb-2">Equipment Use</h3>
                <ul className="list-disc list-inside ml-4 space-y-2">
                  <li>Equipment must be used responsibly and for intended purposes</li>
                  <li>You are responsible for equipment from pickup to return</li>
                  <li>Inspect equipment before use and report any issues immediately</li>
                  <li>Return equipment in the same condition as received</li>
                  <li>Late returns may incur additional fees</li>
                </ul>
              </div>
              
              <div>
                <h3 className="text-lg font-semibold text-[#39ff14] mb-2">Damage and Loss</h3>
                <ul className="list-disc list-inside ml-4 space-y-2">
                  <li>You are liable for damage or loss of rented equipment</li>
                  <li>Normal wear and tear is acceptable</li>
                  <li>Replacement costs will be charged for lost or stolen equipment</li>
                  <li>Optional damage waiver may be available</li>
                </ul>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">7. Liability and Assumption of Risk</h2>
            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-semibold text-[#39ff14] mb-2">Waiver Requirement</h3>
                <p>
                  All participants must sign a liability waiver before participating in activities. 
                  By using our Service, you acknowledge that mountain sports involve inherent risks.
                </p>
              </div>
              
              <div>
                <h3 className="text-lg font-semibold text-[#39ff14] mb-2">Assumption of Risk</h3>
                <p className="mb-3">You acknowledge and accept the risks associated with:</p>
                <ul className="list-disc list-inside ml-4 space-y-1">
                  <li>Snow biking activities</li>
                  <li>Changing weather and terrain conditions</li>
                  <li>Equipment failure or malfunction</li>
                  <li>Actions of other participants</li>
                  <li>Your own skill level and physical condition</li>
                </ul>
              </div>
              
              <div>
                <h3 className="text-lg font-semibold text-[#39ff14] mb-2">Limitation of Liability</h3>
                <p>
                  TO THE MAXIMUM EXTENT PERMITTED BY LAW, ONEUP SPORTZ SHALL NOT BE LIABLE FOR ANY 
                  INDIRECT, INCIDENTAL, SPECIAL, CONSEQUENTIAL, OR PUNITIVE DAMAGES, INCLUDING BUT NOT 
                  LIMITED TO PERSONAL INJURY, PROPERTY DAMAGE, LOST PROFITS, OR DATA LOSS.
                </p>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">8. Season Pass Terms</h2>
            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-semibold text-[#39ff14] mb-2">Season Pass Benefits</h3>
                <ul className="list-disc list-inside ml-4 space-y-2">
                  <li>Valid for one year from purchase date</li>
                  <li>Includes 1 free bike rental per booking</li>
                  <li>Discounted rates on additional bikes and equipment</li>
                  <li>Non-transferable and non-refundable</li>
                  <li>Subject to blackout dates during peak periods</li>
                </ul>
              </div>
              
              <div>
                <h3 className="text-lg font-semibold text-[#39ff14] mb-2">Pass Conditions</h3>
                <ul className="list-disc list-inside ml-4 space-y-2">
                  <li>Must present valid ID matching season pass</li>
                  <li>Benefits apply only to pass holder</li>
                  <li>Lost or stolen passes may be replaced for a fee</li>
                  <li>Violation of terms may result in pass revocation without refund</li>
                </ul>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">9. Referral Program</h2>
            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-semibold text-[#39ff14] mb-2">Employee Referrals</h3>
                <ul className="list-disc list-inside ml-4 space-y-2">
                  <li>Employees earn 15% commission on referred bookings</li>
                  <li>Must use valid employee referral code</li>
                  <li>Commissions paid according to employee agreement</li>
                </ul>
              </div>
              
              <div>
                <h3 className="text-lg font-semibold text-[#39ff14] mb-2">Partner Program</h3>
                <ul className="list-disc list-inside ml-4 space-y-2">
                  <li>Partners earn 10% commission on referred bookings</li>
                  <li>Subject to partnership agreement terms</li>
                  <li>Commission tracking and payment terms apply</li>
                </ul>
              </div>
              
              <div>
                <h3 className="text-lg font-semibold text-[#39ff14] mb-2">Program Terms</h3>
                <ul className="list-disc list-inside ml-4 space-y-2">
                  <li>Fraudulent referrals will result in program termination</li>
                  <li>We reserve the right to modify or terminate programs</li>
                  <li>Commission rates and terms subject to change</li>
                </ul>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">10. Prohibited Activities</h2>
            <p className="mb-3">You may not:</p>
            <ul className="list-disc list-inside ml-4 space-y-2">
              <li>Use the Service for any illegal purpose</li>
              <li>Interfere with or disrupt the Service</li>
              <li>Attempt to gain unauthorized access to systems</li>
              <li>Impersonate others or provide false information</li>
              <li>Scrape, mine, or harvest data from the Service</li>
              <li>Upload viruses or malicious code</li>
              <li>Resell or commercially exploit the Service</li>
              <li>Violate any applicable laws or regulations</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">11. Intellectual Property</h2>
            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-semibold text-[#39ff14] mb-2">Our Property</h3>
                <p>
                  All content, trademarks, logos, and intellectual property on the Service are owned by 
                  OneUp Sportz or licensed to us. You may not use, copy, or distribute any content 
                  without permission.
                </p>
              </div>
              
              <div>
                <h3 className="text-lg font-semibold text-[#39ff14] mb-2">User Content</h3>
                <p>
                  By submitting content (reviews, photos, etc.), you grant us a non-exclusive, 
                  royalty-free license to use, display, and distribute that content.
                </p>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">12. Privacy</h2>
            <p>
              Your use of the Service is also governed by our Privacy Policy. Please review our 
              Privacy Policy to understand our data practices.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">13. Modifications to Terms</h2>
            <p>
              We reserve the right to modify these Terms at any time. We will notify users of 
              significant changes via email or prominent notice. Continued use after changes 
              constitutes acceptance of modified terms.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">14. Dispute Resolution</h2>
            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-semibold text-[#39ff14] mb-2">Governing Law</h3>
                <p>
                  These Terms are governed by the laws of the State of Colorado, without regard to 
                  conflict of law provisions.
                </p>
              </div>
              
              <div>
                <h3 className="text-lg font-semibold text-[#39ff14] mb-2">Arbitration</h3>
                <p>
                  Any disputes shall be resolved through binding arbitration in Eagle County, Colorado, 
                  rather than in court, except you may assert claims in small claims court.
                </p>
              </div>
              
              <div>
                <h3 className="text-lg font-semibold text-[#39ff14] mb-2">Class Action Waiver</h3>
                <p>
                  You agree to resolve disputes on an individual basis and waive the right to 
                  participate in class actions or class arbitrations.
                </p>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">15. Severability</h2>
            <p>
              If any provision of these Terms is found to be unenforceable, the remaining provisions 
              will continue in full force and effect.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">16. Contact Information</h2>
            <div className="bg-[#1a1a1a] border border-zinc-800 rounded-2xl p-6">
              <p className="mb-4">For questions about these Terms of Service:</p>
              <div className="space-y-2 text-[#39ff14]">
                <p><strong>Email:</strong> legal@oneupsportz.com</p>
                <p><strong>Phone:</strong> (555) 123-4567</p>
                <p><strong>Address:</strong> OneUp Sportz LLC, 123 Mountain Way, Vail, CO 81657</p>
              </div>
            </div>
          </section>
        </div>

        <div className="mt-12 p-6 bg-[#39ff14]/10 border border-[#39ff14]/30 rounded-2xl">
          <p className="text-sm text-zinc-300">
            <strong className="text-[#39ff14]">Legal Notice:</strong> These terms of service are provided 
            as a template and should be reviewed and customized by qualified legal counsel to ensure 
            compliance with all applicable laws and to properly protect your business interests.
          </p>
        </div>
      </div>
    </div>
  );
}
