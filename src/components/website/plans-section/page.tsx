"use client"

import { useRouter } from "next/navigation"

export default function WebsitePlanSection() {

    const monthlyFeatures = [
        { id: 1, text: "AI flashcard generator from any content" },
        { id: 2, text: "Instant quiz maker from notes" },
        { id: 3, text: "Live lecture transcription & summaries" },
        { id: 4, text: "24/7 AI tutor for any question" },
        { id: 5, text: "Clinical charting practice with AI feedback" },
        { id: 6, text: "Educational video generator" },
        { id: 7, text: "Audio Recap & peer network" },
        { id: 8, text: "Lower upfront cost & flexibility" },
    ];

    const yearlyFeatures = [
        { id: 1, text: "AI flashcard generator from any content" },
        { id: 2, text: "Instant quiz maker from notes" },
        { id: 3, text: "Live lecture transcription & summaries" },
        { id: 4, text: "24/7 AI tutor for any question" },
        { id: 5, text: "Clinical charting practice with AI feedback" },
        { id: 6, text: "Educational video generator" },
        { id: 7, text: "Priority support & faster processing" },
        { id: 8, text: "Save $41 vs monthly billing" },
    ];

    const monthlyAccessFeatures = [
        { id: 1, text: "Full access to all features" },
        { id: 2, text: "Unlimited uploads" },
        { id: 3, text: "Unlimited Tutor AI access" },
        { id: 4, text: "Unlimited AI questions" },
        { id: 5, text: "Unlimited study materials" },
        { id: 6, text: "Unlimited AI study tools" },
        { id: 7, text: "Cancel anytime" },
    ];

    const yearlyAccessFeatures = [
        { id: 1, text: "Save $41 per year (2 months FREE)" },
        { id: 2, text: "Per Month Breakdown: Only $16.58/month" },
        { id: 3, text: "Everything in Monthly plan" },
        { id: 4, text: "Full access to all features" },
        { id: 5, text: "Unlimited uploads" },
        { id: 6, text: "Unlimited Tutor AI access" },
        { id: 7, text: "Unlimited AI questions" },
        { id: 8, text: "Unlimited study materials" },
        { id: 9, text: "Unlimited AI study tools" },
        { id: 10, text: "Priority Email Support" },
        { id: 11, text: "Stay consistent all year" },
        { id: 12, text: "Best for passing exams on first try" },
        { id: 13, text: "Priority feature updates" },
        { id: 14, text: "30-day money-back guarantee" },
    ];
    const router = useRouter()
    return (
        <section className="plan_section">
            <div className="container-fluid">
                <div className="row">
                    <div className="col-12">
                        <div className="sub_heading vstack align-items-center">
                            <h2 className="os_font fw-medium text-center heading_clr w-100">Simple, Transparent Pricing</h2>
                            <p className="it_font fw-medium text-center text_clr mb-0 w-100" style={{ maxWidth: 542 }}>All plans include full access to every feature. No hidden upgrades or paywalls.</p>
                        </div>
                        <div className="plans_wrapper hstack justify-content-center flex-wrap row-gap-5">
                            <div className="plan_card normal_plan" onClick={() => { router.push('/login') }}>
                                <h3 className="fs-4 fw-semibold it_font">Monthly Fees</h3>
                                <p className="fs-14 fw-medium it_font mb-0">Perfect for short-term needs. Pause anytime during breaks.</p>
                                <div className="plan_amount_blk">
                                    <h4 className="it_font mb-0">$20.0 <span>per month</span></h4>
                                    {/* <div className="hstack gap-2 mt-4">
                                        <button className="primary_btn fw-medium w-100">Start 7-Day Free Trial</button>
                                    </div> */}
                                </div>
                                <ul className="list-unstyled mb-0">
                                    {monthlyFeatures?.map((feature) => {
                                        return (
                                            <li key={feature.id}>{feature.text}</li>
                                        )
                                    })}
                                    {/* <li>AI flashcard generator from any content</li>
                                    <li>Instant quiz maker from notes</li>
                                    <li>Live lecture transcription &amp; summaries</li>
                                    <li>24/7 AI tutor for any question</li>
                                    <li>Clinical charting practice with AI feedback</li>
                                    <li>Educational video generator</li>
                                    <li>Audio Recap &amp; peer network</li>
                                    <li>Lower upfront cost &amp; flexibility</li> */}
                                </ul>
                            </div>
                            <div className="plan_card popular_plan" onClick={() => { router.push('/login') }}>
                                <span className="popular_badge">Most Popular</span>
                                <h3 className="fs-4 fw-semibold it_font">Yearly Fees</h3>
                                <p className="fs-14 fw-medium it_font mb-0">Best value for serious students. Less than $16.60/month.</p>
                                <div className="plan_amount_blk">
                                    <h4 className="it_font mb-0">$199.0 <span>per year</span></h4>
                                    {/* <div className="hstack gap-2 mt-4">
                                        <button className="primary_btn fw-medium w-100">Start 7-Day Free Trial</button>
                                    </div> */}
                                </div>
                                <ul className="list-unstyled mb-0">
                                    {yearlyFeatures?.map((feature) => {
                                        return (
                                            <li key={feature.id}>{feature.text}</li>
                                        )
                                    })}
                                    {/* <li>AI flashcard generator from any content</li>
                                    <li>Instant quiz maker from notes</li>
                                    <li>Live lecture transcription &amp; summaries</li>
                                    <li>24/7 AI tutor for any question</li>
                                    <li>Clinical charting practice with AI feedback</li>
                                    <li>Educational video generator</li>
                                    <li>Priority support &amp; faster processing</li>
                                    <li>Save $41 vs monthly billing</li> */}
                                </ul>
                            </div>
                        </div>
                        {/* <p className="it_font fw-medium text-center text_clr mb-0 w-100">All plans start with a 7-day free trial.</p>
                        <p className="it_font fw-medium text-center text_clr mb-0 w-100">Cancel anytime before the trial ends and you won't be charged.</p> */}
                    </div>
                </div>
            </div>
        </section>


    )
}