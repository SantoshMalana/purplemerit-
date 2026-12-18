import { Navigate, Route, Routes } from "react-router-dom";
import { routes } from "@/lib/routes";
import { Toaster } from "@/components/ui";
import Landing from "@/pages/Landing";
import SignIn from "@/pages/auth/SignIn";

function Placeholder({ title }: { title: string }) {
  return (
    <div className="grid min-h-full place-items-center bg-surface-page">
      <p className="text-sm text-subtle">{title} — coming in a later phase</p>
    </div>
  );
}

export default function App() {
  return (
    <>
      <Routes>
        <Route path={routes.landing} element={<Landing />} />
        <Route path={routes.auth} element={<SignIn />} />
        <Route path={routes.password} element={<Placeholder title="Password" />} />
        <Route path={routes.createPassword} element={<Placeholder title="Create password" />} />
        <Route path={routes.otp} element={<Placeholder title="Verify code" />} />
        <Route path={routes.profile} element={<Placeholder title="Profile" />} />
        <Route path={routes.bookings} element={<Placeholder title="Bookings" />} />
        <Route path="*" element={<Navigate to={routes.landing} replace />} />
      </Routes>
      <Toaster />
    </>
  );
}
