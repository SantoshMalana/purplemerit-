import { Navigate, Route, Routes } from "react-router-dom";
import { routes } from "@/lib/routes";
import { Toaster } from "@/components/ui";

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
      <Route path={routes.landing} element={<Placeholder title="Landing" />} />
      <Route path={routes.auth} element={<Placeholder title="Sign in" />} />
      <Route path={routes.bookings} element={<Placeholder title="Bookings" />} />
      <Route path="*" element={<Navigate to={routes.landing} replace />} />
    </Routes>
    <Toaster />
    </>
  );
}
