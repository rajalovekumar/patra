import { Suspense } from "react";
import ComposePageClient from "./compose-client";

export default function ComposePage() {
  return (
    <Suspense fallback={<div className="flex h-full items-center justify-center">Loading...</div>}>
      <ComposePageClient />
    </Suspense>
  );
}
