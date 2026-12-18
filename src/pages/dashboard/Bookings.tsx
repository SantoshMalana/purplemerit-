import { useEffect, useMemo, useState } from "react";
import { ChevronRight, Inbox } from "lucide-react";
import { AppShell } from "@/components/shell/AppShell";
import { BookingsIntro } from "@/components/bookings/BookingsIntro";
import { DeclineModal } from "@/components/bookings/DeclineModal";
import { RequestPanel } from "@/components/bookings/RequestPanel";
import {
  AgentCard,
  BookingLinkCard,
  ManageButton,
  NextCallCard,
  RequestCard,
  SectionLabel,
  StatsRow,
  UpcomingRow,
} from "@/components/bookings/parts";
import { Modal, toast } from "@/components/ui";
import { cn } from "@/lib/cn";
import { useNow } from "@/lib/time";
import { useAuth } from "@/store/auth";
import { inr, useBookings, type CallRequest, type UpcomingCall } from "@/store/bookings";

/** C0 / C1 / C23 / C32 / C36 / C49 — Bookings landing. */
export default function Bookings() {
  const { isNewUser, profile } = useAuth();
  const { setupDone, requests, upcoming, seed, accept, decline, undoDecline, cancelUpcoming } = useBookings();
  const now = useNow(15_000);
  const [tab, setTab] = useState<"fans" | "brands">("fans");
  const [viewing, setViewing] = useState<CallRequest | null>(null);
  const [declining, setDeclining] = useState<CallRequest | null>(null);
  const [cancelling, setCancelling] = useState<UpcomingCall | null>(null);

  // Existing creators already have bookings; brand-new accounts see the intro (C0) until setup.
  const showIntro = isNewUser && !setupDone;
  useEffect(() => {
    if (!showIntro) seed();
  }, [showIntro, seed]);

  const future = useMemo(() => upcoming.filter((u) => u.start + u.duration * 60_000 > now), [upcoming, now]);
  const next = future[0];

  const doAccept = (r: CallRequest) => {
    accept(r.id);
    setViewing(null);
    toast({ message: `Booking confirmed · ${r.name.split(" ")[0]} has been notified`, tone: "success" });
  };

  const doDecline = (r: CallRequest) => {
    decline(r.id);
    setDeclining(null);
    setViewing(null);
    toast({
      message: `Request declined · ${r.name.split(" ")[0]} is refunded ${inr(r.price)}`,
      tone: "success",
      duration: 6000,
      action: { label: "Undo", onClick: undoDecline },
    });
  };

  return (
    <AppShell>
      <div className="mx-auto flex max-w-[1174px] flex-col gap-5 px-5 pb-12 pt-8 sm:px-9 lg:pt-10">
        <header className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-[22px] font-semibold text-ink">Bookings</h1>
            <p className="mt-1 text-[13px] text-muted">
              {showIntro ? "Get booked for 1:1 calls by fans and brands." : "Manage 1:1 call requests from fans and brands, and your upcoming calls."}
            </p>
          </div>
          {!showIntro && <ManageButton />}
        </header>

        {showIntro ? (
          <BookingsIntro />
        ) : (
          <>
            <StatsRow upcoming={future.length} />
            <div className="border-t border-line" />

            <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
              {/* left column */}
              <div className="min-w-0">
                <div className="flex items-center justify-between">
                  <div className="inline-flex rounded-field border border-line p-0.5" role="tablist">
                    {(["brands", "fans"] as const).map((t) => (
                      <button
                        key={t}
                        role="tab"
                        aria-selected={tab === t}
                        onClick={() => setTab(t)}
                        className={cn(
                          "h-8 rounded-[6px] px-4 text-[13px] font-medium capitalize transition-colors",
                          tab === t ? "bg-ink text-white" : "text-muted hover:text-ink",
                        )}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => toast({ message: "Past calls history is coming soon", tone: "dark" })}
                    className="flex items-center gap-0.5 text-[13px] font-medium text-ink"
                  >
                    Past calls <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>

                {tab === "brands" ? (
                  <div className="mt-6 grid place-items-center rounded-xl border border-dashed border-line px-6 py-14 text-center">
                    <Inbox className="h-6 w-6 text-muted" strokeWidth={1.5} />
                    <p className="mt-3 text-[14px] font-semibold text-ink">No brand call requests yet</p>
                    <p className="mt-1 max-w-sm text-[13px] text-muted">
                      When brands book a collab call from your link, their requests will show up here.
                    </p>
                  </div>
                ) : (
                  <>
                    <div className="mt-6 flex flex-wrap items-center justify-between gap-2">
                      <SectionLabel count={requests.length}>Needs your response</SectionLabel>
                      <p className="text-[12px] text-muted">Unanswered requests expire after 48h, or 2h before the call</p>
                    </div>
                    <div className="mt-3 flex flex-col gap-3">
                      {requests.length === 0 ? (
                        <p className="rounded-xl border border-dashed border-line px-5 py-8 text-center text-[13px] text-muted">
                          You’re all caught up — new requests will appear here.
                        </p>
                      ) : (
                        requests.map((r) => (
                          <RequestCard
                            key={r.id}
                            r={r}
                            selected={viewing?.id === r.id}
                            onView={() => setViewing(r)}
                            onAccept={() => doAccept(r)}
                            onDecline={() => setDeclining(r)}
                          />
                        ))
                      )}
                    </div>

                    <div className="mt-7">
                      <SectionLabel count={future.length}>Upcoming</SectionLabel>
                      {future.length === 0 ? (
                        <p className="mt-3 rounded-xl border border-dashed border-line px-5 py-8 text-center text-[13px] text-muted">
                          No upcoming calls. Accept a request to see it here.
                        </p>
                      ) : (
                        <ul className="mt-3 divide-y divide-line rounded-xl border border-line">
                          {future.map((u) => (
                            <UpcomingRow
                              key={u.id}
                              u={u}
                              now={now}
                              onDetails={() => toast({ message: `${u.name} · details are shared 10 min before the call`, tone: "dark" })}
                              onCancel={() => setCancelling(u)}
                            />
                          ))}
                        </ul>
                      )}
                    </div>
                  </>
                )}
              </div>

              {/* right rail */}
              <aside className="flex flex-col gap-3">
                <NextCallCard u={next} now={now} />
                <AgentCard />
                <BookingLinkCard username={profile.username || "aanya"} />
              </aside>
            </div>
          </>
        )}
      </div>

      <RequestPanel
        r={viewing}
        onClose={() => setViewing(null)}
        onAccept={() => viewing && doAccept(viewing)}
        onDecline={() => viewing && setDeclining(viewing)}
      />
      <DeclineModal r={declining} onClose={() => setDeclining(null)} onConfirm={() => declining && doDecline(declining)} />

      <Modal open={!!cancelling} onClose={() => setCancelling(null)} className="max-w-[420px] p-6 font-inter">
        {cancelling && (
          <>
            <h2 className="text-[18px] font-semibold text-ink">Cancel call with {cancelling.name}?</h2>
            <p className="mt-1.5 text-[14px] text-muted">
              {cancelling.name.split(" ")[0]} will be refunded {inr(cancelling.price)} and notified right away. This can’t be undone.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button type="button" onClick={() => setCancelling(null)} className="h-10 rounded-field border border-line px-4 text-[14px] font-semibold text-ink hover:bg-surface">
                Keep call
              </button>
              <button
                type="button"
                onClick={() => {
                  cancelUpcoming(cancelling.id);
                  toast({ message: `Call cancelled · ${cancelling.name.split(" ")[0]} is refunded ${inr(cancelling.price)}`, tone: "success" });
                  setCancelling(null);
                }}
                className="h-10 rounded-field bg-[#DB4B4B] px-4 text-[14px] font-semibold text-white hover:bg-danger"
              >
                Cancel call
              </button>
            </div>
          </>
        )}
      </Modal>
    </AppShell>
  );
}
