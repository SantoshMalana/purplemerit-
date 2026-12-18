import { AppShell } from "@/components/shell/AppShell";
import { useAuth } from "@/store/auth";

function greeting(h = new Date().getHours()) {
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

const Line = ({ w }: { w: string }) => <span className="block h-2.5 rounded-full bg-[#EDECEF]" style={{ width: w }} />;

/** Home (host page for C51 / C51b) — lo-fi skeleton as drawn in the Figma frames. */
export default function Home() {
  const name = useAuth((s) => s.profile.name.split(" ")[0] || "Aanya");
  return (
    <AppShell>
      <div className="mx-auto flex max-w-[1174px] flex-col gap-5 px-5 pb-12 pt-8 sm:px-9 lg:pt-10">
        <header>
          <h1 className="text-[22px] font-semibold text-ink">
            {greeting()}, {name}
          </h1>
          <p className="mt-1.5 text-[13px] text-muted">Here’s what’s happening with your page today.</p>
        </header>
        <div className="grid grid-cols-2 gap-4 xl:grid-cols-4" aria-hidden>
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="space-y-3 rounded-xl border border-line p-5">
              <Line w="50%" />
              <span className="block h-5 w-1/4 rounded-md bg-[#EDECEF]" />
            </div>
          ))}
        </div>
        <div className="grid gap-4 md:grid-cols-2" aria-hidden>
          {[0, 1].map((i) => (
            <div key={i} className="h-[380px] space-y-3 rounded-xl border border-line p-5">
              <Line w="62%" />
              <Line w="54%" />
              <Line w="56%" />
              <Line w="40%" />
              <Line w="58%" />
              <Line w="30%" />
            </div>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
