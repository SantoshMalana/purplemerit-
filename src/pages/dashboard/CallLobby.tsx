import { useState } from "react";
import { Navigate, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Mic, MicOff, PhoneOff, Video, VideoOff } from "lucide-react";
import { Avatar, toast } from "@/components/ui";
import { cn } from "@/lib/cn";
import { callPhase, minutesUntil } from "@/lib/callState";
import { routes } from "@/lib/routes";
import { useNow } from "@/lib/time";
import { useAuth } from "@/store/auth";
import { useBookings } from "@/store/bookings";

/** Lightweight lobby / in-call screen reached from "Join" / "Open lobby" (not drawn in Figma). */
export default function CallLobby() {
  const { id } = useParams();
  const nav = useNavigate();
  const call = useBookings((s) => s.upcoming.find((u) => u.id === id));
  const me = useAuth((s) => s.profile);
  const now = useNow(1000);
  const [cam, setCam] = useState(true);
  const [mic, setMic] = useState(true);
  const [inCall, setInCall] = useState(false);

  if (!call) return <Navigate to={routes.bookings} replace />;
  const phase = callPhase(call, now);
  const first = call.name.split(" ")[0];

  const Toggle = ({ on, onClick, OnIcon, OffIcon, label }: { on: boolean; onClick: () => void; OnIcon: typeof Mic; OffIcon: typeof Mic; label: string }) => (
    <button
      type="button"
      aria-label={label}
      aria-pressed={on}
      onClick={onClick}
      className={cn("grid h-11 w-11 place-items-center rounded-full transition-colors", on ? "bg-white/10 text-white hover:bg-white/20" : "bg-white text-ink")}
    >
      {on ? <OnIcon className="h-5 w-5" /> : <OffIcon className="h-5 w-5" />}
    </button>
  );

  return (
    <div className="flex min-h-full flex-col bg-[#18171D] font-inter text-white">
      <header className="flex items-center gap-3 px-5 py-4">
        <button type="button" onClick={() => nav(routes.bookings)} className="flex items-center gap-1.5 text-[13px] text-white/70 hover:text-white">
          <ArrowLeft className="h-4 w-4" /> Back to bookings
        </button>
        <span className="ml-auto rounded-full bg-white/10 px-3 py-1 text-[12px] text-white/80">
          {inCall ? "In call" : phase === "live" ? `${first} is waiting` : phase === "joinable" ? `Starts in ${minutesUntil(call, now)} min` : "Lobby"}
        </span>
      </header>
      <div className="flex flex-1 flex-col items-center justify-center gap-6 px-5 pb-10">
        <div className="relative grid aspect-video w-full max-w-3xl place-items-center overflow-hidden rounded-2xl bg-[#25242B]">
          {cam ? (
            <Avatar name={me.name || "You"} src={me.photo} size={112} tone="dark" />
          ) : (
            <p className="flex items-center gap-2 text-[14px] text-white/60">
              <VideoOff className="h-4 w-4" /> Camera is off
            </p>
          )}
          {inCall && (
            <div className="absolute bottom-4 right-4 grid h-24 w-36 place-items-center rounded-xl bg-[#34333B]">
              <Avatar name={call.name} size={40} tone="dark" />
            </div>
          )}
          <span className="absolute bottom-4 left-4 rounded-md bg-black/40 px-2 py-1 text-[12px]">You</span>
        </div>
        <div className="text-center">
          <p className="text-[18px] font-semibold">
            {call.type === "video" ? "Video" : "Voice"} call with {call.name}
          </p>
          <p className="mt-1 text-[13px] text-white/60">Check your camera and mic before {first} joins.</p>
        </div>
        <div className="flex items-center gap-3">
          <Toggle on={mic} onClick={() => setMic((v) => !v)} OnIcon={Mic} OffIcon={MicOff} label="Microphone" />
          <Toggle on={cam} onClick={() => setCam((v) => !v)} OnIcon={Video} OffIcon={VideoOff} label="Camera" />
          {inCall ? (
            <button
              type="button"
              onClick={() => {
                toast({ message: `Call with ${first} ended`, tone: "dark" });
                nav(routes.bookings);
              }}
              className="flex h-11 items-center gap-2 rounded-full bg-[#E5484D] px-5 text-[14px] font-semibold hover:bg-danger"
            >
              <PhoneOff className="h-4 w-4" /> Leave
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setInCall(true)}
              className="h-11 rounded-full bg-white px-6 text-[14px] font-semibold text-ink hover:bg-white/90"
            >
              Join call
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
