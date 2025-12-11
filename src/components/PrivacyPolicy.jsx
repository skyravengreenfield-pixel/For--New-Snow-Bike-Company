import React from 'react';
import { ArrowLeft } from 'lucide-react';

export default function PrivacyPolicy({ onBack }) {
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
          Privacy <span className="text-[#39ff14]">Policy</span>
        </h1>
        <p className="text-zinc-400 text-sm mb-8">Last Updated: December 8, 2025</p>

        <div className="space-y-8 text-zinc-300">
          <section>
            <h2 className="text-2xl font-bold text-white mb-4">1. Information We Collect</h2>
            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-semibold text-[#39ff14] mb-2">Personal Information</h3>
                <p>When you create an account or make a booking, we collect:</p>
                <ul className="list-disc list-inside ml-4 mt-2 space-y-1">
                  <li>Name and contact information (email, phone number)</li>
                  <li>Payment information (processed securely by Stripe)</li>
                  <li>Booking details (dates, locations, equipment preferences)</li>
                  <li>Digital waiver signatures</li>
                </ul>
              </div>
              
              <div>
                <h3 className="text-lg font-semibold text-[#39ff14] mb-2">Automatically Collected Information</h3>
                <ul className="list-disc list-inside ml-4 space-y-1">
                  <li>Device information and browser type</li>
                  <li>IP address and location data</li>
                  <li>Usage data and analytics via Firebase Analytics</li>
                  <li>Cookies for authentication and preferences</li>
                </ul>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">2. How We Use Your Information</h2>
            <p className="mb-3">We use your information to:</p>
            <ul className="list-disc list-inside ml-4 space-y-2">
              <li>Process bookings and payments</li>
              <li>Send booking confirmations and receipts</li>
              <li>Manage your account and preferences</li>
              <li>Provide customer support</li>
              <li>Improve our services and user experience</li>
              <li>Comply with legal obligations</li>
              <li>Send promotional offers (with your consent)</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">3. Information Sharing</h2>
            <p className="mb-3">We share your information with:</p>
            <ul className="list-disc list-inside ml-4 space-y-2">
              <li><strong>Payment Processors:</strong> Stripe (for secure payment processing)</li>
              <li><strong>Email Services:</strong> SendGrid (for transactional emails)</li>
              <li><strong>Analytics:</strong> Google Analytics via Firebase</li>
              <li><strong>Cloud Storage:</strong> Firebase/Google Cloud Platform</li>
              <li><strong>Legal Requirements:</strong> When required by law or to protect our rights</li>
            </ul>
            <p className="mt-3 text-sm italic">We never sell your personal information to third parties.</p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">4. Data Security</h2>
            <p className="mb-3">We implement industry-standard security measures:</p>
            <ul className="list-disc list-inside ml-4 space-y-2">
              <li>Firebase Authentication with secure password hashing</li>
              <li>HTTPS encryption for all data transmission</li>
              <li>Firestore security rules to protect user data</li>
              <li>PCI-DSS compliant payment processing via Stripe</li>
              <li>Regular security audits and updates</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">5. Your Rights</h2>
            <p className="mb-3">You have the right to:</p>
            <ul className="list-disc list-inside ml-4 space-y-2">
              <li><strong>Access:</strong> Request a copy of your personal data</li>
              <li><strong>Correction:</strong> Update or correct your information</li>
              <li><strong>Deletion:</strong> Request deletion of your account and data</li>
              <li><strong>Opt-Out:</strong> Unsubscribe from marketing communications</li>
              <li><strong>Data Portability:</strong> Export your data in a standard format</li>
              <li><strong>Object:</strong> Object to certain data processing activities</li>
            </ul>
            <p className="mt-3">To exercise these rights, contact us at privacy@oneupsportz.com</p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">6. Cookies</h2>
            <p className="mb-3">We use cookies for:</p>
            <ul className="list-disc list-inside ml-4 space-y-2">
              <li><strong>Essential Cookies:</strong> Authentication and session management</li>
              <li><strong>Analytics Cookies:</strong> Understanding how you use our service</li>
              <li><strong>Preference Cookies:</strong> Remembering your settings</li>
            </ul>
            <p className="mt-3">You can disable cookies in your browser settings, but this may affect functionality.</p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">7. Children's Privacy</h2>
            <p>
              Our service is not intended for children under 13. We do not knowingly collect personal 
              information from children. If you believe we have collected data from a child, please 
              contact us immediately at privacy@oneupsportz.com
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">8. Data Retention</h2>
            <p>We retain your information:</p>
            <ul className="list-disc list-inside ml-4 space-y-2 mt-3">
              <li>Account data: Until you request deletion</li>
              <li>Booking history: 7 years (for legal and tax purposes)</li>
              <li>Payment records: As required by Stripe and financial regulations</li>
              <li>Analytics data: Aggregated and anonymized after 26 months</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">9. International Transfers</h2>
            <p>
              Your data may be transferred to and stored on servers in the United States and other 
              countries where our service providers operate. We ensure appropriate safeguards are in 
              place for international data transfers in compliance with applicable laws.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">10. Changes to This Policy</h2>
            <p>
              We may update this Privacy Policy from time to time. We will notify you of significant 
              changes via email or a prominent notice on our website. Your continued use of the service 
              after changes constitutes acceptance of the updated policy.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">11. Contact Us</h2>
            <div className="bg-[#1a1a1a] border border-zinc-800 rounded-2xl p-6">
              <p className="mb-4">If you have questions about this Privacy Policy or your data:</p>
              <div className="space-y-2 text-[#39ff14]">
                <p><strong>Email:</strong> privacy@oneupsportz.com</p>
                <p><strong>Phone:</strong> (555) 123-4567</p>
                <p><strong>Address:</strong> OneUp Sportz LLC, 123 Mountain Way, Vail, CO 81657</p>
              </div>
            </div>
          </section>

          <section className="border-t border-zinc-800 pt-8 mt-8">
            <h2 className="text-2xl font-bold text-white mb-4">Your California Privacy Rights (CCPA)</h2>
            <p className="mb-3">
              If you are a California resident, you have additional rights under the California Consumer 
              Privacy Act (CCPA):
            </p>
            <ul className="list-disc list-inside ml-4 space-y-2">
              <li>Right to know what personal information is collected</li>
              <li>Right to know if personal information is sold or disclosed</li>
              <li>Right to say no to the sale of personal information</li>
              <li>Right to access your personal information</li>
              <li>Right to equal service and price</li>
            </ul>
            <p className="mt-3">
              To exercise your CCPA rights, email us at privacy@oneupsportz.com with "CCPA Request" 
              in the subject line.
            </p>
          </section>

          <section className="border-t border-zinc-800 pt-8 mt-8">
            <h2 className="text-2xl font-bold text-white mb-4">GDPR Compliance (EU Users)</h2>
            <p className="mb-3">
              If you are in the European Union, you have rights under the General Data Protection 
              Regulation (GDPR):
            </p>
            <ul className="list-disc list-inside ml-4 space-y-2">
              <li>Lawful basis for processing your data</li>
              <li>Right to withdraw consent at any time</li>
              <li>Right to lodge a complaint with a supervisory authority</li>
              <li>Right to data portability</li>
              <li>Right to object to automated decision-making</li>
            </ul>
            <p className="mt-3">
              Our EU representative can be contacted at eu-privacy@oneupsportz.com
            </p>
          </section>
        </div>

        <div className="mt-12 p-6 bg-[#39ff14]/10 border border-[#39ff14]/30 rounded-2xl">
          <p className="text-sm text-zinc-300">
            <strong className="text-[#39ff14]">Note:</strong> This privacy policy is provided as a 
            template and should be reviewed by legal counsel to ensure compliance with all applicable 
            laws and regulations in your jurisdiction.
          </p>
        </div>
      </div>
    </div>
  );
}
