import { Navigate, Route, Routes } from "react-router-dom";
import { routes } from "@/lib/routes";
import { Toaster } from "@/components/ui";
import Landing from "@/pages/Landing";
import SignIn from "@/pages/auth/SignIn";
import Password from "@/pages/auth/Password";
import CreatePassword from "@/pages/auth/CreatePassword";
import ResetPassword from "@/pages/auth/ResetPassword";
import CheckInbox from "@/pages/auth/CheckInbox";
import VerifyCode from "@/pages/auth/VerifyCode";
import Profile from "@/pages/onboarding/Profile";
import Website from "@/pages/onboarding/Website";
import Bookings from "@/pages/dashboard/Bookings";
import Home from "@/pages/dashboard/Home";
import CallLobby from "@/pages/dashboard/CallLobby";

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
        <Route path={routes.password} element={<Password />} />
        <Route path={routes.createPassword} element={<CreatePassword />} />
        <Route path={routes.forgot} element={<ResetPassword />} />
        <Route path={routes.checkInbox} element={<CheckInbox />} />
        <Route path={routes.otp} element={<VerifyCode />} />
        <Route path={routes.profile} element={<Profile />} />
        <Route path={routes.website} element={<Website />} />
        <Route path={routes.bookings} element={<Bookings />} />
        <Route path={routes.home} element={<Home />} />
        <Route path="/call/:id" element={<CallLobby />} />
        <Route path={routes.availability} element={<Placeholder title="Availability & pricing" />} />
        <Route path="*" element={<Navigate to={routes.landing} replace />} />
      </Routes>
      <Toaster />
    </>
  );
}
