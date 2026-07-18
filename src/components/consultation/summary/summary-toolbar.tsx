"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ArrowLeft, Check, Copy, Download } from "lucide-react";

import { useAuth } from "@/components/providers/auth-provider";
import { Button } from "@/components/ui/button";
import type { ConsultationView } from "@/lib/consultation-content";
import {
  downloadConsultationText,
  formatConsultationText,
} from "@/lib/clinical-summary-export";

export function SummaryToolbar({ view }: { view: ConsultationView }) {
  const router = useRouter();
  const { session } = useAuth();
  const [copied, setCopied] = React.useState(false);

  const backHref = session?.role === "patient" ? "/portal" : "/dashboard";
  const backLabel = session?.role === "patient" ? "Back to portal" : "Back to dashboard";

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(formatConsultationText(view));
      setCopied(true);
      toast.success("Transcript copied to clipboard");
      setTimeout(() => setCopied(false), 1800);
    } catch {
      toast.error("Couldn't copy to clipboard");
    }
  };

  const handleDownload = () => {
    try {
      downloadConsultationText(view);
      toast.success("Transcript downloaded");
    } catch {
      toast.error("Couldn't download transcript");
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button variant="ghost" size="sm" onClick={() => router.push(backHref)}>
        <ArrowLeft />
        <span className="hidden sm:inline">{backLabel}</span>
      </Button>
      <Button variant="outline" size="sm" onClick={handleCopy}>
        {copied ? <Check /> : <Copy />}
        <span className="hidden sm:inline">Copy transcript</span>
      </Button>
      <Button size="sm" onClick={handleDownload}>
        <Download />
        <span className="hidden sm:inline">Download transcript</span>
      </Button>
    </div>
  );
}
