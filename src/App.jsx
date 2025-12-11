import React, { useState, useEffect, useRef, useMemo } from 'react';
import { 
  User, Calendar, QrCode, Play, Square, 
  Trophy, Share2, Mountain, Activity, LogOut,
  ChevronRight, ArrowRight, MapPin, Clock, Lock,
  Settings, Phone, UserCog, AlertCircle, TrendingUp, CreditCard,
  LayoutDashboard, ShieldCheck, HardHat, Footprints, Edit, Trash2, X, Camera, AlertTriangle, Tag,
  Building2, Briefcase, ArrowUpRight, DollarSign, Wallet, Check, Copy, Download, Printer, Landmark, Search, Filter, Zap
} from 'lucide-react';

// Firebase imports
import { auth } from './firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { 
  getAllEmployees, getAllBookings, getAllEvents, getSettings, getLeaderboard,
  createBooking as createFirebaseBooking, updateBooking as updateFirebaseBooking, deleteBooking as deleteFirebaseBooking,
  addLeaderboardEntry
} from './services/database';

// Auth imports
import { registerUser, loginUser, signInWithGoogle, handleGoogleRedirect, logoutUser, resetPassword } from './services/auth';

// Analytics imports
import { 
  trackPageView, trackBookingStarted, trackBookingCompleted, trackBookingCancelled,
  trackPaymentStarted, trackPaymentSuccess, trackPaymentFailed,
  trackSignUp, trackLogin, trackLogout, trackSeasonPassPurchase, trackWaiverSigned,
  trackReferralCodeUsed, trackSearch, trackButtonClick, trackFeatureUsed, trackError,
  trackRideStarted, trackRideCompleted, trackSpeedMilestone,
  setUserRole, setUserMountainPreference
} from './services/analytics';

// Stripe/Payment imports
import StripeCheckout from './components/StripeCheckout';
import { calculateBookingCost, calculateCommission, formatPrice } from './services/payment';

// Error handling and Toast imports
import { ToastContainer, useToast } from './components/Toast';
import { getUserFriendlyError, handleAsync } from './utils/errorHandling';

// Email service imports
import { sendBookingConfirmation, sendPaymentReceipt, sendWaiverConfirmation } from './services/email';

// Legal pages
import PrivacyPolicy from './components/PrivacyPolicy';
import TermsOfService from './components/TermsOfService';

// --- Theme Constants ---
const THEME = {
  primary: "bg-[#39ff14]", // Neon Green
  primaryGradient: "bg-gradient-to-r from-[#32e612] to-[#89f573]",
  textHighlight: "text-[#39ff14]",
  glow: "shadow-[0_0_25px_rgba(57,255,20,0.4)]",
  darkBg: "bg-[#0a0a0a]",
  cardBg: "bg-[#121212]",
  inputBg: "bg-[#1a1a1a]",
  goldGradient: "bg-gradient-to-r from-amber-300 via-yellow-400 to-amber-500", // For Partners
  glassCard: "bg-[#121212]/80 backdrop-blur-xl border border-white/10 rounded-3xl p-6",
};

// --- FIREBASE DATA (replaces MOCK_DB) ---
// Data is now stored in Firebase and fetched on load
// We'll keep a local cache for quick access and updates

// Initialize empty - will be loaded from Firebase
let MOCK_DB = {
  users: [],
  employees: [],
  bookings: [],
  events: [],
  leaderboard: [],
  settings: {
    adminCodename: 'Snowfun21!'
  }
};

// Utility function to ensure MOCK_DB integrity
function ensureMockDBIntegrity() {
  if (!MOCK_DB) {
    MOCK_DB = {
      users: [],
      employees: [],
      bookings: [],
      events: [],
      leaderboard: [],
      settings: { adminCodename: 'Snowfun21!' }
    };
  }
  if (!MOCK_DB.users) MOCK_DB.users = [];
  if (!MOCK_DB.employees) MOCK_DB.employees = [];
  if (!MOCK_DB.bookings) MOCK_DB.bookings = [];
  if (!MOCK_DB.events) MOCK_DB.events = [];
  if (!MOCK_DB.leaderboard) MOCK_DB.leaderboard = [];
  if (!MOCK_DB.settings) MOCK_DB.settings = { adminCodename: 'Snowfun21!' };
}

// Call this on every critical operation
ensureMockDBIntegrity();

// Flag to track if Firebase data has been loaded
let firebaseDataLoaded = false;

// Load Firebase data into MOCK_DB on app start
async function loadFirebaseData() {
  if (firebaseDataLoaded) return; // Already loaded
  
  // Ensure MOCK_DB integrity before loading
  ensureMockDBIntegrity();
  
  console.log('🔥 Loading data from Firebase...');
  
  try {
    const [employeesRes, bookingsRes, eventsRes, leaderboardRes, settingsRes] = await Promise.all([
      getAllEmployees(),
      getAllBookings(),
      getAllEvents(),
      getLeaderboard(),
      getSettings()
    ]);
    
    if (employeesRes.success) {
      MOCK_DB.employees = employeesRes.data || [];
      console.log(`✓ Loaded ${(employeesRes.data || []).length} employees`);
    }
    
    if (bookingsRes.success) {
      MOCK_DB.bookings = bookingsRes.data || [];
      console.log(`✓ Loaded ${(bookingsRes.data || []).length} bookings`);
    }
    
    if (eventsRes.success) {
      MOCK_DB.events = eventsRes.data || [];
      console.log(`✓ Loaded ${(eventsRes.data || []).length} events`);
    }
    
    if (leaderboardRes.success) {
      MOCK_DB.leaderboard = leaderboardRes.data || [];
      console.log(`✓ Loaded ${(leaderboardRes.data || []).length} leaderboard entries`);
    }
    
    if (settingsRes.success) {
      MOCK_DB.settings = settingsRes.data || { adminCodename: 'Snowfun21!' };
      console.log(`✓ Loaded settings`);
    }
    
    firebaseDataLoaded = true;
    console.log('✅ Firebase data loaded successfully!');
    
  } catch (error) {
    console.error('❌ Error loading Firebase data:', error);
    // Keep empty MOCK_DB if Firebase fails
  }
}

// --- Helper Components ---

function Button({ children, onClick, variant = 'primary', className = '', disabled = false }) {
  const baseStyle = "w-full py-4 rounded-full font-bold transition-all transform active:scale-95 flex items-center justify-center gap-2 tracking-wide";
  
  const variants = {
    primary: `${THEME.primaryGradient} text-black ${THEME.glow} hover:brightness-110 border-none`,
    secondary: "bg-[#1a1a1a] text-white border border-zinc-800 hover:border-[#39ff14]",
    danger: "bg-red-500/10 text-red-500 border border-red-500/50 hover:bg-red-500 hover:text-white",
    ghost: "bg-transparent text-zinc-400 hover:text-white",
    gold: `${THEME.goldGradient} text-black shadow-[0_0_25px_rgba(251,191,36,0.4)] hover:brightness-110 border-none`,
    custom: "" 
  };

  return (
    <button 
      onClick={onClick} 
      disabled={disabled}
      className={`${baseStyle} ${variants[variant] || variants.custom} ${disabled ? 'opacity-50 cursor-not-allowed' : ''} ${className}`}
    >
      {children}
    </button>
  );
}

function Card({ children, className = '' }) {
  return (
    <div className={`${THEME.cardBg} border border-zinc-900/50 rounded-3xl p-6 ${className}`}>
      {children}
    </div>
  );
}

function Input({ label, type = "text", value, onChange, placeholder, icon: Icon, disabled = false }) {
  return (
    <div className="mb-4 group w-full">
      {label && <label className="block text-zinc-500 text-xs font-bold mb-2 ml-4">{label}</label>}
      <div className={`relative flex items-center ${THEME.inputBg} rounded-2xl border border-zinc-800 ${disabled ? 'opacity-50' : 'group-focus-within:border-[#39ff14] group-focus-within:shadow-[0_0_15px_rgba(57,255,20,0.1)]'} transition-all duration-300`}>
        {Icon && <Icon size={20} className={`text-zinc-500 ml-4 transition-colors ${!disabled && 'group-focus-within:text-[#39ff14]'}`} />}
        <input 
          type={type} 
          value={value || ''} 
          onChange={onChange}
          placeholder={placeholder}
          disabled={disabled}
          className="w-full bg-transparent text-white p-4 focus:outline-none placeholder-zinc-600 font-medium"
        />
      </div>
    </div>
  );
}

function NavBtn({ icon: Icon, label, active, onClick, colorClass = "text-[#39ff14]" }) {
  return (
    <button 
      onClick={onClick}
      className={`flex flex-col items-center gap-1.5 p-2 transition-all duration-300 ${active ? colorClass : 'text-zinc-600 hover:text-zinc-400'}`}
    >
      <Icon size={24} strokeWidth={active ? 2.5 : 2} />
      <span className={`text-[10px] font-bold tracking-wide ${active ? 'opacity-100' : 'opacity-0 scale-0'} transition-all`}>{label}</span>
    </button>
  );
}

// --- WAIVER SCREEN ---

function WaiverScreen({ setView, user, forceUpdate }) {
    // Ensure MOCK_DB integrity
    ensureMockDBIntegrity();
    
    const currentUser = Array.isArray(MOCK_DB.users) ? MOCK_DB.users.find(u => u && u.id === user.uid) : null;
    const userIndex = Array.isArray(MOCK_DB.users) ? MOCK_DB.users.findIndex(u => u && u.id === user.uid) : -1;

    const hasSignedWaiver = currentUser?.waiversSigned?.length > 0 || false;
    
    const [participantName, setParticipantName] = useState('');
    const [isOver16, setIsOver16] = useState(true);
    const [guardianName, setGuardianName] = useState('');
    const [waiverAgreed, setWaiverAgreed] = useState(false);
    const [successMessage, setSuccessMessage] = useState('');
    
    // Total signed waivers for this user
    const signedCount = currentUser?.waiversSigned?.length || 0;

    // Reset form for new signatory
    useEffect(() => {
        setParticipantName('');
        setIsOver16(true);
        setGuardianName('');
        setWaiverAgreed(false);
    }, [signedCount]);

      // Modal state for Terms
      const [showTermsModal, setShowTermsModal] = React.useState(false);
      const handleViewTerms = () => {
        setShowTermsModal(true);
      };

      const handleSignWaiver = () => {
        if (!waiverAgreed) return alert("You must agree to the waiver terms to proceed.");
        if (!participantName) return alert("Please enter the name of the participant/signer.");
        if (!isOver16 && !guardianName) return alert("Parent/Guardian signature is required for minors.");

        // Find the user in MOCK_DB
        const userIndex = MOCK_DB.users.findIndex(u => u.id === user.uid);
        
        if (userIndex === -1) {
          // User doesn't exist in MOCK_DB yet, create them
          MOCK_DB.users.push({
            id: user.uid,
            name: user.displayName,
            email: user.email,
            role: 'rider',
            phone: '',
            hasSignedWaiver: true,
            waiversSigned: []
          });
        }
        
        // Get updated index after potential insertion
        const finalUserIndex = MOCK_DB.users.findIndex(u => u.id === user.uid);
        
        const newWaiver = {
          name: participantName,
          isMinor: !isOver16,
          guardian: isOver16 ? null : guardianName,
          date: new Date().toISOString().split('T')[0]
        };

        // Initialize waiversSigned array if it doesn't exist
        if (!MOCK_DB.users[finalUserIndex].waiversSigned) {
          MOCK_DB.users[finalUserIndex].waiversSigned = [];
        }
        
        // Add the waiver
        MOCK_DB.users[finalUserIndex].waiversSigned.push(newWaiver);
        MOCK_DB.users[finalUserIndex].hasSignedWaiver = true;
        
        // Track waiver signing
        trackWaiverSigned();
        
        setSuccessMessage(`✓ Waiver signed by ${participantName} and submitted successfully!`);
        forceUpdate(); // Force App to recognize the change and reset the form
        
        // Navigate back to home after 2 seconds
        setTimeout(() => {
          setView('home');
        }, 2000);
      };
    
    const FULL_TERMS_RAW = `ONEUP SPORTZ, LLC

EQUIPMENT RENTAL, ASSUMPTION OF RISK, RELEASE OF LIABILITY & INDEMNIFICATION AGREEMENT

PLEASE READ CAREFULLY BEFORE SIGNING. THIS INCLUDES A RELEASE OF LIABILITY AND WAIVER OF LEGAL RIGHTS

Definitions: “Recreational Snow Sports” includes, but is not limited to, all manner of snow bike or ski bike riding, including the use of alpine terrain, cross country terrain, terrain parks, and back country terrain. “Rental Equipment” includes, but is not limited to, snow bikes, ski bikes, helmets, and all other rented equipment. The person using the Rental Equipment shall be referred to as “Renter,” when the Renter is age 18 or older. Renter means both the Renter and the Renter’s parent or legal guardian when the Renter is under the age of 18. “OneUp Sportz” includes OneUp Sportz, LLC, Wagmar Technologies, LLC (d/b/a Sno-Go), and all of their successors in interest, affiliated organizations and companies, insurers, agents, employees, contractors, representatives, assignees, directors, officers, attorneys, members, shareholders, and owners. 

The following agreement is made in consideration of Renter’s rental of: __________________________________________________

_________________________________________________________________________________________________________________

Assumption of Risk: Renter agrees and understands that taking part in Recreational Snow Sports can be HAZARDOUS AND INVOLVES RISK OF PHYSICAL INJURY, MENTAL INJURY, PROPERTY LOSS, AND DEATH. Renter acknowledges and accepts that Recreational Snow Sports have many inherent risks, dangers, and hazards, and that participating in Recreational Snow Sports may expose Renter to the same, including, but not limited to, injuries, death, and loss or damage to property from negligence of OneUp Sportz, its employees, other participants or others; equipment malfunctions/defects; collisions; speed; terrain; manmade and natural obstacles and obstructions; dangerous flora and fauna; falling objects; improper fitting or use of or lack of equipment; becoming lost or separated; ice, snow and other adverse weather; avalanches; lack of training; slipping, falling; cold, frostbite and exposure; infections, exposure to and infection from viruses or bacteria and other illnesses (including COVID-19); Renter’s poor health or physical condition, known or latent health conditions, including cardiac conditions, mental distress or panic from exposure to any one of the above; misunderstanding or underestimation of risks and abilities; lack of training; accidents during transportation to and from Recreational Snow Sports activities; and falls or injury on OneUp Sportz’s property or the property of others (hereinafter “Risks”). Renter further acknowledges the ski resort prohibits OneUp Sportz from offering lessons or instructions, the ski resort does not offer lessons or instruction, and that Renter assumes the responsibility to educate his or herself on how to participate in Recreational Snow Sports. Renter also understands that he or she should be in good physical health to participate in Recreational Snow Sports, and Renter hereby represents to OneUp Sportz, that he or she is free of any medical condition that might create undue risk to Renter or to other Recreational Snow Sports participants. Renter chooses to participate in Recreational Snow Sports despite the inherent risks, dangers, and hazards involved therein, and Renter HEARBY VOLUNTARILY ASSUMES ALL RISKS, BOTH KNOWN AND UNKNOWN, AND ACCEPTS FULL RESPONSBIILTY FOR ANY INJURY, DEATH, AND/OR PROPERTY LOSS OR DAMAGE ARISING OUT OF RENTER’S PARTICIPATION IN RECREATIONAL SNOW SPORTS, EVEN IF CAUSED BY THE NEGLIGENCE OF ONEUP SPORTZ OR ITS EMPLOYEES. RENTER ACKNOWLEDGES AND FULLY UNDERSTANDS THAT THE DESCRIPTION OF THE RISKS LISTED ABOVE IS NOT COMPLETE AND THAT PARTICIPATING IN RECREATIONAL SNOW SPORTS MAY BE DANGEROUS, MAY INCLUDE OTHER RISKS, AND RENTER WILL BE PARTICIPATING AT HIS OR HER OWN RISK. 

Waiver and Release: In consideration of OneUp Sportz furnishing Rental Equipment to enable Renter to participate in Recreational Snow Sports, Renter, on behalf of his or herself, their personal representatives, and their heirs, or as parent or legal guardian of a Renter under the age of 18, hereby VOLUNTARILY IRREVOCABLY AND UNCONDITIONALLY RELEASE, FOREVER DISCHARGE, AND AGREE NOT TO SUE OR BRING ANY OTHER LEGAL ACTION AGAINST ONEUP SPORTZ with respect to any and all claims and causes of action of any nature, including, but not limited to, the “Risks of Activity” described above, whether currently known or unknown, which Undersigned, or any of them, have or which could be asserted on behalf of Undersigned in connection with the Renter’s participation in Recreational Snow Sports, including, but not limited to, claims of negligence; negligence per se; misrepresentation; premises liability; product liability; other tort claims; wrongful death; statutory claims and violations; breach of warranty; breach of local, state, and federal laws; breach of contract. This RELEASE includes, but is not limited to, liability or claims for injury, illness, death, property damage, or other loss caused by the fault of OneUp Sportz, or resulting from its failure to accurately evaluate Renter’s ability to participate in Recreational Snow Sports. Further, Renter agrees to indemnify, defend and hold harmless OneUp Sportz from all claims of liability, actions or losses for any injury, death, property damage or other loss, including attorney’s fees and costs, resulting from Renter’s participation in a Recreational Snow Sports, and Renter agrees to reimburse OneUp Sportz for any such claims, even if caused by the negligence of OneUp Sportz. Renter further agrees to pay all costs, including reasonable attorney’s fees, incurred by OneUp Sportz to enforce any terms of this agreement. Renter acknowledges and fully understands that he or she is releasing, discharging and waiving any claims or actions that they may have presently or in the future against OneUp Sportz.`;

    // (Already replaced with modal logic above)

    const isSignButtonDisabled = !waiverAgreed || !participantName || (!isOver16 && !guardianName);

    return (
        <div className="space-y-6 pb-20 animate-fade-in">
            {successMessage && (
                <div className="bg-[#39ff14]/20 border border-[#39ff14] rounded-xl p-4 text-center">
                    <p className="text-[#39ff14] font-bold text-lg">{successMessage}</p>
                </div>
            )}
            
            <div className="flex items-center gap-4 mb-4">
                <button onClick={() => setView('home')} className="w-10 h-10 rounded-full bg-[#1a1a1a] flex items-center justify-center text-white hover:bg-zinc-800"><ChevronRight className="rotate-180" size={20} /></button>
                <h2 className="text-2xl font-bold">Liability Waiver</h2>
            </div>

            {signedCount > 0 && (
                <div className="p-6 rounded-[2rem] border-2 border-green-700 bg-green-600/10 flex flex-col items-center justify-center space-y-2 transition-all mb-2">
                  <ShieldCheck className="text-green-500 mb-2" size={32} />
                  <div className="text-lg font-black italic text-white">WAIVER ACCEPTED</div>
                  <div className="text-zinc-500 text-xs font-bold uppercase">Cleared to ride</div>
                  <div className="mt-2 w-full">
                    {(currentUser?.waiversSigned || []).map((w, index) => (
                      <div key={index} className="flex justify-between text-xs text-white">
                        <span>
                          <Check size={12} className="inline mr-1 text-green-500" />
                          {w.name} {w.isMinor ? '(MINOR, Parent/Guardian signed)' : '(ADULT)'}
                        </span>
                        <span className="text-zinc-500">{w.date}</span>
                      </div>
                    ))}
                  </div>
                </div>
            )}

            <Card className="!p-4 border-dashed border-zinc-700 bg-zinc-900/50 max-h-80 overflow-y-scroll space-y-3 text-zinc-400 text-sm">
                <p className="font-bold text-white">Mountain Sports Activity Waiver and Release of Liability</p>
                <p>I, the undersigned participant, acknowledge that downhill snow biking and all related activities offered by OneUp Sportz involve inherent risks, dangers, and hazards. These risks include, but are not limited to, steep terrain, changing weather conditions, equipment failure, collision with natural or man-made objects, and the negligence of other riders.</p>
                <p>I voluntarily assume full responsibility for any risks of property damage or personal injury that I may sustain as a result of participation in this activity. I confirm that I am in good health and physical condition and am capable of safely engaging in Snow biking.</p>
                <p className="font-bold text-white">Release of Claims:</p>
                <p>In consideration of the use of rental equipment and participation in activities, I hereby agree to waive any and all claims for loss, damages, or injury against OneUp Sportz, its owners, agents, and employees. I hereby release and forever discharge OneUp Sportz from any and all liability for death, personal injury, or property damage which I may suffer.</p>
                <button 
                    onClick={handleViewTerms}
                    className="w-full text-center py-2 bg-zinc-800 rounded-lg text-xs text-zinc-300 font-bold hover:text-white hover:bg-zinc-700 transition-colors underline"
                >
                    [Click here to read full Terms & Conditions]
                </button>
                {showTermsModal && (
                  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-70">
                    <div className="bg-zinc-900 rounded-lg shadow-lg max-w-2xl w-full p-6 overflow-y-auto max-h-[80vh] border border-zinc-700">
                      <h2 className="text-xl font-bold text-white mb-4">Full Liability Waiver & Terms</h2>
                      <pre className="whitespace-pre-wrap text-xs text-zinc-200 mb-4" style={{fontFamily:'inherit'}}>{FULL_TERMS_RAW}</pre>
                      <button
                        onClick={() => setShowTermsModal(false)}
                        className="mt-2 px-4 py-2 bg-[#39ff14] text-black font-bold rounded hover:bg-[#2ecc40]"
                      >
                        Close
                      </button>
                    </div>
                  </div>
                )}
            </Card>

            {/* SIGNATURE FIELDS */}
            <div className="space-y-4">
                <h3 className="text-white text-lg font-bold">Sign Waiver #{signedCount + 1}</h3>
                
                <Input 
                    label="Participant Signature (Full Name)"
                    value={participantName}
                    onChange={(e) => setParticipantName(e.target.value)}
                    icon={User}
                    placeholder="Enter full name of participant"
                    disabled={false}
                />

                <div className="p-4 bg-[#1a1a1a] rounded-xl border border-zinc-800">
                    <div className="flex items-start">
                        <input 
                            type="checkbox" 
                            id="age-check" 
                            checked={!isOver16} 
                            onChange={(e) => {
                                setIsOver16(!e.target.checked);
                                if (!e.target.checked) setGuardianName('');
                            }}
                            disabled={false} // Should be always enabled to allow user to specify age
                            className="mt-1 w-4 h-4 rounded text-amber-400 focus:ring-amber-400 border-zinc-600 bg-black"
                        />
                        <label htmlFor="age-check" className="ml-3 text-sm text-zinc-300">
                            The participant is **under 16 years old**.
                        </label>
                    </div>
                </div>

                {!isOver16 && (
                    <Input 
                        label="Parent/Guardian Signature (Required)" 
                        value={guardianName}
                        onChange={(e) => setGuardianName(e.target.value)}
                        icon={ShieldCheck}
                        placeholder="Parent or Legal Guardian Name"
                        disabled={false}
                    />
                )}

                <div className="p-4 bg-[#1a1a1a] rounded-xl border border-zinc-800">
                    <div className="flex items-start">
                        <input 
                            type="checkbox" 
                            id="waiver-agreed" 
                            checked={waiverAgreed} 
                            onChange={(e) => setWaiverAgreed(e.target.checked)}
                            disabled={false}
                            className="mt-1 w-4 h-4 rounded text-[#39ff14] focus:ring-[#39ff14] border-zinc-600 bg-black"
                        />
                        <label htmlFor="waiver-agreed" className="ml-3 text-sm text-zinc-300 font-bold">
                            I accept the full Terms & Conditions.
                        </label>
                    </div>
                </div>
            </div>


            <Button onClick={handleSignWaiver} disabled={isSignButtonDisabled} className="mt-4">
                Sign Waiver #{signedCount + 1} and Save
            </Button>
        </div>
    );
}

// --- ADMIN SCREEN PARTS ---

function UserManagement({ setAllBookings }) {
    // Ensure MOCK_DB.users exists
    if (!MOCK_DB.users) {
      MOCK_DB.users = [];
    }
    
    const [users, setUsers] = useState(MOCK_DB.users);
    const [editUser, setEditUser] = useState(null);
    const [editName, setEditName] = useState('');
    const [editRole, setEditRole] = useState('');
    const [filterText, setFilterText] = useState('');

    useEffect(() => {
        if (MOCK_DB.users && Array.isArray(MOCK_DB.users)) {
            setUsers([...MOCK_DB.users]);
        }
    }, []);

    const startEdit = (user) => {
        setEditUser(user);
        setEditName(user.name);
        setEditRole(user.role);
    };

    const handleSave = () => {
        const userIndex = MOCK_DB.users.findIndex(u => u.id === editUser.id);
        if (userIndex !== -1) {
            MOCK_DB.users[userIndex].name = editName;
            MOCK_DB.users[userIndex].role = editRole;
            MOCK_DB.users[userIndex].email = editUser.email; 
            
            // Update associated data in bookings/leaderboard
            MOCK_DB.bookings.forEach(b => {
                if (b.userId === editUser.id) b.userName = editName;
            });
            
            setUsers([...MOCK_DB.users]);
        }
        setEditUser(null);
    };

    const handleDelete = (id) => {
        if (!window.confirm("WARNING: Delete this user and all associated bookings?")) return;
        
        MOCK_DB.users = MOCK_DB.users.filter(u => u.id !== id);
        MOCK_DB.bookings = MOCK_DB.bookings.filter(b => b.userId !== id);
        MOCK_DB.leaderboard = MOCK_DB.leaderboard.filter(l => l.userId !== id);
        
        setUsers([...MOCK_DB.users]);
        setAllBookings([...MOCK_DB.bookings]); // Trigger main admin screen refresh
        alert(`User ${id} and their data deleted.`);
    };

    const displayedUsers = useMemo(() => {
        if (!filterText) return users;
        const lower = filterText.toLowerCase();
        return users.filter(u => 
            u.name.toLowerCase().includes(lower) || 
            u.email.toLowerCase().includes(lower) ||
            u.phone.includes(filterText)
        );
    }, [users, filterText]);


    const RoleBadge = ({ role }) => {
        if (role === 'partner') return <span className="text-amber-400 bg-amber-400/20 px-2 py-0.5 rounded-full text-[10px] font-bold">PARTNER</span>;
        return <span className="text-[#39ff14] bg-[#39ff14]/20 px-2 py-0.5 rounded-full text-[10px] font-bold">RIDER</span>;
    };

    return (
        <div className="space-y-4">
            <h3 className="text-zinc-500 font-bold uppercase text-xs ml-2">All Registered Users ({users.length})</h3>
            
            <div className="relative mb-4">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" size={18} />
                <input 
                    type="text" 
                    placeholder="Search user by name, email, or phone..." 
                    value={filterText}
                    onChange={(e) => setFilterText(e.target.value)}
                    className="w-full bg-[#1a1a1a] border border-zinc-800 rounded-xl py-3 pl-12 pr-4 text-sm text-white placeholder-zinc-600 focus:outline-none focus:border-[#39ff14]"
                />
            </div>
            
            <div className="space-y-3 max-h-96 overflow-y-auto">
                {displayedUsers.length === 0 ? (
                    <div className="text-center p-8 text-zinc-500">No users match your filter.</div>
                ) : (
                    displayedUsers.map(u => (
                        <div key={u.id} className="bg-[#1a1a1a] p-4 rounded-2xl border border-zinc-800 flex justify-between items-center">
                            <div className="text-left flex-1">
                                <div className="font-bold text-white flex items-center gap-2">
                                    {u.name}
                                </div>
                                <div className="text-xs text-zinc-500">{u.email}</div>
                                <div className="text-xs font-mono text-[#39ff14] mt-1 flex items-center gap-1">
                                    <Phone size={10} /> {u.phone || 'N/A'}
                                </div>
                                <div className="mt-1">
                                    <RoleBadge role={u.role} />
                                    {(u.waiversSigned?.length || 0) > 0 && (
                                        <span className="ml-2 text-[10px] font-bold text-[#39ff14] bg-[#39ff14]/20 px-2 py-0.5 rounded">
                                            Waivers: {u.waiversSigned.length}
                                        </span>
                                    )}
                                </div>
                            </div>
                            <div className="flex gap-2 flex-shrink-0">
                                <button onClick={() => startEdit(u)} className="p-2 text-zinc-400 hover:text-[#39ff14]"><Edit size={16} /></button>
                                <button 
                                  onClick={() => handleDelete(u.id)} 
                                  disabled={deletingUserId === u.id}
                                  className="p-2 text-red-500 hover:text-red-400 disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                  {deletingUserId === u.id ? (
                                    <div className="animate-spin rounded-full h-4 w-4 border-2 border-red-500 border-t-transparent"></div>
                                  ) : (
                                    <Trash2 size={16} />
                                  )}
                                </button>
                            </div>
                        </div>
                    ))
                )}
            </div>

            {/* Edit Modal */}
            {editUser && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
                    <div className="bg-[#121212] border border-zinc-800 p-6 rounded-3xl w-full max-w-sm shadow-2xl">
                        <h3 className="text-xl font-bold text-white mb-4">Edit User: {editUser.name}</h3>
                        <Input label="Name/Company" value={editName} onChange={e => setEditName(e.target.value)} icon={User} />
                        
                        <label className="block text-zinc-500 text-xs font-bold mb-2 ml-4 mt-4">Role</label>
                        <div className="flex gap-2 mb-4">
                            <button 
                                onClick={() => setEditRole('rider')} 
                                className={`flex-1 py-2 rounded-xl border font-bold text-sm ${editRole === 'rider' ? 'bg-[#39ff14] text-black border-[#39ff14]' : 'bg-zinc-900 text-zinc-400 border-zinc-800'}`}
                            >
                                Rider
                            </button>
                            <button 
                                onClick={() => setEditRole('partner')} 
                                className={`flex-1 py-2 rounded-xl border font-bold text-sm ${editRole === 'partner' ? 'bg-amber-400 text-black border-amber-400' : 'bg-zinc-900 text-zinc-400 border-zinc-800'}`}
                            >
                                Partner
                            </button>
                        </div>

                        <Button onClick={handleSave} className="mt-4">Save Changes</Button>
                        <Button variant="ghost" className="mt-2 text-sm" onClick={() => setEditUser(null)}>Cancel</Button>
                    </div>
                </div>
            )}
        </div>
    );
}

function WaiverManagement() {
  // Ensure MOCK_DB.users exists
  if (!MOCK_DB.users) {
    MOCK_DB.users = [];
  }
  
  const [waiverFilter, setWaiverFilter] = useState('');

  return (
    <div className="space-y-6 pb-20 animate-fade-in">
      <div className="flex items-center gap-4 mb-4">
        <h2 className="text-2xl font-bold">Signed Waivers</h2>
      </div>

      <div className="mb-6 w-full sm:w-64">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" size={18} />
          <input
            type="text"
            placeholder="Search by name..."
            value={waiverFilter}
            onChange={e => setWaiverFilter(e.target.value)}
            className="w-full bg-[#1a1a1a] border border-zinc-800 rounded-xl py-3 pl-12 pr-4 text-sm text-white placeholder-zinc-600 focus:outline-none focus:border-[#39ff14]"
          />
        </div>
      </div>

      <div className="space-y-2">
        {MOCK_DB.users.filter(u => u.waiversSigned && u.waiversSigned.length > 0 && (!waiverFilter || u.name.toLowerCase().includes(waiverFilter.toLowerCase()))).length === 0 ? (
          <div className="text-center p-8 text-zinc-500">No signed waivers found. Riders must sign a waiver before booking.</div>
        ) : (
          MOCK_DB.users.filter(u => u.waiversSigned && u.waiversSigned.length > 0 && (!waiverFilter || u.name.toLowerCase().includes(waiverFilter.toLowerCase())))
            .map(u => (
              <Card key={u.id} className="flex flex-col sm:flex-row sm:items-center justify-between !p-4 border-[#39ff14]/30 bg-[#39ff14]/5">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-[#39ff14]/20 flex items-center justify-center text-lg font-bold text-[#39ff14] border border-[#39ff14]/30">
                    {u.name.split(' ').map(n => n[0]).join('')}
                  </div>
                  <div>
                    <div className="font-bold text-white text-lg flex items-center gap-2">
                      {u.name}
                      <span className="ml-1 bg-[#39ff14]/20 text-[#39ff14] text-[10px] font-bold px-1.5 py-0.5 rounded border border-[#39ff14]/30">Waiver Signed</span>
                    </div>
                    <div className="text-xs text-zinc-500">{u.email}</div>
                    {u.waiversSigned.map((w, idx) => (
                      <div key={idx} className="text-xs text-zinc-400 mt-1">
                        Signed: {w.date} <span className="ml-2 px-2 py-0.5 rounded bg-zinc-800 text-zinc-300 text-[10px] font-bold">{w.isMinor ? 'Minor' : 'Adult'}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </Card>
            ))
        )}
      </div>
    </div>
  );
}

function EmployeeEarnings({ employeeMountains }) {
  // Ensure MOCK_DB arrays exist
  if (!MOCK_DB.employees) {
    MOCK_DB.employees = [];
  }
  if (!MOCK_DB.bookings) {
    MOCK_DB.bookings = [];
  }
  
  const employee = MOCK_DB.employees.find(emp => JSON.stringify(emp.mountains) === JSON.stringify(employeeMountains));
  
  // If no employee found, show message
  if (!employee) {
    return (
      <div className="text-center p-8">
        <div className="text-zinc-500 mb-4">Employee profile not found.</div>
        <div className="text-xs text-zinc-600">Your employee account may not be set up correctly. Contact an administrator.</div>
      </div>
    );
  }
  
  const employeeBookings = MOCK_DB.bookings.filter(b => employeeMountains.includes(b.mountain));
  
  // Calculate earnings - only commission on non-season pass bookings or additional bikes for season pass holders
  const totalRevenue = employeeBookings.reduce((acc, curr) => {
    const days = curr.dates ? curr.dates.length : 1;
    const bikes = curr.bikes || 1;
    let gearCost = 0;
    if (curr.gearSelections) {
      curr.gearSelections.forEach(g => {
        if(g.helmet !== 'None') gearCost += 20;
        if(g.boots !== 'None') gearCost += 20;
      });
    }
    return acc + (((125 * bikes) + gearCost) * days);
  }, 0);

  // Calculate commissionable revenue with referral bonuses
  let commission = 0;
  
  employeeBookings.forEach(curr => {
    // If it's a season pass holder with only 1 bike, no commission
    if (curr.isSeasonPass && curr.bikes === 1) {
      return;
    }
    
    const days = curr.dates ? curr.dates.length : 1;
    let bikes = curr.bikes || 1;
    
    // If season pass holder with multiple bikes, only count additional bikes (bikes - 1)
    if (curr.isSeasonPass && bikes > 1) {
      bikes = bikes - 1;
    }
    
    let gearCost = 0;
    if (curr.gearSelections) {
      curr.gearSelections.forEach(g => {
        if(g.helmet !== 'None') gearCost += 20;
        if(g.boots !== 'None') gearCost += 20;
      });
    }
    
    const bookingRevenue = ((125 * bikes) + gearCost) * days;
    let commissionRate = employee?.commission || 0.10;
    
    // Check if this booking used this employee's referral code AND is a new customer
    if (curr.referralCode && curr.referralCode === employee?.referralCode) {
      // Check if this is the customer's first booking (new customer)
      const customerBookings = MOCK_DB.bookings.filter(b => b.userId === curr.userId);
      const isNewCustomer = customerBookings.length === 1 || 
                           customerBookings.every(b => b.id === curr.id || new Date(b.date) >= new Date(curr.date));
      
      if (isNewCustomer) {
        commissionRate += 0.15; // Add 15% bonus for new customer referral
      }
    }
    
    commission += bookingRevenue * commissionRate;
  });
  
  const referralLink = `https://oneupsportz.com/book?ref=${employee?.referralCode}`;

  return (
    <div className="space-y-6">
      {/* Commission Info */}
      <Card className="!p-4 bg-[#39ff14]/5 border-[#39ff14]/30">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-full bg-[#39ff14]/20 flex items-center justify-center flex-shrink-0">
            <DollarSign size={20} className="text-[#39ff14]" />
          </div>
          <div className="flex-1">
            <h4 className="font-bold text-white text-sm mb-1">Earn Commission on Every Booking</h4>
            <p className="text-xs text-zinc-400 leading-relaxed">
              You earn <span className="text-[#39ff14] font-bold">{((employee?.commission || 0.10) * 100).toFixed(0)}% commission</span> on all bookings you handle. 
              <span className="text-[#39ff14] font-bold"> Bonus: Get an extra 15% commission</span> when a new customer books using your referral code!
            </p>
          </div>
        </div>
      </Card>

      {/* QR Code / Share Section */}
      <Card className="!p-6 text-center">
        <h3 className="font-bold text-lg mb-4">Your Referral Link</h3>
        <div className="bg-white p-4 rounded-xl inline-block mb-4">
          <img 
            src={`https://api.qrserver.com/v1/create-qr-code/?size=128x128&data=${encodeURIComponent(referralLink)}`}
            alt="QR Code"
            className="w-32 h-32"
          />
        </div>
        <div className="text-xs text-zinc-400 mb-2">Share this link or QR code:</div>
        <div className="bg-[#1a1a1a] p-3 rounded-xl text-[#39ff14] text-xs font-mono break-all border border-zinc-800">
          {referralLink}
        </div>
        <button className="mt-4 w-full py-3 bg-[#39ff14] text-black rounded-xl font-bold hover:bg-[#33dd11] transition-colors">
          Share Link
        </button>
      </Card>

      {/* Earnings Stats */}
      <div className="grid grid-cols-2 gap-4">
        <Card className="text-center !p-4">
          <div className="text-zinc-500 text-xs font-bold uppercase mb-2">Your Earnings</div>
          <div className="text-5xl font-black text-[#39ff14]">${commission.toFixed(0)}</div>
        </Card>
        <Card className="text-center !p-4">
          <div className="text-zinc-500 text-xs font-bold uppercase mb-2">Bookings Handled</div>
          <div className="text-5xl font-black text-white">{employeeBookings.length}</div>
        </Card>
      </div>
    </div>
  );
}

function EmployeeLeaderboard() {
  // Ensure MOCK_DB arrays exist
  if (!MOCK_DB.employees) {
    MOCK_DB.employees = [];
  }
  if (!MOCK_DB.bookings) {
    MOCK_DB.bookings = [];
  }
  
  const leaderboardData = MOCK_DB.employees.map(emp => {
    const empBookings = MOCK_DB.bookings.filter(b => emp.mountains && emp.mountains.includes(b.mountain));
    
    // Total revenue
    const revenue = empBookings.reduce((acc, curr) => {
      const days = curr.dates ? curr.dates.length : 1;
      const bikes = curr.bikes || 1;
      let gearCost = 0;
      if (curr.gearSelections) {
        curr.gearSelections.forEach(g => {
          if(g.helmet !== 'None') gearCost += 20;
          if(g.boots !== 'None') gearCost += 20;
        });
      }
      return acc + (((125 * bikes) + gearCost) * days);
    }, 0);

    // Commissionable revenue
    const commissionableRevenue = empBookings.reduce((acc, curr) => {
      if (curr.isSeasonPass && curr.bikes === 1) {
        return acc;
      }
      
      const days = curr.dates ? curr.dates.length : 1;
      let bikes = curr.bikes || 1;
      
      if (curr.isSeasonPass && bikes > 1) {
        bikes = bikes - 1;
      }
      
      let gearCost = 0;
      if (curr.gearSelections) {
        curr.gearSelections.forEach(g => {
          if(g.helmet !== 'None') gearCost += 20;
          if(g.boots !== 'None') gearCost += 20;
        });
      }
      return acc + (((125 * bikes) + gearCost) * days);
    }, 0);
    
    return {
      name: emp.name,
      mountains: emp.mountains,
      revenue,
      commission: commissionableRevenue * (emp.commission || 0.10),
      bookings: empBookings.length
    };
  }).sort((a, b) => b.commission - a.commission);

  return (
    <div className="space-y-4">
      <Card className="!p-4">
        <h3 className="font-bold text-lg mb-4">Top Performers</h3>
        <div className="space-y-3">
          {leaderboardData.map((emp, index) => (
            <div key={index} className="flex items-center gap-4 bg-[#1a1a1a] p-4 rounded-xl border border-zinc-800">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center font-black text-lg ${
                index === 0 ? 'bg-yellow-500 text-black' :
                index === 1 ? 'bg-zinc-400 text-black' :
                index === 2 ? 'bg-amber-700 text-white' :
                'bg-zinc-800 text-zinc-500'
              }`}>
                {index + 1}
              </div>
              <div className="flex-1">
                <div className="font-bold text-white">{emp.name}</div>
                <div className="text-xs text-zinc-500">{emp.mountains.join(', ')} • {emp.bookings} bookings</div>
              </div>
              <div className="text-right">
                <div className="font-black text-[#39ff14]">${emp.commission.toFixed(0)}</div>
                <div className="text-[10px] text-zinc-500">Commission</div>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Rider Leaderboard */}
      <Card className="!p-4">
        <h3 className="font-bold text-lg mb-4">Top Riders</h3>
        <div className="space-y-3">
          {MOCK_DB.leaderboard.map((rider, index) => (
            <div key={index} className="flex items-center gap-4 bg-[#1a1a1a] p-3 rounded-xl border border-zinc-800">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center font-black text-sm ${
                index === 0 ? 'bg-yellow-500 text-black' :
                index === 1 ? 'bg-zinc-400 text-black' :
                index === 2 ? 'bg-amber-700 text-white' :
                'bg-zinc-800 text-zinc-500'
              }`}>
                {index + 1}
              </div>
              <div className="flex-1">
                <div className="font-bold text-white text-sm">{rider.name}</div>
              </div>
              <div className="text-right">
                <div className="font-black text-amber-400 text-sm">{rider.points}</div>
                <div className="text-[10px] text-zinc-500">Points</div>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

function FinancialReports() {
  const [reportType, setReportType] = useState('quarterly'); // 'quarterly' or 'custom'
  const [selectedQuarter, setSelectedQuarter] = useState('Q4-2025');
  const [customStartDate, setCustomStartDate] = useState('');
  const [customEndDate, setCustomEndDate] = useState('');
  const [showExportMenu, setShowExportMenu] = useState(false);

  // Calculate current year quarters
  const currentYear = new Date().getFullYear();
  const quarters = [
    { value: `Q1-${currentYear}`, label: `Q1 ${currentYear} (Jan-Mar)`, start: `${currentYear}-01-01`, end: `${currentYear}-03-31` },
    { value: `Q2-${currentYear}`, label: `Q2 ${currentYear} (Apr-Jun)`, start: `${currentYear}-04-01`, end: `${currentYear}-06-30` },
    { value: `Q3-${currentYear}`, label: `Q3 ${currentYear} (Jul-Sep)`, start: `${currentYear}-07-01`, end: `${currentYear}-09-30` },
    { value: `Q4-${currentYear}`, label: `Q4 ${currentYear} (Oct-Dec)`, start: `${currentYear}-10-01`, end: `${currentYear}-12-31` },
  ];

  // Get date range based on selection
  const getDateRange = () => {
    if (reportType === 'quarterly') {
      const quarter = quarters.find(q => q.value === selectedQuarter);
      return { start: quarter.start, end: quarter.end };
    }
    return { start: customStartDate, end: customEndDate };
  };

  const { start, end } = getDateRange();

  // Filter bookings by date range
  const filteredBookings = MOCK_DB.bookings.filter(b => {
    if (!start || !end) return false;
    const bookingDate = b.date || (b.dates && b.dates[0]);
    return bookingDate >= start && bookingDate <= end;
  });

  // Calculate financial metrics
  const totalRevenue = filteredBookings.reduce((sum, b) => sum + (parseFloat(b.totalCost) || 0), 0);
  const totalBookings = filteredBookings.length;
  const totalBikes = filteredBookings.reduce((sum, b) => sum + (parseInt(b.bikes) || 0), 0);
  const avgBookingValue = totalBookings > 0 ? totalRevenue / totalBookings : 0;

  // Revenue by mountain
  const revenueByMountain = {};
  filteredBookings.forEach(b => {
    const mountain = b.mountain || 'Unknown';
    revenueByMountain[mountain] = (revenueByMountain[mountain] || 0) + (parseFloat(b.totalCost) || 0);
  });

  // Revenue by month
  const revenueByMonth = {};
  filteredBookings.forEach(b => {
    const bookingDate = b.date || (b.dates && b.dates[0]);
    const month = bookingDate.substring(0, 7); // YYYY-MM
    revenueByMonth[month] = (revenueByMonth[month] || 0) + (parseFloat(b.totalCost) || 0);
  });

  // Commission paid to employees/partners
  const totalCommissions = filteredBookings.reduce((sum, b) => {
    if (b.referralCode) {
      const { commission } = calculateCommission(parseFloat(b.totalCost) || 0, b.referralCode);
      return sum + commission;
    }
    return sum;
  }, 0);

  const netRevenue = totalRevenue - totalCommissions;

  // Export functions
  const exportToCSV = () => {
    let csv = 'Date,Mountain,Customer,Email,Bikes,Revenue,Referral Code,Commission\n';
    filteredBookings.forEach(b => {
      const { commission } = calculateCommission(parseFloat(b.totalCost) || 0, b.referralCode || '');
      csv += `${b.date || b.dates?.[0] || ''},${b.mountain},${b.userName},${b.userEmail},${b.bikes},${b.totalCost},${b.referralCode || 'None'},${commission}\n`;
    });
    
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `financial-report-${start}-to-${end}.csv`;
    a.click();
  };

  const printReport = () => {
    window.print();
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <h3 className="text-zinc-500 font-bold uppercase text-xs">Financial Reports & Tax Documentation</h3>
        <div className="relative">
          <button
            onClick={() => setShowExportMenu(!showExportMenu)}
            className="px-4 py-2 bg-[#39ff14] text-black rounded-lg text-sm font-bold flex items-center gap-2 hover:bg-[#32e612] transition-colors"
          >
            <Download size={16} /> Export
          </button>
          {showExportMenu && (
            <div className="absolute right-0 mt-2 w-48 bg-[#1a1a1a] border border-zinc-800 rounded-xl overflow-hidden shadow-xl z-10">
              <button onClick={() => { exportToCSV(); setShowExportMenu(false); }} className="w-full px-4 py-3 text-left text-sm text-white hover:bg-zinc-800 flex items-center gap-2">
                <Download size={14} /> Export CSV
              </button>
              <button onClick={() => { printReport(); setShowExportMenu(false); }} className="w-full px-4 py-3 text-left text-sm text-white hover:bg-zinc-800 flex items-center gap-2">
                <Printer size={14} /> Print Report
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Report Type Selection */}
      <Card className="!p-6">
        <div className="flex gap-4 mb-6">
          <button
            onClick={() => setReportType('quarterly')}
            className={`flex-1 py-3 rounded-xl font-bold text-sm transition-all ${reportType === 'quarterly' ? 'bg-[#39ff14] text-black' : 'bg-[#1a1a1a] text-zinc-400 hover:text-white'}`}
          >
            Quarterly Report
          </button>
          <button
            onClick={() => setReportType('custom')}
            className={`flex-1 py-3 rounded-xl font-bold text-sm transition-all ${reportType === 'custom' ? 'bg-[#39ff14] text-black' : 'bg-[#1a1a1a] text-zinc-400 hover:text-white'}`}
          >
            Custom Date Range
          </button>
        </div>

        {reportType === 'quarterly' ? (
          <div>
            <label className="block text-sm font-bold text-zinc-400 mb-2">Select Quarter</label>
            <select
              value={selectedQuarter}
              onChange={(e) => setSelectedQuarter(e.target.value)}
              className="w-full bg-[#1a1a1a] border border-zinc-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#39ff14]"
            >
              {quarters.map(q => (
                <option key={q.value} value={q.value}>{q.label}</option>
              ))}
            </select>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold text-zinc-400 mb-2">Start Date</label>
              <input
                type="date"
                value={customStartDate}
                onChange={(e) => setCustomStartDate(e.target.value)}
                className="w-full bg-[#1a1a1a] border border-zinc-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#39ff14]"
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-zinc-400 mb-2">End Date</label>
              <input
                type="date"
                value={customEndDate}
                onChange={(e) => setCustomEndDate(e.target.value)}
                className="w-full bg-[#1a1a1a] border border-zinc-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#39ff14]"
              />
            </div>
          </div>
        )}
      </Card>

      {/* Financial Summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="text-center !p-4">
          <div className="text-zinc-500 text-xs font-bold uppercase mb-2">Total Revenue</div>
          <div className="text-2xl font-black text-[#39ff14]">${totalRevenue.toLocaleString()}</div>
        </Card>
        <Card className="text-center !p-4">
          <div className="text-zinc-500 text-xs font-bold uppercase mb-2">Net Revenue</div>
          <div className="text-2xl font-black text-white">${netRevenue.toLocaleString()}</div>
        </Card>
        <Card className="text-center !p-4">
          <div className="text-zinc-500 text-xs font-bold uppercase mb-2">Total Bookings</div>
          <div className="text-2xl font-black text-white">{totalBookings}</div>
        </Card>
        <Card className="text-center !p-4">
          <div className="text-zinc-500 text-xs font-bold uppercase mb-2">Avg Booking</div>
          <div className="text-2xl font-black text-white">${avgBookingValue.toFixed(0)}</div>
        </Card>
      </div>

      {/* Revenue Breakdown */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Revenue by Mountain */}
        <Card className="!p-6">
          <h4 className="font-bold text-white text-lg mb-4 flex items-center gap-2">
            <Mountain size={20} className="text-[#39ff14]" />
            Revenue by Mountain
          </h4>
          <div className="space-y-3">
            {Object.entries(revenueByMountain).map(([mountain, revenue]) => (
              <div key={mountain} className="flex justify-between items-center">
                <span className="text-zinc-400">{mountain}</span>
                <span className="font-bold text-white">${revenue.toLocaleString()}</span>
              </div>
            ))}
          </div>
        </Card>

        {/* Commission Summary */}
        <Card className="!p-6">
          <h4 className="font-bold text-white text-lg mb-4 flex items-center gap-2">
            <Wallet size={20} className="text-[#39ff14]" />
            Commission Summary
          </h4>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-zinc-400">Gross Revenue</span>
              <span className="font-bold text-white">${totalRevenue.toLocaleString()}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-zinc-400">Total Commissions</span>
              <span className="font-bold text-red-400">-${totalCommissions.toLocaleString()}</span>
            </div>
            <div className="flex justify-between items-center pt-3 border-t border-zinc-800">
              <span className="text-zinc-400 font-bold">Net Revenue</span>
              <span className="font-bold text-[#39ff14] text-xl">${netRevenue.toLocaleString()}</span>
            </div>
          </div>
        </Card>
      </div>

      {/* Transaction Details */}
      <Card className="!p-6">
        <h4 className="font-bold text-white text-lg mb-4 flex items-center gap-2">
          <Landmark size={20} className="text-[#39ff14]" />
          Transaction Details
        </h4>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-zinc-500 text-xs uppercase border-b border-zinc-800">
                <th className="pb-3 font-bold">Date</th>
                <th className="pb-3 font-bold">Customer</th>
                <th className="pb-3 font-bold">Mountain</th>
                <th className="pb-3 font-bold text-right">Revenue</th>
                <th className="pb-3 font-bold text-right">Commission</th>
                <th className="pb-3 font-bold text-right">Net</th>
              </tr>
            </thead>
            <tbody>
              {filteredBookings.length === 0 ? (
                <tr>
                  <td colSpan="6" className="text-center py-8 text-zinc-500">
                    No transactions in selected period
                  </td>
                </tr>
              ) : (
                filteredBookings.map(b => {
                  const revenue = parseFloat(b.totalCost) || 0;
                  const { commission } = calculateCommission(revenue, b.referralCode || '');
                  const net = revenue - commission;
                  return (
                    <tr key={b.id} className="border-b border-zinc-800/50 hover:bg-zinc-900/30">
                      <td className="py-3 text-zinc-400">{b.date || b.dates?.[0]}</td>
                      <td className="py-3 text-white">{b.userName}</td>
                      <td className="py-3 text-zinc-400">{b.mountain}</td>
                      <td className="py-3 text-right font-mono text-white">${revenue.toFixed(2)}</td>
                      <td className="py-3 text-right font-mono text-red-400">-${commission.toFixed(2)}</td>
                      <td className="py-3 text-right font-mono text-[#39ff14] font-bold">${net.toFixed(2)}</td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Tax Note */}
      <Card className="!p-6 bg-amber-500/5 border-amber-500/20">
        <div className="flex gap-4">
          <AlertTriangle size={24} className="text-amber-400 flex-shrink-0" />
          <div>
            <h4 className="font-bold text-amber-400 mb-2">Tax Documentation</h4>
            <p className="text-sm text-zinc-300">
              This report summarizes all transactions for the selected period. Please consult with a tax professional for proper tax filing. 
              Keep records of all commissions paid to employees and partners for IRS reporting (Form 1099-MISC may be required for payments over $600/year).
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
}

function SettingsManagement() {
  const [adminCodename, setAdminCodename] = useState(MOCK_DB.settings.adminCodename);
  const [editingCodename, setEditingCodename] = useState(false);
  const [newCodename, setNewCodename] = useState('');

  const handleSaveCodename = () => {
    if (!newCodename.trim()) {
      alert('Codename cannot be empty');
      return;
    }
    MOCK_DB.settings.adminCodename = newCodename;
    setAdminCodename(newCodename);
    setEditingCodename(false);
    setNewCodename('');
    alert('Admin codename updated successfully!');
  };

  return (
    <div className="space-y-4">
      <h3 className="text-zinc-500 font-bold uppercase text-xs ml-2">System Settings</h3>
      
      <Card className="!p-6">
        <div className="flex items-start gap-4 mb-4">
          <div className="w-12 h-12 rounded-full bg-[#39ff14]/10 flex items-center justify-center flex-shrink-0">
            <Lock size={24} className="text-[#39ff14]" />
          </div>
          <div className="flex-1">
            <h4 className="font-bold text-white text-lg mb-1">Admin Access Codename</h4>
            <p className="text-sm text-zinc-400">Change the password required for full admin access</p>
          </div>
        </div>

        {!editingCodename ? (
          <div className="bg-[#1a1a1a] p-4 rounded-xl border border-zinc-800">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-xs text-zinc-500 mb-1">Current Codename</div>
                <div className="font-mono text-white">{'•'.repeat(adminCodename.length)}</div>
              </div>
              <button
                onClick={() => {
                  setEditingCodename(true);
                  setNewCodename(adminCodename);
                }}
                className="px-4 py-2 bg-[#39ff14] text-black rounded-lg text-sm font-bold hover:brightness-110"
              >
                Change
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <Input
              label="New Admin Codename"
              type="text"
              value={newCodename}
              onChange={(e) => setNewCodename(e.target.value)}
              placeholder="Enter new codename"
            />
            <div className="flex gap-2">
              <button
                onClick={handleSaveCodename}
                className="flex-1 py-2 bg-[#39ff14] text-black rounded-xl font-bold text-sm hover:brightness-110"
              >
                Save Changes
              </button>
              <button
                onClick={() => {
                  setEditingCodename(false);
                  setNewCodename('');
                }}
                className="px-4 py-2 bg-zinc-800 text-white rounded-xl font-bold text-sm hover:bg-zinc-700"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}

function EmployeeManagement() {
  // Ensure MOCK_DB.employees is always an array
  if (!MOCK_DB || !Array.isArray(MOCK_DB.employees)) {
    if (!MOCK_DB) MOCK_DB = { employees: [] };
    if (!MOCK_DB.employees) MOCK_DB.employees = [];
  }
  
  const [employees, setEmployees] = useState(() => {
    try {
      return Array.isArray(MOCK_DB.employees) ? [...MOCK_DB.employees] : [];
    } catch (e) {
      console.error('Error initializing employees:', e);
      return [];
    }
  });
  
  const [filterText, setFilterText] = useState('');
  const [editEmployee, setEditEmployee] = useState(null);
  const [editName, setEditName] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editMountains, setEditMountains] = useState([]);
  const [editPosition, setEditPosition] = useState('');
  const [editCodeword, setEditCodeword] = useState('');
  const [editCommission, setEditCommission] = useState('10');
  const [showAddForm, setShowAddForm] = useState(false);
  const [error, setError] = useState(null);

  const MOUNTAINS = ['Vail', 'Breckenridge', 'Beaver Creek', 'Keystone', 'Aspen', 'Snowmass', 'Copper', 'Winter Park', 'Steamboat'];

  useEffect(() => {
    try {
      console.log('EmployeeManagement mounted. Employees count:', MOCK_DB.employees?.length || 0);
      if (Array.isArray(MOCK_DB.employees)) {
        setEmployees([...MOCK_DB.employees]);
      }
    } catch (e) {
      console.error('Error in useEffect:', e);
      setError('Failed to load employees');
    }
  }, []);

  const startEdit = (emp) => {
    try {
      if (!emp) return;
      setEditEmployee(emp);
      setEditName(emp.name || '');
      setEditEmail(emp.email || '');
      setEditPhone(emp.phone || '');
      setEditMountains(Array.isArray(emp.mountains) ? emp.mountains : []);
      setEditPosition(emp.position || '');
      setEditCodeword(emp.codeword || '');
      setEditCommission(((emp.commission || 0.10) * 100).toString());
      setShowAddForm(false);
    } catch (e) {
      console.error('Error in startEdit:', e);
    }
  };

  const handleSave = () => {
    try {
      if (!editEmployee) return;
      const empIndex = MOCK_DB.employees.findIndex(e => e.id === editEmployee.id);
      if (empIndex !== -1) {
        MOCK_DB.employees[empIndex] = {
          ...MOCK_DB.employees[empIndex],
          name: editName,
          email: editEmail,
          phone: editPhone,
          mountains: editMountains,
          position: editPosition,
          codeword: editCodeword,
          commission: parseFloat(editCommission) / 100
        };
        setEmployees([...MOCK_DB.employees]);
      }
      setEditEmployee(null);
    } catch (e) {
      console.error('Error in handleSave:', e);
      alert('Error saving employee');
    }
  };

  const handleAdd = () => {
    try {
      if (!editName || !editEmail || editMountains.length === 0 || !editCodeword) {
        alert('Please fill in all required fields including codeword and at least one mountain.');
        return;
      }
      const refCode = `${editName.split(' ')[0].toUpperCase()}-${editMountains[0].substring(0, 4).toUpperCase()}`;
      const newEmployee = {
        id: `emp-${Date.now()}`,
        name: editName,
        email: editEmail,
        phone: editPhone,
        mountains: editMountains,
        position: editPosition,
        codeword: editCodeword,
        referralCode: refCode,
        commission: parseFloat(editCommission) / 100,
        hireDate: new Date().toISOString().split('T')[0]
      };
      MOCK_DB.employees.push(newEmployee);
      setEmployees([...MOCK_DB.employees]);
      setShowAddForm(false);
      setEditName('');
      setEditEmail('');
      setEditPhone('');
      setEditMountains([]);
      setEditPosition('');
      setEditCodeword('');
      setEditCommission('10');
    } catch (e) {
      console.error('Error in handleAdd:', e);
      alert('Error adding employee');
    }
  };

  const handleDelete = (id) => {
    try {
      if (!window.confirm('Delete this employee?')) return;
      MOCK_DB.employees = MOCK_DB.employees.filter(e => e.id !== id);
      setEmployees([...MOCK_DB.employees]);
    } catch (e) {
      console.error('Error in handleDelete:', e);
      alert('Error deleting employee');
    }
  };

  const displayedEmployees = useMemo(() => {
    try {
      if (!Array.isArray(employees)) {
        console.warn('employees is not an array:', employees);
        return [];
      }
      
      if (employees.length === 0) {
        return [];
      }
      
      if (!filterText || filterText.trim() === '') {
        return employees;
      }
      
      const lower = filterText.toLowerCase().trim();
      return employees.filter(emp => {
        if (!emp || typeof emp !== 'object') return false;
        
        const name = String(emp.name || '').toLowerCase();
        const email = String(emp.email || '').toLowerCase();
        const position = String(emp.position || '').toLowerCase();
        const mountains = Array.isArray(emp.mountains) ? emp.mountains : [];
        
        return name.includes(lower) || 
               email.includes(lower) ||
               position.includes(lower) ||
               mountains.some(m => String(m || '').toLowerCase().includes(lower));
      });
    } catch (error) {
      console.error('Error filtering employees:', error);
      return [];
    }
  }, [employees, filterText]);

  console.log('EmployeeManagement render - employees:', employees?.length, 'displayed:', displayedEmployees?.length);

  // Error state
  if (error) {
    return (
      <div className="space-y-4">
        <div className="text-center p-8 text-red-500">
          <p className="font-bold">Error: {error}</p>
          <button 
            onClick={() => {
              setError(null);
              setEmployees([...MOCK_DB.employees]);
            }}
            className="mt-4 px-4 py-2 bg-[#39ff14] text-black rounded-xl font-bold"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  // Data validation
  if (!Array.isArray(employees)) {
    return (
      <div className="space-y-4">
        <div className="text-center p-8 text-yellow-500">
          <p>Employee data is loading...</p>
        </div>
      </div>
    );
  }

  // Wrap entire return in try-catch
  try {
    return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-zinc-500 font-bold uppercase text-xs ml-2">Employees ({employees?.length || 0})</h3>
        <button 
          onClick={() => {
            setShowAddForm(true);
            setEditEmployee(null);
            setEditName('');
            setEditEmail('');
            setEditPhone('');
            setEditMountains([]);
            setEditPosition('');
            setEditCodeword('');
            setEditCommission('10');
          }}
          className="px-4 py-2 bg-[#39ff14] text-black rounded-xl text-xs font-bold hover:brightness-110"
        >
          + Add Employee
        </button>
      </div>

      <div className="relative mb-4">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" size={18} />
        <input 
          type="text" 
          placeholder="Search by name, email, mountain, or position..." 
          value={filterText}
          onChange={(e) => setFilterText(e.target.value)}
          className="w-full bg-[#1a1a1a] border border-zinc-800 rounded-xl py-3 pl-12 pr-4 text-sm text-white placeholder-zinc-600 focus:outline-none focus:border-[#39ff14]"
        />
      </div>

      {showAddForm && (
        <Card className="!p-4 border-[#39ff14] bg-[#39ff14]/5">
          <h4 className="font-bold text-white mb-3">Add New Employee</h4>
          <div className="space-y-3">
            <Input label="Full Name" value={editName} onChange={(e) => setEditName(e.target.value)} placeholder="John Doe" />
            <Input label="Email" type="email" value={editEmail} onChange={(e) => setEditEmail(e.target.value)} placeholder="john@oneupsportz.com" />
            <Input label="Phone" value={editPhone} onChange={(e) => setEditPhone(e.target.value)} placeholder="(555) 000-0000" />
            <div>
              <label className="block text-zinc-500 text-xs font-bold mb-2 ml-4">Assigned Mountains</label>
              <div className="bg-[#1a1a1a] rounded-2xl border border-zinc-800 p-4">
                <div className="grid grid-cols-2 gap-2">
                  {MOUNTAINS.map(m => (
                    <label key={m} className="flex items-center gap-2 text-white text-sm cursor-pointer hover:text-[#39ff14]">
                      <input
                        type="checkbox"
                        checked={editMountains.includes(m)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setEditMountains([...editMountains, m]);
                          } else {
                            setEditMountains(editMountains.filter(mt => mt !== m));
                          }
                        }}
                        className="w-4 h-4 rounded border-zinc-600 text-[#39ff14] focus:ring-[#39ff14]"
                      />
                      {m}
                    </label>
                  ))}
                </div>
              </div>
            </div>
            <Input label="Position" value={editPosition} onChange={(e) => setEditPosition(e.target.value)} placeholder="Rental Manager" />
            <Input label="Login Codeword" value={editCodeword} onChange={(e) => setEditCodeword(e.target.value)} placeholder="Unique password for Admin access" />
            <Input label="Commission (%)" type="number" value={editCommission} onChange={(e) => setEditCommission(e.target.value)} placeholder="10" />
            <div className="flex gap-2">
              <button onClick={handleAdd} className="flex-1 py-2 bg-[#39ff14] text-black rounded-xl font-bold text-sm">Add Employee</button>
              <button onClick={() => setShowAddForm(false)} className="px-4 py-2 bg-zinc-800 text-white rounded-xl font-bold text-sm">Cancel</button>
            </div>
          </div>
        </Card>
      )}

      <div className="space-y-3">
        {displayedEmployees.length === 0 ? (
          <div className="text-center p-8 text-zinc-500">No employees found.</div>
        ) : (
          displayedEmployees.map(emp => (
            <div key={emp.id} className="bg-[#1a1a1a] p-4 rounded-2xl border border-zinc-800">
              {editEmployee?.id === emp.id ? (
                <div className="space-y-3">
                  <Input label="Full Name" value={editName} onChange={(e) => setEditName(e.target.value)} />
                  <Input label="Email" type="email" value={editEmail} onChange={(e) => setEditEmail(e.target.value)} />
                  <Input label="Phone" value={editPhone} onChange={(e) => setEditPhone(e.target.value)} />
                  <div>
                    <label className="block text-zinc-500 text-xs font-bold mb-2 ml-4">Assigned Mountains (Select All That Apply)</label>
                    <div className="bg-black rounded-2xl border border-zinc-800 p-4">
                      <div className="grid grid-cols-2 gap-2">
                        {MOUNTAINS.map(m => (
                          <label key={m} className="flex items-center gap-2 text-white cursor-pointer">
                            <input
                              type="checkbox"
                              checked={editMountains.includes(m)}
                              onChange={(e) => {
                                if (e.target.checked) {
                                  setEditMountains([...editMountains, m]);
                                } else {
                                  setEditMountains(editMountains.filter(mt => mt !== m));
                                }
                              }}
                              className="w-4 h-4 accent-[#39ff14]"
                            />
                            <span className="text-sm">{m}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                  </div>
                  <Input label="Position" value={editPosition} onChange={(e) => setEditPosition(e.target.value)} />
                  <Input label="Login Codeword" value={editCodeword} onChange={(e) => setEditCodeword(e.target.value)} placeholder="Unique password" />
                  <Input label="Commission (%)" type="number" value={editCommission} onChange={(e) => setEditCommission(e.target.value)} placeholder="10" />
                  <div className="flex gap-2">
                    <button onClick={handleSave} className="flex-1 py-2 bg-[#39ff14] text-black rounded-xl font-bold text-sm">Save</button>
                    <button onClick={() => setEditEmployee(null)} className="px-4 py-2 bg-zinc-800 text-white rounded-xl font-bold text-sm">Cancel</button>
                  </div>
                </div>
              ) : (
                <div className="flex justify-between items-center">
                  <div className="flex-1">
                    <div className="font-bold text-white flex items-center gap-2 flex-wrap">
                      <span>{emp.name}</span>
                      {(emp.mountains || []).map((mountain, idx) => (
                        <span key={idx} className="text-[10px] font-bold bg-[#39ff14]/20 text-[#39ff14] px-2 py-0.5 rounded border border-[#39ff14]/30">
                          {mountain}
                        </span>
                      ))}
                    </div>
                    <div className="text-xs text-zinc-500">{emp.email}</div>
                    <div className="text-xs text-zinc-400 mt-1 flex items-center gap-1">
                      <Phone size={10} /> {emp.phone || 'N/A'}
                    </div>
                    <div className="text-xs text-zinc-400 mt-1">{emp.position} • Hired: {emp.hireDate}</div>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => startEdit(emp)} className="px-3 py-1 bg-zinc-800 text-white rounded-lg text-xs font-bold hover:bg-zinc-700">Edit</button>
                    <button onClick={() => handleDelete(emp.id)} className="px-3 py-1 bg-red-900/20 text-red-400 rounded-lg text-xs font-bold hover:bg-red-900/40">Delete</button>
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
    );
  } catch (renderError) {
    console.error('EmployeeManagement render error:', renderError);
    return (
      <div className="space-y-4">
        <div className="text-center p-8 text-red-500">
          <p className="font-bold">Failed to render employee page</p>
          <p className="text-sm mt-2">{renderError.message}</p>
          <button 
            onClick={() => window.location.reload()}
            className="mt-4 px-4 py-2 bg-[#39ff14] text-black rounded-xl font-bold"
          >
            Reload Page
          </button>
        </div>
      </div>
    );
  }
}

function PartnerManagement() {
  // Ensure MOCK_DB.users is always an array
  if (!MOCK_DB || !Array.isArray(MOCK_DB.users)) {
    if (!MOCK_DB) MOCK_DB = { users: [] };
    if (!MOCK_DB.users) MOCK_DB.users = [];
  }
  
  const [partners, setPartners] = useState(() => {
    try {
      return Array.isArray(MOCK_DB.users) ? MOCK_DB.users.filter(u => u.role === 'partner') : [];
    } catch (e) {
      console.error('Error initializing partners:', e);
      return [];
    }
  });
  
  const [filterText, setFilterText] = useState('');
  const [editPartner, setEditPartner] = useState(null);
  const [editName, setEditName] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editCompany, setEditCompany] = useState('');
  const [editCodeword, setEditCodeword] = useState('');
  const [editCommission, setEditCommission] = useState('15');
  const [showAddForm, setShowAddForm] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    try {
      const partnerList = Array.isArray(MOCK_DB.users) ? MOCK_DB.users.filter(u => u.role === 'partner') : [];
      setPartners(partnerList);
    } catch (e) {
      console.error('Error in useEffect:', e);
      setError('Failed to load partners');
    }
  }, []);

  const startEdit = (partner) => {
    try {
      if (!partner) return;
      setEditPartner(partner);
      setEditName(partner.name || partner.displayName || '');
      setEditEmail(partner.email || '');
      setEditPhone(partner.phone || '');
      setEditCompany(partner.companyName || '');
      setEditCodeword(partner.codeword || '');
      setEditCommission(((partner.commission || 0.15) * 100).toString());
    } catch (e) {
      console.error('Error starting edit:', e);
      setError('Failed to edit partner');
    }
  };

  const handleSave = () => {
    try {
      if (!editPartner || !editName || !editEmail || !editCodeword) {
        alert('Name, email, and codeword are required');
        return;
      }

      const partnerIndex = MOCK_DB.users.findIndex(u => u.id === editPartner.id);
      if (partnerIndex !== -1) {
        MOCK_DB.users[partnerIndex] = {
          ...MOCK_DB.users[partnerIndex],
          name: editName,
          displayName: editName,
          email: editEmail,
          phone: editPhone,
          companyName: editCompany,
          codeword: editCodeword,
          commission: parseFloat(editCommission) / 100
        };
        setPartners(MOCK_DB.users.filter(u => u.role === 'partner'));
        setEditPartner(null);
      }
    } catch (e) {
      console.error('Error saving partner:', e);
      setError('Failed to save partner');
    }
  };

  const handleAdd = () => {
    try {
      if (!editName || !editEmail || !editCodeword) {
        alert('Name, email, and codeword are required');
        return;
      }

      const newPartner = {
        id: `partner-${Date.now()}`,
        name: editName,
        displayName: editName,
        email: editEmail,
        phone: editPhone,
        companyName: editCompany,
        codeword: editCodeword,
        commission: parseFloat(editCommission) / 100,
        role: 'partner',
        referralCode: `${editName.split(' ')[0].toUpperCase()}-PARTNER`,
        hasSignedWaiver: false,
        waiversSigned: []
      };

      MOCK_DB.users.push(newPartner);
      setPartners(MOCK_DB.users.filter(u => u.role === 'partner'));
      setShowAddForm(false);
      setEditName('');
      setEditEmail('');
      setEditPhone('');
      setEditCompany('');
      setEditCodeword('');
      setEditCommission('15');
    } catch (e) {
      console.error('Error adding partner:', e);
      setError('Failed to add partner');
    }
  };

  const handleDelete = (id) => {
    try {
      if (window.confirm('Delete this partner? This cannot be undone.')) {
        MOCK_DB.users = MOCK_DB.users.filter(u => u.id !== id);
        setPartners(MOCK_DB.users.filter(u => u.role === 'partner'));
      }
    } catch (e) {
      console.error('Error deleting partner:', e);
      setError('Failed to delete partner');
    }
  };

  const displayedPartners = partners.filter(p => 
    !filterText || 
    p.name?.toLowerCase().includes(filterText.toLowerCase()) ||
    p.displayName?.toLowerCase().includes(filterText.toLowerCase()) ||
    p.email?.toLowerCase().includes(filterText.toLowerCase()) ||
    p.companyName?.toLowerCase().includes(filterText.toLowerCase())
  );

  try {
    return (
      <div className="space-y-6 pb-20 animate-fade-in">
        <div className="flex items-center gap-4 mb-4">
          <h2 className="text-2xl font-bold">Partner Management</h2>
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/50 text-red-500 p-4 rounded-xl">
            {error}
          </div>
        )}

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" size={18} />
          <input
            type="text"
            placeholder="Search partners by name, email, or company..."
            value={filterText}
            onChange={(e) => setFilterText(e.target.value)}
            className="w-full bg-[#1a1a1a] border border-zinc-800 rounded-xl py-3 pl-12 pr-4 text-sm text-white placeholder-zinc-600 focus:outline-none focus:border-[#39ff14]"
          />
        </div>

        {/* Add Partner Button */}
        {!showAddForm && !editPartner && (
          <button
            onClick={() => setShowAddForm(true)}
            className="w-full py-3 bg-amber-400 text-black rounded-xl font-bold hover:bg-amber-300 transition-colors"
          >
            + Add New Partner
          </button>
        )}

        {/* Add Partner Form */}
        {showAddForm && (
          <div className="bg-[#1a1a1a] p-6 rounded-2xl border border-zinc-800 space-y-4">
            <h3 className="font-bold text-lg mb-4">Add New Partner</h3>
            <Input label="Partner Name" value={editName} onChange={(e) => setEditName(e.target.value)} placeholder="John Smith" />
            <Input label="Email" type="email" value={editEmail} onChange={(e) => setEditEmail(e.target.value)} placeholder="john@company.com" />
            <Input label="Phone" value={editPhone} onChange={(e) => setEditPhone(e.target.value)} placeholder="(555) 123-4567" />
            <Input label="Company Name" value={editCompany} onChange={(e) => setEditCompany(e.target.value)} placeholder="ABC Rentals" />
            <Input label="Login Codeword" value={editCodeword} onChange={(e) => setEditCodeword(e.target.value)} placeholder="Unique password for Partner Portal access" />
            <Input label="Commission (%)" type="number" value={editCommission} onChange={(e) => setEditCommission(e.target.value)} placeholder="15" />
            <div className="flex gap-2">
              <button onClick={handleAdd} className="flex-1 py-2 bg-amber-400 text-black rounded-xl font-bold text-sm">Add Partner</button>
              <button onClick={() => setShowAddForm(false)} className="px-4 py-2 bg-zinc-800 text-white rounded-xl font-bold text-sm">Cancel</button>
            </div>
          </div>
        )}

        {/* Partner List */}
        <div className="space-y-3">
          {displayedPartners.length === 0 ? (
            <div className="text-center p-8 text-zinc-500">No partners found.</div>
          ) : (
            displayedPartners.map(partner => (
              <div key={partner.id} className="bg-[#1a1a1a] p-4 rounded-2xl border border-zinc-800">
                {editPartner?.id === partner.id ? (
                  <div className="space-y-4">
                    <h3 className="font-bold text-lg mb-4">Edit Partner</h3>
                    <Input label="Partner Name" value={editName} onChange={(e) => setEditName(e.target.value)} />
                    <Input label="Email" type="email" value={editEmail} onChange={(e) => setEditEmail(e.target.value)} />
                    <Input label="Phone" value={editPhone} onChange={(e) => setEditPhone(e.target.value)} />
                    <Input label="Company Name" value={editCompany} onChange={(e) => setEditCompany(e.target.value)} />
                    <Input label="Login Codeword" value={editCodeword} onChange={(e) => setEditCodeword(e.target.value)} placeholder="Unique password" />
                    <Input label="Commission (%)" type="number" value={editCommission} onChange={(e) => setEditCommission(e.target.value)} placeholder="15" />
                    <div className="flex gap-2">
                      <button onClick={handleSave} className="flex-1 py-2 bg-amber-400 text-black rounded-xl font-bold text-sm">Save</button>
                      <button onClick={() => setEditPartner(null)} className="px-4 py-2 bg-zinc-800 text-white rounded-xl font-bold text-sm">Cancel</button>
                    </div>
                  </div>
                ) : (
                  <div className="flex justify-between items-center">
                    <div className="flex-1">
                      <div className="font-bold text-white">{partner.name || partner.displayName}</div>
                      {partner.companyName && <div className="text-sm text-amber-400">{partner.companyName}</div>}
                      <div className="text-xs text-zinc-500">{partner.email}</div>
                      {partner.phone && <div className="text-xs text-zinc-500">{partner.phone}</div>}
                      <div className="text-xs text-zinc-600 mt-1">
                        Commission: {((partner.commission || 0.15) * 100).toFixed(0)}% • Code: {partner.referralCode || 'N/A'}
                      </div>
                      {(partner.routingNumber && partner.accountNumber) ? (
                        <div className="text-xs text-emerald-500 mt-1 flex items-center gap-1">
                          <Check size={12} /> Direct Deposit: Submitted
                        </div>
                      ) : (
                        <div className="text-xs text-amber-500 mt-1">
                          ⚠️ Direct Deposit: Pending Setup
                        </div>
                      )}
                    </div>
                    <div className="flex gap-2">
                      <button onClick={() => startEdit(partner)} className="px-3 py-1 bg-zinc-800 text-white rounded-lg text-xs font-bold hover:bg-zinc-700">Edit</button>
                      <button onClick={() => handleDelete(partner.id)} className="px-3 py-1 bg-red-900/20 text-red-400 rounded-lg text-xs font-bold hover:bg-red-900/40">Delete</button>
                    </div>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    );
  } catch (renderError) {
    console.error('PartnerManagement render error:', renderError);
    return (
      <div className="space-y-4">
        <div className="text-center p-8 text-red-500">
          <p className="font-bold">Failed to render partner page</p>
          <p className="text-sm mt-2">{renderError.message}</p>
          <button 
            onClick={() => window.location.reload()}
            className="mt-4 px-4 py-2 bg-amber-400 text-black rounded-xl font-bold"
          >
            Reload Page
          </button>
        </div>
      </div>
    );
  }
}

function AdminScreen({ setView, adminPermissions }) {
  // Ensure MOCK_DB integrity
  ensureMockDBIntegrity();
  
  const isFullAdmin = adminPermissions?.isFullAdmin !== false; // Default to true if not specified
  const employeeMountains = adminPermissions?.employeeMountains || [];

  const [allBookings, setAllBookings] = useState(MOCK_DB.bookings);
  const [allEvents, setAllEvents] = useState(MOCK_DB.events);
  const [totalRevenue, setTotalRevenue] = useState(0);
  const [activeTab, setActiveTab] = useState('bookings'); // 'bookings', 'users', 'events', 'waivers', 'employees'
  const [sortBy, setSortBy] = useState('date'); 
  const [filterText, setFilterText] = useState('');
  const [eventForm, setEventForm] = useState({ title: '', mountain: 'Vail', date: '', startTime: '09:00', endTime: '17:00', description: '', spots: 50, price: 0 });
  const [eventLoading, setEventLoading] = useState(false);

  // Database Reset Function (Removed logic, kept stub)
  const nukeDatabase = () => {
    alert("Database reset functionality has been disabled.");
  };

  const cancelBooking = (id) => {
      if(window.confirm("Are you sure you want to cancel and refund this booking?")) {
          // Track cancellation
          trackBookingCancelled(id, 'user_cancelled');
          
          // Remove from mock DB
          MOCK_DB.bookings = MOCK_DB.bookings.filter(b => b.id !== id);
          // FIX: Update local state to force render
          setAllBookings([...MOCK_DB.bookings]); 
      }
  };

  useEffect(() => {
      // Calculate revenue
      const filteredBookingsForRevenue = !isFullAdmin && employeeMountains.length > 0
        ? allBookings.filter(b => employeeMountains.includes(b.mountain))
        : allBookings;

      if (!isFullAdmin && employeeMountains.length > 0) {
        // For employees: calculate commissionable revenue only
        const employee = MOCK_DB.employees.find(emp => JSON.stringify(emp.mountains) === JSON.stringify(employeeMountains));
        const commissionableRevenue = filteredBookingsForRevenue.reduce((acc, curr) => {
          if (curr.isSeasonPass && curr.bikes === 1) {
            return acc;
          }
          
          const days = curr.dates ? curr.dates.length : 1;
          let bikes = curr.bikes || 1;
          
          if (curr.isSeasonPass && bikes > 1) {
            bikes = bikes - 1;
          }
          
          let gearCost = 0;
          if (curr.gearSelections) {
            curr.gearSelections.forEach(g => {
              if(g.helmet !== 'None') gearCost += 20;
              if(g.boots !== 'None') gearCost += 20;
            });
          }
          return acc + (((125 * bikes) + gearCost) * days);
        }, 0);
        setTotalRevenue(commissionableRevenue * (employee?.commission || 0.10));
      } else {
        // For full admin: calculate total revenue
        const revenue = filteredBookingsForRevenue.reduce((acc, curr) => {
          const days = curr.dates ? curr.dates.length : 1;
          const bikes = curr.bikes || 1;
          let gearCost = 0;
          if (curr.gearSelections) {
            curr.gearSelections.forEach(g => {
              if(g.helmet !== 'None') gearCost += 20;
              if(g.boots !== 'None') gearCost += 20;
            });
          }
          return acc + (((125 * bikes) + gearCost) * days);
        }, 0);
        setTotalRevenue(revenue);
      }
  }, [allBookings, isFullAdmin, employeeMountains]);

  const displayedBookings = useMemo(() => {
    let data = [...allBookings];
    
    // Filter by employee mountains if limited access
    if (!isFullAdmin && employeeMountains.length > 0) {
        data = data.filter(b => employeeMountains.includes(b.mountain));
    }
    
    // Filter
    if (filterText) {
        const lower = filterText.toLowerCase();
        data = data.filter(b => 
            (b.userName && b.userName.toLowerCase().includes(lower)) ||
            (b.userEmail && b.userEmail.toLowerCase().includes(lower)) ||
            (b.mountain && b.mountain.toLowerCase().includes(lower))
        );
    }

    // Sort
    if (sortBy === 'date') {
      return data.sort((a, b) => new Date(a.date || a.dates[0]) - new Date(b.date || b.dates[0]));
    } else {
      return data.sort((a, b) => (a.mountain || '').localeCompare(b.mountain || ''));
    }
  }, [allBookings, sortBy, filterText]);

  const handleCreateEvent = () => {
    if (!eventForm.title || !eventForm.date) {
      alert('Please fill in event title and date');
      return;
    }
    setEventLoading(true);
    setTimeout(() => {
      const newEvent = {
        id: 'event-' + Date.now(),
        title: eventForm.title,
        mountain: eventForm.mountain,
        date: eventForm.date,
        startTime: eventForm.startTime,
        endTime: eventForm.endTime,
        description: eventForm.description,
        spots: parseInt(eventForm.spots),
        registered: 0,
        price: parseFloat(eventForm.price) || 0,
        createdAt: new Date().toISOString().split('T')[0]
      };
      MOCK_DB.events.push(newEvent);
      setAllEvents([...MOCK_DB.events]);
      setEventForm({ title: '', mountain: 'Vail', date: '', startTime: '09:00', endTime: '17:00', description: '', spots: 50, price: 0 });
      setEventLoading(false);
      alert('Event created successfully!');
    }, 800);
  };

  const handleDeleteEvent = (id) => {
    if (window.confirm('Delete this event?')) {
      MOCK_DB.events = MOCK_DB.events.filter(e => e.id !== id);
      setAllEvents([...MOCK_DB.events]);
    }
  };

  return (
    <div className="space-y-6 pb-20 animate-fade-in">
       <div className="flex items-center gap-4 mb-4">
        {/* Removed back button */}
        <h2 className="text-2xl font-bold">{isFullAdmin ? 'Admin Dashboard' : 'Employee Portal'}</h2>
      </div>
      
      {/* Tabs */}
      <div className="flex gap-1 bg-[#1a1a1a] rounded-xl p-1 border border-zinc-800 mb-6 overflow-x-auto">
          <button onClick={() => setActiveTab('bookings')} className={`px-4 py-2 rounded-lg text-sm font-bold transition-all flex items-center justify-center gap-2 whitespace-nowrap ${activeTab === 'bookings' ? 'bg-[#39ff14] text-black' : 'text-zinc-400 hover:text-white'}`}>
              <Calendar size={16} /> Bookings
          </button>
          {!isFullAdmin && (
            <>
              <button onClick={() => setActiveTab('earnings')} className={`px-4 py-2 rounded-lg text-sm font-bold transition-all flex items-center justify-center gap-2 whitespace-nowrap ${activeTab === 'earnings' ? 'bg-[#39ff14] text-black' : 'text-zinc-400 hover:text-white'}`}>
                  <DollarSign size={16} /> Earnings
              </button>
            </>
          )}
          {isFullAdmin && (
            <button onClick={() => setActiveTab('events')} className={`px-4 py-2 rounded-lg text-sm font-bold transition-all flex items-center justify-center gap-2 whitespace-nowrap ${activeTab === 'events' ? 'bg-[#39ff14] text-black' : 'text-zinc-400 hover:text-white'}`}>
                <Zap size={16} /> Events
            </button>
          )}
          {isFullAdmin && (
            <button onClick={() => setActiveTab('users')} className={`px-4 py-2 rounded-lg text-sm font-bold transition-all flex items-center justify-center gap-2 whitespace-nowrap ${activeTab === 'users' ? 'bg-[#39ff14] text-black' : 'text-zinc-400 hover:text-white'}`}>
                <UserCog size={16} /> Users
            </button>
          )}
          <button onClick={() => setActiveTab('waivers')} className={`px-4 py-2 rounded-lg text-sm font-bold transition-all flex items-center justify-center gap-2 whitespace-nowrap ${activeTab === 'waivers' ? 'bg-[#39ff14] text-black' : 'text-zinc-400 hover:text-white'}`}>
              <ShieldCheck size={16} /> Waivers
          </button>
          {isFullAdmin && (
            <button onClick={() => setActiveTab('employees')} className={`px-4 py-2 rounded-lg text-sm font-bold transition-all flex items-center justify-center gap-2 whitespace-nowrap ${activeTab === 'employees' ? 'bg-[#39ff14] text-black' : 'text-zinc-400 hover:text-white'}`}>
                <Briefcase size={16} /> Employees
            </button>
          )}
          {isFullAdmin && (
            <button onClick={() => setActiveTab('partners')} className={`px-4 py-2 rounded-lg text-sm font-bold transition-all flex items-center justify-center gap-2 whitespace-nowrap ${activeTab === 'partners' ? 'bg-[#39ff14] text-black' : 'text-zinc-400 hover:text-white'}`}>
                <Building2 size={16} /> Partners
            </button>
          )}
          {isFullAdmin && (
            <button onClick={() => setActiveTab('reports')} className={`px-4 py-2 rounded-lg text-sm font-bold transition-all flex items-center justify-center gap-2 whitespace-nowrap ${activeTab === 'reports' ? 'bg-[#39ff14] text-black' : 'text-zinc-400 hover:text-white'}`}>
                <TrendingUp size={16} /> Reports
            </button>
          )}
          {isFullAdmin && (
            <button onClick={() => setActiveTab('settings')} className={`px-4 py-2 rounded-lg text-sm font-bold transition-all flex items-center justify-center gap-2 whitespace-nowrap ${activeTab === 'settings' ? 'bg-[#39ff14] text-black' : 'text-zinc-400 hover:text-white'}`}>
                <Settings size={16} /> Settings
            </button>
          )}
      </div>

      {/* Bookings Tab Content */}
      {activeTab === 'bookings' && (
          <>
              {/* Stats Overview */}
              <div className="grid grid-cols-2 gap-4">
                <Card className="text-center !p-4">
                  <div className="text-zinc-500 text-xs font-bold uppercase mb-2">{isFullAdmin ? 'Total Revenue' : 'Your Earnings'}</div>
                  <div className="text-2xl font-black text-[#39ff14]">${totalRevenue.toLocaleString()}</div>
                </Card>
                <Card className="text-center !p-4">
                  <div className="text-zinc-500 text-xs font-bold uppercase mb-2">{isFullAdmin ? 'Active Bookings' : 'Your Bookings'}</div>
                  <div className="text-2xl font-black text-white">{displayedBookings.length}</div>
                </Card>
              </div>

              {/* Controls */}
              <div className="flex flex-col gap-3">
                <div className="flex items-center justify-between ml-2">
                    <h3 className="text-zinc-500 font-bold uppercase text-xs">Reservations ({displayedBookings.length})</h3>
                    <div className="flex bg-[#1a1a1a] rounded-lg p-1 border border-zinc-800">
                        <button onClick={() => setSortBy('date')} className={`px-3 py-1 rounded-md text-[10px] font-bold transition-all ${sortBy === 'date' ? 'bg-[#39ff14] text-black' : 'text-zinc-500 hover:text-white'}`}>Date</button>
                        <button onClick={() => setSortBy('location')} className={`px-3 py-1 rounded-md text-[10px] font-bold transition-all ${sortBy === 'location' ? 'bg-[#39ff14] text-black' : 'text-zinc-500 hover:text-white'}`}>Location</button>
                    </div>
                </div>
                <div className="relative">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" size={18} />
                    <input 
                        type="text" 
                        placeholder="Search by name, email, or location..." 
                        value={filterText}
                        onChange={(e) => setFilterText(e.target.value)}
                        className="w-full bg-[#1a1a1a] border border-zinc-800 rounded-xl py-3 pl-12 pr-4 text-sm text-white placeholder-zinc-600 focus:outline-none focus:border-[#39ff14]"
                    />
                </div>
              </div>

              {/* Bookings List */}
              <div className="space-y-3">
                  {displayedBookings.length === 0 ? <div className="text-center p-8 text-zinc-500">No bookings found.</div> : displayedBookings.map(b => (
                     <div key={b.id} className="bg-[#121212] p-4 rounded-2xl border border-zinc-800 hover:border-zinc-700 transition-colors">
                        <div className="flex justify-between items-start mb-4 border-b border-zinc-800/50 pb-3">
                          <div>
                            <div className="font-bold text-white text-lg flex items-center gap-2">
                              {b.userName || 'Unknown User'}
                              {/* BADGES: Season Pass & Waiver */}
                              {(() => {
                                const rider = MOCK_DB.users.find(u => u.id === b.userId);
                                return <>
                                  {rider?.seasonPass?.active && (
                                    <span className="ml-1 bg-[#39ff14]/20 text-[#39ff14] text-[10px] font-bold px-1.5 py-0.5 rounded border border-[#39ff14]/40">Season Pass</span>
                                  )}
                                  {rider?.waiversSigned?.length > 0 && (
                                    <span className="ml-1 bg-blue-500/20 text-blue-300 text-[10px] font-bold px-1.5 py-0.5 rounded border border-blue-400/30">Waiver Signed</span>
                                  )}
                                </>;
                              })()}
                            </div>
                            <span className="bg-[#39ff14]/10 text-[#39ff14] text-[10px] font-bold px-1.5 py-0.5 rounded">PAID</span>
                            <div className="text-xs text-zinc-500">{b.userEmail}</div>
                            {(() => {
                              const phoneNumber = b.userPhone || (MOCK_DB.users && Array.isArray(MOCK_DB.users) ? MOCK_DB.users.find(u => u.id === b.userId)?.phone : null);
                              return phoneNumber ? <div className="text-xs font-mono text-zinc-400 mt-0.5">📞 {phoneNumber}</div> : null;
                            })()}
                          </div>
                          <div className="text-right">
                            <div className="text-[10px] text-zinc-500 uppercase font-bold">Booking ID</div>
                            <div className="text-xs font-mono text-white">{b.id}</div>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4 text-sm">
                          <div>
                              <span className="text-zinc-500 text-[10px] uppercase font-bold block mb-1">Mountain</span>
                              <span className="font-bold text-white text-lg flex items-center gap-1"><Mountain size={14} className="text-[#39ff14]" /> {b.mountain}</span>
                          </div>
                          <div className="text-right">
                              <span className="text-zinc-500 text-[10px] uppercase font-bold block mb-1">Bikes Reserved</span>
                              <span className="font-bold text-white text-lg">{b.bikes}</span>
                          </div>
                          
                          <div className="col-span-2 bg-[#1a1a1a] rounded-xl p-3 border border-zinc-800/50">
                            <span className="text-zinc-500 text-[10px] uppercase font-bold block mb-2">Reservation Dates</span>
                            <div className="font-bold text-[#39ff14] flex flex-wrap gap-2">
                              {b.dates ? b.dates.map(d => <span key={d} className="bg-[#39ff14]/10 px-2 py-1 rounded border border-[#39ff14]/20">{d}</span>) : <span>{b.date}</span>}
                            </div>
                          </div>
                          
                          {/* Detailed Gear View */}
                          {b.gearSelections && (
                            <div className="col-span-2">
                                <span className="text-zinc-500 text-[10px] uppercase font-bold block mb-1">Gear & Add-ons</span>
                                <div className="space-y-1">
                                    {b.gearSelections.map((g, idx) => (
                                        <div key={idx} className="flex justify-between text-xs text-zinc-300 bg-[#1a1a1a] px-2 py-1.5 rounded border border-zinc-800/50">
                                            <span className="font-bold text-zinc-500">Rider {idx+1}</span>
                                            <span>
                                                {g.helmet !== 'None' ? `${g.helmet} Helm` : ''} 
                                                {g.helmet !== 'None' && g.boots !== 'None' ? ' + ' : ''}
                                                {g.boots !== 'None' ? `Sz ${g.boots} Boot` : ''}
                                                {g.helmet === 'None' && g.boots === 'None' ? 'No Gear' : ''}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                          )}
                        </div>

                        <div className="mt-4 pt-3 border-t border-zinc-800 flex justify-end">
                            <button 
                                onClick={() => cancelBooking(b.id)}
                                className="text-xs font-bold text-red-500 hover:text-red-400 bg-red-500/10 px-3 py-2 rounded-lg border border-red-500/30 flex items-center gap-2 transition-colors"
                            >
                                <Trash2 size={14} /> Cancel Reservation
                            </button>
                        </div>
                     </div>
                  ))}
              </div>
          </>
      )}

      {/* Events Tab Content */}
      {activeTab === 'events' && (
          <>
            {/* Create Event Form */}
            <Card className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold">Create New Event</h3>
                <Zap size={20} className="text-[#39ff14]" />
              </div>

              <Input 
                label="Event Title" 
                icon={Calendar}
                value={eventForm.title} 
                onChange={(e) => setEventForm({...eventForm, title: e.target.value})} 
                placeholder="e.g., Spring Championship" 
              />

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-zinc-500 text-xs font-bold mb-2 ml-4">Mountain</label>
                  <select 
                    value={eventForm.mountain} 
                    onChange={(e) => setEventForm({...eventForm, mountain: e.target.value})}
                    className={`w-full ${THEME.inputBg} rounded-2xl border border-zinc-800 text-white p-4 focus:outline-none focus:border-[#39ff14]`}
                  >
                    <option>Vail</option>
                    <option>Breckenridge</option>
                    <option>Keystone</option>
                    <option>A-Basin</option>
                  </select>
                </div>
                <Input 
                  label="Date" 
                  type="date"
                  value={eventForm.date} 
                  onChange={(e) => setEventForm({...eventForm, date: e.target.value})}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <Input 
                  label="Start Time" 
                  type="time"
                  value={eventForm.startTime} 
                  onChange={(e) => setEventForm({...eventForm, startTime: e.target.value})}
                />
                <Input 
                  label="End Time" 
                  type="time"
                  value={eventForm.endTime} 
                  onChange={(e) => setEventForm({...eventForm, endTime: e.target.value})}
                />
              </div>

              <Input 
                label="Description" 
                value={eventForm.description} 
                onChange={(e) => setEventForm({...eventForm, description: e.target.value})} 
                placeholder="Event details..." 
              />

              <div className="grid grid-cols-2 gap-3">
                <Input 
                  label="Available Spots" 
                  type="number"
                  value={eventForm.spots} 
                  onChange={(e) => setEventForm({...eventForm, spots: e.target.value})}
                />
                <Input 
                  label="Price ($)" 
                  type="number"
                  value={eventForm.price} 
                  onChange={(e) => setEventForm({...eventForm, price: e.target.value})}
                  placeholder="0 for free"
                />
              </div>

              <Button onClick={handleCreateEvent} disabled={eventLoading} className="!py-3">
                {eventLoading ? 'Creating...' : '+ Create Event'}
              </Button>
            </Card>

            {/* Events List */}
            <div className="space-y-3">
              <h3 className="text-lg font-bold">Upcoming Events ({allEvents.length})</h3>
              {allEvents.length === 0 ? (
                <Card className="text-center text-zinc-400 py-8">No events posted yet</Card>
              ) : (
                allEvents.map(evt => (
                  <Card key={evt.id} className="space-y-3">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h4 className="font-bold text-lg text-[#39ff14]">{evt.title}</h4>
                        <div className="text-sm text-zinc-400 mt-1">
                          <div>{evt.mountain} • {evt.date.split('-').reverse().join('/')} at {evt.startTime}</div>
                          {evt.price > 0 && <div className="text-amber-400 font-bold mt-1">${evt.price} per person</div>}
                          <div className="mt-1">{evt.description}</div>
                        </div>
                      </div>
                      <button 
                        onClick={() => handleDeleteEvent(evt.id)}
                        className="px-3 py-1 bg-red-500/10 border border-red-500/50 rounded-lg text-red-500 text-sm hover:bg-red-500 hover:text-white"
                      >
                        Delete
                      </button>
                    </div>
                    <div className="flex justify-between text-xs text-zinc-500 pt-2 border-t border-zinc-800">
                      <div>Spots: {evt.registered}/{evt.spots}</div>
                      <div>Posted: {evt.createdAt}</div>
                    </div>
                  </Card>
                ))
              )}
            </div>
          </>
      )}
      
      {/* Users Tab Content */}
      {activeTab === 'users' && (
          <UserManagement setAllBookings={setAllBookings} />
      )}

      {/* Waivers Tab Content */}
      {activeTab === 'waivers' && (
          <WaiverManagement />
      )}

      {/* Employees Tab Content */}
      {activeTab === 'employees' && (
          <EmployeeManagement />
      )}

      {/* Partners Tab Content */}
      {activeTab === 'partners' && isFullAdmin && (
          <PartnerManagement />
      )}

      {/* Settings Tab */}
      {/* Financial Reports Tab */}
      {activeTab === 'reports' && isFullAdmin && (
        <FinancialReports />
      )}

      {activeTab === 'settings' && isFullAdmin && (
        <SettingsManagement />
      )}

      {/* Employee Earnings Tab */}
      {activeTab === 'earnings' && !isFullAdmin && (
        <>
          {employeeMountains.length > 0 ? (
            <EmployeeEarnings employeeMountains={employeeMountains} />
          ) : (
            <div className="text-center p-8">
              <div className="text-zinc-500 mb-4">No mountains assigned to your account.</div>
              <div className="text-xs text-zinc-600">Contact an administrator to assign mountains to your employee profile.</div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

function HomeScreen({ user, setView }) {
  // Ensure MOCK_DB arrays exist
  ensureMockDBIntegrity();
  
  // Filter bookings for this user with null safety
  const myBookings = Array.isArray(MOCK_DB.bookings) ? MOCK_DB.bookings.filter(b => b && b.userId === user.uid) : [];
  
  // Get waiver status for current user
  let currentUser = Array.isArray(MOCK_DB.users) ? MOCK_DB.users.find(u => u && u.id === user.uid) : null;
  
  // Create user if doesn't exist
  if (!currentUser) {
    currentUser = {
      id: user.uid,
      email: user.email,
      displayName: user.displayName,
      seasonPass: null,
      waiversSigned: []
    };
    MOCK_DB.users.push(currentUser);
  }
  
  const hasSignedWaiver = currentUser?.waiversSigned?.length > 0 || false;
  
  const waiverButtonColor = hasSignedWaiver ? 'text-green-500' : 'text-red-500';
  const waiverBorderColor = hasSignedWaiver ? 'hover:border-green-500' : 'hover:border-red-500';

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-zinc-400 font-bold text-base uppercase tracking-widest mb-1">WELCOME</h2>
          <h1 className="text-4xl font-black italic text-white">{user.displayName || 'Rider'}</h1>
        </div>
        <button onClick={() => setView('profile')} className="w-12 h-12 bg-[#1a1a1a] rounded-full border border-zinc-800 flex items-center justify-center overflow-hidden hover:border-[#39ff14] transition-colors relative">
          {currentUser?.profileImage ? (
            <img src={currentUser.profileImage} alt="Profile" className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full bg-zinc-800 flex items-center justify-center text-xs">IMG</div>
          )}
        </button>
      </div>

      {/* WAIVER STATUS CARD - Show waiver details */}
      {hasSignedWaiver && (
        <Card className="!p-4 border-2 border-[#39ff14]/50 bg-[#39ff14]/10 transition-all">
          <div className="flex items-center gap-3 mb-3">
            <Check size={20} className="text-[#39ff14]" />
            <span className="text-base font-bold">Waiver Accepted ({currentUser?.waiversSigned?.length}). Cleared to ride.</span>
          </div>
          <div className="space-y-2 border-t border-[#39ff14]/20 pt-3">
            {currentUser?.waiversSigned?.map((w, index) => (
              <div key={index} className="flex justify-between text-sm text-white bg-[#1a1a1a] p-2 rounded-lg">
                <span>
                  <Check size={12} className="inline mr-1 text-[#39ff14]" /> 
                  {w.name} {w.isMinor ? '(Minor)' : '(Adult)'}
                </span>
                <span className="text-zinc-500">{w.date}</span>
              </div>
            ))}
          </div>
          <button onClick={() => setView('waiver')} className="mt-3 text-sm font-bold w-full py-2 rounded-lg bg-[#1a1a1a] border border-zinc-800 hover:border-[#39ff14] text-zinc-400 hover:text-white transition-colors">
            Sign Another Waiver
          </button>
        </Card>
      )}

      {/* SEASON PASS STATUS / PROMO */}
      {(() => {
        if (currentUser?.seasonPass && currentUser.seasonPass.active) {
          return (
            <Card className="!p-4 border-2 border-amber-500/50 bg-amber-500/10 transition-all">
              <div className="flex items-center gap-3">
                <Zap size={20} className="text-amber-500" />
                <div className="flex-1">
                  <span className="text-base font-bold">Season Pass Active (expires {new Date(currentUser.seasonPass.expiresAt).toLocaleDateString()})</span>
                  <div className="text-sm text-amber-400 mt-1">You have a free bike, get additional bikes at $100/day</div>
                </div>
              </div>
              <button onClick={() => setView('pass')} className="mt-3 text-sm font-bold w-full py-1 rounded-lg text-amber-400 hover:text-amber-300">Manage Season Pass</button>
            </Card>
          );
        }

        // No active pass -> show promo with buy CTA
        return (
          <Card className="!p-4 border-2 border-zinc-800 bg-[#111111]/60 transition-all">
            <div className="flex flex-col gap-3">
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1">
                  <div className="text-base font-bold">Season Pass</div>
                </div>
                <div className="text-right flex-shrink-0">
                  <div className="text-xl font-black text-[#39ff14]">$650/Season</div>
                </div>
              </div>
              <div className="text-sm text-zinc-400">
                Buy a Season Pass for $650/season and get 1 free bike per booking. Save on extra bikes and gear.
              </div>
            </div>
            <div className="mt-3">
              <button onClick={() => setView('pass')} className="w-full py-2 rounded-lg bg-[#1a1a1a] border border-zinc-800 hover:border-[#39ff14] text-base font-bold">Buy Season Pass</button>
            </div>
          </Card>
        );
      })()}


      {/* Main Buttons */}
      <div className="grid grid-cols-3 gap-4">
        <button onClick={() => setView('ride')} className="bg-[#1a1a1a] p-6 rounded-[2rem] border border-zinc-800 relative overflow-hidden group hover:border-[#39ff14] transition-all">
          <div className="absolute top-0 right-0 w-24 h-24 bg-[#39ff14] opacity-5 blur-[40px] rounded-full group-hover:opacity-10 transition-opacity"></div>
          <Activity className="text-[#39ff14] mb-4 group-hover:scale-110 transition-transform duration-300" size={32} />
          <div className="text-2xl font-black italic text-left">RIDE</div>
          <div className="text-zinc-500 text-xs font-bold uppercase mt-1 text-left">Start Tracking</div>
        </button>

        <button onClick={() => {
          // Check if all riders have signed waivers before booking
          const currentUser = MOCK_DB.users.find(u => u.id === user.uid);
          const upcomingBooking = MOCK_DB.bookings.find(b => b.userId === user.uid);
          let allWaiversSigned = true;
          if (upcomingBooking && upcomingBooking.riderNames) {
            for (const riderName of upcomingBooking.riderNames) {
              const waiverSigned = currentUser.waiversSigned?.some(w => w.name === riderName);
              if (!waiverSigned) {
                allWaiversSigned = false;
                break;
              }
            }
          } else {
            allWaiversSigned = hasSignedWaiver;
          }
          if (!allWaiversSigned) {
            alert('All riders must sign a waiver before booking. Please go to the Waiver section.');
            setView('waiver');
          } else {
            setView('book');
          }
        }} className="p-6 rounded-[2rem] border relative overflow-hidden group transition-all bg-[#1a1a1a] border-zinc-800 hover:border-white">
          <Calendar className="text-white mb-4 group-hover:scale-110 transition-transform duration-300" size={32} />
          <div className="text-2xl font-black italic text-left">BOOK</div>
          <div className="text-zinc-500 text-xs font-bold uppercase mt-1 text-left">Reserve Bike</div>
        </button>
        
        <button onClick={() => setView('waiver')} className={`p-6 rounded-[2rem] border relative overflow-hidden group transition-all ${hasSignedWaiver ? 'bg-green-600/10 border-green-700' : 'bg-red-600/10 border-red-700'}`}>
          <ShieldCheck className={hasSignedWaiver ? 'text-green-500' : 'text-red-500'} size={32} />
          <div className="text-2xl font-black italic text-left text-white">WAIVER</div>
          <div className="text-zinc-500 text-xs font-bold uppercase mt-1 text-left">Status</div>
        </button>
      </div>

      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-white font-bold text-lg">Upcoming Sessions & Events</h3>
          <button onClick={() => {
            if (!hasSignedWaiver) {
              alert('You must sign a waiver before booking. Please go to the Waiver section.');
              setView('waiver');
            } else {
              setView('book');
            }
          }} className="text-[#39ff14] text-sm font-bold">Book Ride</button>
        </div>
        
        {myBookings.length === 0 && MOCK_DB.events.length === 0 ? (
          <div className="p-8 rounded-3xl border border-zinc-800 border-dashed text-center">
            <p className="text-zinc-600 mb-4 font-medium">No rides or events scheduled yet.</p>
            <Button variant="secondary" onClick={() => {
              if (!hasSignedWaiver) {
                alert('You must sign a waiver before booking. Please go to the Waiver section.');
                setView('waiver');
              } else {
                setView('book');
              }
            }} className="!w-auto px-8 !py-2 !text-sm">Book Now</Button>
          </div>
        ) : (
          <div className="space-y-4">
            {/* User's Bookings */}
            {myBookings.map(b => {
              const primaryDate = b.dates ? b.dates[0] : b.date;
              const d = new Date(primaryDate.replace(/-/g, '/'));
              const assignedEmployee = MOCK_DB.employees.find(emp => emp.mountains && emp.mountains.includes(b.mountain));
              return (
                <div key={b.id} className="bg-[#121212] p-4 rounded-3xl border border-[#39ff14]/50 relative group hover:border-[#39ff14] transition-colors">
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 bg-gradient-to-br from-[#39ff14]/20 to-[#39ff14]/5 rounded-2xl flex items-center justify-center flex-shrink-0 flex-col border border-[#39ff14]/30">
                      <span className="text-2xl font-black italic text-[#39ff14]">{d.getDate()}</span>
                      <span className="text-[9px] uppercase font-bold text-zinc-500">Booking</span>
                    </div>
                    <div className="flex-1">
                      <h4 className="font-bold text-lg text-white">{b.mountain}</h4>
                      <div className="text-zinc-400 text-sm">{b.bikes} Bike{b.bikes > 1 ? 's' : ''}</div>
                      {assignedEmployee && (
                        <div className="text-xs text-[#39ff14] mt-1">
                          <div className="flex items-center gap-1">
                            <User size={10} /> {assignedEmployee.name} - {assignedEmployee.position}
                          </div>
                          <div className="flex items-center gap-1 mt-0.5">
                            <Phone size={10} /> {assignedEmployee.phone}
                          </div>
                        </div>
                      )}
                    </div>
                    <div className="w-2 h-2 rounded-full bg-[#39ff14] shadow-[0_0_10px_#39ff14]"></div>
                  </div>
                  <button 
                    onClick={() => alert(`Booking Confirmed\\n\\nTo modify or cancel this booking, please contact our support team.\\n\\nEmail: support@oneupsportz.com\\nPhone: (555) 123-4567`)}
                    className="w-full mt-3 py-2 bg-[#1a1a1a] border border-zinc-800 rounded-xl text-xs font-bold text-zinc-400 hover:text-white hover:border-zinc-600 transition-colors flex items-center justify-center gap-2"
                  >
                    <AlertCircle size={14} /> Contact Support to Modify
                  </button>
                </div>
              );
            })}

            {/* Upcoming Events */}
            {MOCK_DB.events.map(evt => {
              // Parse date string directly without timezone conversion
              const [year, month, day] = evt.date.split('-').map(Number);
              const monthNames = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
              const monthAbbr = monthNames[month - 1];
              const formattedDate = `${monthNames[month - 1].charAt(0) + monthNames[month - 1].slice(1).toLowerCase()} ${day}, ${year}`;
              
              return (
                <div key={evt.id} className="bg-[#1a1a1a] p-4 rounded-3xl border border-amber-500/40 relative group hover:border-amber-500 transition-colors">
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 bg-gradient-to-br from-amber-500/20 to-amber-500/5 rounded-2xl flex items-center justify-center flex-shrink-0 flex-col border border-amber-500/30">
                      <span className="text-2xl font-black italic text-amber-500">{day}</span>
                      <span className="text-xs uppercase font-bold text-zinc-400">{monthAbbr}</span>
                    </div>
                    <div className="flex-1">
                      <h4 className="font-bold text-lg text-amber-400">{evt.title}</h4>
                      <div className="text-zinc-400 text-sm">{evt.mountain} • {formattedDate}</div>
                      <div className="text-zinc-400 text-xs">{evt.startTime} - {evt.endTime}</div>
                      {evt.price > 0 && <div className="text-amber-400 font-bold text-sm mt-1">${evt.price} per person</div>}
                      <div className="text-xs text-zinc-500 mt-1">{evt.description}</div>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <div className="text-xs text-amber-400 font-bold">{evt.registered}/{evt.spots}</div>
                      <div className="text-[10px] text-zinc-500">Spots</div>
                    </div>
                  </div>
                  <button className="w-full mt-3 py-2 bg-amber-600/20 border border-amber-500/50 rounded-xl text-xs font-bold text-amber-400 hover:bg-amber-600 hover:text-white transition-colors flex items-center justify-center gap-2">
                    <Zap size={14} /> {evt.price > 0 ? `Register - $${evt.price}` : 'Register Now - FREE'}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

function BookingScreen({ user, setView }) {
  const [mountain, setMountain] = useState('Vail');
  const [selectedDates, setSelectedDates] = useState([]);
  const [bikes, setBikes] = useState(1);
  const [loading, setLoading] = useState(false);
  const [gearSelections, setGearSelections] = useState([{ helmet: 'None', boots: 'None' }]);
  const [riderNames, setRiderNames] = useState(Array(1).fill(''));
  const [maxBikesAvailable, setMaxBikesAvailable] = useState(30);
  const [referralCode, setReferralCode] = useState('');
  const [showPayment, setShowPayment] = useState(false); // NEW: Show payment screen
  const dateInputRef = useRef(null);
  const { forceUpdate } = useMemo(() => window.appContext || {}, [window.appContext]); // Get global updater

  // Capture referral code from URL on mount
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const refParam = urlParams.get('ref');
    const partnerParam = urlParams.get('partner');
    
    if (refParam) {
      setReferralCode(refParam.toUpperCase());
    } else if (partnerParam) {
      setReferralCode(partnerParam.toUpperCase());
    }
  }, []);

  // --- 1. INVENTORY LOGIC ---
  useEffect(() => {
    if (selectedDates.length === 0) {
        setMaxBikesAvailable(30);
        return;
    }

    let minAvail = 30;
    selectedDates.forEach(d => {
        // Count total bikes booked on this date across ALL bookings
        const bookedCount = MOCK_DB.bookings
            .filter(b => b.dates && b.dates.includes(d))
            .reduce((sum, b) => sum + parseInt(b.bikes || 0), 0);
        
        const remaining = 30 - bookedCount;
        if(remaining < minAvail) minAvail = remaining;
    });

    setMaxBikesAvailable(Math.max(0, minAvail));
    // Only adjust bikes down if it exceeds the new limit
    if (bikes > Math.max(0, minAvail)) {
        setBikes(Math.max(1, minAvail));
    }

  }, [selectedDates]);

  // --- 2. GEAR SELECTION LOGIC ---
  useEffect(() => {
    setGearSelections(prev => {
      const newSelections = [...prev];
      if (bikes > prev.length) {
        for (let i = prev.length; i < bikes; i++) newSelections.push({ helmet: 'None', boots: 'None' });
      } else {
        newSelections.length = bikes;
      }
      return newSelections;
    });
    setRiderNames(prev => {
      const newNames = [...prev];
      if (bikes > prev.length) {
        for (let i = prev.length; i < bikes; i++) newNames.push('');
      } else {
        newNames.length = bikes;
      }
      return newNames;
    });
  }, [bikes]);

  const updateGear = (index, type, value) => {
    setGearSelections(prev => {
      const newArr = [...prev];
      newArr[index] = { ...newArr[index], [type]: value };
      return newArr;
    });
  };

  const nextDates = useMemo(() => {
    const dates = [];
    const d = new Date();
    for(let i=0; i<30; i++) { // Show more dates for booking/managing
        const f = new Date(d);
        f.setDate(f.getDate() + i);
        dates.push({
            full: f.toISOString().split('T')[0],
            dayName: f.toLocaleDateString('en-US', {weekday:'short'}),
            dayNum: f.getDate(),
            month: f.toLocaleDateString('en-US', {month:'short'})
        });
    }
    return dates;
  }, []);

  const toggleDate = (dateStr) => {
    if (selectedDates.includes(dateStr)) {
      setSelectedDates(prev => prev.filter(d => d !== dateStr));
    } else {
      setSelectedDates(prev => [...prev, dateStr].sort());
    }
  };
  
    const handleSave = () => {
    if (selectedDates.length === 0) {
      console.error('Booking validation failed: No dates selected');
      return alert("Select at least one date!");
    }
    if (bikes > maxBikesAvailable) {
      console.error('Booking validation failed: Too many bikes');
      return alert("Not enough bikes available!");
    }
    if (riderNames.some(name => !name.trim())) {
      console.error('Booking validation failed: Empty rider names', riderNames);
      return alert("Please enter a name for each rider.");
    }

    // LIABILITY CHECK: Check if all riders have signed the waiver before booking
    const rider = MOCK_DB.users.find(u => u.id === user.uid);
    
    // Ensure rider exists in MOCK_DB
    if (!rider) {
      console.error('User not found in MOCK_DB.users');
      return alert("Error: User profile not found. Please refresh the page and try again.");
    }
    
    let allWaiversSigned = true;
    let missingWaivers = [];
    for (const riderName of riderNames) {
      const trimmedName = riderName.trim();
      const waiverSigned = rider.waiversSigned?.some(w => w.name.trim().toLowerCase() === trimmedName.toLowerCase());
      if (!waiverSigned) {
        allWaiversSigned = false;
        missingWaivers.push(trimmedName);
      }
    }
    if (!allWaiversSigned) {
      console.error('Booking validation failed: Missing waivers for', missingWaivers);
      return alert(`Booking requires a signed Liability Waiver for every rider. Missing waivers for: ${missingWaivers.join(', ')}. Please sign waivers from the Waiver section.`);
    }
    
    // Show payment screen for new booking
    trackBookingStarted({
        mountain,
        bikes,
        dates: selectedDates,
        totalAmount: totalPrice * 100
      });
      trackPaymentStarted(totalPrice * 100, mountain);
      setShowPayment(true);
  };
  
  // Handle successful payment
  const handlePaymentSuccess = async (paymentDetails) => {
    try {
      setLoading(true);
      
      // Get user's phone from profile
      const currentUser = MOCK_DB.users?.find(u => u.id === user.uid);
      const userPhone = currentUser?.phone || user.phoneNumber || '';
      
      const bookingData = {
        mountain,
        dates: selectedDates,
        bikes,
        gearSelections,
        riderNames,
        userId: user.uid,
        userName: user.displayName,
        userEmail: user.email,
        userPhone: userPhone,
        date: selectedDates[0],
        referralCode,
        paymentId: paymentDetails.paymentId,
        amountPaid: paymentDetails.amount,
        paymentStatus: paymentDetails.status,
        paidAt: paymentDetails.timestamp,
        isSeasonPass: hasSeasonPass
      };
      
      // Calculate and record commission if there's a referral
      if (referralCode) {
        const referralType = referralCode.startsWith('PARTNER-') ? 'partner' : 'employee';
        const commission = calculateCommission(paymentDetails.amount, referralType);
        bookingData.commission = commission;
        bookingData.referralType = referralType;
      }

      // Save to Firebase
      const result = await createFirebaseBooking(bookingData);
      
      if (result.success) {
        // Track booking completion
        trackBookingCompleted({
          bookingId: result.id,
          mountain,
          bikes,
          dates: selectedDates,
          amountPaid: paymentDetails.amount
        });
        trackPaymentSuccess(paymentDetails.amount, paymentDetails.paymentId);
        
        // Add to local cache with the Firebase-generated ID
        MOCK_DB.bookings.push({ ...bookingData, id: result.id });
        
        // Send booking confirmation email
        await sendBookingConfirmation({
          userEmail: user.email,
          userName: user.displayName,
          mountain,
          dates: selectedDates,
          bookingId: result.id,
          bikes,
          gearSelections,
          amountPaid: paymentDetails.amount,
          referralCode
        });
        
        // Send payment receipt
        await sendPaymentReceipt({
          email: user.email,
          userName: user.displayName,
          amount: paymentDetails.amount,
          paymentId: paymentDetails.paymentId,
          bookingId: result.id,
          date: new Date().toISOString()
        });
        
        setLoading(false);
        setShowPayment(false);
        setView('home');
        if (forceUpdate) forceUpdate();
      } else {
        trackPaymentFailed('booking_creation_error');
        setLoading(false);
        showError(getUserFriendlyError(new Error(result.error), 'Creating booking'));
      }
    } catch (error) {
      console.error('Payment success handler error:', error);
      setLoading(false);
      setShowPayment(false);
      alert('Booking created but there was an error. Please check your bookings page.');
      setView('home');
    }
  };
  
  const MOUNTAINS = ['Vail', 'Breckenridge', 'Beaver Creek', 'Keystone', 'Aspen', 'Snowmass', 'Copper', 'Winter Park', 'Steamboat'];
  
  // --- PRICE CALCULATION ---
  const totalDays = selectedDates.length || 0;
  
  // Sum up all gear costs across all riders
  const dailyGearCost = gearSelections.reduce((total, rider) => {
      let cost = 0;
      if (rider.helmet !== 'None') cost += 20;
      if (rider.boots !== 'None') cost += 20;
      return total + cost;
  }, 0);

  // Get season pass status
  const riderUser = MOCK_DB.users.find(u => u.id === user.uid);
  const hasSeasonPass = riderUser?.seasonPass?.active || false;

  // Calculate bike cost with season pass discount
  let dailyBikeCost;
  if (hasSeasonPass) {
    // First bike is free, additional bikes are $100 each for season pass holders
    const additionalBikes = Math.max(0, bikes - 1);
    dailyBikeCost = 100 * additionalBikes;
  } else {
    // All bikes are $125 each
    dailyBikeCost = 125 * bikes;
  }

  const totalPrice = (dailyBikeCost + dailyGearCost) * (totalDays > 0 ? totalDays : 1);

  // We remove the waiver from the BookingScreen, as it is now on the Home Screen.
  const isBookingValid = selectedDates.length > 0 && bikes <= maxBikesAvailable;

  // Show payment screen if payment is triggered
  if (showPayment) {
    const bookingData = {
      mountain,
      dates: selectedDates,
      bikes,
      gearSelections,
      isSeasonPass: hasSeasonPass,
      userName: user.displayName,
      userEmail: user.email,
      referralCode
    };
    
    return (
      <div className="space-y-6 pb-20">
        <div className="flex items-center gap-4 mb-4">
          <button 
            onClick={() => setShowPayment(false)} 
            className="w-10 h-10 rounded-full bg-[#1a1a1a] flex items-center justify-center text-white hover:bg-zinc-800"
          >
            <ChevronRight className="rotate-180" size={20} />
          </button>
          <h2 className="text-2xl font-bold">Payment</h2>
        </div>
        
        <StripeCheckout
          bookingData={bookingData}
          onSuccess={handlePaymentSuccess}
          onCancel={() => setShowPayment(false)}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-20">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-4">
            <button onClick={() => setView('home')} className="w-10 h-10 rounded-full bg-[#1a1a1a] flex items-center justify-center text-white hover:bg-zinc-800"><ChevronRight className="rotate-180" size={20} /></button>
            <h2 className="text-2xl font-bold">New Booking</h2>
        </div>
      </div>
      
      <div className="space-y-3">
        <label className="text-zinc-500 text-xs font-bold uppercase ml-4">Select Mountain</label>
        <div className="h-32 flex gap-4 overflow-x-auto pb-4 snap-x hide-scrollbar px-2">
          {MOUNTAINS.map(m => (
            <button key={m} onClick={() => setMountain(m)} className={`snap-center min-w-[140px] rounded-3xl p-4 flex flex-col justify-between transition-all border ${mountain === m ? 'bg-[#39ff14] border-[#39ff14] text-black scale-105 shadow-[0_0_20px_rgba(57,255,20,0.3)]' : 'bg-[#1a1a1a] border-zinc-800 text-zinc-400 hover:border-zinc-600'}`}>
              <Mountain size={24} /><span className="font-bold text-lg leading-tight text-left">{m}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        <div className="flex justify-between px-4"><label className="text-zinc-500 text-xs font-bold uppercase">Choose Dates</label></div>
        <div className="flex gap-3 overflow-x-auto pb-4 px-2 snap-x hide-scrollbar">
          {nextDates.map(d => {
            const isSelected = selectedDates.includes(d.full);
            return (
              <button key={d.full} onClick={() => toggleDate(d.full)} className={`snap-start min-w-[80px] rounded-2xl p-3 flex flex-col items-center justify-center gap-1 transition-all border ${isSelected ? 'bg-[#39ff14] border-[#39ff14] text-black shadow-[0_0_15px_rgba(57,255,20,0.3)] scale-105' : 'bg-[#1a1a1a] border-zinc-800 text-zinc-400 hover:border-zinc-600'}`}>
                <span className="text-[10px] font-bold uppercase tracking-wider">{d.dayName}</span><span className="text-2xl font-black italic">{d.dayNum}</span><span className="text-[10px] opacity-75">{d.month}</span>
              </button>
            )
          })}
        </div>
      </div>

      <div className="space-y-3">
        <label className="text-zinc-500 text-xs font-bold uppercase ml-4">Number of Bikes</label>
        <div className={`p-4 rounded-3xl border border-zinc-800 transition-colors ${maxBikesAvailable === 0 ? 'bg-red-500/10 border-red-500/50' : 'bg-[#1a1a1a]'}`}>
          <div className="flex items-center justify-between mb-2">
             <div className="flex items-center gap-2">
                {maxBikesAvailable < 10 && <AlertTriangle size={16} className="text-yellow-500" />}
                <span className="text-zinc-400 text-xs font-bold uppercase">Bikes Available</span>
             </div>
             <span className={`text-xl font-black ${maxBikesAvailable === 0 ? 'text-red-500' : (maxBikesAvailable < 10 ? 'text-yellow-500' : 'text-[#39ff14]')}`}>
               {maxBikesAvailable} <span className="text-xs text-zinc-500 font-medium">/ 30</span>
             </span>
          </div>
          <div className="flex items-center justify-between">
            <button onClick={() => setBikes(Math.max(1, bikes-1))} className="w-12 h-12 rounded-2xl bg-black text-white flex items-center justify-center hover:text-[#39ff14]">-</button>
            <span className="text-3xl font-black italic">{bikes}</span>
            <button onClick={() => setBikes(Math.min(maxBikesAvailable, bikes+1))} disabled={bikes >= maxBikesAvailable} className={`w-12 h-12 rounded-2xl flex items-center justify-center font-bold transition-all ${bikes >= maxBikesAvailable ? 'bg-zinc-800 text-zinc-600 cursor-not-allowed' : 'bg-[#39ff14] text-black hover:brightness-110'}`}>+</button>
          </div>
          {maxBikesAvailable === 0 && <div className="text-center text-red-400 text-xs font-bold mt-2 uppercase">Sold Out For Selected Dates</div>}
        </div>
      </div>

      <div className="space-y-4">
        <label className="text-zinc-500 text-xs font-bold uppercase ml-4">Rider Info & Gear ({bikes} Rider{bikes > 1 ? 's' : ''})</label>
        {gearSelections.map((riderGear, index) => (
          <Card key={index} className="!p-4 grid grid-cols-2 gap-4 border border-zinc-800/50">
            <div className="col-span-2 text-xs font-bold text-[#39ff14] border-b border-zinc-800 pb-2 mb-1">RIDER {index + 1}</div>
            <div className="col-span-2 mb-2">
              <Input
                label="Rider Name"
                value={riderNames[index]}
                onChange={e => setRiderNames(names => names.map((n, i) => i === index ? e.target.value : n))}
                placeholder="Enter rider's full name"
                icon={User}
              />
            </div>
            {/* HELMET SELECTOR */}
            <div className="flex flex-col gap-1">
              <div className="text-zinc-400 text-xs font-bold uppercase flex justify-between"><span>Helmet</span>{riderGear.helmet !== 'None' && <span className="text-[#39ff14]">+$20</span>}</div>
              <div className="flex flex-col gap-1">
                  {['None', 'Medium', 'Large'].map(opt => (
                    <button key={opt} onClick={() => updateGear(index, 'helmet', opt)} className={`text-xs py-1 rounded border ${riderGear.helmet === opt ? 'bg-[#39ff14] border-[#39ff14] text-black' : 'bg-black border-zinc-500 hover:text-white'}`}>{opt}</button>
                  ))}
              </div>
            </div>

            {/* BOOTS SELECTOR */}
            <div className="flex flex-col gap-1">
              <div className="text-zinc-400 text-xs font-bold uppercase flex justify-between"><span>Boots</span>{riderGear.boots !== 'None' && <span className="text-[#39ff14]">+$20</span>}</div>
              <div className="grid grid-cols-2 gap-1">
                {['None', '8', '9', '10', '11', '12'].map(opt => (
                  <button key={opt} onClick={() => updateGear(index, 'boots', opt)} className={`text-xs py-1 rounded border ${riderGear.boots === opt ? 'bg-[#39ff14] border-[#39ff14] text-black' : 'bg-black border-zinc-500 hover:text-white'}`}>{opt}</button>
                  ))}
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* NEW: Referral Code Input */}
      <div className="space-y-3">
         <label className="text-zinc-500 text-xs font-bold uppercase ml-4">Promo / Referral Code</label>
         <Input 
            placeholder="Enter Friend's Code (Optional)" 
            value={referralCode} 
            onChange={(e) => {
              const code = e.target.value.toUpperCase();
              setReferralCode(code);
              if (code.length > 0) {
                trackReferralCodeUsed(code);
              }
            }} 
            icon={Tag}
         />
         {referralCode && (
           <div className="ml-4 text-xs text-[#39ff14] flex items-center gap-2">
             <Check size={14} /> Referral code applied: <span className="font-bold">{referralCode}</span>
           </div>
         )}
      </div>

      {hasSeasonPass && (
        <Card className="!p-4 border-l-4 border-[#39ff14] bg-[#39ff14]/10">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Check size={16} className="text-[#39ff14]" />
              <span className="text-sm font-bold">Season Pass Active</span>
            </div>
            <span className="text-[#39ff14] text-sm font-bold">1 Free Bike Included</span>
          </div>
          {bikes > 1 && (
            <div className="text-xs text-zinc-400 mt-2">
              Additional bikes: {bikes - 1} × $100 = <span className="text-[#39ff14]">${((bikes - 1) * 100 * totalDays).toLocaleString()}</span>
            </div>
          )}
        </Card>
      )}

      <div className="fixed bottom-24 left-0 right-0 p-4 max-w-md mx-auto">
        <Button onClick={handleSave} disabled={loading || bikes > maxBikesAvailable} className="!shadow-[0_0_30px_rgba(57,255,20,0.3)]">
            {loading ? 'Processing...' : `Confirm Booking • $${totalPrice.toLocaleString()}`}
        </Button>
      </div>
    </div>
  );
}

// --- SEASON PASS SCREEN ---

function SeasonPassScreen({ user, setView, forceUpdate }) {
  const [loading, setLoading] = useState(false);
  const [showCheckout, setShowCheckout] = useState(false);
  const [autoRenewal, setAutoRenewal] = useState(true);
  
  // Ensure MOCK_DB.users exists
  ensureMockDBIntegrity();
  
  // Find or create user in MOCK_DB
  let currentUser = Array.isArray(MOCK_DB.users) ? MOCK_DB.users.find(u => u && u.id === user.uid) : null;
  if (!currentUser) {
    // Create user if doesn't exist
    currentUser = {
      id: user.uid,
      email: user.email,
      displayName: user.displayName,
      seasonPass: null,
      waiversSigned: []
    };
    MOCK_DB.users.push(currentUser);
  }
  
  const hasSeasonPass = currentUser?.seasonPass?.active || false;
  const seasonPassPrice = 65000; // $650.00 one-time / year represented in cents

  const handlePurchaseSeasonPass = () => {
    // Show Stripe checkout instead of just activating
    setShowCheckout(true);
  };

  const handlePaymentSuccess = (paymentIntent) => {
    try {
      // Activate season pass after successful payment
      const userIndex = MOCK_DB.users.findIndex(u => u.id === user.uid);
      if (userIndex !== -1) {
        MOCK_DB.users[userIndex].seasonPass = {
          active: true,
          expiresAt: new Date(new Date().setFullYear(new Date().getFullYear() + 1)).toISOString().split('T')[0],
          purchasedDate: new Date().toISOString().split('T')[0],
          includesFreeBike: true,
          paymentIntentId: paymentIntent.id,
          autoRenewal: autoRenewal
        };
      }
      
      // Track season pass purchase
      trackSeasonPassPurchase(seasonPassPrice / 100);
      
      setShowCheckout(false);
      alert('Season Pass purchased! You now get 1 free bike per booking.');
      if (forceUpdate) forceUpdate();
      setView('home');
    } catch (error) {
      console.error('Error activating season pass:', error);
      alert('Error activating season pass. Please contact support.');
      setShowCheckout(false);
    }
  };

  const handlePaymentCancel = () => {
    setShowCheckout(false);
  };

  const handleCancelSeasonPass = () => {
    if (!window.confirm('Cancel your season pass? You will lose benefits immediately.')) return;
    setLoading(true);
    setTimeout(() => {
      const userIndex = MOCK_DB.users.findIndex(u => u.id === user.uid);
      if (userIndex !== -1) {
        MOCK_DB.users[userIndex].seasonPass = null;
      }
      setLoading(false);
      alert('Season Pass cancelled.');
      if (forceUpdate) forceUpdate();
      setView('home');
    }, 1000);
  };

  return (
    <div className="space-y-6 pb-20 animate-fade-in">
      <div className="flex items-center gap-4 mb-4">
        <button onClick={() => setView('home')} className="w-10 h-10 rounded-full bg-[#1a1a1a] flex items-center justify-center text-white hover:bg-zinc-800">
          <ChevronRight className="rotate-180" size={20} />
        </button>
        <h2 className="text-2xl font-bold">Season Pass</h2>
      </div>

      {hasSeasonPass && (
        <Card className="!p-6 border-l-4 border-[#39ff14] bg-[#39ff14]/10 space-y-3">
          <div className="flex items-center gap-2 mb-2">
            <Check size={20} className="text-[#39ff14]" />
            <h3 className="text-lg font-bold text-[#39ff14]">Active Season Pass</h3>
          </div>
            <div className="text-sm text-white space-y-1">
            <p>✓ 1 Free bike per booking (all season)</p>
            <p>✓ Additional bikes: $100 each per day</p>
            <p>✓ All gear options available</p>
            <p>✓ Expires: {currentUser.seasonPass.expiresAt}</p>
            {currentUser.seasonPass.autoRenewal && <p className="text-green-400">✓ Auto-renewal enabled</p>}
            {!currentUser.seasonPass.autoRenewal && <p className="text-yellow-400">⚠ Auto-renewal disabled</p>}
          </div>
        </Card>
      )}

      <div className={`${THEME.glassCard} relative overflow-hidden`}>
        <div className="absolute top-0 right-0 w-48 h-48 opacity-10 blur-[60px] rounded-full bg-[#39ff14]"></div>
        <div className="relative z-10 space-y-4">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h3 className="text-2xl font-bold text-white mb-1">Annual Pass</h3>
              <p className="text-zinc-400 text-sm">Best value for serious riders</p>
            </div>
            <div className="text-right">
              <div className="text-3xl font-black text-[#39ff14]">$650<span className="text-sm text-zinc-500">/season</span></div>
              <span className="text-[10px] text-green-400 bg-green-400/20 px-2 py-1 rounded">Save 17%</span>
            </div>
          </div>

          <div className="space-y-2 text-sm text-zinc-300 border-t border-white/10 pt-4">
            <div className="flex items-center gap-2">
              <Check size={16} className="text-[#39ff14]" />
              <span>1 Free bike per booking</span>
            </div>
            <div className="flex items-center gap-2">
              <Check size={16} className="text-[#39ff14]" />
              <span>$100 for additional bikes (vs. $125)</span>
            </div>
            <div className="flex items-center gap-2">
              <Check size={16} className="text-[#39ff14]" />
              <span>Access to all mountains</span>
            </div>
            <div className="flex items-center gap-2">
              <Check size={16} className="text-[#39ff14]" />
              <span>Priority booking on peak days</span>
            </div>
            <div className="flex items-center gap-2">
              <Check size={16} className="text-[#39ff14]" />
              <span>10% discount on all gear</span>
            </div>
          </div>

          {!hasSeasonPass && !showCheckout && (
            <>
              <div className="!mt-4 flex items-center justify-between p-4 bg-zinc-900/50 rounded-xl border border-zinc-700">
                <div>
                  <p className="text-white font-bold text-sm">Auto-Renewal</p>
                  <p className="text-xs text-zinc-400">Automatically renew each season</p>
                </div>
                <button
                  onClick={() => setAutoRenewal(!autoRenewal)}
                  className={`relative w-14 h-7 rounded-full transition-colors ${
                    autoRenewal ? 'bg-[#39ff14]' : 'bg-zinc-700'
                  }`}
                >
                  <div
                    className={`absolute top-1 w-5 h-5 bg-white rounded-full transition-transform ${
                      autoRenewal ? 'translate-x-8' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
              <Button 
                onClick={handlePurchaseSeasonPass} 
                disabled={loading}
                className="!mt-4 !py-4 text-lg"
              >
                Buy Season Pass - $650{autoRenewal ? '/season' : ''}
              </Button>
            </>
          )}

          {!hasSeasonPass && showCheckout && (
            <div className="!mt-6">
              <StripeCheckout 
                amount={seasonPassPrice}
                description="OneUp Sportz Annual Season Pass"
                onSuccess={handlePaymentSuccess}
                onCancel={handlePaymentCancel}
                metadata={{
                  type: 'season_pass',
                  userId: user.uid,
                  userName: user.displayName,
                  userEmail: user.email
                }}
              />
            </div>
          )}

          {hasSeasonPass && (
            <Button 
              onClick={handleCancelSeasonPass}
              variant="danger"
              disabled={loading}
              className="!mt-6 !py-3 text-sm"
            >
              {loading ? 'Processing...' : 'Cancel Season Pass'}
            </Button>
          )}
        </div>
      </div>

      <Card className="space-y-3">
        <h3 className="text-white font-bold">How It Works</h3>
        <div className="space-y-2 text-sm text-zinc-400">
          <p><span className="text-[#39ff14] font-bold">1 Free Bike:</span> Every booking includes 1 free bike for the season.</p>
          <p><span className="text-[#39ff14] font-bold">Extra Bikes:</span> Need more? Add bikes at $100/bike/day (vs $125 for non-members).</p>
          <p><span className="text-[#39ff14] font-bold">Gear Discounts:</span> 10% off all helmet & boot rentals.</p>
          <p><span className="text-[#39ff14] font-bold">Priority:</span> Get first pick of available dates during peak season.</p>
        </div>
      </Card>

      <Card className="bg-zinc-900/50 border-dashed border-zinc-700">
        <h3 className="text-white font-bold mb-2">Membership Terms</h3>
        <p className="text-xs text-zinc-500">Choose auto-renewal for hassle-free seasonal renewal, or opt for one-time purchase. Cancel anytime. No hidden fees. One free bike benefit applies to bookings only, not counted as extra rentals.</p>
      </Card>
    </div>
  );
}

function RideScreen({ user }) {
  const [isTracking, setIsTracking] = useState(false);
  const [isSweeping, setIsSweeping] = useState(false);
  const [currentSpeed, setCurrentSpeed] = useState(0);
  const [topSpeed, setTopSpeed] = useState(0);
  const [distance, setDistance] = useState(0);
  const [altitude, setAltitude] = useState(8500);
  const [leaderboard, setLeaderboard] = useState([]);
  const [gpsError, setGpsError] = useState(null);
  const [lastPosition, setLastPosition] = useState(null);
  const watchIdRef = useRef(null);
  const rideStartTimeRef = useRef(null);

  // Load leaderboard from Firebase on mount
  useEffect(() => {
    const loadLeaderboard = async () => {
      const result = await getLeaderboard();
      if (result.success) {
        setLeaderboard(result.data);
      }
    };
    loadLeaderboard();
  }, []);

  // Real GPS tracking with Geolocation API
  useEffect(() => {
    if (isTracking && !isSweeping) {
      // Check if geolocation is available
      if (!navigator.geolocation) {
        setGpsError('GPS not supported by your browser');
        trackError('GPS not supported', 'RideScreen');
        return;
      }

      // Request high accuracy GPS tracking
      watchIdRef.current = navigator.geolocation.watchPosition(
        (position) => {
          // Clear any previous errors
          setGpsError(null);

          // Get speed from GPS (in m/s, convert to mph)
          const speedMPS = position.coords.speed || 0;
          const speedMPH = speedMPS * 2.23694; // Convert m/s to mph
          
          setCurrentSpeed(speedMPH);
          setTopSpeed(prev => Math.max(prev, speedMPH));
          setAltitude(position.coords.altitude || altitude);

          // Calculate distance if we have a previous position
          if (lastPosition) {
            const dist = calculateDistance(
              lastPosition.latitude,
              lastPosition.longitude,
              position.coords.latitude,
              position.coords.longitude
            );
            setDistance(d => d + dist);
          }

          setLastPosition({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude
          });
        },
        (error) => {
          console.error('GPS Error:', error);
          let errorMsg = 'GPS Error';
          switch(error.code) {
            case error.PERMISSION_DENIED:
              errorMsg = 'GPS permission denied. Please enable location access.';
              break;
            case error.POSITION_UNAVAILABLE:
              errorMsg = 'GPS position unavailable. Check your connection.';
              break;
            case error.TIMEOUT:
              errorMsg = 'GPS request timed out.';
              break;
          }
          setGpsError(errorMsg);
          trackError(errorMsg, 'RideScreen-GPS');
        },
        {
          enableHighAccuracy: true,
          maximumAge: 0,
          timeout: 5000
        }
      );

      return () => {
        if (watchIdRef.current) {
          navigator.geolocation.clearWatch(watchIdRef.current);
        }
      };
    } else if (!isSweeping) {
      setCurrentSpeed(0);
      if (watchIdRef.current) {
        navigator.geolocation.clearWatch(watchIdRef.current);
        watchIdRef.current = null;
      }
    }
  }, [isTracking, isSweeping]);

  // Calculate distance between two GPS coordinates (Haversine formula)
  const calculateDistance = (lat1, lon1, lat2, lon2) => {
    const R = 3959; // Earth's radius in miles
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
      Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c; // Distance in miles
  };

  const toggleRide = async () => {
    if (isSweeping) return;

    if (isTracking) {
      setIsTracking(false);
      
      // Calculate ride duration
      const rideDuration = rideStartTimeRef.current ? 
        (Date.now() - rideStartTimeRef.current) / 1000 / 60 : 0; // minutes
      
      // Save to Firebase
      const entryData = {
        username: user.displayName,
        userId: user.uid,
        topSpeed: parseFloat(topSpeed.toFixed(1)),
        distance: parseFloat(distance.toFixed(2)),
        duration: parseFloat(rideDuration.toFixed(1)),
        mountain: 'Vail', // TODO: Get from user's current booking/location
        date: new Date().toISOString()
      };
      
      const result = await addLeaderboardEntry(entryData);
      
      if (result.success) {
        // Reload leaderboard from Firebase
        const leaderboardResult = await getLeaderboard();
        if (leaderboardResult.success) {
          setLeaderboard(leaderboardResult.data);
        }
        
        // Track analytics
        trackRideCompleted({
          topSpeed: entryData.topSpeed,
          distance: entryData.distance,
          duration: entryData.duration,
          mountain: entryData.mountain
        });
        trackFeatureUsed('ride_completed');
        trackButtonClick('stop_tracking');
      } else {
        trackError('Failed to save ride data', 'RideScreen');
        alert('Failed to save your ride. Please try again.');
      }
      
      // Clear GPS watch
      if (watchIdRef.current) {
        navigator.geolocation.clearWatch(watchIdRef.current);
        watchIdRef.current = null;
      }
    } else {
      // STARTUP SEQUENCE
      setIsSweeping(true);
      setTopSpeed(0);
      setDistance(0);
      setLastPosition(null);
      setGpsError(null);
      rideStartTimeRef.current = Date.now();
      
      let start = null;
      const duration = 2000; // 2.0 seconds for full sweep

      const step = (timestamp) => {
        if (!start) start = timestamp;
        const elapsed = timestamp - start;
        const progress = Math.min(elapsed / duration, 1);

        // Halfway point
        if (progress < 0.5) {
            // SWEEP UP (0 to 0.5) -> Map to 0-1
            const p = progress * 2; 
            // EaseOutCubic
            const ease = 1 - Math.pow(1 - p, 3);
            setCurrentSpeed(ease * 200);
            requestAnimationFrame(step);
        } else if (progress < 1) {
            // SWEEP DOWN (0.5 to 1.0) -> Map to 0-1
            const p = (progress - 0.5) * 2;
            // EaseOutCubic for landing
            const ease = 1 - Math.pow(1 - p, 3);
            setCurrentSpeed(200 - (ease * 200));
            requestAnimationFrame(step);
        } else {
            setCurrentSpeed(0);
            setIsSweeping(false);
            setIsTracking(true);
            // Track ride started
            trackRideStarted();
            trackFeatureUsed('ride_started');
            trackButtonClick('start_tracking');
        }
      };
      
      requestAnimationFrame(step);
    }
  };

  // Speedometer Calculations
  const maxSpeed = 200;
  const radius = 80;
  const strokeWidth = 12;
  const center = 100;
  const circumference = 2 * Math.PI * radius;
  const arcLength = circumference * 0.75; // 270 degrees
  const strokeDashoffset = arcLength - (arcLength * (Math.min(currentSpeed, maxSpeed) / maxSpeed));
  const rotationOffset = 135; // Start at 135 degrees (bottom left)

  // Calculate needle position
  const angle = rotationOffset + (270 * (Math.min(currentSpeed, maxSpeed) / maxSpeed));
  const needleRad = (angle * Math.PI) / 180;
  const needleX = center + (radius * Math.cos(needleRad));
  const needleY = center + (radius * Math.sin(needleRad));

  // Dynamic Color Logic based on speed
  const getSpeedColor = () => {
      if (currentSpeed < 80) return '#39ff14'; // Green
      if (currentSpeed < 130) return '#facc15'; // Yellow
      if (currentSpeed < 170) return '#f97316'; // Orange
      return '#ef4444'; // Red
  };
  const activeColor = getSpeedColor();

  return (
    <div className="space-y-6 pb-24 relative overflow-hidden">
        {/* Background Decorative Elements - Dynamic Color */}
        <div 
            className="absolute top-0 left-1/2 -translate-x-1/2 w-[500px] h-[500px] rounded-full blur-[120px] opacity-10 pointer-events-none transition-colors duration-500"
            style={{ backgroundColor: activeColor }}
        ></div>

        {/* Header */}
        <div className="flex justify-between items-center mb-2 px-2">
            <div>
                <h2 className="text-2xl font-black italic text-white tracking-tighter">LIVE <span className="transition-colors duration-300" style={{ color: activeColor }}>RIDE</span></h2>
                <div className="flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full ${isTracking ? 'bg-red-500 animate-pulse' : 'bg-zinc-600'}`}></div>
                    <span className="text-[10px] font-bold text-zinc-500 tracking-widest uppercase">
                      {gpsError ? 'GPS ERROR' : (isTracking ? 'Recording GPS' : 'Ready to Start')}
                    </span>
                </div>
                {gpsError && (
                  <div className="mt-2 text-[10px] text-red-400 bg-red-500/10 border border-red-500/30 rounded px-2 py-1">
                    {gpsError}
                  </div>
                )}
            </div>
            {/* Weather/Status Icon mock */}
            <div className="bg-zinc-900/50 p-2 rounded-xl border border-white/5 backdrop-blur-md">
                <Mountain size={18} className="text-zinc-400" />
            </div>
        </div>

        {/* NEW SPORT SPEEDOMETER */}
        <div className="relative w-80 h-80 mx-auto flex items-center justify-center my-4">
            <svg className="w-full h-full" viewBox="0 0 200 200">
                <defs>
                    <linearGradient id="sportGradient" x1="0%" y1="0%" x2="100%" y2="0%" gradientTransform="rotate(-135, 0.5, 0.5)">
                        <stop offset="0%" stopColor="#39ff14" />
                        <stop offset="40%" stopColor="#facc15" />
                        <stop offset="80%" stopColor="#f97316" />
                        <stop offset="100%" stopColor="#ef4444" />
                    </linearGradient>
                    <filter id="glow" x="-40%" y="-40%" width="180%" height="180%">
                        <feGaussianBlur stdDeviation="4" result="coloredBlur" />
                        <feMerge>
                            <feMergeNode in="coloredBlur" />
                            <feMergeNode in="SourceGraphic" />
                        </feMerge>
                    </filter>
                </defs>

                {/* Tick Marks Ring */}
                {Array.from({ length: 41 }).map((_, i) => {
                    const tickAngle = 135 + (i * (270 / 40));
                    const isMajor = i % 5 === 0;
                    const r1 = 95;
                    const r2 = isMajor ? 85 : 90;
                    const rad = (tickAngle * Math.PI) / 180;
                    const x1 = center + r1 * Math.cos(rad);
                    const y1 = center + r1 * Math.sin(rad);
                    const x2 = center + r2 * Math.cos(rad);
                    const y2 = center + r2 * Math.sin(rad);
                    
                    // Highlight active ticks
                    const isActive = tickAngle <= angle;
                    
                    return (
                        <line 
                            key={i} 
                            x1={x1} y1={y1} x2={x2} y2={y2} 
                            stroke={isActive ? (isMajor ? '#fff' : activeColor) : (isMajor ? '#333' : '#222')} 
                            strokeWidth={isMajor ? 2 : 1} 
                            className="transition-colors duration-200"
                        />
                    );
                })}

                {/* Background Track */}
                <circle 
                    cx={center} cy={center} r={radius} 
                    fill="none" 
                    stroke="#1a1a1a" 
                    strokeWidth={strokeWidth} 
                    strokeDasharray={`${arcLength} ${circumference}`}
                    strokeDashoffset={0}
                    transform={`rotate(${rotationOffset} ${center} ${center})`}
                    strokeLinecap="butt"
                />

                {/* Active Speed Arc */}
                <circle 
                    cx={center} cy={center} r={radius} 
                    fill="none" 
                    stroke="url(#sportGradient)" 
                    strokeWidth={strokeWidth} 
                    strokeDasharray={`${arcLength} ${circumference}`}
                    strokeDashoffset={strokeDashoffset}
                    transform={`rotate(${rotationOffset} ${center} ${center})`}
                    strokeLinecap="round"
                    filter="url(#glow)"
                    className="transition-[stroke-dashoffset] duration-100 ease-linear"
                />

                {/* Needle Tip Glow */}
                <circle 
                    cx={needleX} cy={needleY} r="5"
                    fill="#fff"
                    filter="url(#glow)"
                    className="transition-all duration-100 ease-linear"
                />
            </svg>

            {/* Inner Digital HUD */}
            <div className="absolute inset-0 flex flex-col items-center justify-center z-10 pt-4">
                <div className="text-zinc-500 text-[9px] font-bold uppercase tracking-widest mb-1">Speed</div>
                <span 
                    className="text-7xl font-black italic text-white tracking-tighter tabular-nums leading-none transition-all duration-300"
                    style={{ 
                        textShadow: `0 0 30px ${activeColor}66`
                    }}
                >
                    {currentSpeed.toFixed(0)}
                </span>
                <span className="text-xs font-bold tracking-[0.4em] mt-2 transition-colors duration-300" style={{ color: activeColor }}>MPH</span>
            </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-3 gap-3">
            <Card className="!p-3 !bg-zinc-900/50 backdrop-blur-md border-white/5 flex flex-col items-center justify-center">
                <span className="text-[9px] text-zinc-500 font-bold uppercase tracking-wider mb-1">TOP SPD</span>
                <span className="text-lg font-black text-white">{topSpeed.toFixed(1)}</span>
            </Card>
            <Card className="!p-3 !bg-zinc-900/50 backdrop-blur-md border-white/5 flex flex-col items-center justify-center">
                <span className="text-[9px] text-zinc-500 font-bold uppercase tracking-wider mb-1">DIST</span>
                <span className="lg font-black text-white">{distance.toFixed(2)}<span className="text-[10px] text-zinc-500 ml-0.5">mi</span></span>
            </Card>
            <Card className="!p-3 !bg-zinc-900/50 backdrop-blur-md border-white/5 flex flex-col items-center justify-center">
                <span className="text-[9px] text-zinc-500 font-bold uppercase tracking-wider mb-1">ALT</span>
                <span className="lg font-black text-white">{altitude.toFixed(0)}<span className="text-[10px] text-zinc-500 ml-0.5">ft</span></span>
            </Card>
        </div>

        {/* Action Button */}
        <div className="mt-4">
             <Button 
                onClick={toggleRide} 
                className={`w-full !py-5 text-lg shadow-xl transition-all duration-300 ${isTracking ? 'bg-red-500/10 text-red-500 border border-red-500/50 hover:bg-red-500 hover:text-white' : ''} ${isSweeping ? 'bg-amber-500/10 text-amber-500 border-amber-500/50' : ''}`}
                variant={isTracking ? 'custom' : (isSweeping ? 'custom' : 'primary')}
                disabled={isSweeping}
            >
                {isSweeping ? <span className="flex items-center gap-2 animate-pulse"><Activity size={18} /> SYSTEM CHECK...</span> : (isTracking ? <span className="flex items-center gap-2"><Square fill="currentColor" size={18} /> STOP TRACKING</span> : <span className="flex items-center gap-2"><Play fill="black" size={18} /> START RIDE</span>)}
            </Button>
        </div>

        {/* Leaderboard Snippet */}
        <div className="mt-6">
            <div className="flex justify-between items-center mb-3">
                <h3 className="text-zinc-400 font-bold text-xs uppercase tracking-wider">Live Leaderboard</h3>
                <span className="text-[10px] text-[#39ff14] bg-[#39ff14]/10 px-2 py-0.5 rounded border border-[#39ff14]/20">Vail • Today</span>
            </div>
            <div className="space-y-2">
                {leaderboard.sort((a,b) => b.topSpeed - a.topSpeed).slice(0, 5).map((l, i) => (
                    <div key={i} className="flex items-center justify-between p-3 rounded-xl bg-zinc-900/40 border border-white/5 hover:bg-zinc-900 transition-colors">
                        <div className="flex items-center gap-3">
                            <div className={`w-6 h-6 rounded flex items-center justify-center text-[10px] font-black italic ${i === 0 ? 'bg-[#39ff14] text-black' : 'bg-zinc-800 text-zinc-400'}`}>
                                {i + 1}
                            </div>
                            <span className="font-bold text-sm text-zinc-200">{l.username}</span>
                        </div>
                        <span className="font-mono text-[#39ff14] font-bold text-sm">{l.topSpeed} <span className="text-[9px] text-zinc-600">MPH</span></span>
                    </div>
                ))}
            </div>
        </div>
    </div>
  );
}

function AuthScreen({ onLogin }) {
  const [isLogin, setIsLogin] = useState(true);
  const [isBusiness, setIsBusiness] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Clear form fields when switching portals
  useEffect(() => {
    setEmail('');
    setPassword('');
    setName('');
    setCompanyName('');
    setPhone('');
    setError('');
  }, [isBusiness]);

  const handleAuth = async (e) => {
    e.preventDefault();
    setError('');
    
    // Ensure MOCK_DB integrity
    ensureMockDBIntegrity();
    
    // Validate inputs
    if (isLogin && isBusiness) {
      // Partner login with company name and codeword
      if (!companyName || !password) {
        setError('Company name and codeword are required');
        return;
      }
    } else if (!email || !password) {
      setError('Email and password are required');
      return;
    }
    
    if (!isLogin && !name && !isBusiness) {
      setError('Name is required');
      return;
    }
    
    if (!isLogin && !companyName && isBusiness) {
      setError('Company name is required');
      return;
    }

    // Check for admin/employee access via password
    if (password === MOCK_DB.settings.adminCodename) {
      onLogin({ uid: 'admin-id', displayName: 'Admin', email: 'admin@oneupsportz.com' }, 'admin', { isFullAdmin: true });
      return;
    }

    const employee = MOCK_DB.employees.find(emp => emp.codeword === password);
    if (employee) {
      onLogin({ 
        uid: employee.id, 
        displayName: employee.name, 
        email: employee.email
      }, 'admin', { isFullAdmin: false, employeeMountains: employee.mountains });
      return;
    }

    // Check for partner login with company name and codeword
    if (isLogin && isBusiness) {
      const partner = MOCK_DB.users.find(u => 
        u.role === 'partner' && 
        u.companyName && 
        u.companyName.toLowerCase() === companyName.toLowerCase() && 
        u.codeword === password
      );
      if (partner) {
        onLogin({ 
          uid: partner.id, 
          displayName: partner.name || partner.displayName, 
          email: partner.email
        }, 'partner');
        return;
      } else {
        setError('Invalid company name or codeword');
        return;
      }
    }

    setLoading(true);

    try {
      if (isLogin) {
        // Login with Firebase
        const result = await loginUser(email, password);
        if (result.success) {
          const userData = result.userData?.data || {};
          const storedRole = userData.role || 'rider';
          
          // Validate portal selection matches account type
          if (isBusiness && storedRole !== 'partner') {
            setError('This account is not a partner account. Please use the Rider Portal.');
            setLoading(false);
            return;
          }
          
          if (!isBusiness && storedRole === 'partner') {
            setError('This is a partner account. Please use the Partner Portal.');
            setLoading(false);
            return;
          }
          
          onLogin(result.user, storedRole);
          trackLogin(result.user.uid, 'email');
        } else {
          setError(result.error || 'Login failed');
        }
      } else {
        // Sign up with Firebase
        const userRole = isBusiness ? 'partner' : 'rider';
        const displayName = isBusiness ? companyName : name;
        
        const result = await registerUser(email, password, displayName, userRole, {
          phone: phone,
          companyName: isBusiness ? companyName : null
        });
        
        if (result.success) {
          onLogin(result.user, userRole);
          trackSignUp(result.user.uid, 'email', userRole);
        } else {
          setError(result.error || 'Sign up failed');
        }
      }
    } catch (err) {
      console.error('Auth error:', err);
      setError(err.message || 'Authentication failed');
      trackError('auth_error', err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleAdminAccess = () => {
      // Ensure MOCK_DB integrity
      ensureMockDBIntegrity();
      
      const codeword = prompt('Enter admin codeword, employee password, or partner password:');
      if (!codeword) return;
      
      // Check for full admin access
      if (codeword === MOCK_DB.settings.adminCodename) {
          onLogin({ uid: 'admin-id', displayName: 'Admin', isAnonymous: true }, 'admin', { isFullAdmin: true });
          return;
      }

      // Check for employee access
      const employee = MOCK_DB.employees.find(emp => emp.codeword === codeword);
      if (employee) {
          onLogin({ 
              uid: employee.id, 
              displayName: employee.name, 
              email: employee.email,
              isAnonymous: false 
          }, 'admin', { isFullAdmin: false, employeeMountains: employee.mountains });
          return;
      }

      // Check for partner access
      const partner = MOCK_DB.users.find(u => u.role === 'partner' && u.codeword === codeword);
      if (partner) {
          onLogin({ 
              uid: partner.id, 
              displayName: partner.name || partner.displayName, 
              email: partner.email,
              isAnonymous: false 
          }, 'partner');
          return;
      }
      
      alert('Invalid codeword');
  };

  return (
    <div className="flex flex-col min-h-screen px-6 py-12 relative overflow-hidden bg-black">
      <div className={`absolute top-[-10%] left-[-10%] w-[50%] h-[50%] blur-[100px] rounded-full pointer-events-none opacity-10 ${isBusiness ? 'bg-amber-500' : 'bg-[#39ff14]'}`}></div>
      
      <div className="mt-8 mb-8 text-center">
        <h1 className="text-4xl font-black italic text-white mb-6">OneUp<span className={isBusiness ? 'text-amber-400' : 'text-[#39ff14]'}>Sportz</span></h1>
        
        {/* Portal Switcher */}
        <div className="flex w-full mb-8 bg-[#1a1a1a] rounded-full p-1 border border-zinc-800 relative">
           <button 
             onClick={() => setIsBusiness(false)} 
             className={`flex-1 py-3 rounded-full font-bold text-xs uppercase tracking-widest transition-all relative z-10 ${!isBusiness ? 'text-black' : 'text-zinc-500 hover:text-white'}`}
           >
             Rider Portal
           </button>
           <button 
             onClick={() => setIsBusiness(true)} 
             className={`flex-1 py-3 rounded-full font-bold text-xs uppercase tracking-widest transition-all relative z-10 ${isBusiness ? 'text-black' : 'text-zinc-500 hover:text-white'}`}
           >
             Partner Portal
           </button>
           
           <div className={`absolute top-1 bottom-1 w-[calc(50%-4px)] rounded-full transition-all duration-300 ${isBusiness ? 'left-[50%] bg-amber-400 shadow-[0_0_20px_rgba(251,191,36,0.3)]' : 'left-1 bg-[#39ff14] shadow-[0_0_20px_rgba(57,255,20,0.3)]'}`}></div>
        </div>

        <h2 className="text-2xl font-bold text-white mb-1">{isLogin ? 'Welcome Back' : (isBusiness ? 'Partner Registration' : 'Rider Registration')}</h2>
        <p className="text-zinc-500 text-sm">{isBusiness ? 'Manage your business & earnings' : 'Book rides, track stats & earn rewards'}</p>
      </div>

      <div className="space-y-6 flex-1 flex flex-col">
        <form onSubmit={handleAuth} className="space-y-4">
          
          {/* Error Message */}
          {error && (
            <div className="bg-red-500/10 border border-red-500/50 rounded-xl p-3 text-red-400 text-sm">
              {error}
            </div>
          )}
          
          {!isLogin && (
            <>
              {isBusiness ? (
                <Input icon={Building2} placeholder="Company Name" value={companyName} onChange={e => setCompanyName(e.target.value)} required />
              ) : (
                <Input icon={User} placeholder="Full Name" value={name} onChange={e => setName(e.target.value)} required />
              )}
              <Input icon={Phone} type="tel" placeholder="Phone Number (optional)" value={phone} onChange={e => setPhone(e.target.value)} />
            </>
          )}
          
          {isLogin && isBusiness ? (
            <>
              <Input icon={Building2} placeholder="Company Name" value={companyName} onChange={e => setCompanyName(e.target.value)} required />
              <Input icon={Lock} type="password" placeholder="Partner Codeword" value={password} onChange={e => setPassword(e.target.value)} required />
            </>
          ) : (
            <>
              <Input icon={User} type="email" placeholder="Email Address" value={email} onChange={e => setEmail(e.target.value)} required />
              <Input icon={Lock} type="password" placeholder="Password (min 6 characters)" value={password} onChange={e => setPassword(e.target.value)} required />
            </>
          )}
          
          {/* Forgot Password Link */}
          {isLogin && !isBusiness && (
            <button
              type="button"
              onClick={async () => {
                if (!email) {
                  setError('Please enter your email address first');
                  return;
                }
                setLoading(true);
                setError('');
                try {
                  const result = await resetPassword(email);
                  if (result.success) {
                    alert('Password reset email sent! Check your inbox.');
                  } else {
                    setError(result.error || 'Failed to send reset email');
                  }
                } catch (err) {
                  setError(err.message);
                } finally {
                  setLoading(false);
                }
              }}
              className="text-xs text-zinc-500 hover:text-[#39ff14] text-right transition-colors"
            >
              Forgot password?
            </button>
          )}
          
          <Button type="submit" className="mt-8 text-lg" variant={isBusiness ? 'gold' : 'primary'} disabled={loading}>
            {loading ? (isLogin ? 'Logging in...' : 'Creating Account...') : (isLogin ? (isBusiness ? 'Partner Login' : 'Rider Login') : 'Create Account')}
          </Button>
          
          {/* Google Sign-In Button - Only for riders, not for partners */}
          {!isBusiness && (
            <>
              <div className="relative my-6">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-zinc-800"></div>
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-black px-2 text-zinc-600">Or</span>
                </div>
              </div>
              
              <button
                type="button"
                onClick={async () => {
                  try {
                    setLoading(true);
                    setError('');
                    console.log('🔵 Starting Google sign-in...');
                    const result = await signInWithGoogle();
                    if (!result.success) {
                      setError(result.error || 'Google sign-in failed. Please try again or use email/password.');
                      setLoading(false);
                    }
                    // Note: Page will redirect to Google, then come back
                    // The handleGoogleRedirect will be called on return
                  } catch (err) {
                    console.error('Google sign-in error:', err);
                    setError(err.message || 'Google sign-in is not available. Please use email/password.');
                    setLoading(false);
                  }
                }}
                disabled={loading}
                className="w-full py-3 rounded-xl border border-zinc-800 bg-white text-black text-sm font-semibold hover:bg-zinc-100 transition-all flex items-center justify-center gap-3 disabled:opacity-50"
              >
                {loading ? (
                  <span>Redirecting to Google...</span>
                ) : (
                  <>
                    <svg className="w-5 h-5" viewBox="0 0 24 24">
                      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                    </svg>
                    Continue with Google
                  </>
                )}
              </button>
            </>
          )}
          
           {isLogin ? (
             <button
               type="button"
               className="w-full mt-4 py-3 rounded-xl border border-zinc-800 text-zinc-500 text-xs font-bold uppercase tracking-widest hover:bg-zinc-900 hover:text-white transition-all flex items-center justify-center gap-2"
               onClick={() => { setIsLogin(false); setError(''); }}
             >
               Don't have an account? Sign Up
             </button>
           ) : (
             <button
               type="button"
               className="w-full mt-4 py-3 rounded-xl border border-zinc-800 text-zinc-500 text-xs font-bold uppercase tracking-widest hover:bg-zinc-900 hover:text-white transition-all flex items-center justify-center gap-2"
               onClick={() => { setIsLogin(true); setError(''); }}
             >
               Already have an account? Log In
             </button>
           )}
        </form>


        {/* ADMIN DASHBOARD BUTTON */}
        <div className="mt-auto pt-8 border-t border-zinc-900">
            <button 
                onClick={handleAdminAccess}
                className="w-full py-3 rounded-xl border border-zinc-800 text-zinc-500 text-xs font-bold uppercase tracking-widest hover:bg-zinc-900 hover:text-white transition-all flex items-center justify-center gap-2 group"
            >
                <ShieldCheck size={16} className="group-hover:text-[#39ff14] transition-colors" /> 
                Admin Dashboard
            </button>
        </div>
      </div>
    </div>
  );
}

function RiderShareScreen({ user }) {
  const [copied, setCopied] = useState(false);
  const [sharing, setSharing] = useState(false);

  // Generate a consistent-looking code based on user UID
  const generatedCode = `RIDE-${user.uid.slice(0, 4).toUpperCase()}-${new Date().getFullYear()}`;
  const referralLink = `https://oneupsportz.com/book?ref=${generatedCode}`;

  // Calculate actual referral count from bookings with this code
  const referralBookings = MOCK_DB.bookings.filter(b => 
    b.referralCode === generatedCode && b.userId !== user.uid
  );
  const referralCount = referralBookings.length;
  const maxReferrals = 10;
  const currentDiscount = Math.min(Math.round((referralCount / maxReferrals) * 100), 100);
  const progressWidth = `${currentDiscount}%`;
  const nextReward = Math.max(maxReferrals - referralCount, 0);

  const handleCopy = async () => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(referralLink);
      } else {
        const textArea = document.createElement('textarea');
        textArea.value = referralLink;
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch (err) {
      console.error('Copy failed', err);
    }
  };

  const handleShare = async () => {
    if (navigator.share) {
      setSharing(true);
      try {
        await navigator.share({ title: 'Join me at OneUpSportz', text: `Use my code ${generatedCode} to get a discount!`, url: referralLink });
      } catch (e) {
        // user cancelled
      }
      setSharing(false);
    } else {
      // fallback: copy link
      handleCopy();
    }
  };

  return (
    <div className="pb-24 pt-4 px-4 min-h-screen">
      {/* Header */}
      <div className="mb-8">
        <h2 className="text-4xl font-black italic text-white tracking-tight mb-2">SHARE & <span className={THEME.textHighlight}>EARN</span></h2>
        <p className="text-zinc-400 text-sm max-w-2xl">Invite friends to OneUpSportz. They save with your code, you earn rewards and discounts on every booking they make.</p>
      </div>

      {/* Main Stat Card */}
      <div className={`${THEME.glassCard} relative overflow-hidden mb-8 border-[#39ff14]/40 ${THEME.glow}`}>
        <div className="absolute top-0 right-0 w-96 h-96 bg-[#39ff14] blur-[120px] opacity-5 rounded-full"></div>
        <div className="relative z-10 grid grid-cols-2 gap-8">
          <div>
            <div className="text-zinc-500 text-xs font-bold uppercase tracking-widest mb-2">Referrals</div>
            <div className="text-5xl font-black text-[#39ff14] leading-none">{referralCount}</div>
            <div className="text-sm text-zinc-300 mt-1">of {maxReferrals} to earn free rental</div>
          </div>
          <div>
            <div className="text-zinc-500 text-xs font-bold uppercase tracking-widest mb-2">Discount Earned</div>
            <div className="text-5xl font-black text-white leading-none">{currentDiscount}%</div>
            <div className="text-sm text-zinc-300 mt-1">off your next booking</div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mt-6 space-y-2">
          <div className="flex justify-between text-xs text-zinc-400">
            <span>Progress to reward</span>
            <span>{nextReward} more invite{nextReward !== 1 ? 's' : ''} needed</span>
          </div>
          <div className="h-4 bg-black/40 rounded-full overflow-hidden border border-white/10">
            <div className="h-full bg-gradient-to-r from-[#32e612] via-[#39ff14] to-[#89f573] transition-all duration-700 shadow-[0_0_15px_rgba(57,255,20,0.3)]" style={{ width: progressWidth }}></div>
          </div>
        </div>
      </div>

      {/* QR + Code Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        {/* QR Card */}
        <div className={`${THEME.glassCard} p-8 flex flex-col items-center justify-center border-white/10 relative overflow-hidden group hover:border-[#39ff14]/50 transition-all`}>
          <div className="absolute top-0 right-0 w-40 h-40 bg-[#39ff14] blur-[80px] opacity-5 group-hover:opacity-10 transition-opacity"></div>
          <div className="relative z-10">
            <div className="bg-white p-5 rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.5)]">
              <img src={`https://api.qrserver.com/v1/create-qr-code/?size=240x240&data=${encodeURIComponent(referralLink)}&color=000000`} alt="Referral QR" className="w-48 h-48" />
            </div>
            <div className="mt-4 text-center">
              <div className="text-xs text-zinc-400 uppercase tracking-widest font-bold">Scan to invite</div>
              <div className="font-black text-[#39ff14] mt-1 tracking-wider text-lg">{generatedCode}</div>
            </div>
          </div>
        </div>

        {/* Code + Actions Card */}
        <div className="flex flex-col gap-4">
          {/* Referral Code Display */}
          <div className={`${THEME.glassCard} p-6 border-white/10`}>
            <div className="text-zinc-500 text-xs font-bold uppercase tracking-widest mb-3">Your Referral Code</div>
            <div className="bg-[#0a0a0a] p-4 rounded-xl border border-[#39ff14]/20 mb-3">
              <div className="font-mono text-[#39ff14] text-center text-2xl font-black tracking-wider">{generatedCode}</div>
            </div>
            <button 
              onClick={handleCopy}
              className={`w-full py-3 rounded-lg font-bold transition-all flex items-center justify-center gap-2 ${
                copied 
                  ? 'bg-[#39ff14] text-black shadow-[0_0_20px_rgba(57,255,20,0.4)]' 
                  : 'bg-[#1a1a1a] border border-[#39ff14]/50 text-[#39ff14] hover:border-[#39ff14] hover:shadow-[0_0_15px_rgba(57,255,20,0.2)]'
              }`}
            >
              {copied ? (
                <>
                  <Check size={20} strokeWidth={3} />
                  Copied!
                </>
              ) : (
                <>
                  <Copy size={20} />
                  Copy Code
                </>
              )}
            </button>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-2">
            <Button 
              onClick={handleShare} 
              disabled={sharing}
              className="flex-1 !py-4 !text-sm"
              variant="secondary"
            >
              {sharing ? 'Sharing...' : 'Share Link'}
            </Button>
            <Button 
              onClick={handleCopy}
              className="flex-1 !py-4 !text-sm"
            >
              Send Invites
            </Button>
          </div>
        </div>
      </div>

      {/* How It Works */}
      <div className={`${THEME.glassCard} border-white/10 space-y-4`}>
        <h3 className="text-lg font-bold text-white">How It Works</h3>
        <div className="space-y-3">
          <div className="flex gap-3">
            <div className="flex-shrink-0 w-8 h-8 rounded-full bg-[#39ff14]/20 border border-[#39ff14]/50 flex items-center justify-center text-[#39ff14] font-black text-sm">1</div>
            <div>
              <div className="font-bold text-white text-sm">Share Your Code</div>
              <div className="text-xs text-zinc-400 mt-1">Send your referral code or QR to friends via text, email, or social media.</div>
            </div>
          </div>
          <div className="flex gap-3">
            <div className="flex-shrink-0 w-8 h-8 rounded-full bg-[#39ff14]/20 border border-[#39ff14]/50 flex items-center justify-center text-[#39ff14] font-black text-sm">2</div>
            <div>
              <div className="font-bold text-white text-sm">They Book a Ride</div>
              <div className="text-xs text-zinc-400 mt-1">Friends use your code when booking their first rental.</div>
            </div>
          </div>
          <div className="flex gap-3">
            <div className="flex-shrink-0 w-8 h-8 rounded-full bg-[#39ff14]/20 border border-[#39ff14]/50 flex items-center justify-center text-[#39ff14] font-black text-sm">3</div>
            <div>
              <div className="font-bold text-white text-sm">You Both Earn</div>
              <div className="text-xs text-zinc-400 mt-1">You get 10% credit per booking. After 10 referrals, earn 100% off a rental!</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function PartnerDashboard({ user, setView }) {
  const [copied, setCopied] = useState(false);
  
  // Create professional partner code
  const partnerCode = `ONEUP-${user.uid.slice(0, 4).toUpperCase()}`;
  const bookingLink = `https://oneupsportz.com/book?partner=${partnerCode}`;

  // Calculate actual earnings from bookings with partner code
  const partnerBookings = MOCK_DB.bookings.filter(b => b.referralCode === partnerCode);
  const balance = partnerBookings.reduce((acc, curr) => {
    const days = curr.dates ? curr.dates.length : 1;
    const bikes = curr.bikes || 1;
    let gearCost = 0;
    if (curr.gearSelections) {
      curr.gearSelections.forEach(g => {
        if(g.helmet !== 'None') gearCost += 20;
        if(g.boots !== 'None') gearCost += 20;
      });
    }
    const bookingRevenue = ((125 * bikes) + gearCost) * days;
    return acc + (bookingRevenue * 0.15); // 15% commission
  }, 0);

  const handleCopy = () => {
    const textArea = document.createElement("textarea");
    textArea.value = bookingLink;
    document.body.appendChild(textArea);
    textArea.select();
    try {
      document.execCommand('copy');
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) { console.error(err); }
    document.body.removeChild(textArea);
  };

  const handleWithdraw = () => {
    if (balance <= 0) return alert("No funds available to withdraw.");
    setView('payouts');
  };

  return (
    <div className="space-y-6 pb-20 animate-fade-in">
        <div className="flex items-center gap-4 mb-2">
            <h2 className="text-2xl font-bold text-amber-400">Partner Dashboard</h2>
        </div>
        <p className="text-zinc-400 text-sm">Welcome back, {user.displayName}.</p>

        {/* Stats Card */}
        <div className={`${THEME.glassCard} !border-amber-500/30 relative overflow-hidden`}>
           <div className="absolute top-0 right-0 w-48 h-48 opacity-10 blur-[60px] rounded-full bg-amber-500"></div>
           <div className="relative z-10 space-y-6">
              <div className="flex justify-between items-start">
                <div>
                   <div className="text-zinc-500 text-[10px] font-bold uppercase tracking-widest mb-1">Total Earnings</div>
                   <div className="text-5xl font-black text-white flex items-start">
                     <span className="text-xl mt-2 mr-1 text-zinc-500">$</span>
                     {balance.toLocaleString()}
                   </div>
                </div>
                <div className="text-right">
                   <div className="text-zinc-500 text-[10px] font-bold uppercase tracking-widest mb-1">Commission</div>
                   <div className="text-3xl font-black text-amber-400">15%</div>
                </div>
              </div>
              <Button onClick={handleWithdraw} disabled={balance <= 0} variant="gold" className="!py-3 !text-xs !rounded-xl">
                {balance > 0 ? `Withdraw $${balance.toLocaleString()}` : 'No Funds Available'}
              </Button>
           </div>
        </div>

        {/* Share & Earn Card */}
        <div className="bg-[#121212] border border-zinc-800 rounded-3xl p-6 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-amber-300 to-amber-500"></div>
            
            <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-full bg-amber-500/10 flex items-center justify-center text-amber-400">
                    <Share2 size={20} />
                </div>
                <div>
                    <h3 className="text-white font-bold">Grow Your Revenue</h3>
                    <p className="text-zinc-500 text-xs">Share your unique link. Earn 15% on every booking.</p>
                </div>
            </div>

            <div className="flex gap-4 mb-6">
                <div className="bg-white p-2 rounded-xl flex-shrink-0">
                    <img 
                        src={`https://api.qrserver.com/v1/create-qr-code/?size=100x100&data=${encodeURIComponent(bookingLink)}&color=000000`} 
                        alt="Partner QR" 
                        className="w-20 h-20 mix-blend-multiply"
                    />
                </div>
                <div className="flex flex-col justify-center gap-2 flex-1">
                    <Button variant="gold" className="!py-2 !text-xs !w-full" onClick={() => alert("Flyer Downloaded (Mock)")}>
                        <Download size={14} /> Download Poster
                    </Button>
                    <div className="text-[10px] text-zinc-500 text-center">Print & display at your front desk</div>
                </div>
            </div>

            <div className="bg-black/50 border border-zinc-800 rounded-xl p-3 flex items-center justify-between group hover:border-amber-500/50 transition-colors">
                <div className="overflow-hidden mr-2">
                    <div className="text-[9px] text-zinc-500 font-bold uppercase mb-0.5">Your Booking Link</div>
                    <div className="text-white text-xs truncate font-mono">{bookingLink}</div>
                </div>
                <button 
                    onClick={handleCopy}
                    className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${copied ? 'bg-amber-400 text-black' : 'bg-zinc-800 text-zinc-400 hover:text-white'}`}
                >
                    {copied ? <Check size={14} strokeWidth={3} /> : <Copy size={14} />}
                </button>
            </div>
        </div>
    </div>
  );
}

function ProfileScreen({ user, role, setView }) {
  const isPartner = role === 'partner';
  const [loading, setLoading] = useState(false);
  
  // Ensure MOCK_DB.users exists before searching
  if (!MOCK_DB.users) MOCK_DB.users = [];
  
  const [currentUser, setCurrentUser] = useState(() => {
    return MOCK_DB.users.find(u => u.id === user.uid) || null;
  });
  
  const [profileImage, setProfileImage] = useState(currentUser?.profileImage || null);
  
  // Local state for form fields - load from MOCK_DB if exists
  const [formData, setFormData] = useState({
    phone: currentUser?.phone || '',
    skillLevel: currentUser?.skillLevel || 'Intermediate',
    cardName: currentUser?.paymentMethod?.cardName || '',
    cardNumber: currentUser?.paymentMethod?.cardNumber || '',
    cardExpiry: currentUser?.paymentMethod?.cardExpiry || '',
    cardCvc: currentUser?.paymentMethod?.cardCvc || '',
    bankName: currentUser?.bankInfo?.bankName || '',
    routingNum: currentUser?.bankInfo?.routingNum || '',
    accountNum: currentUser?.bankInfo?.accountNum || ''
  });
  
  // Sync currentUser when MOCK_DB updates
  useEffect(() => {
    const updatedUser = MOCK_DB.users?.find(u => u.id === user.uid);
    if (updatedUser) {
      setCurrentUser(updatedUser);
    }
  }, [user.uid]);

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        setProfileImage(ev.target.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = () => {
    setLoading(true);
    setTimeout(() => {
      // Find and update user in MOCK_DB
      const userIndex = MOCK_DB.users.findIndex(u => u.id === user.uid);
      if (userIndex !== -1) {
        MOCK_DB.users[userIndex] = {
          ...MOCK_DB.users[userIndex],
          phone: formData.phone,
          skillLevel: formData.skillLevel,
          profileImage: profileImage,
          paymentMethod: {
            cardName: formData.cardName,
            cardNumber: formData.cardNumber,
            cardExpiry: formData.cardExpiry,
            cardCvc: formData.cardCvc
          },
          bankInfo: role === 'partner' ? {
            bankName: formData.bankName,
            routingNum: formData.routingNum,
            accountNum: formData.accountNum
          } : undefined,
          routingNumber: role === 'partner' ? formData.routingNum : undefined,
          accountNumber: role === 'partner' ? formData.accountNum : undefined
        };
      }
      
      setLoading(false);
      alert("Profile Updated Successfully!");
    }, 800);
  };

  return (
    <div className="space-y-6 pb-20 animate-fade-in">
       <div className="flex items-center gap-4 mb-4">
        <h2 className={`2xl font-bold ${isPartner ? 'text-amber-400' : 'text-white'}`}>{isPartner ? 'Company Profile' : 'My Account'}</h2>
      </div>

      {/* Avatar Section */}
      <div className="flex justify-center mb-6">
        <div className="relative group cursor-pointer">
          <div className={`w-24 h-24 rounded-full bg-[#1a1a1a] border-2 ${isPartner ? 'border-amber-400' : 'border-[#39ff14]'} p-1 overflow-hidden shadow-[0_0_20px_rgba(57,255,20,0.2)]`}>
            {profileImage ? (
              <img src={profileImage} alt="Profile" className="w-full h-full object-cover rounded-full" />
            ) : (
              <div className="w-full h-full bg-zinc-900 flex items-center justify-center text-zinc-700 font-black italic text-2xl">
                IMG
              </div>
            )}
          </div>
          <div
            className={`absolute bottom-0 right-0 ${isPartner ? 'bg-amber-400' : 'bg-[#39ff14]'} text-black rounded-full p-2 border border-black cursor-pointer hover:scale-110 transition-transform`}
            onClick={() => document.getElementById('profile-image-input').click()}
          >
            <Camera size={14} />
          </div>
          <input
            id="profile-image-input"
            type="file"
            accept="image/*"
            style={{ display: 'none' }}
            onChange={handleImageUpload}
          />
        </div>
      </div>

      <Card className="space-y-2">
        <div className="text-xs font-bold uppercase text-zinc-500 tracking-wider mb-2">{isPartner ? 'Business Info' : 'Personal Info'}</div>
        <Input label={isPartner ? "Company Name" : "Full Name"} icon={isPartner ? Building2 : User} value={user.displayName} disabled />
        <Input label="Email Address" icon={User} value={user.email} disabled={true} />
        <Input 
            label="Phone Number" 
            icon={Phone} 
            value={formData.phone} 
            onChange={(e) => setFormData({...formData, phone: e.target.value})} 
            placeholder="(555) 000-0000"
        />
      </Card>

      {!isPartner ? (
        <>
            {/* Skill Level - Promoted Section */}
            <div className="bg-[#121212] border border-zinc-800 rounded-3xl p-6 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-[#39ff14] blur-[60px] opacity-10 rounded-full"></div>
                <div className="relative z-10">
                    <div className="flex items-center justify-between mb-4">
                        <div className="text-xs font-bold uppercase text-zinc-500 tracking-wider">Rider Status</div>
                        <Trophy size={16} className="text-[#39ff14]" />
                    </div>
                    
                    <div className="grid grid-cols-3 gap-2">
                        {['Beginner', 'Intermediate', 'Pro'].map((level) => {
                            const isSelected = formData.skillLevel === level;
                            return (
                                <button
                                    key={level}
                                    onClick={() => setFormData({...formData, skillLevel: level})}
                                    className={`py-3 rounded-xl text-[10px] font-bold uppercase tracking-wider transition-all duration-300 border ${
                                        isSelected 
                                        ? 'bg-[#39ff14] border-[#39ff14] text-black shadow-[0_0_15px_rgba(57,255,20,0.3)] scale-105' 
                                        : 'bg-black border-zinc-800 text-zinc-500 hover:border-zinc-600'
                                    }`}
                                >
                                    {level}
                                </button>
                            );
                        })}
                    </div>
                    <div className="mt-3 text-center">
                        <p className="text-[10px] text-zinc-500">
                            Current Level: <span className="text-white font-bold">{formData.skillLevel}</span>
                        </p>
                    </div>
                </div>
            </div>

            {/* Payment Method */}
            <Card className="space-y-2">
                <div className="flex justify-between items-center mb-2">
                    <div className="text-xs font-bold uppercase text-zinc-500 tracking-wider">Payment Method</div>
                    <Lock size={12} className="text-zinc-600" />
                </div>
                <Input 
                    label="Cardholder Name" 
                    icon={User} 
                    value={formData.cardName} 
                    onChange={(e) => setFormData({...formData, cardName: e.target.value.toUpperCase()})}
                    placeholder="JOHN DOE" 
                />
                <Input 
                    label="Card Number" 
                    icon={CreditCard} 
                    value={formData.cardNumber} 
                    onChange={(e) => setFormData({...formData, cardNumber: e.target.value})}
                    placeholder="0000 0000 0000 0000" 
                />
                <div className="flex gap-4">
                    <Input 
                        label="Expiry" 
                        value={formData.cardExpiry} 
                        onChange={(e) => setFormData({...formData, cardExpiry: e.target.value})}
                        placeholder="MM/YY" 
                    />
                    <Input 
                        label="CVC" 
                        value={formData.cardCvc} 
                        onChange={(e) => setFormData({...formData, cardCvc: e.target.value})}
                        placeholder="123" 
                        type="password"
                    />
                </div>
            </Card>

            {/* SEASON PASS (Profile CTA) */}
            <Card className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs font-bold uppercase text-zinc-500 tracking-wider">Season Pass</div>
                  <div className="text-sm font-bold">{currentUser?.seasonPass?.active ? 'Active' : 'No Pass'}</div>
                </div>
                <div className="text-right">
                {currentUser?.seasonPass?.active ? (
                    <div className="text-xs text-zinc-400">Expires {new Date(currentUser.seasonPass.expiresAt).toLocaleDateString()}</div>
                  ) : (
                    <div className="text-xs text-zinc-400">$650/season</div>
                  )}
                </div>
              </div>
              <div>
                {currentUser?.seasonPass?.active ? (
                  <button onClick={() => setView('pass')} className="w-full py-2 rounded-lg bg-[#1a1a1a] border border-zinc-800 text-sm font-bold hover:border-[#39ff14]">Manage Season Pass</button>
                ) : (
                  <button onClick={() => setView('pass')} className="w-full py-2 rounded-lg bg-[#39ff14] text-black font-bold">Buy Season Pass</button>
                )}
              </div>
            </Card>
        </>
      ) : (
        <>
        {/* PARTNER BANKING INFO */}
        <Card className="space-y-2">
            <div className="flex justify-between items-center mb-2">
                <div className="text-xs font-bold uppercase text-zinc-500 tracking-wider">Payout Settings</div>
                <Landmark size={12} className="text-zinc-600" />
            </div>
            <Input 
                label="Bank Name" 
                icon={Building2}
                value={formData.bankName} 
                onChange={(e) => setFormData({...formData, bankName: e.target.value})}
                placeholder="Chase, Wells Fargo, etc." 
            />
            <Input 
                label="Routing Number" 
                value={formData.routingNum} 
                onChange={(e) => setFormData({...formData, routingNum: e.target.value})}
                placeholder="000000000" 
            />
            <Input 
                label="Account Number" 
                value={formData.accountNum} 
                onChange={(e) => setFormData({...formData, accountNum: e.target.value})}
                placeholder="0000000000" 
            />
        </Card>
      </>
      )}

      <Button onClick={handleSave} disabled={loading} variant={isPartner ? 'gold' : 'primary'}>
        {loading ? 'Saving...' : 'Update Profile'}
      </Button>
      
      {/* Legal Links */}
      <div className="mt-4 space-y-2">
        <button 
          onClick={() => setView('privacy')}
          className="w-full text-center py-3 px-4 rounded-xl bg-[#1a1a1a] text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors border border-zinc-800 text-sm"
        >
          Privacy Policy
        </button>
        <button 
          onClick={() => setView('terms')}
          className="w-full text-center py-3 px-4 rounded-xl bg-[#1a1a1a] text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors border border-zinc-800 text-sm"
        >
          Terms of Service
        </button>
      </div>
    </div>
  );
}

// --- PORTALS ---

function RiderPortal({ user, onLogout, forceUpdate }) {
    const [view, setView] = useState('home');
    
    // Track page views when view changes
    useEffect(() => {
      trackPageView(view);
    }, [view]);
    
    // Legal pages
    if (view === 'privacy') return <PrivacyPolicy onBack={() => setView('profile')} />;
    if (view === 'terms') return <TermsOfService onBack={() => setView('profile')} />;
    
    const handleBookClick = () => {
      const currentUser = MOCK_DB.users.find(u => u.id === user.uid);
      const hasSignedWaiver = currentUser?.waiversSigned?.length > 0 || false;
      if (!hasSignedWaiver) {
        alert('You must sign a waiver before booking. Please go to the Waiver section.');
        setView('waiver');
      } else {
        setView('book');
      }
    };
    
    return (
        <div className="pb-24 pt-24 px-4 min-h-screen">
             {view === 'home' && <HomeScreen user={user} setView={setView} />}
             {view === 'book' && <BookingScreen user={user} setView={setView} forceUpdate={forceUpdate} />}
             {view === 'ride' && <RideScreen user={user} />}
             {view === 'share' && <RiderShareScreen user={user} />}
             {view === 'waiver' && <WaiverScreen setView={setView} user={user} forceUpdate={forceUpdate} />}
             {view === 'profile' && <ProfileScreen user={user} role="rider" setView={setView} />}
             {view === 'pass' && <SeasonPassScreen user={user} setView={setView} forceUpdate={forceUpdate} />}

             <nav className="fixed bottom-0 left-0 right-0 bg-[#0f0f0f]/95 backdrop-blur-lg border-t border-white/5 pb-safe z-50">
                <div className="flex justify-between items-center px-4 py-2 max-w-md mx-auto relative">
                    <NavBtn icon={User} label="Home" active={view === 'home'} onClick={() => setView('home')} />
                    <NavBtn icon={Calendar} label="Book" active={view === 'book'} onClick={handleBookClick} />
                    <div className="relative -top-6">
                        <button onClick={() => setView('ride')} className={`w-16 h-16 rounded-full flex items-center justify-center transition-all duration-300 ${view === 'ride' ? `${THEME.primaryGradient} text-black scale-110 ${THEME.glow}` : 'bg-[#1a1a1a] border border-[#39ff14] text-[#39ff14] shadow-[0_0_10px_rgba(57,255,20,0.2)]'}`}>
                            <Activity size={28} strokeWidth={2.5} />
                        </button>
                    </div>
                    <NavBtn icon={QrCode} label="Share" active={view === 'share'} onClick={() => setView('share')} />
                    <NavBtn icon={UserCog} label="Profile" active={view === 'profile'} onClick={() => setView('profile')} />
                </div>
            </nav>
        </div>
    );
}

function PartnerPayoutsScreen({ user, setView }) {
  const [loading, setLoading] = useState(false);
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [showBankForm, setShowBankForm] = useState(false);
  
  // Get partner data
  const partnerCode = `ONEUP-${user.uid.slice(0, 4).toUpperCase()}`;
  const partnerUser = MOCK_DB.users?.find(u => u.id === user.uid);
  const bankAccount = partnerUser?.bankAccount || null;
  
  // Calculate available balance
  const partnerBookings = MOCK_DB.bookings.filter(b => b.referralCode === partnerCode);
  const totalEarnings = partnerBookings.reduce((acc, curr) => {
    const days = curr.dates ? curr.dates.length : 1;
    const bikes = curr.bikes || 1;
    let gearCost = 0;
    if (curr.gearSelections) {
      curr.gearSelections.forEach(g => {
        if(g.helmet !== 'None') gearCost += 20;
        if(g.boots !== 'None') gearCost += 20;
      });
    }
    const bookingRevenue = ((125 * bikes) + gearCost) * days;
    return acc + (bookingRevenue * 0.15);
  }, 0);
  
  // Get withdrawal history
  const withdrawalHistory = partnerUser?.withdrawals || [];
  const totalWithdrawn = withdrawalHistory.reduce((acc, w) => acc + w.amount, 0);
  const availableBalance = totalEarnings - totalWithdrawn;
  
  // Bank account form state
  const [bankData, setBankData] = useState({
    accountHolder: bankAccount?.accountHolder || '',
    accountNumber: bankAccount?.accountNumber || '',
    routingNumber: bankAccount?.routingNumber || '',
    bankName: bankAccount?.bankName || ''
  });
  
  const handleSaveBankAccount = () => {
    if (!bankData.accountHolder || !bankData.accountNumber || !bankData.routingNumber) {
      return alert('Please fill in all required fields');
    }
    
    setLoading(true);
    setTimeout(() => {
      const userIndex = MOCK_DB.users.findIndex(u => u.id === user.uid);
      if (userIndex !== -1) {
        MOCK_DB.users[userIndex].bankAccount = {
          ...bankData,
          addedAt: new Date().toISOString()
        };
      }
      setLoading(false);
      setShowBankForm(false);
      alert('Bank account saved successfully!');
    }, 1000);
  };
  
  const handleWithdraw = () => {
    const amount = parseFloat(withdrawAmount);
    
    if (!bankAccount) {
      return alert('Please add a bank account first');
    }
    
    if (!amount || amount <= 0) {
      return alert('Please enter a valid amount');
    }
    
    if (amount > availableBalance) {
      return alert(`Insufficient funds. Available: $${availableBalance.toFixed(2)}`);
    }
    
    if (amount < 25) {
      return alert('Minimum withdrawal amount is $25');
    }
    
    setLoading(true);
    setTimeout(() => {
      // Add withdrawal record
      const userIndex = MOCK_DB.users.findIndex(u => u.id === user.uid);
      if (userIndex !== -1) {
        if (!MOCK_DB.users[userIndex].withdrawals) {
          MOCK_DB.users[userIndex].withdrawals = [];
        }
        MOCK_DB.users[userIndex].withdrawals.push({
          id: `WD-${Date.now()}`,
          amount: amount,
          status: 'processing',
          requestedAt: new Date().toISOString(),
          accountLast4: bankAccount.accountNumber.slice(-4),
          estimatedArrival: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
        });
      }
      
      setLoading(false);
      setWithdrawAmount('');
      alert(`Withdrawal of $${amount.toFixed(2)} initiated! Funds will arrive in 2-3 business days.`);
    }, 1500);
  };
  
  return (
    <div className="space-y-6 pb-20 animate-fade-in">
      <div className="flex items-center gap-4 mb-4">
        <button onClick={() => setView('dashboard')} className="w-10 h-10 rounded-full bg-[#1a1a1a] flex items-center justify-center text-white hover:bg-zinc-800">
          <ChevronRight className="rotate-180" size={20} />
        </button>
        <h2 className="text-2xl font-bold text-amber-400">Payouts</h2>
      </div>
      
      {/* Balance Card */}
      <div className={`${THEME.glassCard} !border-amber-500/30 relative overflow-hidden`}>
        <div className="absolute top-0 right-0 w-48 h-48 opacity-10 blur-[60px] rounded-full bg-amber-500"></div>
        <div className="relative z-10 space-y-4">
          <div>
            <div className="text-zinc-500 text-[10px] font-bold uppercase tracking-widest mb-1">Available Balance</div>
            <div className="text-5xl font-black text-white flex items-start">
              <span className="text-xl mt-2 mr-1 text-zinc-500">$</span>
              {availableBalance.toFixed(2)}
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-4 pt-4 border-t border-zinc-800">
            <div>
              <div className="text-zinc-500 text-[10px] font-bold uppercase tracking-widest mb-1">Total Earned</div>
              <div className="text-lg font-bold text-zinc-300">${totalEarnings.toFixed(2)}</div>
            </div>
            <div>
              <div className="text-zinc-500 text-[10px] font-bold uppercase tracking-widest mb-1">Total Withdrawn</div>
              <div className="text-lg font-bold text-zinc-300">${totalWithdrawn.toFixed(2)}</div>
            </div>
          </div>
        </div>
      </div>
      
      {/* Bank Account Section */}
      <Card className="!p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CreditCard size={20} className="text-amber-400" />
            <h3 className="font-bold">Bank Account</h3>
          </div>
          {bankAccount && !showBankForm && (
            <button onClick={() => setShowBankForm(true)} className="text-xs text-amber-400 hover:text-amber-300">
              Edit
            </button>
          )}
        </div>
        
        {!bankAccount && !showBankForm ? (
          <div className="text-center py-8">
            <p className="text-zinc-400 text-sm mb-4">No bank account linked</p>
            <Button onClick={() => setShowBankForm(true)} variant="gold" className="!py-2 !text-xs">
              <Plus size={14} /> Add Bank Account
            </Button>
          </div>
        ) : showBankForm ? (
          <div className="space-y-4">
            <input
              type="text"
              placeholder="Account Holder Name"
              value={bankData.accountHolder}
              onChange={(e) => setBankData({...bankData, accountHolder: e.target.value})}
              className="w-full px-4 py-3 bg-black/50 border border-zinc-800 rounded-xl text-white placeholder:text-zinc-600 focus:border-amber-500 focus:outline-none"
            />
            <input
              type="text"
              placeholder="Bank Name"
              value={bankData.bankName}
              onChange={(e) => setBankData({...bankData, bankName: e.target.value})}
              className="w-full px-4 py-3 bg-black/50 border border-zinc-800 rounded-xl text-white placeholder:text-zinc-600 focus:border-amber-500 focus:outline-none"
            />
            <input
              type="text"
              placeholder="Account Number"
              value={bankData.accountNumber}
              onChange={(e) => setBankData({...bankData, accountNumber: e.target.value})}
              className="w-full px-4 py-3 bg-black/50 border border-zinc-800 rounded-xl text-white placeholder:text-zinc-600 focus:border-amber-500 focus:outline-none"
            />
            <input
              type="text"
              placeholder="Routing Number"
              value={bankData.routingNumber}
              onChange={(e) => setBankData({...bankData, routingNumber: e.target.value})}
              className="w-full px-4 py-3 bg-black/50 border border-zinc-800 rounded-xl text-white placeholder:text-zinc-600 focus:border-amber-500 focus:outline-none"
            />
            <div className="flex gap-2">
              <Button onClick={handleSaveBankAccount} disabled={loading} variant="gold" className="flex-1">
                {loading ? 'Saving...' : 'Save Account'}
              </Button>
              <button onClick={() => setShowBankForm(false)} className="px-4 py-2 bg-zinc-800 rounded-xl text-sm hover:bg-zinc-700">
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <div className="bg-black/50 border border-zinc-800 rounded-xl p-4 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-zinc-400 text-sm">Account Holder</span>
              <span className="font-mono text-sm">{bankAccount.accountHolder}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-zinc-400 text-sm">Bank</span>
              <span className="font-mono text-sm">{bankAccount.bankName || 'N/A'}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-zinc-400 text-sm">Account</span>
              <span className="font-mono text-sm">****{bankAccount.accountNumber.slice(-4)}</span>
            </div>
          </div>
        )}
      </Card>
      
      {/* Withdrawal Form */}
      {bankAccount && !showBankForm && (
        <Card className="!p-6 space-y-4">
          <div className="flex items-center gap-2">
            <DollarSign size={20} className="text-amber-400" />
            <h3 className="font-bold">Request Withdrawal</h3>
          </div>
          
          <div>
            <label className="text-xs text-zinc-500 mb-2 block">Amount (min $25)</label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500">$</span>
              <input
                type="number"
                step="0.01"
                min="25"
                max={availableBalance}
                placeholder="0.00"
                value={withdrawAmount}
                onChange={(e) => setWithdrawAmount(e.target.value)}
                className="w-full pl-8 pr-4 py-3 bg-black/50 border border-zinc-800 rounded-xl text-white placeholder:text-zinc-600 focus:border-amber-500 focus:outline-none"
              />
            </div>
          </div>
          
          <div className="flex gap-2">
            <button onClick={() => setWithdrawAmount(String(availableBalance))} className="px-3 py-1 text-xs bg-zinc-800 rounded-lg hover:bg-zinc-700">
              Max
            </button>
            <button onClick={() => setWithdrawAmount('100')} className="px-3 py-1 text-xs bg-zinc-800 rounded-lg hover:bg-zinc-700">
              $100
            </button>
            <button onClick={() => setWithdrawAmount('500')} className="px-3 py-1 text-xs bg-zinc-800 rounded-lg hover:bg-zinc-700">
              $500
            </button>
          </div>
          
          <Button onClick={handleWithdraw} disabled={loading || !withdrawAmount || parseFloat(withdrawAmount) <= 0} variant="gold">
            {loading ? 'Processing...' : 'Withdraw Funds'}
          </Button>
          
          <div className="text-xs text-zinc-500 space-y-1">
            <p>• Minimum withdrawal: $25</p>
            <p>• Funds typically arrive in 2-3 business days</p>
            <p>• No fees for standard transfers</p>
          </div>
        </Card>
      )}
      
      {/* Withdrawal History */}
      {withdrawalHistory.length > 0 && (
        <Card className="!p-6 space-y-4">
          <h3 className="font-bold flex items-center gap-2">
            <Clock size={18} className="text-amber-400" />
            Withdrawal History
          </h3>
          
          <div className="space-y-3">
            {withdrawalHistory.slice().reverse().map(withdrawal => (
              <div key={withdrawal.id} className="bg-black/50 border border-zinc-800 rounded-xl p-4 flex items-center justify-between">
                <div>
                  <div className="font-bold">${withdrawal.amount.toFixed(2)}</div>
                  <div className="text-xs text-zinc-500">****{withdrawal.accountLast4}</div>
                  <div className="text-[10px] text-zinc-600 mt-1">
                    {new Date(withdrawal.requestedAt).toLocaleDateString()}
                  </div>
                </div>
                <div className="text-right">
                  <div className={`text-xs font-bold px-3 py-1 rounded-full ${
                    withdrawal.status === 'completed' ? 'bg-green-500/20 text-green-400' :
                    withdrawal.status === 'processing' ? 'bg-amber-500/20 text-amber-400' :
                    'bg-red-500/20 text-red-400'
                  }`}>
                    {withdrawal.status}
                  </div>
                  {withdrawal.status === 'processing' && (
                    <div className="text-[10px] text-zinc-600 mt-1">
                      ETA: {new Date(withdrawal.estimatedArrival).toLocaleDateString()}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}

function PartnerAgreementScreen({ user }) {
  const [agreed, setAgreed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [scrolledToBottom, setScrolledToBottom] = useState(false);
  
  const handleScroll = (e) => {
    const bottom = e.target.scrollHeight - e.target.scrollTop <= e.target.clientHeight + 50;
    if (bottom) {
      setScrolledToBottom(true);
    }
  };
  
  const handleSign = () => {
    if (!agreed) {
      return alert('Please check the box to agree to the terms');
    }
    
    setLoading(true);
    setTimeout(() => {
      // Mark agreement as signed in MOCK_DB
      const userIndex = MOCK_DB.users.findIndex(u => u.id === user.uid);
      if (userIndex !== -1) {
        MOCK_DB.users[userIndex].partnerAgreementSigned = true;
        MOCK_DB.users[userIndex].partnerAgreementSignedAt = new Date().toISOString();
      }
      setLoading(false);
      // Force re-render to show portal
      window.location.reload();
    }, 1000);
  };
  
  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-b from-black via-zinc-900 to-black">
      <div className="max-w-2xl w-full bg-[#0f0f0f] border border-amber-500/30 rounded-3xl p-8 space-y-6 shadow-2xl">
        <div className="text-center space-y-2">
          <div className="w-16 h-16 bg-amber-500/10 rounded-full flex items-center justify-center mx-auto mb-4">
            <FileText size={32} className="text-amber-400" />
          </div>
          <h2 className="text-3xl font-black text-amber-400">Partner Agreement</h2>
          <p className="text-zinc-400 text-sm">Please review and accept the terms to continue</p>
        </div>
        
        <div 
          className="bg-black/50 border border-zinc-800 rounded-xl p-6 h-96 overflow-y-auto space-y-4 text-sm text-zinc-300"
          onScroll={handleScroll}
        >
          <div className="space-y-4">
            <section>
              <h3 className="text-amber-400 font-bold text-base mb-2">Beta Development Agreement</h3>
              <p className="leading-relaxed">
                By signing this agreement, you acknowledge and understand that <span className="text-amber-400 font-semibold">OneUp Sportz</span> is currently in <span className="text-amber-400 font-semibold">beta development</span>. This means:
              </p>
              <ul className="list-disc list-inside space-y-2 mt-3 ml-4">
                <li>The platform may experience bugs, errors, or unexpected behavior</li>
                <li>Features may change, be added, or removed without prior notice</li>
                <li>Service interruptions or downtime may occur during updates</li>
                <li>Data structures and commission calculations may be adjusted</li>
                <li>The user interface and experience are subject to ongoing improvements</li>
              </ul>
            </section>
            
            <section>
              <h3 className="text-amber-400 font-bold text-base mb-2">Partner Responsibilities</h3>
              <p className="leading-relaxed">As a partner, you agree to:</p>
              <ul className="list-disc list-inside space-y-2 mt-3 ml-4">
                <li>Promote OneUp Sportz services ethically and honestly</li>
                <li>Provide accurate information to customers</li>
                <li>Not misrepresent pricing, availability, or services</li>
                <li>Report any technical issues or suspicious activity immediately</li>
                <li>Maintain the confidentiality of your partner account credentials</li>
              </ul>
            </section>
            
            <section>
              <h3 className="text-amber-400 font-bold text-base mb-2">Commission Structure</h3>
              <p className="leading-relaxed">
                Partners earn <span className="text-amber-400 font-semibold">15% commission</span> on all bookings made through their unique referral link or QR code. Commission is calculated based on:
              </p>
              <ul className="list-disc list-inside space-y-2 mt-3 ml-4">
                <li>Base bike rental fees ($125 per bike per day)</li>
                <li>Gear rental add-ons (helmets, boots at $20 each per day)</li>
                <li>Total booking duration in days</li>
              </ul>
              <p className="leading-relaxed mt-3">
                Commission rates are subject to change with 30 days notice. Withdrawals have a minimum threshold of $25 and typically process within 2-3 business days.
              </p>
            </section>
            
            <section>
              <h3 className="text-amber-400 font-bold text-base mb-2">Payment Terms</h3>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Commissions are tracked in real-time and available for withdrawal once earned</li>
                <li>You must provide valid bank account information to receive payments</li>
                <li>OneUp Sportz reserves the right to withhold payment for fraudulent activity</li>
                <li>Disputed bookings may result in commission adjustments or reversals</li>
                <li>Tax reporting is your responsibility as an independent contractor</li>
              </ul>
            </section>
            
            <section>
              <h3 className="text-amber-400 font-bold text-base mb-2">Limitation of Liability</h3>
              <p className="leading-relaxed">
                Given the beta nature of this platform, OneUp Sportz is not liable for:
              </p>
              <ul className="list-disc list-inside space-y-2 mt-3 ml-4">
                <li>Lost commissions due to technical errors or system downtime</li>
                <li>Data loss or corruption during development updates</li>
                <li>Temporary inability to access the partner portal</li>
                <li>Changes to commission structure with proper notice</li>
              </ul>
            </section>
            
            <section>
              <h3 className="text-amber-400 font-bold text-base mb-2">Termination</h3>
              <p className="leading-relaxed">
                Either party may terminate this partnership agreement at any time. Upon termination:
              </p>
              <ul className="list-disc list-inside space-y-2 mt-3 ml-4">
                <li>Your referral link and QR code will be deactivated</li>
                <li>Earned commissions will be paid out per the standard withdrawal process</li>
                <li>You must cease using OneUp Sportz branding and promotional materials</li>
                <li>Pending bookings will still earn commission if completed</li>
              </ul>
            </section>
            
            <section>
              <h3 className="text-amber-400 font-bold text-base mb-2">Beta Feedback</h3>
              <p className="leading-relaxed">
                As a beta partner, we value your feedback! Please report bugs, suggest features, and share your experience to help us improve the platform. Contact support at <span className="text-amber-400">partners@oneupsportz.com</span>
              </p>
            </section>
            
            <section>
              <h3 className="text-amber-400 font-bold text-base mb-2">Acceptance</h3>
              <p className="leading-relaxed">
                By checking the box and clicking "I Agree & Sign," you confirm that you have read, understood, and agree to all terms outlined in this Beta Partner Agreement.
              </p>
              <p className="text-zinc-500 text-xs mt-4">
                Last Updated: December 8, 2025 | Version 1.0 Beta
              </p>
            </section>
          </div>
        </div>
        
        {!scrolledToBottom && (
          <div className="text-center text-xs text-zinc-500 flex items-center justify-center gap-2">
            <ChevronDown size={14} className="animate-bounce" />
            Scroll to bottom to continue
          </div>
        )}
        
        <div className="space-y-4">
          <label className="flex items-start gap-3 cursor-pointer group">
            <input
              type="checkbox"
              checked={agreed}
              onChange={(e) => setAgreed(e.target.checked)}
              disabled={!scrolledToBottom}
              className="mt-1 w-5 h-5 rounded border-2 border-amber-500 bg-black checked:bg-amber-500 focus:ring-2 focus:ring-amber-500/50 cursor-pointer disabled:opacity-50"
            />
            <span className={`text-sm leading-relaxed ${!scrolledToBottom ? 'text-zinc-600' : 'text-zinc-300 group-hover:text-white'} transition-colors`}>
              I have read and agree to the Beta Partner Agreement. I understand that OneUp Sportz is in beta development and accept the associated risks and terms outlined above.
            </span>
          </label>
          
          <Button 
            onClick={handleSign} 
            disabled={!agreed || loading || !scrolledToBottom}
            variant="gold" 
            className="w-full !py-4 !text-base"
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin"></div>
                Processing...
              </span>
            ) : (
              <span className="flex items-center justify-center gap-2">
                <Check size={20} /> I Agree & Sign
              </span>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}

function PartnerPortal({ user, onLogout }) {
    const [view, setView] = useState('dashboard');
    
    // Check if partner has signed the agreement
    const partnerUser = MOCK_DB.users?.find(u => u.id === user.uid);
    const hasSignedAgreement = partnerUser?.partnerAgreementSigned || false;
    
    // Show agreement screen if not signed
    if (!hasSignedAgreement) {
        return <PartnerAgreementScreen user={user} />;
    }
    
    return (
        <div className="pb-24 pt-24 px-4 min-h-screen">
             {view === 'dashboard' && <PartnerDashboard user={user} setView={setView} />}
             {view === 'payouts' && <PartnerPayoutsScreen user={user} setView={setView} />}
             {view === 'profile' && <ProfileScreen user={user} role="partner" setView={setView} />}

             <nav className="fixed bottom-0 left-0 right-0 bg-[#0f0f0f]/95 backdrop-blur-lg border-t border-white/5 pb-safe z-50">
                <div className="flex justify-around items-center px-4 py-4 max-w-md mx-auto">
                    <NavBtn icon={LayoutDashboard} label="Dashboard" active={view === 'dashboard'} onClick={() => setView('dashboard')} colorClass="text-amber-400" />
                    <NavBtn icon={DollarSign} label="Payouts" active={view === 'payouts'} onClick={() => setView('payouts')} colorClass="text-amber-400" />
                    <NavBtn icon={UserCog} label="Profile" active={view === 'profile'} onClick={() => setView('profile')} colorClass="text-amber-400" />
                </div>
            </nav>
        </div>
    );
}

// --- Main Component ---
export default function App() {
  const [user, setUser] = useState(null);
  const [role, setRole] = useState(null); 
  const [adminPermissions, setAdminPermissions] = useState(null); // Track admin permissions
  const [refreshKey, setRefreshKey] = useState(0);
  const [dataLoading, setDataLoading] = useState(true); // Track Firebase data loading
  const [authChecking, setAuthChecking] = useState(true); // Track auth state check

  const forceUpdate = () => setRefreshKey(prev => prev + 1); // Centralized force update

  // Check for persisted auth state on mount
  useEffect(() => {
    // Handle Google Sign-In redirect result first
    const checkGoogleRedirect = async () => {
      const result = await handleGoogleRedirect();
      if (result.success && result.user) {
        console.log('✅ Google sign-in successful:', result.user.email);
        // The onAuthStateChanged below will handle the rest
      }
    };
    
    checkGoogleRedirect();
    
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        // User is logged in - restore their session
        console.log('🔐 User session restored:', firebaseUser.email);
        
        // Determine role from stored data or default
        const storedRole = localStorage.getItem('userRole');
        const storedPermissions = localStorage.getItem('adminPermissions');
        
        setUser({
          uid: firebaseUser.uid,
          email: firebaseUser.email,
          displayName: firebaseUser.displayName || firebaseUser.email.split('@')[0],
          phoneNumber: firebaseUser.phoneNumber || ''
        });
        
        setRole(storedRole || 'rider');
        if (storedPermissions) {
          setAdminPermissions(JSON.parse(storedPermissions));
        }
      } else {
        // User is logged out
        console.log('🔓 No active session');
        setUser(null);
        setRole(null);
        setAdminPermissions(null);
      }
      setAuthChecking(false);
    });

    return () => unsubscribe();
  }, []);

  // Load Firebase data on mount
  useEffect(() => {
    const initializeApp = async () => {
      await loadFirebaseData();
      setDataLoading(false);
    };
    
    initializeApp();
  }, []);

  // Expose forceUpdate globally (as a mock context)
  useEffect(() => {
      window.appContext = { forceUpdate };
  }, [refreshKey]);


  const handleLogin = (userData, userRole, permissions = null) => {
      setUser(userData);
      setRole(userRole);
      setAdminPermissions(permissions); // Store admin permissions
      
      // Persist role and permissions to localStorage
      localStorage.setItem('userRole', userRole);
      if (permissions) {
        localStorage.setItem('adminPermissions', JSON.stringify(permissions));
      }
      
      // Track login event
      trackLogin();
      setUserRole(userRole);
      
      forceUpdate(); // Force global refresh
      
      // Ensure MOCK_DB.users exists
      if (!MOCK_DB.users) {
        MOCK_DB.users = [];
      }
      
      // If logging in as a standard user, check if their mock data exists, if not, add it for consistency
      if (userRole !== 'admin' && !MOCK_DB.users.find(u => u.id === userData.uid)) {
          MOCK_DB.users.push({
              id: userData.uid,
              name: userData.displayName,
              email: userData.email,
              role: userRole,
              phone: '',
              hasSignedWaiver: false,
              waiversSigned: [] // Initialize multi-waiver array
          });
      }
  };

  const handleLogout = () => {
      // Track logout event
      trackLogout();
      
      // Clear localStorage
      localStorage.removeItem('userRole');
      localStorage.removeItem('adminPermissions');
      
      setUser(null);
      setRole(null);
      setAdminPermissions(null);
      forceUpdate();
  };

  return (
    <div className="min-h-screen bg-black text-white font-sans selection:bg-[#39ff14] selection:text-black overflow-x-hidden">
      
      {/* Loading Screen - Show while checking auth or loading data */}
      {(authChecking || dataLoading) && (
        <div className="min-h-screen flex flex-col items-center justify-center gap-4">
          <div className={`w-16 h-16 ${THEME.primaryGradient} rounded-2xl flex items-center justify-center font-black italic text-black skew-x-[-10deg] animate-pulse`}>
            <span className="skew-x-[10deg] text-3xl">1</span>
          </div>
          <p className="text-zinc-500 font-bold">
            {authChecking ? 'Checking session...' : 'Loading OneUp Sportz...'}
          </p>
        </div>
      )}
      
      {/* Universal Header */}
      {!authChecking && !dataLoading && user && (
        <header className="fixed top-0 left-0 right-0 z-40 bg-black/80 backdrop-blur-xl border-b border-white/5 px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div className={`w-8 h-8 ${role === 'partner' ? 'bg-gradient-to-r from-amber-400 to-yellow-600' : THEME.primaryGradient} rounded-lg flex items-center justify-center font-black italic text-black skew-x-[-10deg]`}>
              <span className="skew-x-[10deg]">1</span>
            </div>
            <span className="font-bold text-xl tracking-tighter italic">
              OneUp<span className={role === 'partner' ? 'text-amber-400' : THEME.textHighlight}>Sportz</span>
            </span>
            {role === 'partner' && <span className="text-[10px] font-bold bg-amber-400/20 text-amber-400 px-2 py-0.5 rounded ml-1">PARTNER</span>}
          </div>
          <button onClick={handleLogout} className="p-2 text-zinc-600 hover:text-white transition-colors">
            <LogOut size={20} />
          </button>
        </header>
      )}

      <main className="max-w-md mx-auto min-h-screen flex flex-col">
        {!authChecking && !dataLoading && !user && <AuthScreen onLogin={handleLogin} />}
        {!authChecking && !dataLoading && user && role === 'rider' && <RiderPortal user={user} onLogout={handleLogout} forceUpdate={forceUpdate} />}
        {!authChecking && !dataLoading && user && role === 'partner' && <PartnerPortal user={user} onLogout={handleLogout} />}
        {!dataLoading && user && role === 'admin' && (
             <div className="pt-24 px-4"><AdminScreen setView={() => {}} adminPermissions={adminPermissions} /></div>
        )}
      </main>
    </div>
  );
}