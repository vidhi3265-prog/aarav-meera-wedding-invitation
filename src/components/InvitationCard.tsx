import { useState, type FormEvent } from 'react';
import { Calendar, Check, ExternalLink, MapPin, Play, X } from 'lucide-react';
import {
  clearSavedRsvp,
  loadSavedRsvp,
  saveRsvp,
  weddingData,
  type CeremonyStage,
  type RsvpSubmission,
} from '../data/weddingData';

interface InvitationCardProps {
  onCloseToScene: () => void;
  onJumpToCeremony: (stage: CeremonyStage) => void;
}

const EVENT_TO_STAGE: Record<string, CeremonyStage> = {
  mehendi: 'mehendi',
  haldi: 'haldi',
  sangeet: 'garba',
  varmala: 'varmala',
  vivah: 'vivah',
};

export function InvitationCard({ onCloseToScene, onJumpToCeremony }: InvitationCardProps) {
  const [activeTab, setActiveTab] = useState<'details' | 'rsvp'>('details');
  const [savedRsvp, setSavedRsvp] = useState<RsvpSubmission | null>(() => loadSavedRsvp());

  // RSVP form state
  const [guestName, setGuestName] = useState(savedRsvp?.guestName ?? '');
  const [contact, setContact] = useState(savedRsvp?.contact ?? '');
  const [attendance, setAttendance] = useState<'attending' | 'declined'>(
    savedRsvp?.attendance ?? 'attending'
  );
  const [guestCount, setGuestCount] = useState<number>(savedRsvp?.guestCount ?? 2);
  const [attendingEvents, setAttendingEvents] = useState<string[]>(
    savedRsvp?.attendingEvents ?? weddingData.events.map((e) => e.id)
  );
  const [message, setMessage] = useState(savedRsvp?.message ?? '');
  const [formError, setFormError] = useState<string | null>(null);

  const toggleEventSelection = (eventId: string) => {
    setAttendingEvents((prev) =>
      prev.includes(eventId) ? prev.filter((id) => id !== eventId) : [...prev, eventId]
    );
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!guestName.trim()) {
      setFormError('Please enter your name to confirm your RSVP.');
      return;
    }
    if (attendance === 'attending' && attendingEvents.length === 0) {
      setFormError('Please select at least one ceremony you plan to attend.');
      return;
    }
    setFormError(null);

    const record: RsvpSubmission = {
      guestName: guestName.trim(),
      contact: contact.trim(),
      attendance,
      guestCount: attendance === 'attending' ? guestCount : 0,
      attendingEvents: attendance === 'attending' ? attendingEvents : [],
      message: message.trim(),
      submittedAt: new Date().toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }),
    };
    saveRsvp(record);
    setSavedRsvp(record);
  };

  const handleEditRsvp = () => {
    clearSavedRsvp();
    setSavedRsvp(null);
  };

  return (
    <div
      className="fixed inset-0 z-30 flex items-center justify-center bg-[#0d0919]/76 px-4 py-6 sm:px-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="invitation-heading"
    >
      <div className="invitation-frame card-scroll relative max-h-[86vh] w-full max-w-2xl overflow-y-auto rounded-2xl p-5 sm:p-7">
        <div className="invitation-inner-border relative rounded-xl p-5 sm:p-8">
          {/* Top Action Bar */}
          <div className="flex items-center justify-between gap-4 border-b border-[#e6a832]/25 pb-4">
            <div className="flex items-center gap-1 rounded-lg bg-[#270710] p-1">
              <button
                type="button"
                onClick={() => setActiveTab('details')}
                className={`rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeTab === 'details'
                    ? 'bg-[#e6a832] text-[#1a0d14] font-semibold'
                    : 'text-[#e8d7c3] hover:text-white'
                }`}
              >
                Invitation
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('rsvp')}
                className={`rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeTab === 'rsvp'
                    ? 'bg-[#e6a832] text-[#1a0d14] font-semibold'
                    : 'text-[#e8d7c3] hover:text-white'
                }`}
              >
                RSVP
              </button>
            </div>

            <button
              type="button"
              onClick={onCloseToScene}
              aria-label="Return to 3D courtyard"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#e6a832]/30 px-3 text-xs font-medium text-[#f2e4d0] transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-[#e6a832] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>View 3D Scene</span>
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          {activeTab === 'details' ? (
            <div className="mt-6 text-center">
              <p className="text-xs font-medium tracking-[0.2em] text-[#e6b868] uppercase">
                Shubh Vivah Invitation
              </p>

              <h2
                id="invitation-heading"
                className="font-display mt-3 text-4xl font-semibold text-[#fff8eb] sm:text-5xl"
              >
                {weddingData.groom.fullName}
                <span className="mx-3 font-normal italic text-[#f2b844]">&amp;</span>
                {weddingData.bride.fullName}
              </h2>

              <div className="mt-3 space-y-1 text-xs text-[#e0cdb8] sm:text-sm">
                <p>{weddingData.groom.parents}</p>
                <p>{weddingData.bride.parents}</p>
              </div>

              <p className="mx-auto mt-5 max-w-xl text-sm leading-relaxed text-[#f2e4d0]">
                {weddingData.invitationNote}
              </p>

              {/* Primary Date & Venue Summary */}
              <div className="mt-6 grid gap-4 border-y border-[#e6a832]/25 py-5 text-left sm:grid-cols-2">
                <div className="flex items-start gap-3">
                  <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-[#f2b844]" aria-hidden="true" />
                  <div>
                    <p className="text-xs font-medium text-[#e6b868]">Wedding Ceremony</p>
                    <p className="mt-0.5 text-sm font-semibold text-[#fff8eb] tabular-nums">
                      {weddingData.wedding.date}
                    </p>
                    <p className="text-xs text-[#dfd0bc] tabular-nums">
                      {weddingData.wedding.time}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#f2b844]" aria-hidden="true" />
                  <div>
                    <p className="text-xs font-medium text-[#e6b868]">Venue</p>
                    <p className="mt-0.5 text-sm font-semibold text-[#fff8eb]">
                      {weddingData.wedding.venue}
                    </p>
                    <p className="text-xs text-[#dfd0bc]">
                      {weddingData.wedding.address}, {weddingData.wedding.city}
                    </p>
                    <a
                      href={weddingData.wedding.mapUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-1.5 inline-flex items-center gap-1 text-xs font-medium text-[#f2b844] underline-offset-4 hover:underline"
                    >
                      <span>Open in Google Maps</span>
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </a>
                  </div>
                </div>
              </div>

              {/* Multi-Day Ceremony Schedule */}
              <div className="mt-6 text-left">
                <h3 className="font-display text-xl font-semibold text-[#fff8eb]">
                  Ceremony Schedule
                </h3>
                <div className="mt-3 divide-y divide-[#e6a832]/20">
                  {weddingData.events.map((ev) => {
                    const targetStage = EVENT_TO_STAGE[ev.id];
                    return (
                      <div
                        key={ev.id}
                        className="flex flex-col justify-between gap-2 py-3 sm:flex-row sm:items-center"
                      >
                        <div>
                          <p className="text-sm font-semibold text-[#fff8eb]">{ev.title}</p>
                          <p className="text-xs text-[#dfd0bc]">
                            {ev.location} · {ev.attire}
                          </p>
                        </div>
                        <div className="flex items-center justify-between gap-3 sm:justify-end">
                          <div className="text-xs font-medium text-[#f2b844] tabular-nums sm:text-right">
                            {ev.date} · {ev.time}
                          </div>
                          {targetStage && (
                            <button
                              type="button"
                              onClick={() => onJumpToCeremony(targetStage)}
                              className="inline-flex h-8 items-center gap-1 rounded-md border border-[#e6a832]/40 px-2.5 text-xs font-medium text-[#fff8eb] transition-colors hover:bg-[#e6a832] hover:text-[#1a0d14] whitespace-nowrap shrink-0 cursor-pointer"
                            >
                              <Play className="h-3 w-3" aria-hidden="true" />
                              <span>Watch 3D</span>
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <button
                  type="button"
                  onClick={() => setActiveTab('rsvp')}
                  className="inline-flex min-h-[44px] w-full items-center justify-center rounded-lg bg-[#e6a832] px-6 py-2.5 text-sm font-semibold text-[#1a0d14] transition-colors hover:bg-[#f2ba49] focus-visible:outline-2 focus-visible:outline-[#f2ba49] sm:w-auto whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {savedRsvp ? 'View Your RSVP' : 'Confirm Attendance (RSVP)'}
                </button>
                <button
                  type="button"
                  onClick={() => onJumpToCeremony('mehendi')}
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg border border-[#e6a832]/45 bg-[#2a0812] px-5 py-2.5 text-sm font-medium text-[#fff8eb] transition-colors hover:bg-[#3e0d1c] sm:w-auto whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Play className="h-4 w-4 text-[#f2b844]" aria-hidden="true" />
                  <span>Start 3D Ceremonies</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="mt-6">
              {savedRsvp ? (
                <div className="py-4 text-center">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#e6a832]/20 text-[#f2b844]">
                    <Check className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <h3 className="font-display mt-4 text-3xl font-semibold text-[#fff8eb]">
                    Thank You, {savedRsvp.guestName}
                  </h3>
                  <p className="mt-2 text-sm text-[#e8d7c3]">
                    {savedRsvp.attendance === 'attending'
                      ? `Your RSVP for ${savedRsvp.guestCount} ${
                          savedRsvp.guestCount === 1 ? 'guest' : 'guests'
                        } has been saved on this device.`
                      : 'We will miss celebrating with you and thank you for sending your wishes.'}
                  </p>

                  {savedRsvp.attendance === 'attending' && (
                    <div className="mt-4 text-xs text-[#e6b868]">
                      Events:{' '}
                      {weddingData.events
                        .filter((ev) => savedRsvp.attendingEvents.includes(ev.id))
                        .map((ev) => ev.title)
                        .join(' · ')}
                    </div>
                  )}

                  {savedRsvp.message && (
                    <p className="mx-auto mt-4 max-w-md text-sm italic text-[#dfd0bc]">
                      “{savedRsvp.message}”
                    </p>
                  )}

                  <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                    <button
                      type="button"
                      onClick={handleEditRsvp}
                      className="min-h-[42px] rounded-lg border border-[#e6a832]/40 px-4 py-2 text-xs font-medium text-[#fff8eb] transition-colors hover:bg-white/10 cursor-pointer"
                    >
                      Update RSVP
                    </button>
                    <button
                      type="button"
                      onClick={onCloseToScene}
                      className="min-h-[42px] rounded-lg bg-[#e6a832] px-5 py-2 text-xs font-semibold text-[#1a0d14] transition-colors hover:bg-[#f2ba49] cursor-pointer"
                    >
                      Explore 3D Courtyard
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <h3 className="font-display text-2xl font-semibold text-[#fff8eb]">
                      Kindly Respond
                    </h3>
                    <p className="mt-1 text-xs text-[#dfd0bc]">
                      Preview RSVP saved locally in your browser. Please respond by 1 December 2026.
                    </p>
                  </div>

                  {formError && (
                    <div
                      role="alert"
                      className="rounded-lg border border-[#ff7a8a]/50 bg-[#520d1f] px-3.5 py-2.5 text-xs text-[#ffd7dc]"
                    >
                      {formError}
                    </div>
                  )}

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="rsvp-name"
                        className="block text-xs font-medium text-[#e6b868]"
                      >
                        Full Name
                      </label>
                      <input
                        id="rsvp-name"
                        type="text"
                        value={guestName}
                        onChange={(e) => setGuestName(e.target.value)}
                        placeholder="e.g. Rohan & Priya Kapoor"
                        className="mt-1.5 w-full rounded-lg border border-[#e6a832]/35 bg-[#2a0812] px-3.5 py-2.5 text-sm text-[#fff8eb] placeholder-[#b99b9b] focus:border-[#f2b844] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="rsvp-contact"
                        className="block text-xs font-medium text-[#e6b868]"
                      >
                        Email or Phone (Optional)
                      </label>
                      <input
                        id="rsvp-contact"
                        type="text"
                        value={contact}
                        onChange={(e) => setContact(e.target.value)}
                        placeholder="e.g. +91 98765 43210"
                        className="mt-1.5 w-full rounded-lg border border-[#e6a832]/35 bg-[#2a0812] px-3.5 py-2.5 text-sm text-[#fff8eb] placeholder-[#b99b9b] focus:border-[#f2b844] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <span className="block text-xs font-medium text-[#e6b868]">
                        Will You Attend?
                      </span>
                      <div className="mt-1.5 flex gap-2">
                        <button
                          type="button"
                          onClick={() => setAttendance('attending')}
                          className={`flex-1 rounded-lg border py-2.5 text-xs font-medium transition-colors cursor-pointer ${
                            attendance === 'attending'
                              ? 'border-[#e6a832] bg-[#e6a832] text-[#1a0d14] font-semibold'
                              : 'border-[#e6a832]/30 bg-[#2a0812] text-[#e8d7c3]'
                          }`}
                        >
                          Joyfully Accepts
                        </button>
                        <button
                          type="button"
                          onClick={() => setAttendance('declined')}
                          className={`flex-1 rounded-lg border py-2.5 text-xs font-medium transition-colors cursor-pointer ${
                            attendance === 'declined'
                              ? 'border-[#e6a832] bg-[#e6a832] text-[#1a0d14] font-semibold'
                              : 'border-[#e6a832]/30 bg-[#2a0812] text-[#e8d7c3]'
                          }`}
                        >
                          Regretfully Declines
                        </button>
                      </div>
                    </div>

                    {attendance === 'attending' && (
                      <div>
                        <label
                          htmlFor="rsvp-guests"
                          className="block text-xs font-medium text-[#e6b868]"
                        >
                          Number of Guests
                        </label>
                        <select
                          id="rsvp-guests"
                          value={guestCount}
                          onChange={(e) => setGuestCount(Number(e.target.value))}
                          className="mt-1.5 w-full rounded-lg border border-[#e6a832]/35 bg-[#2a0812] px-3.5 py-2.5 text-sm text-[#fff8eb] focus:border-[#f2b844] focus:outline-none"
                        >
                          {[1, 2, 3, 4, 5, 6].map((n) => (
                            <option key={n} value={n}>
                              {n} {n === 1 ? 'Guest' : 'Guests'}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}
                  </div>

                  {attendance === 'attending' && (
                    <div>
                      <span className="block text-xs font-medium text-[#e6b868]">
                        Ceremonies Attending
                      </span>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {weddingData.events.map((ev) => {
                          const checked = attendingEvents.includes(ev.id);
                          return (
                            <label
                              key={ev.id}
                              className={`flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-xs transition-colors ${
                                checked
                                  ? 'border-[#e6a832] bg-[#4a1021] text-[#fff8eb]'
                                  : 'border-[#e6a832]/25 bg-[#2a0812] text-[#d9c8b6]'
                              }`}
                            >
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={() => toggleEventSelection(ev.id)}
                                className="accent-[#e6a832]"
                              />
                              <span className="whitespace-nowrap">{ev.title}</span>
                            </label>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  <div>
                    <label
                      htmlFor="rsvp-message"
                      className="block text-xs font-medium text-[#e6b868]"
                    >
                      Blessings &amp; Note for the Couple (Optional)
                    </label>
                    <textarea
                      id="rsvp-message"
                      rows={2}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Share warm wishes or dietary notes..."
                      className="mt-1.5 w-full rounded-lg border border-[#e6a832]/35 bg-[#2a0812] px-3.5 py-2 text-sm text-[#fff8eb] placeholder-[#b99b9b] focus:border-[#f2b844] focus:outline-none"
                    />
                  </div>

                  <div className="flex items-center justify-end gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setActiveTab('details')}
                      className="min-h-[42px] rounded-lg px-4 py-2 text-xs font-medium text-[#dfd0bc] hover:text-white cursor-pointer"
                    >
                      Back
                    </button>
                    <button
                      type="submit"
                      className="min-h-[42px] rounded-lg bg-[#e6a832] px-6 py-2 text-sm font-semibold text-[#1a0d14] transition-colors hover:bg-[#f2ba49] cursor-pointer"
                    >
                      Submit RSVP
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
