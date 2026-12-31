'use client';

import { useMemo, useRef, useState, useEffect } from 'react';
import Link from 'next/link';
import { Title } from './home/ui';
import { ArrowRight, Compass } from 'lucide-react';
import { startPlanningContent } from '@/lib/content';
import { sendEnquiry } from '@/lib/enquiry-request';
import TurnstileWidget from '@/components/TurnstileWidget';

import {
  getEmailErrorMessage,
  getPhoneErrorMessage,
  isValidEmail,
  isPhoneValidOrEmpty,
} from '@/lib/contact-validation';

const travelStyles = startPlanningContent.travelStyles;
const tripLengths = startPlanningContent.tripLengths;
const travellerCounts = startPlanningContent.travellerCounts;
const budgetRanges = startPlanningContent.budgetRanges;

export default function StartPlanning({
  destinationInterest,
  setDestinationInterest,
}: {
  destinationInterest: string;
  setDestinationInterest: (value: string) => void;
}) {
  const [fullName, setFullName] = useState('');
  const [selectedStyles, setSelectedStyles] = useState<string[]>([]);
  const [month, setMonth] = useState('');
  const [tripLength, setTripLength] = useState('');
  const [travellers, setTravellers] = useState('2');
  const [departingCity, setDepartingCity] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');

  const [budgetRange, setBudgetRange] = useState('');
  const [specialOccasion, setSpecialOccasion] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [submitError, setSubmitError] = useState('');
  const [nameError, setNameError] = useState('');
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);
  const turnstileEnabled = Boolean(process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY);
  const honeypotRef = useRef<HTMLInputElement>(null);

  const [utmData, setUtmData] = useState({
    source: '',
    medium: '',
    campaign: '',
    content: '',
    landingPage: '',
    referringPage: '',
    journeyName: '',
    journeyCategory: '',
  });

  // We use a useEffect without a dependency array for standard mount
  // to capture URLSearchParams, avoiding server-side mismatch.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setUtmData({
      source: params.get('utm_source') || '',
      medium: params.get('utm_medium') || '',
      campaign: params.get('utm_campaign') || '',
      content: params.get('utm_content') || '',
      landingPage: window.location.pathname,
      referringPage: document.referrer || '',
      journeyName: params.get('journeyName') || '',
      journeyCategory: params.get('journeyCategory') || '',
    });
  }, []);

  const emailError = useMemo(() => getEmailErrorMessage(email), [email]);
  const phoneError = useMemo(() => getPhoneErrorMessage(phone), [phone]);

  const toggleStyle = (style: string) => {
    setSelectedStyles((prev) =>
      prev.includes(style) ? prev.filter((s) => s !== style) : [...prev, style],
    );
  };

  const months = startPlanningContent.months;

  const isFormValid =
    fullName.trim() !== '' && email.trim() !== '' && isValidEmail(email) && isPhoneValidOrEmpty(phone);

  useEffect(() => {
    if (!isSubmitted) return;
    const confirmation = document.getElementById('enquiry-confirmation');
    confirmation?.focus({ preventScroll: true });
    confirmation?.scrollIntoView?.({ block: 'center' });
  }, [isSubmitted]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError('');
    setNameError('');

    if (!fullName.trim()) {
      setNameError('Full name is required.');
      return;
    }
    if (!isFormValid) return;
    if (turnstileEnabled && !turnstileToken) return;

    if (isSubmitting) return;
    setIsSubmitting(true);

    const fd = new FormData();
    fd.set('name', fullName.trim());
    fd.set('email', email.trim());
    fd.set('phone', phone);
    fd.set('departing_city', departingCity);
    fd.set('travel_dates', month || 'Flexible');
    fd.set('duration', tripLength);
    fd.set('experiences', selectedStyles.join(', '));
    fd.set('num_travelers', travellers);
    fd.set('cf-turnstile-response', turnstileToken ?? '');
    fd.set('website', honeypotRef.current?.value ?? '');
    const extraLines: string[] = [];
    if (destinationInterest.trim())
      extraLines.push(`Destination interest: ${destinationInterest.trim()}`);
    if (budgetRange) extraLines.push(`Budget range: ${budgetRange}`);
    if (specialOccasion.trim()) extraLines.push(`Special occasion: ${specialOccasion.trim()}`);

    // Append hidden data
    if (utmData.journeyName) extraLines.push(`Journey Name: ${utmData.journeyName}`);
    if (utmData.journeyCategory) extraLines.push(`Journey Category: ${utmData.journeyCategory}`);
    if (utmData.source) extraLines.push(`UTM Source: ${utmData.source}`);
    if (utmData.medium) extraLines.push(`UTM Medium: ${utmData.medium}`);
    if (utmData.campaign) extraLines.push(`UTM Campaign: ${utmData.campaign}`);
    if (utmData.content) extraLines.push(`UTM Content: ${utmData.content}`);
    if (utmData.landingPage) extraLines.push(`Landing Page: ${utmData.landingPage}`);
    if (utmData.referringPage) extraLines.push(`Referring Page: ${utmData.referringPage}`);

    const combinedMessage = [message.trim(), ...extraLines].filter(Boolean).join('\n');
    fd.set('message', combinedMessage);

    try {
      const result = await sendEnquiry(fd);
      if (!result?.success) {
        setSubmitError(result?.error || 'Something went wrong. Please try again.');
        return;
      }
      setIsSubmitted(true);
    } catch {
      setSubmitError('We could not confirm your enquiry. Please check your connection and try again.');
    } finally {
      setTurnstileToken(null);
      setAttempt((value) => value + 1);
      setIsSubmitting(false);
    }
  };

  const p = startPlanningContent,
    l = p.formLabels;
  const options = (items: string[]) => items.map((item) => <option key={item}>{item}</option>);
  return (
    <section id="start-planning" className="block split">
      <div className="planIntro">
        <Title
          data={{ ...p, heading: p.heading + ' ' + p.headingHighlight }}
          accent={p.headingHighlight}
        />
        <div className="ticket">
          <span>
            <Compass className="ico" /> Avelora Travel
          </span>
          <div id="fly">
            {departingCity || 'Australia'} → {destinationInterest || 'Sri Lanka'}
          </div>
          <div id="stamps">
            {[month, tripLength, travellers + ' travelling', ...selectedStyles]
              .filter(Boolean)
              .join(' · ')}
          </div>
        </div>
      </div>
      {isSubmitted ? (
        <div id="enquiry-confirmation" tabIndex={-1} role="status" className="form-success">
          <h3>{p.successTitle}</h3>
          <p>{p.successMessage}</p>
          <Link href="/journeys" className="pill">
            {p.successLink}
          </Link>
        </div>
      ) : (
        <form id="form" onSubmit={handleSubmit} className="reveal">
          <input
            ref={honeypotRef}
            type="text"
            name="website"
            autoComplete="off"
            tabIndex={-1}
            aria-hidden="true"
            className="absolute opacity-0 pointer-events-none"
            style={{ height: 0, width: 0, padding: 0, border: 0 }}
          />
          <div className="fields">
            <label>
              Full Name *
              <input
                id="start-name"
                value={fullName}
                autoComplete="name"
                placeholder="Your full name"
                required
                onChange={(e) => {
                  setFullName(e.target.value);
                  setNameError('');
                }}
              />
              {nameError && <small className="message-error">{nameError}</small>}
            </label>
            <label>
              {l.email}
              <input
                type="email"
                id="start-email"
                value={email}
                required
                placeholder={l.emailPlaceholder}
                autoComplete="email"
                onChange={(e) => setEmail(e.target.value)}
              />
              {emailError && <small className="message-error">{emailError}</small>}
            </label>
            <label>
              {l.destinationInterest}
              <input
                id="destination"
                value={destinationInterest}
                onChange={(e) => setDestinationInterest(e.target.value)}
                placeholder={l.destinationPlaceholder}
              />
            </label>
            <label>
              {l.budgetRange}
              <select value={budgetRange} onChange={(e) => setBudgetRange(e.target.value)}>
                <option value="">{l.budgetPlaceholder}</option>
                {options(budgetRanges)}
              </select>
            </label>
            <label>
              Phone / WhatsApp (Optional)
              <input
                type="tel"
                value={phone}
                autoComplete="tel"
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+61 412 345 678"
              />
              {phoneError && <small className="message-error">{phoneError}</small>}
            </label>
            <label>
              {l.departingCity}
              <input
                value={departingCity}
                onChange={(e) => setDepartingCity(e.target.value)}
                placeholder={l.departingCityPlaceholder}
              />
            </label>
          </div>
          <div className="fields three">
            <label>
              {l.when}
              <select value={month} onChange={(e) => setMonth(e.target.value)}>
                <option value="">{l.whenPlaceholder}</option>
                {options(months)}
              </select>
            </label>
            <label>
              {l.tripLength}
              <select value={tripLength} onChange={(e) => setTripLength(e.target.value)}>
                <option value="">{l.tripLengthPlaceholder}</option>
                {options(tripLengths)}
              </select>
            </label>
            <label>
              {l.travellers}
              <select value={travellers} onChange={(e) => setTravellers(e.target.value)}>
                {options(travellerCounts)}
              </select>
            </label>
          </div>
          <fieldset>
            <legend>{l.travelStyle}</legend>
            {travelStyles.map((s) => (
              <label key={s}>
                <input
                  type="checkbox"
                  checked={selectedStyles.includes(s)}
                  onChange={() => toggleStyle(s)}
                />
                <span>{s}</span>
              </label>
            ))}
          </fieldset>
          <label>
            {l.specialOccasion}
            <input
              value={specialOccasion}
              onChange={(e) => setSpecialOccasion(e.target.value)}
              placeholder={l.occasionPlaceholder}
            />
          </label>
          <label>
            {l.message}
            <textarea
              value={message}
              rows={3}
              onChange={(e) => setMessage(e.target.value)}
              placeholder={l.messagePlaceholder}
            />
          </label>
          <TurnstileWidget
            key={attempt}
            onToken={setTurnstileToken}
            onExpire={() => setTurnstileToken(null)}
          />
          {submitError && (
            <p role="alert" className="message-error">
              {submitError}
            </p>
          )}
          <button
            type="submit"
            className="pill dark"
            disabled={isSubmitting || !isFormValid || (turnstileEnabled && !turnstileToken)}
          >
            {isSubmitting ? 'Sending…' : p.submitButton}
            <ArrowRight className="ico" />
          </button>
          <small>{p.submitFooter}</small>
        </form>
      )}
    </section>
  );
}
