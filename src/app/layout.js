import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";
import { CompareProvider } from "@/context/CompareContext";

export const metadata = {
  title: "MBBS Counselling 2026 | National Admissions Portal",
  description:
    "Official centralized MBBS, BDS, and Medical College Admissions Discovery & Counselling Portal for Candidates across India.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-[#F5F8FC] text-[#25334D]">
        <AuthProvider>
          <CompareProvider>{children}</CompareProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
