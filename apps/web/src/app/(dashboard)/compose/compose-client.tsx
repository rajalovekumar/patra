"use client";

import { Suspense } from "react";
import { motion } from "framer-motion";
import { EmailComposer } from "@/components/composer/email-composer";

export default function ComposePageClient() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex h-full flex-col p-4 md:p-6"
    >
      <h1 className="mb-4 text-xl font-semibold">New Message</h1>
      <Suspense fallback={<div className="flex flex-1 items-center justify-center">Loading composer...</div>}>
        <EmailComposer className="flex-1" />
      </Suspense>
    </motion.div>
  );
}
