import { ClerkProvider, SignedIn, SignedOut, SignIn } from "@clerk/clerk-react";
import { ArenaPage } from "./pages/ArenaPage";
import { Swords } from "lucide-react";

const clerkPubKey = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY;

if (!clerkPubKey) {
  throw new Error("Missing Publishable Key");
}

function App() {
  return (
    <ClerkProvider
      publishableKey={clerkPubKey}
      signInUrl={import.meta.env.VITE_CLERK_SIGN_IN_URL}
      signUpUrl={import.meta.env.VITE_CLERK_SIGN_UP_URL}
      signInFallbackRedirectUrl={
        import.meta.env.VITE_CLERK_SIGN_IN_FALLBACK_REDIRECT_URL
      }
      signUpFallbackRedirectUrl={
        import.meta.env.VITE_CLERK_SIGN_UP_FALLBACK_REDIRECT_URL
      }
      appearance={{
        variables: {
          colorPrimary: "#8B5CF6",
          colorBackground: "rgba(15, 17, 28, 0.75)",
          colorText: "#F1F5F9",
          colorTextSecondary: "#94A3B8",
          colorInputBackground: "rgba(255,255,255,0.05)",
          colorInputText: "#F1F5F9",
          borderRadius: "0.75rem",
          fontFamily: "'Hanken Grotesk', sans-serif",
        },

        elements: {
          card: "backdrop-blur-xl border border-white/10 shadow-2xl w-full max-w-full",
          headerTitle: "font-display !text-slate-100",
          headerSubtitle: "!text-slate-500",
          socialButtonsBlockButton: "border border-white/10 hover:bg-white/5",
          socialButtonsBlockButtonText: "!text-slate-200",
          dividerLine: "bg-white/10",
          dividerText: "!text-slate-500",
          formFieldLabel: "!text-slate-400",
          formFieldInput: "border-white/10 focus:border-arenaA !text-slate-100",
          footerActionText: "!text-slate-500",
          footerActionLink: "!text-arenaA hover:!text-arenaA-light",
          identityPreviewText: "!text-slate-300",
          identityPreviewEditButtonIcon: "text-arenaA",
          userButtonPopoverActionButton: "hover:bg-white/5",
          userButtonPopoverActionButtonText: "!text-slate-200",
          userButtonPopoverActionButtonIcon: "!text-slate-400",

          userButtonPopoverActionButton__manageAccount:
            "!text-slate-200 hover:bg-white/5",
          userButtonPopoverActionButton__signOut:
            "!text-slate-200 hover:bg-white/5",
          rootBox: "w-full mx-auto",
        },
      }}
    >
      <SignedIn>
        <ArenaPage />
      </SignedIn>
      <SignedOut>
        <div className="min-h-screen w-full flex flex-col items-center justify-center px-3 sm:px-4 py-8 relative overflow-x-hidden">
          <div
            className="corner-glow -top-20 -left-20"
            style={{ background: "rgba(139,92,246,0.35)" }}
          />
          <div
            className="corner-glow -bottom-20 -right-20"
            style={{ background: "rgba(6,214,160,0.3)" }}
          />

          <div className="flex items-center gap-2 mb-8 relative z-10">
            <Swords className="w-6 h-6 text-arenaA" />
            <span className="font-display font-bold text-xl bg-clip-text text-transparent bg-gradient-to-r from-violet-400 via-fuchsia-300 to-teal-300">
              AI Arena
            </span>
          </div>

          <div className="glass-panel w-[92vw] max-w-sm sm:w-full sm:max-w-md p-4 sm:p-8 relative z-10 overflow-hidden">
            <SignIn />
          </div>
        </div>
      </SignedOut>
    </ClerkProvider>
  );
}

export default App;
