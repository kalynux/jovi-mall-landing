"use client";
import { useState } from "react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import RoleSelectorModal from "@/components/ui/RoleSelectorModal";
import SectionProgressIndicator from "@/components/ui/SectionProgressIndicator";
import { SectionNavProvider } from "@/components/scroll/SectionNavProvider";
import CoverHero from "@/components/home/CoverHero";
import OrderLedger from "@/components/home/OrderLedger";
import PartyCopies from "@/components/home/PartyCopies";
import BuiltForYou from "@/components/home/BuiltForYou";
import BackCover from "@/components/home/BackCover";
import { SECTION_IDS } from "@/lib/constants";
import type { PlanFacts } from "@/lib/marketing/plan-facts";

/**
 * The landing page body. Split out of app/page.tsx so that route can stay a
 * server component: it owns the page metadata (canonical) and the JSON-LD,
 * neither of which a "use client" module can export.
 *
 * The page is one object, "the carbon book": an order is written once from a
 * WhatsApp chat and kept by everyone it involves. Cover (hero) → the ledger
 * (how one order is logged) → the four copies (who keeps what, and Wi-Mall as
 * the book rather than a party) → built for you + promises → back cover.
 * The world's materials and motion live in components/home/carbon-book.css.
 */
export default function LandingPage({ planFacts }: { planFacts: PlanFacts }) {
  const [modalOpen, setModalOpen] = useState(false);
  const open = () => setModalOpen(true);

  return (
    <SectionNavProvider sections={SECTION_IDS}>
      <Navbar onGetStarted={open} tone="cloth" />

      <SectionProgressIndicator />

      <RoleSelectorModal isOpen={modalOpen} onClose={() => setModalOpen(false)} />

      <main id="main-content" className="cb">
        <CoverHero onGetStarted={open} />
        <OrderLedger />
        <PartyCopies />
        <BuiltForYou />
        <BackCover onGetStarted={open} planFacts={planFacts} />
      </main>

      <Footer />
    </SectionNavProvider>
  );
}
