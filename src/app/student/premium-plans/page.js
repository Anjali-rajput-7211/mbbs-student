"use client";

import React, { useState, useEffect, Suspense } from "react";
import axios from "axios";
import Link from "next/link";
import Script from "next/script";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Crown,
  CheckCircle2,
  Sparkles,
  ShieldCheck,
  CreditCard,
  ArrowRight,
  Loader2,
  Lock,
  Unlock,
  AlertCircle,
  Clock,
  Layers,
  Award,
  HelpCircle,
  Check,
  X,
  ExternalLink,
  Zap,
  Building2,
  PhoneCall,
  FileCheck,
} from "lucide-react";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

function PremiumPlansContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const linkedRequestId = searchParams?.get("requestId") || "";

  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [keyId, setKeyId] = useState("");
  const [isTestMode, setIsTestMode] = useState(true);

  // Student active subscription
  const [subscriptionData, setSubscriptionData] = useState(null);
  const [selectedPlan, setSelectedPlan] = useState(null);

  // Checkout & Payment State
  const [processingPlanId, setProcessingPlanId] = useState(null);
  const [sandboxModalOpen, setSandboxModalOpen] = useState(false);
  const [currentOrder, setCurrentOrder] = useState(null);
  const [paymentStep, setPaymentStep] = useState("idle"); // idle, ordering, modal, verifying, success, failed
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState("upi");
  const [verifiedResult, setVerifiedResult] = useState(null);

  const getAuthHeaders = () => {
    const token =
      typeof window !== "undefined"
        ? localStorage.getItem("token") || localStorage.getItem("student_token")
        : null;
    return token ? { headers: { Authorization: `Bearer ${token}` } } : { headers: {} };
  };

  // 1. Fetch Plans and My Subscription
  const fetchData = async () => {
    try {
      setLoading(true);
      setErrorMsg("");

      const [plansRes, subRes] = await Promise.all([
        axios.get(`${API}/api/subscriptions/plans`),
        axios.get(`${API}/api/subscriptions/my-subscription`, getAuthHeaders()).catch(() => ({ data: { data: null } })),
      ]);

      if (plansRes.data?.success) {
        setPlans(plansRes.data.data || []);
        if (plansRes.data.keyId) setKeyId(plansRes.data.keyId);
        setIsTestMode(Boolean(plansRes.data.isTestMode));
      }

      if (subRes.data?.success && subRes.data?.data) {
        setSubscriptionData(subRes.data.data);
      }
    } catch (err) {
      console.error("Fetch plans error:", err);
      setErrorMsg("Failed to load subscription plans. Please refresh or check connection.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // 2. Initiate Buy Premium Flow
  const handleBuyPlan = async (plan) => {
    setSelectedPlan(plan);
    setProcessingPlanId(plan._id);
    setErrorMsg("");

    try {
      // Step A: Request order creation from authoritative backend
      const res = await axios.post(
        `${API}/api/subscriptions/create-order`,
        {
          planId: plan._id,
          counsellingRequestId: linkedRequestId || undefined,
        },
        getAuthHeaders()
      );

      if (!res.data?.success || !res.data?.data) {
        throw new Error(res.data?.message || "Failed to create payment order.");
      }

      const orderData = res.data.data;
      setCurrentOrder(orderData);

      // Step B: Check if Razorpay standard JS SDK is loaded
      if (typeof window !== "undefined" && window.Razorpay && !orderData.isTestMode && !keyId.includes("test")) {
        const options = {
          key: orderData.keyId || keyId,
          amount: orderData.amount, // in paise
          currency: orderData.currency,
          name: "MedCounsel Directorate",
          description: `Subscription: ${plan.name}`,
          image: "https://cdn-icons-png.flaticon.com/512/3063/3063822.png",
          order_id: orderData.orderId,
          handler: async function (response) {
            await handleVerifyPayment({
              orderId: response.razorpay_order_id || orderData.orderId,
              paymentId: response.razorpay_payment_id,
              signature: response.razorpay_signature,
              planId: plan._id,
            });
          },
          prefill: {
            name: orderData.student?.name || "",
            email: orderData.student?.email || "",
            contact: orderData.student?.phone || "",
          },
          notes: {
            planId: plan._id,
            counsellingRequestId: linkedRequestId,
          },
          theme: {
            color: "#4f46e5",
          },
          modal: {
            ondismiss: function () {
              setProcessingPlanId(null);
            },
          },
        };

        const rzp = new window.Razorpay(options);
        rzp.on("payment.failed", function (failResp) {
          setErrorMsg(failResp.error?.description || "Payment was rejected or cancelled.");
          setProcessingPlanId(null);
        });
        rzp.open();
      } else {
        // Step C: Fallback to Secure Sandbox Gateway Modal (For Test/Dev Mode)
        setSandboxModalOpen(true);
      }
    } catch (err) {
      console.error("Buy plan error:", err);
      if (err.response?.status === 401) {
        router.push("/login?session=expired");
        return;
      }
      setErrorMsg(err.response?.data?.message || err.message || "Failed to initiate payment. Please try again.");
      setProcessingPlanId(null);
    }
  };

  // 3. Complete Test Sandbox Payment
  const handleSimulateSandboxPayment = async () => {
    if (!currentOrder || !selectedPlan) return;
    setPaymentStep("verifying");

    const simPaymentId = `pay_${Date.now().toString().slice(-8)}_${Math.random().toString(36).substring(2, 6)}`;
    const simSignature = `simulated_sig_${currentOrder.orderId}_${simPaymentId}`;

    await handleVerifyPayment({
      orderId: currentOrder.orderId,
      paymentId: simPaymentId,
      signature: simSignature,
      planId: selectedPlan._id,
    });
  };

  // 4. Verify Payment with Backend HMAC Signature
  const handleVerifyPayment = async ({ orderId, paymentId, signature, planId }) => {
    try {
      setPaymentStep("verifying");

      const res = await axios.post(
        `${API}/api/subscriptions/verify-payment`,
        {
          orderId,
          paymentId,
          signature,
          counsellingRequestId: linkedRequestId || undefined,
        },
        getAuthHeaders()
      );

      if (res.data?.success) {
        setVerifiedResult(res.data.data);
        setPaymentStep("success");
        setSandboxModalOpen(false);
        // Refresh local subscription state
        fetchData();
      } else {
        setPaymentStep("failed");
        setErrorMsg(res.data?.message || "Payment signature verification failed.");
      }
    } catch (err) {
      console.error("Verification error:", err);
      setPaymentStep("failed");
      setErrorMsg(err.response?.data?.message || "Payment could not be verified by the backend.");
    } finally {
      setProcessingPlanId(null);
    }
  };

  const hasActivePlan = Boolean(subscriptionData?.hasActiveSubscription && subscriptionData?.currentSubscription);
  const currentPlan = subscriptionData?.currentSubscription?.plan;

  return (
    <>
      <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="lazyOnload" />

      <div className="space-y-8 max-w-6xl mx-auto pb-12">
        {/* 1. Curved Mint Hero Container matching HealthPlus Medical UI */}
        <div className="rounded-[36px] bg-gradient-to-r from-[#dcf5eb] via-[#edf9f5] to-[#c5f0df] text-[#1f6f78] p-6 sm:p-10 shadow-sm relative overflow-hidden border border-[#93e4c1]/60">
          <div className="absolute right-0 top-0 w-96 h-96 bg-[#3baea0]/10 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 max-w-3xl space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/90 border border-[#93e4c1]/70 text-[#118a7e] text-xs font-bold shadow-2xs">
              <Crown className="w-3.5 h-3.5 text-amber-500" />
              <span>Official Admissions Directorate Premium Suite</span>
            </div>

            <h1 className="text-2xl sm:text-4xl font-black text-[#1f6f78] tracking-tight">
              Unlock Your MBBS Counselling Results & Recommendation Matrix
            </h1>

            <p className="text-xs sm:text-sm text-[#118a7e] font-medium leading-relaxed">
              When you submit a Counselling Request, our expert medical admission officers evaluate your score, category quotas, state domicile, and budget preferences. Upgrade to an authorized Premium Plan to unlock your confidential recommendation dossier.
            </p>

            {linkedRequestId && (
              <div className="pt-2">
                <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/90 border border-[#93e4c1] text-[#118a7e] text-xs font-mono font-bold shadow-2xs">
                  <Lock className="w-3.5 h-3.5 text-amber-500" />
                  <span>Unlocking Request Reference: {linkedRequestId}</span>
                </span>
              </div>
            )}
          </div>
        </div>

        {/* 2. Active Subscription Status Alert (If already subscribed) */}
        {hasActivePlan && (
          <div className="bg-[#dcf5eb] border border-[#93e4c1] rounded-3xl p-5 sm:p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-sm">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-white text-[#3baea0] flex items-center justify-center shrink-0 shadow-2xs border border-[#93e4c1]/50">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-black text-[#1f6f78]">
                    Active Subscription: {currentPlan?.name || "Premium Active"}
                  </span>
                  <span className="px-3 py-0.5 rounded-full bg-white text-[#118a7e] text-[10px] font-black uppercase tracking-wide border border-[#93e4c1]">
                    Active ({subscriptionData?.daysRemaining} days left)
                  </span>
                </div>
                <p className="text-xs text-[#118a7e] font-medium mt-1">
                  Your premium entitlement is valid until{" "}
                  <strong className="text-[#1f6f78]">
                    {new Date(subscriptionData.currentSubscription.expiryDate).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </strong>
                  . All your counselling results and recommendations are fully unlocked.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <Link
                href={linkedRequestId ? `/student/counselling-results/${linkedRequestId}` : "/student/counselling"}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#3baea0] hover:bg-[#118a7e] text-white text-xs font-bold shadow-md shadow-[#3baea0]/25 transition cursor-pointer"
              >
                <Unlock className="w-4 h-4" />
                <span>View Counselling Results</span>
              </Link>
            </div>
          </div>
        )}

        {/* Error Notice */}
        {errorMsg && (
          <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl text-xs font-semibold text-rose-800 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{errorMsg}</span>
            </div>
            <button onClick={() => setErrorMsg("")} className="p-1 text-slate-400 hover:text-slate-600">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* 3. Pricing Cards Grid */}
        <div className="space-y-4">
          <div className="text-center space-y-1">
            <h2 className="text-xl sm:text-2xl font-black text-[#1f6f78]">
              Choose the Plan That Fits Your Admission Strategy
            </h2>
            <p className="text-xs text-[#118a7e] font-medium">
              Transparent, one-time fees. Instant entitlement verification and immediate access.
            </p>
          </div>

          {loading ? (
            <div className="p-12 text-center text-xs font-bold text-slate-400 flex items-center justify-center gap-2">
              <Loader2 className="w-5 h-5 animate-spin text-[#3baea0]" />
              <span>Loading premium plans catalogue...</span>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4 items-stretch">
              {plans.map((plan) => {
                const isCurrent = currentPlan?._id === plan._id;
                const isRec = plan.isRecommended;

                return (
                  <div
                    key={plan._id}
                    className={`rounded-3xl p-6 sm:p-8 flex flex-col justify-between transition-all duration-300 relative ${
                      isRec
                        ? "bg-[#1f6f78] text-white shadow-xl ring-2 ring-[#3baea0] md:-translate-y-2"
                        : "bg-white text-slate-900 border border-[#93e4c1]/50 shadow-sm hover:shadow-md hover:border-[#3baea0]"
                    }`}
                  >
                    {/* Badge */}
                    {plan.badge && (
                      <div className="absolute -top-3.5 left-1/2 -translate-x-1/2">
                        <span
                          className={`px-4 py-1 rounded-full text-[10px] font-black uppercase tracking-wider shadow-sm ${
                            isRec
                              ? "bg-[#93e4c1] text-[#1f6f78]"
                              : "bg-[#dcf5eb] text-[#118a7e] border border-[#93e4c1]"
                          }`}
                        >
                          {plan.badge}
                        </span>
                      </div>
                    )}

                    <div>
                      {/* Plan Header */}
                      <div className="flex items-center justify-between mb-3">
                        <h3 className="text-lg font-black tracking-tight">{plan.name}</h3>
                        <div
                          className={`w-9 h-9 rounded-2xl flex items-center justify-center ${
                            isRec ? "bg-white/10 text-[#93e4c1]" : "bg-[#dcf5eb] text-[#3baea0]"
                          }`}
                        >
                          <Crown className="w-5 h-5" />
                        </div>
                      </div>

                      <p className={`text-xs min-h-[36px] ${isRec ? "text-[#dcf5eb]" : "text-slate-500 font-medium"}`}>
                        {plan.description}
                      </p>

                      {/* Price Section */}
                      <div className="my-6 pb-6 border-b border-slate-200/20">
                        <div className="flex items-baseline gap-1">
                          <span className="text-xs font-bold uppercase text-slate-400">₹</span>
                          <span className="text-4xl sm:text-5xl font-black font-mono tracking-tight">
                            {plan.price.toLocaleString("en-IN")}
                          </span>
                          <span className={`text-xs font-semibold ${isRec ? "text-[#dcf5eb]" : "text-slate-500"}`}>
                            / {plan.durationDays} Days
                          </span>
                        </div>
                        <p className={`text-[11px] mt-1 font-bold ${isRec ? "text-[#93e4c1]" : "text-[#3baea0]"}`}>
                          One-time fee • Instant Activation
                        </p>
                      </div>

                      {/* Features List */}
                      <div className="space-y-3 mb-8">
                        <span className={`text-[11px] font-bold uppercase tracking-wider block mb-2 ${isRec ? "text-[#93e4c1]" : "text-[#118a7e]"}`}>
                          What&apos;s Included:
                        </span>
                        {Array.isArray(plan.features) &&
                          plan.features.map((feat, idx) => (
                            <div key={idx} className="flex items-start gap-2.5 text-xs">
                              <CheckCircle2
                                className={`w-4 h-4 shrink-0 mt-0.5 ${
                                  isRec ? "text-[#93e4c1]" : "text-[#3baea0]"
                                }`}
                              />
                              <span className={isRec ? "text-slate-100" : "text-slate-700 font-medium"}>{feat}</span>
                            </div>
                          ))}
                      </div>
                    </div>

                    {/* Action Button */}
                    <div className="pt-2">
                      {isCurrent ? (
                        <button
                          disabled
                          className="w-full py-3.5 rounded-full bg-[#93e4c1]/20 border border-[#93e4c1] text-[#93e4c1] text-xs font-bold flex items-center justify-center gap-2 cursor-default"
                        >
                          <Check className="w-4 h-4" />
                          <span>Current Active Plan</span>
                        </button>
                      ) : (
                        <button
                          onClick={() => handleBuyPlan(plan)}
                          disabled={processingPlanId === plan._id}
                          className={`w-full py-3.5 rounded-full text-xs sm:text-sm font-bold shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer ${
                            isRec
                              ? "bg-[#3baea0] hover:bg-[#118a7e] text-white shadow-[#3baea0]/30 hover:scale-[1.02]"
                              : "bg-[#3baea0] hover:bg-[#118a7e] text-white shadow-[#3baea0]/25 hover:scale-[1.02]"
                          }`}
                        >
                          {processingPlanId === plan._id ? (
                            <>
                              <Loader2 className="w-4 h-4 animate-spin" />
                              <span>Securing Checkout...</span>
                            </>
                          ) : (
                            <>
                              <span>Buy {plan.name}</span>
                              <ArrowRight className="w-4 h-4" />
                            </>
                          )}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* 4. Detailed Feature Comparison Table */}
        <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-xs space-y-6">
          <div className="border-b border-slate-100 pb-4">
            <h3 className="text-base font-bold text-slate-900">Feature Comparison by Plan Tier</h3>
            <p className="text-xs text-slate-500">
              Compare capabilities to determine which tier aligns with your target medical college goals.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 uppercase tracking-wider font-bold">
                  <th className="py-3 px-4">Feature Capability</th>
                  <th className="py-3 px-4 text-center">Basic (₹999)</th>
                  <th className="py-3 px-4 text-center bg-indigo-50 text-indigo-700 font-extrabold rounded-t-xl">
                    Premium (₹2,999)
                  </th>
                  <th className="py-3 px-4 text-center">Premium Plus (₹4,999)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                <tr>
                  <td className="py-3.5 px-4 font-semibold text-slate-900">Counselling Results Unlock</td>
                  <td className="py-3.5 px-4 text-center text-emerald-600 font-bold">Standard</td>
                  <td className="py-3.5 px-4 text-center bg-indigo-50 text-indigo-700 font-bold">Full Dossier</td>
                  <td className="py-3.5 px-4 text-center text-emerald-600 font-bold">Priority VIP</td>
                </tr>
                <tr>
                  <td className="py-3.5 px-4 font-semibold text-slate-900">Recommended Medical Colleges</td>
                  <td className="py-3.5 px-4 text-center">Top 5 Choices</td>
                  <td className="py-3.5 px-4 text-center bg-indigo-50 font-bold text-slate-900">Top 15 Choices + AI Match</td>
                  <td className="py-3.5 px-4 text-center font-bold text-slate-900">Unlimited Multi-State Matrix</td>
                </tr>
                <tr>
                  <td className="py-3.5 px-4 font-semibold text-slate-900">Multi-College Cut-off Comparison</td>
                  <td className="py-3.5 px-4 text-center text-slate-400">—</td>
                  <td className="py-3.5 px-4 text-center bg-indigo-50 text-emerald-600 font-bold">✓ Included</td>
                  <td className="py-3.5 px-4 text-center text-emerald-600 font-bold">✓ Included</td>
                </tr>
                <tr>
                  <td className="py-3.5 px-4 font-semibold text-slate-900">Admissions Officer Remarks</td>
                  <td className="py-3.5 px-4 text-center text-slate-400">—</td>
                  <td className="py-3.5 px-4 text-center bg-indigo-50 text-emerald-600 font-bold">✓ Included</td>
                  <td className="py-3.5 px-4 text-center text-emerald-600 font-bold">✓ Included</td>
                </tr>
                <tr>
                  <td className="py-3.5 px-4 font-semibold text-slate-900">1-on-1 Dedicated Advisor Video Session</td>
                  <td className="py-3.5 px-4 text-center text-slate-400">—</td>
                  <td className="py-3.5 px-4 text-center bg-indigo-50 text-slate-400">—</td>
                  <td className="py-3.5 px-4 text-center text-emerald-600 font-bold">✓ Live Video Call</td>
                </tr>
                <tr>
                  <td className="py-3.5 px-4 font-semibold text-slate-900">Mock Choice Filling Simulation</td>
                  <td className="py-3.5 px-4 text-center text-slate-400">—</td>
                  <td className="py-3.5 px-4 text-center bg-indigo-50 text-slate-400">—</td>
                  <td className="py-3.5 px-4 text-center text-emerald-600 font-bold">✓ Included</td>
                </tr>
                <tr>
                  <td className="py-3.5 px-4 font-semibold text-slate-900">Entitlement Validity</td>
                  <td className="py-3.5 px-4 text-center">30 Days</td>
                  <td className="py-3.5 px-4 text-center bg-indigo-50 font-bold text-indigo-700">90 Days</td>
                  <td className="py-3.5 px-4 text-center font-bold">180 Days</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* 5. FAQs / Security Assurance */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-slate-900">Bank-Grade Verification</h4>
              <p className="text-[11px] text-slate-500 mt-1">
                Payments are securely processed via Razorpay with HMAC-SHA256 signature verification. No card credentials are stored.
              </p>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
              <Zap className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-slate-900">Instant Unlocking</h4>
              <p className="text-[11px] text-slate-500 mt-1">
                Your premium entitlement activates immediately upon verified transaction completion, unlocking all recommendations.
              </p>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center shrink-0">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-slate-900">Authentic Directorate Review</h4>
              <p className="text-[11px] text-slate-500 mt-1">
                Recommendations are authored by verified MBBS admissions officers and verified against actual NEET matrix data.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 6. SANDBOX / TEST GATEWAY CHECKOUT MODAL (For Test Mode / Dev Environment) */}
      {/* ========================================================================= */}
      {sandboxModalOpen && currentOrder && selectedPlan && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs">
          <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="bg-gradient-to-r from-slate-900 to-indigo-950 p-6 text-white flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-bold">
                  <CreditCard className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold">MedCounsel Payment Gateway</h3>
                  <p className="text-[11px] text-indigo-300">
                    {currentOrder.isTestMode ? "Razorpay Test Sandbox Simulation" : "Official INR Checkout"}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSandboxModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-5">
              {/* Summary Card */}
              <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200/80 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-500">Selected Plan:</span>
                  <span className="font-bold text-slate-900">{selectedPlan.name}</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-500">Validity:</span>
                  <span className="font-semibold text-slate-700">{selectedPlan.durationDays} Days</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-500">Order ID:</span>
                  <span className="font-mono text-[11px] text-slate-600 truncate max-w-[200px]">
                    {currentOrder.orderId}
                  </span>
                </div>
                <div className="pt-2 border-t border-slate-200 flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-700 uppercase">Amount Payable:</span>
                  <span className="text-xl font-black text-indigo-600 font-mono">
                    ₹{selectedPlan.price.toLocaleString("en-IN")}
                  </span>
                </div>
              </div>

              {/* Payment Method Selector */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  Select Payment Method
                </label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedPaymentMethod("upi")}
                    className={`p-3 rounded-xl border text-center transition cursor-pointer ${
                      selectedPaymentMethod === "upi"
                        ? "border-indigo-600 bg-indigo-50/50 text-indigo-700 font-bold"
                        : "border-slate-200 text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    <span className="text-xs block">UPI / QR</span>
                    <span className="text-[10px] text-slate-400">GPay, PhonePe</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedPaymentMethod("card")}
                    className={`p-3 rounded-xl border text-center transition cursor-pointer ${
                      selectedPaymentMethod === "card"
                        ? "border-indigo-600 bg-indigo-50/50 text-indigo-700 font-bold"
                        : "border-slate-200 text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    <span className="text-xs block">Cards</span>
                    <span className="text-[10px] text-slate-400">Debit / Credit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedPaymentMethod("netbanking")}
                    className={`p-3 rounded-xl border text-center transition cursor-pointer ${
                      selectedPaymentMethod === "netbanking"
                        ? "border-indigo-600 bg-indigo-50/50 text-indigo-700 font-bold"
                        : "border-slate-200 text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    <span className="text-xs block">NetBanking</span>
                    <span className="text-[10px] text-slate-400">All Major Banks</span>
                  </button>
                </div>
              </div>

              {/* Payment Security Note */}
              <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-[11px] text-amber-800 flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <span>
                  {currentOrder.isTestMode
                    ? "Sandbox Mode Active: Click below to simulate successful payment. Backend will verify cryptographic order signatures and activate your subscription."
                    : "Official Razorpay Production Gateway: Transactions are encrypted with 256-bit SSL."}
                </span>
              </div>

              {/* Complete Payment Button */}
              <button
                onClick={handleSimulateSandboxPayment}
                disabled={paymentStep === "verifying"}
                className="w-full py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-bold shadow-lg shadow-indigo-600/30 transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              >
                {paymentStep === "verifying" ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Verifying HMAC Signature...</span>
                  </>
                ) : (
                  <>
                    <Lock className="w-4 h-4" />
                    <span>Complete ₹{selectedPlan.price.toLocaleString("en-IN")} Payment & Activate</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 7. PAYMENT SUCCESS CELEBRATION MODAL */}
      {/* ========================================================================= */}
      {paymentStep === "success" && verifiedResult && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs">
          <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl border border-emerald-200 p-8 text-center space-y-6 animate-in fade-in zoom-in-95 duration-200">
            <div className="w-20 h-20 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto ring-8 ring-emerald-50">
              <CheckCircle2 className="w-10 h-10" />
            </div>

            <div className="space-y-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
                Payment Verified & Entitlement Activated
              </span>
              <h3 className="text-2xl font-black text-slate-900">Premium Plan Unlocked!</h3>
              <p className="text-xs text-slate-600">
                Congratulations! Your payment of{" "}
                <span className="font-bold text-slate-900">
                  ₹{verifiedResult.payment?.amount?.toLocaleString("en-IN")}
                </span>{" "}
                has been verified with transaction reference{" "}
                <code className="font-mono text-emerald-800 bg-emerald-50 px-1 py-0.5 rounded">
                  {verifiedResult.payment?.transactionId}
                </code>
                . Your counselling results are now available.
              </p>
            </div>

            <div className="pt-2 flex flex-col gap-2.5">
              <Link
                href={linkedRequestId ? `/student/counselling-results/${linkedRequestId}` : "/student/counselling"}
                className="w-full py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-md shadow-indigo-600/30 transition flex items-center justify-center gap-2"
              >
                <Unlock className="w-4 h-4" />
                <span>Access Counselling Results Now</span>
              </Link>
              <button
                onClick={() => setPaymentStep("idle")}
                className="w-full py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition"
              >
                Close & Return
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default function PremiumPlansPage() {
  return (
    <Suspense fallback={<div className="p-8 text-slate-400 text-xs">Loading premium subscription plans...</div>}>
      <PremiumPlansContent />
    </Suspense>
  );
}
