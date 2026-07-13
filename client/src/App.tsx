import React from "react";
import { ClerkProvider, SignedIn, SignedOut, SignIn } from "@clerk/clerk-react";
import { ArenaPage } from "./pages/ArenaPage";

const clerkPubKey = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY;

if (!clerkPubKey) {
  throw new Error("Missing Publishable Key");
}

function App() {
  return (
    <ClerkProvider publishableKey={clerkPubKey}>
      <SignedIn>
        <ArenaPage />
      </SignedIn>
      <SignedOut>
        <div className="min-h-screen flex flex-col items-center justify-center p-4">
          <div className="text-center mb-8">
            <h1 className="text-5xl font-bold text-white mb-4 shadow-sm">AI Arena</h1>
            <p className="text-slate-400 text-lg">Sign in to start evaluating models</p>
          </div>
          <div className="glass-panel p-8 w-full max-w-md">
            <SignIn />
          </div>
        </div>
      </SignedOut>
    </ClerkProvider>
  );
}

export default App;
