"use client"

import WebsiteCtaSection from "./cta-section/page"
import WebsiteFaqSection from "./faq-section/page"
import WebsiteHardSection from "./hard-section/page"
import WebsiteHeroSection from "./hero-section/page"
import WebsiteNotesSection from "./notes-section/page"
import WebsitePlanSection from "./plans-section/page"
import WebsiteStudentsSection from "./students-section/page"
import WebsietTrustedSection from "./trusted-section/page"


export default function Webiste() {
    return (
        <>
            {/* <WebsiteHeroSection /> */}
            <WebsiteHardSection />
            <WebsiteNotesSection />
            <WebsietTrustedSection />
            <WebsiteStudentsSection />
            <WebsitePlanSection />
            <WebsiteFaqSection />
            <WebsiteCtaSection />
        </>
    )
}