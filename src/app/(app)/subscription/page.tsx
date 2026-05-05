"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "@/src/redux/store";
import { BuySubscriptionAPI } from "@/src/redux/actions/subscription/BuySubscriptionAction";
import { GetSubscriptionPlansApi } from "@/src/redux/actions/subscription/GetSubscriptionPlansAction";
import { PulseLoader } from "react-spinners";
import { useRouter } from "next/navigation";

type Feature = {
    id: string;
    title: string;
    description: string;
};

type Plan = {
    id: string;
    name: string;
    price: string;
    currency: string;
    billing_cycle: string;
    features: Feature[];
};

export default function ChoosePlanPage() {
    const dispatch = useDispatch<AppDispatch>();
    const router = useRouter()
    const [plans, setPlans] = useState<Plan[]>([]);
    const [selectedPlanId, setSelectedPlanId] = useState<string | null>(null);
    const { response, loading, error } = useSelector((state: RootState) => state.buySubscription);
    const { response: subscriptionPlansResponse, loading: subscriptionPlansLoading, error: subscriptionPlansError } = useSelector((state: RootState) => state.subscriptionPlans);
    const freePlan = plans.find(p => p.name.toLowerCase().includes('free'));
    const paidPlans = plans.filter(p => !p.name.toLowerCase().includes('free'));
    useEffect(() => {
        const fetchPlans = async () => {
            try {
                await dispatch(GetSubscriptionPlansApi())
            } catch (error) {
                console.error("Failed to fetch plans", error);
            }
        };

        fetchPlans();
    }, []);

    const handleSelectPlan = async (planId: string) => {
        try {
            setSelectedPlanId(planId);
            const payload = {
                plan: planId, callback_success: process.env.NEXT_PUBLIC_ENVIROMENT === 'dev' ? `${process.env.NEXT_PUBLIC_FRONTEND_DEV_URL}/subscription/success` : `${process.env.NEXT_PUBLIC_FRONTEND_PROD_URL}/subscription/success`, callback_failed: process.env.NEXT_PUBLIC_ENVIROMENT === 'dev' ? `${process.env.NEXT_PUBLIC_FRONTEND_DEV_URL}/subscription/failed` : `${process.env.NEXT_PUBLIC_FRONTEND_PROD_URL}/subscription/failed`
            };

            await dispatch(BuySubscriptionAPI(payload));

        } catch (error: any) {
            console.log(error);
            setSelectedPlanId(null);
        }
    };

    console.log(response, "response of cgheckout")

    useEffect(() => {
        if (response) {
            window.location.href = response.checkout_url;
        }
    }, [response]);

    useEffect(() => {
        if (subscriptionPlansResponse) {
            setPlans(subscriptionPlansResponse?.results)
        }
    }, [subscriptionPlansResponse])

    console.log(error, "error")

    useEffect(() => {
        if (error) {
            toast.error(error?.data || 'Something went wrong. Please try again.');
            setSelectedPlanId(null);
        }
    }, [error])

    useEffect(() => {
        const token = localStorage.getItem("authToken");
        const userDataString = localStorage.getItem("userData");

        const userData = userDataString ? JSON.parse(userDataString) : null;

        if (token && userData?.is_subscription === true) {
            router.push("/dashboard");
        }
    }, []);

    return (
        <>
            {
                subscriptionPlansLoading
                    ? (
                        // Show loading spinner while data is being fetched
                        <div style={{ height: '40vh' }} className='d-flex align-items-center justify-content-center' >
                            <PulseLoader size={25} color="#ff7427" />
                        </div >
                    ) : subscriptionPlansError ? (
                        // Display error message if there is an issue fetching data
                        <div style={{ height: '40vh' }} className='d-flex align-items-center justify-content-center'>
                            <p className='text-danger'>Something went wrong</p>
                        </div>
                    ) :

                        <div className="credential_main_wrapper position-relative spacer">
                            {/* <button
                type="button"
                className="outline-btn back_btn"
                onClick={() => window.history.back()}
            >
                <i className="hgi hgi-stroke hgi-arrow-left-01 fs-5"></i> Back
            </button> */}

                            <div className="credential_single_wrapper vstack justify-content-center align-items-center">
                                <button
                                    type="button"
                                    className="outline-btn back_btn"
                                    onClick={() => window.history.back()}
                                >
                                    <i className="hgi hgi-stroke hgi-arrow-left-01 fs-5"></i> Back
                                </button>
                                <div className="credential_content_info text-center">
                                    <h1>Choose Your Plan</h1>
                                    <p className="mb-0 credential_sub_heading">
                                        Unlock your full potential with Nursify&apos;s flexible plans.
                                    </p>
                                </div>

                                <div className="cred_action_tiles_wrapper w-100 mx-auto hstack justify-content-center flex-wrap gap-4">
                                    {paidPlans?.map((plan) => (
                                        <div
                                            key={plan.id}
                                            className="plan_card vstack justify-content-between"
                                        >
                                            <div className="plan_card_content">
                                                <span className="plan_card_icon">
                                                    <Image
                                                        src="/assets/images/four-side-star-icon.png"
                                                        alt="Star"
                                                        width={32}
                                                        height={32}
                                                    />
                                                </span>

                                                <h2 className="fs-5 fw-semibold heading-clr">
                                                    {plan.name}
                                                </h2>

                                                <span className="plan_amount d-block heading-clr fw-bold mt-4 mb-3">
                                                    {plan.currency} {plan.price}
                                                </span>

                                                <ul className="list-unstyled vstack gap-2 mb-0">
                                                    {Array.isArray(plan.features) &&
                                                        plan.features.map((feature) => (
                                                            <li key={feature.id}>{feature.title}</li>
                                                        ))}
                                                </ul>
                                            </div>

                                            <div className="plan_card_action">
                                                <button
                                                    type="button"
                                                    className="primary-btn w-100 fs-6"
                                                    onClick={() => handleSelectPlan(plan.id)}
                                                    disabled={loading && selectedPlanId === plan.id}
                                                >
                                                    {loading && selectedPlanId === plan.id ? (
                                                        <PulseLoader size={8} color="#fff" />
                                                    ) : (
                                                        plan.billing_cycle && plan.billing_cycle.charAt(0).toUpperCase() + plan.billing_cycle.slice(1)
                                                    )}
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                                {freePlan && (
                                    <div className="cred_action_tiles_wrapper w-100 mx-auto hstack justify-content-center flex-wrap gap-4">

                                        <div
                                            className="plan_card vstack justify-content-between"
                                        >
                                            <div className="plan_card_content">
                                                <span className="plan_card_icon">
                                                    <Image
                                                        src="/assets/images/four-side-star-icon.png"
                                                        alt="Star"
                                                        width={32}
                                                        height={32}
                                                    />
                                                </span>

                                                <h2 className="fs-5 fw-semibold heading-clr">
                                                    {freePlan.name}
                                                </h2>

                                                <span className="plan_amount d-block heading-clr fw-bold mt-4 mb-3">
                                                    {freePlan.currency} {freePlan.price}
                                                </span>

                                                <ul className="list-unstyled vstack gap-2 mb-0">
                                                    {Array.isArray(freePlan.features) &&
                                                        freePlan.features.map((feature) => (
                                                            <li key={feature.id}>{feature.title}</li>
                                                        ))}
                                                </ul>
                                            </div>

                                            <div className="plan_card_action">
                                                <button
                                                    type="button"
                                                    className="primary-btn w-100 fs-6"
                                                    onClick={() => handleSelectPlan(freePlan.id)}
                                                    disabled={loading && selectedPlanId === freePlan.id}
                                                >
                                                    {loading && selectedPlanId === freePlan.id ? (
                                                        <PulseLoader size={8} color="#fff" />
                                                    ) : (
                                                        freePlan.billing_cycle && freePlan.billing_cycle.charAt(0).toUpperCase() + freePlan.billing_cycle.slice(1)
                                                    )}
                                                </button>
                                            </div>
                                        </div>

                                    </div>
                                )}
                            </div>
                        </div>
            }

        </>
    );
}
