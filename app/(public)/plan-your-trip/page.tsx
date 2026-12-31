'use client';

import { useSearchParams } from 'next/navigation';
import { useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Send,
    Check,
    ChevronRight,
    ChevronLeft,
    User,
    Sparkles,
    MessageSquare,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import Link from 'next/link';
import TurnstileWidget from '@/components/TurnstileWidget';
import { sendEnquiry } from '@/lib/enquiry-request';
import {
    getEmailErrorMessage,
    getPhoneErrorMessage,
    isValidEmail,
    isPhoneValidOrEmpty,
} from '@/lib/contact-validation';

const TOTAL_STEPS = 3;

const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
];

const tripLengths = ['5–7 days', '8–10 days', '10–14 days', '15+ days'];

const travelStyles = [
    'Luxury Hotels',
    'Wildlife & Safari',
    'Culture & Heritage',
    'Beach & Relaxation',
    'Honeymoon',
    'Wellness & Ayurveda',
    'Adventure & Nature',
];

const travellerCounts = ['1', '2', '3', '4', '5+'];

const stepInfo = [
    { icon: User, label: 'Your Details' },
    { icon: Sparkles, label: 'Your Journey' },
    { icon: MessageSquare, label: 'Your Vision' },
];

const slideVariants = {
    enter: (direction: number) => ({
        x: direction > 0 ? 300 : -300,
        opacity: 0,
    }),
    center: {
        x: 0,
        opacity: 1,
    },
    exit: (direction: number) => ({
        x: direction < 0 ? 300 : -300,
        opacity: 0,
    }),
};

export default function PlanYourTripPage() {
    const params = useSearchParams();
    const journey = params.get('journeyName')?.trim().slice(0, 120);
    const [submitError, setSubmitError] = useState('');
    const [attempt, setAttempt] = useState(0);
    const [step, setStep] = useState(0);
    const [direction, setDirection] = useState(0);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isSubmitted, setIsSubmitted] = useState(false);
    const [turnstileToken, setTurnstileToken] = useState<string | null>(null);
    const turnstileEnabled = Boolean(process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY);
    const honeypotRef = useRef<HTMLInputElement>(null);

    const [formData, setFormData] = useState({
        // Step 1
        fullName: '',
        email: '',
        phone: '',
        departingCity: '',

        // Step 2
        travelMonth: '',
        tripLength: '',
        travellers: '2',
        selectedStyles: [] as string[],

        // Step 3
        message: '',
    });

    const emailError = useMemo(() => getEmailErrorMessage(formData.email), [formData.email]);
    const phoneError = useMemo(() => getPhoneErrorMessage(formData.phone), [formData.phone]);

    const toggleStyle = (style: string) => {
        setFormData((prev) => {
            const styles = prev.selectedStyles.includes(style)
                ? prev.selectedStyles.filter((s) => s !== style)
                : [...prev.selectedStyles, style];
            return { ...prev, selectedStyles: styles };
        });
    };

    const goNext = () => {
        if (step < TOTAL_STEPS - 1) {
            setDirection(1);
            setStep((s) => s + 1);
        }
    };

    const goBack = () => {
        if (step > 0) {
            setDirection(-1);
            setStep((s) => s - 1);
        }
    };

    const canProceed = () => {
        if (step === 0) {
            const step0Ok =
                formData.fullName.trim() !== '' &&
                formData.email.trim() !== '' &&
                isValidEmail(formData.email) &&
                isPhoneValidOrEmpty(formData.phone);
            return step0Ok;
        }
        if (step === 1) return formData.tripLength !== '' && formData.selectedStyles.length > 0;
        return true;
    };

    const handleSubmit = async () => {
        if (isSubmitting) return;
        if (
            !formData.fullName.trim() ||
            !isValidEmail(formData.email) ||
            !isPhoneValidOrEmpty(formData.phone)
        ) {
            return;
        }
        if (turnstileEnabled && !turnstileToken) {
            return;
        }
        setSubmitError('');
        setIsSubmitting(true);
        const fd = new FormData();
        fd.set('name', formData.fullName);
        fd.set('email', formData.email.trim());
        fd.set('phone', formData.phone);
        fd.set('departing_city', formData.departingCity);
        fd.set('travel_dates', formData.travelMonth || 'Flexible');
        fd.set('duration', formData.tripLength);
        fd.set('experiences', formData.selectedStyles.join(', '));
        fd.set('num_travelers', formData.travellers);
        fd.set('message', [journey && `Journey: ${journey}`, formData.message].filter(Boolean).join('\n'));
        fd.set('cf-turnstile-response', turnstileToken ?? '');
        fd.set('website', honeypotRef.current?.value ?? '');

        try {
            const result = await sendEnquiry(fd);
            if (result.success) {
                setIsSubmitted(true);
                return;
            }
            setSubmitError(result.error || 'We could not save your enquiry. Please try again.');
        } catch {
            setSubmitError('We could not confirm your enquiry. Please check your connection and try again.');
        } finally {
            setIsSubmitting(false);
            setTurnstileToken(null);
            setAttempt((value) => value + 1);
        }
    };

    /* ── Success Screen ── */
    if (isSubmitted) {
        return (
            <div className="min-h-screen bg-[#faf7f2] flex items-center justify-center px-6">
                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="text-center max-w-md"
                >
                    <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ type: 'spring', stiffness: 200, delay: 0.2 }}
                        className="w-20 h-20 rounded-full bg-emerald-100 flex items-center justify-center mx-auto mb-6"
                    >
                        <Check className="w-10 h-10 text-emerald-600" />
                    </motion.div>
                    <h1 className="font-heading text-3xl font-bold text-stone-900 mb-3">
                        Enquiry Received!
                    </h1>
                    <p className="text-stone-500 mb-8">
                        Thank you, {formData.fullName.split(' ')[0]}. One of our travel designers
                        will be in touch within 24 hours to start crafting your perfect journey.
                    </p>
                    <Link href="/">
                        <Button variant="gold" size="lg">
                            Return Home
                        </Button>
                    </Link>
                </motion.div>
            </div>
        );
    }

    return (
        <>
            {/* Hero */}
            <section className="planner-hero relative pt-32 pb-10 bg-[#faf7f2] overflow-hidden">
                <div className="absolute -top-40 -right-40 w-96 h-96 bg-gold/8 rounded-full blur-[140px]" />
                <div className="relative max-w-3xl mx-auto px-6 text-center">
                    <span className="text-gold text-sm font-medium tracking-[0.3em] uppercase">
                        Start Here
                    </span>
                    <h1 className="font-heading text-4xl md:text-6xl font-bold text-stone-900 mt-4 mb-4">
                        Plan Your <span className="text-gold">Journey</span>
                    </h1>
                    <p className="text-stone-500 text-lg max-w-2xl mx-auto">
                        Tell us a little about your travel plans and an Avelora specialist will
                        design a personalised journey across Sri Lanka, the Maldives, or beyond.
                    </p>
                </div>
            </section>

            {/* Progress Bar & Steps */}
            <section className="bg-[#faf7f2] pb-6">
                <div className="max-w-xl mx-auto px-6">
                    {/* Step Indicators */}
                    <div className="flex items-center justify-between mb-4">
                        {stepInfo.map((s, i) => (
                            <div key={s.label} className="flex flex-col items-center gap-2 flex-1">
                                <motion.div
                                    animate={{
                                        scale: i === step ? 1.1 : 1,
                                        backgroundColor:
                                            i < step
                                                ? '#c9a96e'
                                                : i === step
                                                    ? 'rgba(201,169,110,0.15)'
                                                    : 'rgba(201,169,110,0.06)',
                                    }}
                                    transition={{ type: 'spring', stiffness: 300, damping: 25 }}
                                    className="w-11 h-11 rounded-xl flex items-center justify-center border border-stone-200"
                                >
                                    {i < step ? (
                                        <Check className="w-5 h-5 text-white" />
                                    ) : (
                                        <s.icon
                                            className={`w-5 h-5 ${i === step ? 'text-gold' : 'text-stone-300'}`}
                                        />
                                    )}
                                </motion.div>
                                <span
                                    className={`text-[11px] font-medium tracking-wider uppercase ${i <= step ? 'text-gold' : 'text-stone-300'
                                        }`}
                                >
                                    {s.label}
                                </span>
                            </div>
                        ))}
                    </div>

                    {/* Animated Progress Bar */}
                    <div className="relative h-1.5 rounded-full bg-stone-200 overflow-hidden">
                        <motion.div
                            className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-gold to-gold-light"
                            initial={{ width: '0%' }}
                            animate={{ width: `${((step + 1) / TOTAL_STEPS) * 100}%` }}
                            transition={{ type: 'spring', stiffness: 100, damping: 20 }}
                        />
                    </div>
                </div>
            </section>

            {/* Multi-Step Form */}
            <section className="py-10 bg-[#faf7f2] min-h-[420px]">
                <div className="max-w-xl mx-auto px-6">
                    <AnimatePresence initial={false} mode="wait" custom={direction}>
                        {/* ── Step 1: Personal Details ── */}
                        {step === 0 && (
                            <motion.div
                                key="step-0"
                                custom={direction}
                                variants={slideVariants}
                                initial="enter"
                                animate="center"
                                exit="exit"
                                transition={{ duration: 0.35, ease: 'easeInOut' }}
                                className="p-8 rounded-3xl bg-white border border-stone-100 shadow-sm"
                            >
                                <h3 className="font-heading text-xl font-bold text-stone-900 mb-1 flex items-center gap-2">
                                    <User className="w-5 h-5 text-gold" />
                                    About You
                                </h3>
                                <p className="text-stone-400 text-sm mb-6">
                                    So we know who we&apos;re crafting this journey for.
                                </p>

                                <div className="space-y-5">
                                    <div>
                                        <Label htmlFor="fullName" className="text-stone-600 mb-2 block">
                                            Full Name *
                                        </Label>
                                        <Input
                                            id="fullName"
                                            required
                                            value={formData.fullName}
                                            onChange={(e) =>
                                                setFormData({ ...formData, fullName: e.target.value })
                                            }
                                            placeholder="Your full name"
                                            className="bg-stone-50 border-stone-200 text-stone-900 placeholder:text-stone-300 focus:border-gold/60"
                                        />
                                    </div>
                                    <div>
                                        <Label htmlFor="email" className="text-stone-600 mb-2 block">
                                            Email Address *
                                        </Label>
                                        <Input
                                            id="email"
                                            type="email"
                                            required
                                            autoComplete="email"
                                            value={formData.email}
                                            onChange={(e) =>
                                                setFormData({ ...formData, email: e.target.value })
                                            }
                                            placeholder="you@example.com"
                                            aria-invalid={!!emailError}
                                            aria-describedby={emailError ? 'email-error' : undefined}
                                            className={`bg-stone-50 text-stone-900 placeholder:text-stone-300 focus:border-gold/60 ${
                                                emailError
                                                    ? 'border-red-300 ring-2 ring-red-100'
                                                    : 'border-stone-200'
                                            }`}
                                        />
                                        {emailError && (
                                            <p id="email-error" className="text-sm text-red-600 mt-1.5">
                                                {emailError}
                                            </p>
                                        )}
                                    </div>
                                    <div>
                                        <Label htmlFor="phone" className="text-stone-600 mb-2 block">
                                            Mobile / WhatsApp (Optional)
                                        </Label>
                                        <Input
                                            id="phone"
                                            type="tel"
                                            autoComplete="tel"
                                            value={formData.phone}
                                            onChange={(e) =>
                                                setFormData({ ...formData, phone: e.target.value })
                                            }
                                            placeholder="+61 412 345 678"
                                            aria-invalid={!!phoneError}
                                            aria-describedby={phoneError ? 'phone-error' : undefined}
                                            className={`bg-stone-50 text-stone-900 placeholder:text-stone-300 focus:border-gold/60 ${
                                                phoneError
                                                    ? 'border-red-300 ring-2 ring-red-100'
                                                    : 'border-stone-200'
                                            }`}
                                        />
                                        {phoneError && (
                                            <p id="phone-error" className="text-sm text-red-600 mt-1.5">
                                                {phoneError}
                                            </p>
                                        )}
                                    </div>
                                    <div>
                                        <Label htmlFor="departingCity" className="text-stone-600 mb-2 block">
                                            Departing City
                                        </Label>
                                        <Input
                                            id="departingCity"
                                            value={formData.departingCity}
                                            onChange={(e) =>
                                                setFormData({ ...formData, departingCity: e.target.value })
                                            }
                                            placeholder="e.g. Sydney, Melbourne, Brisbane"
                                            className="bg-stone-50 border-stone-200 text-stone-900 placeholder:text-stone-300 focus:border-gold/60"
                                        />
                                    </div>
                                    {/* Honeypot — leave empty */}
                                    <input
                                        ref={honeypotRef}
                                        type="text"
                                        name="website"
                                        tabIndex={-1}
                                        autoComplete="off"
                                        className="absolute opacity-0 pointer-events-none h-0 w-0 overflow-hidden"
                                        aria-hidden="true"
                                    />
                                </div>
                            </motion.div>
                        )}

                        {/* ── Step 2: Journey Preferences ── */}
                        {step === 1 && (
                            <motion.div
                                key="step-1"
                                custom={direction}
                                variants={slideVariants}
                                initial="enter"
                                animate="center"
                                exit="exit"
                                transition={{ duration: 0.35, ease: 'easeInOut' }}
                                className="p-8 rounded-3xl bg-white border border-stone-100 shadow-sm"
                            >
                                <h3 className="font-heading text-xl font-bold text-stone-900 mb-1 flex items-center gap-2">
                                    <Sparkles className="w-5 h-5 text-gold" />
                                    Journey Details
                                </h3>
                                <p className="text-stone-400 text-sm mb-6">
                                    Help us understand the kind of journey you&apos;re dreaming of.
                                </p>

                                <div className="space-y-6">
                                    {/* When are you travelling? */}
                                    <div>
                                        <Label htmlFor="travelMonth" className="text-stone-600 mb-2 block">When are you travelling?</Label>
                                        <select
                                            id="travelMonth"
                                            value={formData.travelMonth}
                                            onChange={(e) =>
                                                setFormData({ ...formData, travelMonth: e.target.value })
                                            }
                                            className="w-full h-10 rounded-md bg-stone-50 border border-stone-200 text-stone-900 px-3 text-sm focus:outline-none focus:border-gold/60 [&>option]:bg-white [&>option]:text-stone-900"
                                        >
                                            <option value="">Select month</option>
                                            {months.map((m) => (
                                                <option key={m} value={m}>{m}</option>
                                            ))}
                                        </select>
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                        {/* Trip Length */}
                                        <div>
                                            <Label htmlFor="tripLength" className="text-stone-600 mb-2 block">
                                                Trip Length *
                                            </Label>
                                            <select
                                                id="tripLength"
                                                required
                                                value={formData.tripLength}
                                                onChange={(e) =>
                                                    setFormData({ ...formData, tripLength: e.target.value })
                                                }
                                                className="w-full h-10 rounded-md bg-stone-50 border border-stone-200 text-stone-900 px-3 text-sm focus:outline-none focus:border-gold/60 [&>option]:bg-white [&>option]:text-stone-900"
                                            >
                                                <option value="">Select duration</option>
                                                {tripLengths.map((d) => (
                                                    <option key={d} value={d}>{d}</option>
                                                ))}
                                            </select>
                                        </div>

                                        {/* Travellers */}
                                        <div>
                                            <Label htmlFor="travellers" className="text-stone-600 mb-2 block">
                                                Travellers
                                            </Label>
                                            <select
                                                id="travellers"
                                                value={formData.travellers}
                                                onChange={(e) =>
                                                    setFormData({ ...formData, travellers: e.target.value })
                                                }
                                                className="w-full h-10 rounded-md bg-stone-50 border border-stone-200 text-stone-900 px-3 text-sm focus:outline-none focus:border-gold/60 [&>option]:bg-white [&>option]:text-stone-900"
                                            >
                                                {travellerCounts.map((n) => (
                                                    <option key={n} value={n}>{n}</option>
                                                ))}
                                            </select>
                                        </div>
                                    </div>

                                    {/* Travel Style (Checkboxes) */}
                                    <div>
                                        <Label className="text-stone-600 mb-3 block">Travel Style *</Label>
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                            {travelStyles.map((style) => {
                                                const isSelected = formData.selectedStyles.includes(style);
                                                return (
                                                    <button
                                                        key={style}
                                                        type="button"
                                                        onClick={() => toggleStyle(style)}
                                                        className={`text-left px-4 py-2.5 rounded-xl text-sm transition-all duration-300 border flex items-center justify-between ${
                                                            isSelected
                                                                ? 'bg-gold/10 border-gold/40 text-gold-dark font-medium shadow-sm'
                                                                : 'bg-stone-50 border-stone-200 text-stone-600 hover:border-gold/30 hover:bg-gold/5'
                                                        }`}
                                                    >
                                                        {style}
                                                        {isSelected && <Check className="w-4 h-4 text-gold shrink-0" />}
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        )}

                        {/* ── Step 3: Message ── */}
                        {step === 2 && (
                            <motion.div
                                key="step-2"
                                custom={direction}
                                variants={slideVariants}
                                initial="enter"
                                animate="center"
                                exit="exit"
                                transition={{ duration: 0.35, ease: 'easeInOut' }}
                                className="p-8 rounded-3xl bg-white border border-stone-100 shadow-sm"
                            >
                                <h3 className="font-heading text-xl font-bold text-stone-900 mb-1 flex items-center gap-2">
                                    <MessageSquare className="w-5 h-5 text-gold" />
                                    Tell Us About Your Trip
                                </h3>
                                <p className="text-stone-400 text-sm mb-6">
                                    The more you tell us, the better we can design your dream trip.
                                </p>

                                {journey && <p className="mb-4 text-sm text-stone-700 break-words">Selected journey: {journey}</p>}
                                <Textarea
                                    aria-label="Trip details"
                                    placeholder="Celebrating an anniversary, travelling with family, prefer boutique stays..."
                                    value={formData.message}
                                    onChange={(e) =>
                                        setFormData({ ...formData, message: e.target.value })
                                    }
                                    rows={5}
                                    className="bg-stone-50 border-stone-200 text-stone-900 placeholder:text-stone-400 focus:border-gold/60 resize-none"
                                />

                                <TurnstileWidget key={attempt}
                                    onToken={(t) => setTurnstileToken(t)}
                                    onExpire={() => setTurnstileToken(null)}
                                />

                                {/* Summary Preview */}
                                <div className="mt-6 p-5 rounded-2xl bg-stone-50/80 border border-stone-100">
                                    <h4 className="text-stone-800 font-semibold text-sm mb-3">Journey Summary</h4>
                                    <div className="space-y-2 text-sm">
                                        <div className="flex justify-between border-b border-stone-100 pb-2">
                                            <span className="text-stone-500">Contact</span>
                                            <span className="text-stone-800 font-medium text-right">{formData.fullName}<br /><span className="text-stone-500 font-normal text-xs">{formData.email}</span></span>
                                        </div>
                                        <div className="flex justify-between border-b border-stone-100 py-2">
                                            <span className="text-stone-500">Departing</span>
                                            <span className="text-stone-800 font-medium text-right">{formData.departingCity || 'Not specified'}</span>
                                        </div>
                                        <div className="flex justify-between border-b border-stone-100 py-2">
                                            <span className="text-stone-500">Timing</span>
                                            <span className="text-stone-800 font-medium text-right">
                                                {formData.travelMonth || 'Flexible'}<br />
                                                <span className="text-stone-500 font-normal text-xs">{formData.tripLength}</span>
                                            </span>
                                        </div>
                                        <div className="flex justify-between border-b border-stone-100 py-2">
                                            <span className="text-stone-500">Travellers</span>
                                            <span className="text-stone-800 font-medium">{formData.travellers}</span>
                                        </div>
                                        <div className="flex justify-between py-2">
                                            <span className="text-stone-500">Style</span>
                                            <span className="text-gold-dark font-medium text-right max-w-[60%]">
                                                {formData.selectedStyles.length > 0 ? formData.selectedStyles.join(', ') : 'None selected'}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    {step === 2 && submitError && (
                        <p role="alert" className="mt-4 text-sm text-red-700">{submitError}</p>
                    )}
                    {/* Navigation Buttons */}
                    <div className="flex flex-wrap items-center justify-between gap-2 mt-8">
                        {step > 0 ? (
                            <Button
                                type="button"
                                variant="ghost"
                                onClick={goBack}
                                disabled={isSubmitting}
                                className="text-stone-500 hover:text-stone-800 hover:bg-stone-100"
                            >
                                <ChevronLeft className="w-4 h-4 mr-1" />
                                Back
                            </Button>
                        ) : (
                            <div />
                        )}

                        {step < TOTAL_STEPS - 1 ? (
                            <Button
                                type="button"
                                variant="gold"
                                size="lg"
                                onClick={goNext}
                                disabled={!canProceed()}
                            >
                                Continue
                                <ChevronRight className="w-4 h-4 ml-1" />
                            </Button>
                        ) : (
                            <Button
                                type="button"
                                variant="onyx"
                                size="lg"
                                className="h-auto min-h-14 px-8 py-6"
                                onClick={handleSubmit}
                                disabled={
                                    isSubmitting ||
                                    !canProceed() ||
                                    (turnstileEnabled && !turnstileToken)
                                }
                            >
                                {isSubmitting ? (
                                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                ) : (
                                    <>
                                        <Send className="w-4 h-4 mr-2" />
                                        Plan Your Journey
                                    </>
                                )}
                            </Button>
                        )}
                    </div>

                    <p className="text-stone-400 text-xs text-center mt-6">
                        No commitment required. Your travel designer will respond within 24 hours.
                    </p>
                </div>
            </section>
        </>
    );
}
