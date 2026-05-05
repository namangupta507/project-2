"use client"

import { ApplyDiscountApi } from "@/src/redux/actions/my-subscription/ApplyDiscountAction"
import { CancelSubscriptionApi } from "@/src/redux/actions/my-subscription/CancelSubscriptionAction"
import { GetMySubscriptionPlansApi } from "@/src/redux/actions/my-subscription/GetSubscriptionPlansAction"
import { PauseSubscriptionApi } from "@/src/redux/actions/my-subscription/PauseSubscriptionAction"
import { PostSurveyApi } from "@/src/redux/actions/my-subscription/PostSurveyAction"
import { RestartOnboardingApi } from "@/src/redux/actions/my-subscription/RestartOnboardingAction"
import { UpgradeSubscriptionApi } from "@/src/redux/actions/my-subscription/UpgradeSubscriptionAxtion"
import { BuySubscriptionAPI } from "@/src/redux/actions/subscription/BuySubscriptionAction"
import { CancelSubscriptionStateReset } from "@/src/redux/slices/my-subcription/CancelSubscription"
import { PauseSubscriptionStateReset } from "@/src/redux/slices/my-subcription/PauseSubscriptionSlice"
import { PostSurveyStateReset } from "@/src/redux/slices/my-subcription/PostSurveySlice"
import { RestartOnboardingStateReset } from "@/src/redux/slices/my-subcription/RestartOnboardingSlice"
import { upgradeSubscriptionStateReset } from "@/src/redux/slices/my-subcription/UpgradeSubscriptionSlice"
import { BuySubscriptionStateReset } from "@/src/redux/slices/subscription/BuySubscriptionSlice"
import { AppDispatch, RootState } from "@/src/redux/store"
import { useFlashcardStore } from "@/src/zustand/flashCardStore"
import Image from "next/image"
import { useRouter } from "next/navigation"
import Router from "next/router"
import { useEffect, useRef, useState } from "react"
import { useDispatch, useSelector } from "react-redux"
import { PulseLoader } from "react-spinners"
import { toast } from "react-toastify"

export default function Page() {

    const dispatch = useDispatch<AppDispatch>()
    const { setFromPath } = useFlashcardStore()
    const [selectedPlanId, setSelectedPlanId] = useState<string | null>(null);
    const router = useRouter()
    const [selectedReason, setSelectedReason] = useState<string>('');
    const [selectedOffer, setSelectedOffer] = useState<string>('');
    const [otherReason, setOtherReason] = useState<string>('');

    const [applyingDiscount, setApplyingDiscount] = useState<boolean>(false);
    const [discountPlans, setDiscountPlans] = useState<any[]>([]);
    const [feedback, setFeedback] = useState<string>('');
    const exitModalRef = useRef<any>(null);
    const cancelUntilRef = useRef<any>(null);

    const { response, loading, error } = useSelector((state: RootState) => state.mySubscriptionPlans)
    const { response: discountResponse, loading: discountLoading, error: discountError } = useSelector((state: RootState) => state.applyDiscount)
    const { response: restartOnboardingResponse, loading: restartOnboardingLoading, error: restartOnboardingError } = useSelector((state: RootState) => state.restartOnboarding)
    const { response: pauseSubscriptionResponse, loading: pauseSubscriptionLoading, error: pauseSubscriptionError } = useSelector((state: RootState) => state.pauseSubscription)
    const { response: surveyResponse, loading: surveyLoading, error: surveyError } = useSelector((state: RootState) => state.postSurvey)
    const { response: upgradeSubscriptionResponse, loading: upgradeSubscriptionLoading, error: upgradeSubscriptionError } = useSelector((state: RootState) => state.buySubscription)
    const { response: cancelSubscriptionResponse, loading: cancelSubscriptionLoading, error: cancelSubscriptionError } = useSelector((state: RootState) => state.cancelSubscription)
    // const handleSelectPlan = async (planId: string) => {
    //     try {
    //         setSelectedPlanId(planId);
    //         const payload = {
    //             plan: planId
    //         };

    //         await dispatch(UpgradeSubscriptionApi(payload));

    //     } catch (error: any) {
    //         console.log(error);
    //         setSelectedPlanId(null);
    //     }
    // };

    const handleContactSupport = () => {
        const email = process.env.NEXT_PUBLIC_ADMIN_MAIL; // your support email

        window.location.href = `mailto:${email}`;
    };

    const handlePauseSubscription = async () => {
        try {
            await dispatch(PauseSubscriptionApi())
        } catch (error) {
            console.log(error)
        }
    }

    const isYearlyPlan =
        response?.data?.current_plan?.billing_cycle?.toLowerCase() === "yearly";

    const reasonConfig: any = {
        "Too expensive": {
            title: "Want to stay for less?",
            options: [
                { label: "Get 30% off for 3 months", value: "discount" },
                { label: "Switch to another plan", value: "cheaper_plan" }
            ]
        },
        "Not using it enough": {
            title: "Let’s make Nurtsify AI more useful for you",
            options: [
                { label: "Restart onboarding", value: "onboarding" },
                { label: "Pause subscription", value: "pause" }
            ]
        },
        "Missing features": {
            title: "We’re improving fast",
            options: [
                { label: "See upcoming features", value: "features" },
                // { label: "Give feedback", value: "feedback" }
            ]
        },
        "Technical issues": {
            title: "Let’s fix this",
            options: [
                { label: "Contact support", value: "support" }
            ]
        },

        // ✅ ADD THIS
        "Found an alternative": {
            title: "What did they do better?",
            options: [
                { label: "Better pricing", value: "better_price" },
                { label: "Better features", value: "better_features" },
                { label: "Just exploring", value: "exploring" }
            ]
        },

        // ✅ ADD THIS
        "Other": {
            title: "Help us understand",
            options: []
        }
    };

    const handleApplyDiscount = async (t: boolean) => {
        try {
            // ✅ close modal first
            // const reasonModal = document.getElementById('mainReason');
            // if (reasonModal) {
            //     const instance = (window as any).bootstrap.Modal.getInstance(reasonModal);
            //     instance?.hide();
            // }
            dispatch(ApplyDiscountApi({ discount: t }))
        } catch (error) {

        }
    }

    console.log(discountResponse, "discount response")

    const getButtonLabel = () => {
        if (selectedOffer === "discount") return "Apply Discount";
        if (selectedOffer === "cheaper_plan") return "View Plans";
        if (selectedOffer === "pause") return "Pause Subscription";
        if (selectedOffer === "support") return "Contact Support";
        if (selectedOffer === "onboarding") return "Restart Onboarding";

        return "Continue";
    };

    const isCancelled =
        response?.data?.upgrade_plan?.some(
            (plan: any) => plan.status === 'cancelled'
        );

    const handleSubmitFeedback = async () => {
        try {
            await dispatch(PostSurveyApi({ reason: feedback }))
        } catch (error) {
            console.log(error)
        }
    }

    const handleCancel = async () => {
        try {
            let feedbackText = '';

            // ✅ Special case: Missing features → Give feedback
            if (selectedReason === "Missing features" || selectedReason === "Other") {
                feedbackText = otherReason || '';
            } else {
                // default case → send offer (and optional exit feedback)
                feedbackText = selectedOffer || '';
            }

            const payload = {
                cancel_reason: selectedReason || null,
                feedback: feedbackText || null
            };
            await dispatch(CancelSubscriptionApi(payload))

            const confirmModal = document.getElementById('ConfirmCancellation');
            if (confirmModal) {
                const instance = (window as any).bootstrap.Modal.getInstance(confirmModal);
                instance?.hide();
            }
        } catch (error) {
            console.log(error)
        }
    }

    const handleRestartOnboarding = async () => {
        await dispatch(RestartOnboardingApi())
        localStorage.removeItem("userData");
        router.push('/onboarding/step-one')
    }

    // const handleGoToDashboard = () => {
    //     const modalEl = document.getElementById("cancelUntil");

    //     if (!modalEl) {
    //         router.push("/dashboard");
    //         return;
    //     }

    //     const modalInstance = (window as any).bootstrap.Modal.getInstance(modalEl);

    //     modalEl.addEventListener(
    //         "hidden.bs.modal",
    //         () => {
    //             router.push("/dashboard");
    //         },
    //         { once: true }
    //     );

    //     modalInstance?.hide();
    // };

    const handleGoToDashboard = () => {
        const modalEl = document.getElementById("cancelUntil");

        if (modalEl) {
            const modal = (window as any).bootstrap.Modal.getOrCreateInstance(modalEl);
            modal.hide();
        }

        setTimeout(() => {
            router.push("/dashboard");
        }, 300);
    };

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

    useEffect(() => {
        dispatch(GetMySubscriptionPlansApi())
    }, [])

    useEffect(() => {
        if (upgradeSubscriptionResponse) {
            // toast.success(upgradeSubscriptionResponse.data || "Subscription upgraded successfully");
            sessionStorage.setItem("fromPath", "my-subscription");
            window.location.href = upgradeSubscriptionResponse.checkout_url;
            dispatch(BuySubscriptionStateReset())
            dispatch(GetMySubscriptionPlansApi())
        }

    }, [upgradeSubscriptionResponse])

    useEffect(() => {
        if (pauseSubscriptionResponse) {
            toast.success(pauseSubscriptionResponse.data || "Subscription paused successfully");
            dispatch(PauseSubscriptionStateReset())
            dispatch(GetMySubscriptionPlansApi())
        }
    }, [pauseSubscriptionResponse])

    useEffect(() => {
        if (pauseSubscriptionError) {
            toast.error(pauseSubscriptionError.data || "Failed to pause subscription");
            dispatch(PauseSubscriptionStateReset())
        }
    }, [pauseSubscriptionError])

    useEffect(() => {
        if (upgradeSubscriptionError) {
            toast.error(upgradeSubscriptionError.data || "Failed to upgrade subscription");
            dispatch(BuySubscriptionStateReset())

            setSelectedPlanId(null);
        }

    }, [upgradeSubscriptionError])

    useEffect(() => {
        if (surveyResponse) {
            // toast.success(surveyResponse.data || "Feedback submitted successfully");
            dispatch(PostSurveyStateReset())
            dispatch(GetMySubscriptionPlansApi())
            setFeedback('')
            handleNextModal()
        }

    }, [surveyResponse])

    useEffect(() => {
        if (surveyError) {
            toast.error(surveyError.data || "Failed to submit feedback");
            dispatch(PostSurveyStateReset())
        }

    }, [surveyError])

    const handleNextModal = () => {
        const exitEl = document.getElementById("exitSurvey");
        const cancelEl = document.getElementById("cancelUntil");

        if (exitEl && cancelEl) {
            const exitModal = (window as any).bootstrap.Modal.getInstance(exitEl);

            exitEl.addEventListener(
                "hidden.bs.modal",
                () => {
                    const cancelModal = new (window as any).bootstrap.Modal(cancelEl);
                    cancelModal.show();
                },
                { once: true }
            );

            exitModal?.hide();
        }
    };

    useEffect(() => {
        if (discountResponse) {

            setDiscountPlans(discountResponse?.results)
        }
    }, [discountResponse])

    useEffect(() => {
        if (discountError) {

            toast.error(discountError?.data || "Failed to apply discount");
        }
    }, [discountError])

    console.log("cancel response:", cancelSubscriptionResponse);
    useEffect(() => {
        if (cancelSubscriptionResponse) {
            dispatch(CancelSubscriptionStateReset())
            dispatch(GetMySubscriptionPlansApi())

            // ✅ reset states (important)
            setSelectedReason('');
            setSelectedOffer('');
            setOtherReason('');

            // ✅ open Exit Survey modal
            setTimeout(() => {
                const exitEl = document.getElementById("exitSurvey");
                if (exitEl) {
                    const modal = new (window as any).bootstrap.Modal(exitEl);
                    modal.show();
                }
            }, 300);
        }
    }, [cancelSubscriptionResponse])

    useEffect(() => {
        if (cancelSubscriptionError) {
            toast.error(cancelSubscriptionError.data || "Failed to cancel subscription");
            dispatch(CancelSubscriptionStateReset())
        }

    }, [cancelSubscriptionError])

    useEffect(() => {
        setDiscountPlans([]); // clear local state
    }, []);

    useEffect(() => {
        if (restartOnboardingResponse) {
            toast.success(restartOnboardingResponse.detail || "Onboarding restarted successfully");
            dispatch(RestartOnboardingStateReset())
        }
    }, [restartOnboardingResponse])

    useEffect(() => {
        if (restartOnboardingError) {
            toast.error(restartOnboardingError.data || "Failed to restart onboarding");
            dispatch(RestartOnboardingStateReset())
        }
    }, [restartOnboardingError])

    return (
        loading
            ? (
                // Show loading spinner while data is being fetched
                <div style={{ height: '40vh' }} className='d-flex align-items-center justify-content-center' >
                    <PulseLoader size={25} color="#ff7427" />
                </div >
            ) : error ? (
                // Display error message if there is an issue fetching data
                <div style={{ height: '40vh' }} className='d-flex align-items-center justify-content-center'>
                    <p className='text-danger'>Something went wrong</p>
                </div>
            ) :
                <section className="main-section spacer-y">
                    <div className="container">
                        <div className="row gy-4">
                            <div className="col-xl-12">
                                <div className="common_main_bg_wrapper">
                                    <div className="common_main_heading_wrapper">
                                        <div className="vstack">
                                            <h1>My Subscription</h1>
                                        </div>
                                    </div>
                                </div>
                                <div className="mt-4">

                                    <div className="cred_action_tiles_wrapper w-100 mx-auto hstack justify-content-center flex-wrap gap-4">


                                        {/* ✅ SHOW DISCOUNT PLAN IF EXISTS */}
                                        {discountPlans?.length > 0 ? (
                                            discountPlans.map((plan: any) => (
                                                <div key={plan.id} className="plan_card vstack justify-content-between">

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
                                                            {plan.features?.map((feature: any) => (
                                                                <li key={feature.id}>{feature.title}</li>
                                                            ))}
                                                        </ul>
                                                    </div>

                                                    <div className="plan_card_action">
                                                        <div className="plan_badge fs-14 fw-semibold text-success text-center mb-3">
                                                            Special Offer 🎉
                                                        </div>

                                                        <button
                                                            className="primary-btn w-100"
                                                            onClick={() => handleSelectPlan(plan.id)}
                                                        >
                                                            Grab Deal
                                                        </button>
                                                    </div>
                                                </div>
                                            ))
                                        ) :
                                            <>
                                                {response?.data?.current_plan &&
                                                    // <div
                                                    //     className="plan_card active vstack justify-content-between"
                                                    // >
                                                    <div className={`plan_card vstack justify-content-between ${response?.data?.current_plan?.status === 'active' ? 'active' : ''
                                                        }`}>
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
                                                                {response?.data?.current_plan.name}
                                                            </h2>

                                                            <span className="plan_amount d-block heading-clr fw-bold mt-4 mb-3">
                                                                {response?.data?.current_plan.currency} {response?.data?.current_plan.price}
                                                            </span>

                                                            <ul className="list-unstyled vstack gap-2 mb-0">
                                                                {Array.isArray(response?.data?.current_plan.features) &&
                                                                    response?.data?.current_plan.features.map((feature: any) => (
                                                                        <li key={feature.id}>{feature.title}</li>
                                                                    ))}
                                                            </ul>
                                                        </div>

                                                        <div className="plan_card_action">
                                                            <div className="plan_badge fs-14 fw-semibold text-primary text-center mb-3">Active Plan</div>
                                                            <button
                                                                type="button"
                                                                className="primary-btn w-100 fs-6"
                                                                disabled
                                                                style={{ cursor: 'not-allowed' }}
                                                            >
                                                                {
                                                                    response?.data?.current_plan.billing_cycle && response?.data?.current_plan.billing_cycle.charAt(0).toUpperCase() + response?.data?.current_plan.billing_cycle.slice(1)
                                                                }
                                                            </button>
                                                            {/* {
                                                        response?.data?.current_plan?.status !== 'cancelled' &&
                                                        <button
                                                            type="button"
                                                            className="primary-btn w-100 fs-6 mt-4"
                                                            onClick={handleCancel}
                                                        >
                                                            {
                                                                cancelSubscriptionLoading ? <PulseLoader color="#ffffff" size={15} /> : 'Cancel Subscription'
                                                            }
                                                        </button>
                                                    } */}
                                                            {/* {
                                                                        response?.data?.current_plan?.status === 'cancelled' ? (
                                                                            <p className="text-danger fw-bold mt-4 text-center">
                                                                            Subscription Cancelled
                                                                            </p>
                                                                        ) : (
                                                                            <button
                                                                            type="button"
                                                                            className="primary-btn w-100 fs-6 mt-4"
                                                                            onClick={handleCancel}
                                                                            >
                                                                            {
                                                                                cancelSubscriptionLoading
                                                                                ? <PulseLoader color="#ffffff" size={15} />
                                                                                : 'Cancel Subscription'
                                                                            }
                                                                            </button>
                                                                        )
                                                                        } */}
                                                            {
                                                                response?.data?.current_plan?.status === 'cancelled' ? (
                                                                    <p className="text-danger fw-bold mt-4 text-center">
                                                                        Subscription Cancelled
                                                                    </p>
                                                                ) : response?.data?.current_plan?.status === 'inactive' ? (
                                                                    null
                                                                ) : (
                                                                    <button
                                                                        type="button"
                                                                        className="primary-btn w-100 fs-6 mt-4"
                                                                        // onClick={handleCancel}
                                                                        data-bs-toggle="modal"
                                                                        data-bs-target="#cancelSubs"
                                                                        onClick={() => {
                                                                            setSelectedOffer('');
                                                                            setSelectedReason('')
                                                                        }}
                                                                    >
                                                                        {/* {
                                                                    cancelSubscriptionLoading
                                                                        ? <PulseLoader color="#ffffff" size={15} />
                                                                        : 'Cancel Subscription'
                                                                } */}
                                                                        Cancel Subscription
                                                                    </button>
                                                                )
                                                            }
                                                        </div>
                                                    </div>}

                                                {response?.data?.upgrade_plan?.map((plan: any) => (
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
                                                                    plan.features.map((feature: any) => (
                                                                        <li key={feature.id}>{feature.title}</li>
                                                                    ))}
                                                            </ul>
                                                        </div>

                                                        <div className="plan_card_action">
                                                            <div className="plan_badge fs-14 fw-semibold text-primary text-center mb-3">Upgrade Plan</div>
                                                            <button
                                                                type="button"
                                                                className="primary-btn w-100 fs-6"
                                                                onClick={() => handleSelectPlan(plan.id)}
                                                                disabled={upgradeSubscriptionLoading && selectedPlanId === plan.id}
                                                            >
                                                                {upgradeSubscriptionLoading && selectedPlanId === plan.id ? (
                                                                    <PulseLoader size={8} color="#fff" />
                                                                ) : (
                                                                    plan.billing_cycle && plan.billing_cycle.charAt(0).toUpperCase() + plan.billing_cycle.slice(1)
                                                                )}
                                                            </button>

                                                        </div>
                                                    </div>
                                                ))}
                                            </>
                                        }
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    {/* cancel Subscription */}
                    <div className="modal fade" id="cancelSubs" tabIndex={-1} aria-labelledby="cancelSubs" aria-hidden="true" data-bs-backdrop="static" data-bs-keyboard="false">
                        <div className="modal-dialog modal-dialog-centered">
                            <div className="modal-content secondary-bg p-4">
                                <button type="button" className="close_modal" data-bs-dismiss="modal" aria-label="Close"><i className="hgi hgi-stroke hgi-cancel-01" /></button>
                                <div className="modal-body px-0 pt-0 mt-2">
                                    <div className="modal_content_wrapper">
                                        <div className="modal_confirm_content vstack justify-content-center align-items-center gap-3 my-12">
                                            <span className="modal_big_icon" style={{ background: '#F44336' }}>
                                                <i className="hgi hgi-stroke hgi-rounded hgi-cancel-01 text-white" />
                                            </span>
                                            <div>
                                                <h2 className="text-center fw-semibold heading-clr">Are you sure you want to cancel your Nursify AI subscription?</h2>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <div className="modal-footer justify-content-center gap-2 border-0 m-0 p-0">
                                    <button type="button" className="bg_primary_outline_btn m-0 px-md-4 flex-grow-1" onClick={() => {
                                        const cancelModal = document.getElementById('cancelSubs');
                                        const mainReasonModal = document.getElementById('mainReason');

                                        if (cancelModal) {
                                            const modalInstance = (window as any).bootstrap.Modal.getInstance(cancelModal);
                                            modalInstance?.hide();
                                        }

                                        setTimeout(() => {
                                            if (mainReasonModal) {
                                                const modal = new (window as any).bootstrap.Modal(mainReasonModal);
                                                modal.show();
                                            }
                                        }, 300); // wait for first modal to close
                                    }}>Continue Cancellation</button>
                                    <button type="button" className="primary-btn m-0 px-md-4 flex-grow-1" data-bs-dismiss="modal">Keep Subscription</button>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* main reason */}

                    <div className="modal fade" id="mainReason" tabIndex={-1} aria-labelledby="mainReasonLabel" aria-hidden="true" data-bs-backdrop="static" data-bs-keyboard="false">
                        <div className="modal-dialog modal-dialog-centered">
                            <div className="modal-content secondary-bg p-4">
                                <button type="button" className="close_modal" data-bs-dismiss="modal" aria-label="Close"><i className="hgi hgi-stroke hgi-cancel-01" /></button>
                                <div className="modal-header p-0 border-0">
                                    <h2 className="modal-title w-100 text-center fs-5 fw-semibold heading-clr" id="mainReasonLabel">What’s the main reason you’re canceling?</h2>
                                </div>
                                <div className="modal-body px-0 pt-0 mt-4">
                                    <div className="modal_content_wrapper pb-4 mb-4 border-bottom">
                                        <div className="form_field">
                                            <div className="wtline_check_list hstack justify-content-center row-gap-3 flex-wrap">
                                                <div className="wtline_check">
                                                    <input type="radio" name="recapLength1" className="d-none" id="reason_1" checked={selectedReason === "Too expensive"}
                                                        onChange={() => {
                                                            setSelectedReason("Too expensive");
                                                            setSelectedOffer('');
                                                            setOtherReason('');
                                                        }} />
                                                    <label htmlFor="reason_1" className="primary-lgt-bg px-4">Too expensive</label>
                                                </div>
                                                <div className="wtline_check">
                                                    <input type="radio" name="recapLength2" className="d-none" id="reason_2" checked={selectedReason === "Not using it enough"}
                                                        onChange={() => {
                                                            setSelectedReason("Not using it enough");
                                                            setSelectedOffer('');
                                                            setOtherReason('');
                                                        }} />
                                                    <label htmlFor="reason_2" className="primary-lgt-bg px-4">Not using it enough</label>
                                                </div>
                                                <div className="wtline_check">
                                                    <input type="radio" name="recapLength3" className="d-none" id="reason_3" checked={selectedReason === "Missing features"}
                                                        onChange={() => {
                                                            setSelectedReason("Missing features");
                                                            setSelectedOffer('');
                                                            setOtherReason('');
                                                        }} />
                                                    <label htmlFor="reason_3" className="primary-lgt-bg px-4">Missing features</label>
                                                </div>
                                                <div className="wtline_check">
                                                    <input type="radio" name="recapLength4" className="d-none" id="reason_4" checked={selectedReason === "Found an alternative"}
                                                        onChange={() => {
                                                            setSelectedReason("Found an alternative");
                                                            setSelectedOffer('');
                                                            setOtherReason('');
                                                        }} />
                                                    <label htmlFor="reason_4" className="primary-lgt-bg px-4">Found an alternative</label>
                                                </div>
                                                <div className="wtline_check">
                                                    <input type="radio" name="recapLength5" className="d-none" id="reason_5" checked={selectedReason === "Technical issues"}
                                                        onChange={() => {
                                                            setSelectedReason("Technical issues");
                                                            setSelectedOffer('');
                                                            setOtherReason('');
                                                        }} />
                                                    <label htmlFor="reason_5" className="primary-lgt-bg px-4">Technical issues</label>
                                                </div>
                                                <div className="wtline_check">
                                                    <input type="radio" name="recapLength6" className="d-none" id="reason_6" checked={selectedReason === "Other"}
                                                        onChange={() => {
                                                            setSelectedReason("Other");
                                                            setSelectedOffer('');
                                                            setOtherReason('');
                                                        }} />
                                                    <label htmlFor="reason_6" className="primary-lgt-bg px-4">Other</label>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    {selectedReason && reasonConfig[selectedReason] && (
                                        <div className="modal_content_wrapper">
                                            <h3 className="modal-title w-100 text-center fs-6 fw-semibold text-primary mb-3">
                                                {reasonConfig[selectedReason].title}
                                            </h3>

                                            <div className="form_field">
                                                <div className="wtline_check_list vstack justify-content-center row-gap-3 flex-wrap">

                                                    {reasonConfig[selectedReason].options
                                                        .filter((opt: any) => {
                                                            // ❌ hide cheaper_plan if yearly
                                                            if (opt.value === "cheaper_plan" && isYearlyPlan) {
                                                                return false;
                                                            }
                                                            return true;
                                                        }).map((opt: any, index: number) => (
                                                            <div className="wtline_check" key={index}>
                                                                <input
                                                                    type="radio"
                                                                    name="offer"
                                                                    id={`dynamic_option_${index}`}
                                                                    className="d-none"
                                                                    checked={selectedOffer === opt.value}
                                                                    onChange={() => setSelectedOffer(opt.value)}
                                                                />
                                                                <label
                                                                    htmlFor={`dynamic_option_${index}`}
                                                                    className="primary-lgt-bg hstack gap-2 px-4"
                                                                >
                                                                    {opt.label}
                                                                </label>
                                                            </div>
                                                        ))}

                                                </div>
                                            </div>

                                            {/* Show textarea only for some cases */}
                                            {(selectedReason === "Missing features" || selectedReason === "Other") && (
                                                <div className="form_field mt-3">
                                                    <div className="input_field">
                                                        <textarea
                                                            className="form-control"
                                                            rows={3}
                                                            placeholder="Tell us more..."
                                                            value={otherReason}
                                                            onChange={(e) => setOtherReason(e.target.value)}
                                                        />
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>
                                <div className="modal-footer justify-content-center gap-2 border-0 m-0 p-0">

                                    {selectedReason &&
                                        (reasonConfig[selectedReason]?.options?.length === 0 || selectedOffer) &&
                                        getButtonLabel() !== "Continue" && (
                                            <button className="primary-btn" onClick={() => {
                                                const reasonModal = document.getElementById('mainReason');

                                                // ✅ CLOSE MODAL COMMON
                                                if (reasonModal) {
                                                    const instance = (window as any).bootstrap.Modal.getInstance(reasonModal);
                                                    instance?.hide();
                                                }
                                                if (selectedOffer === "discount") {
                                                    handleApplyDiscount(true);
                                                }

                                                if (selectedOffer === "support") {
                                                    handleContactSupport();
                                                }
                                                if (selectedOffer === "pause") {
                                                    handlePauseSubscription()
                                                }
                                                if (selectedOffer === "onboarding") {
                                                    handleRestartOnboarding()
                                                }
                                            }
                                            }>
                                                {getButtonLabel()}
                                            </button>
                                        )}
                                </div>
                                <div className="hstack justify-content-center mt-2 pt-1">
                                    <button className="delete_text_btn d-inline-block bg-transparent border-0 p-0 m-0 text-clr fw-semibold text-decoration-underline" onClick={() => {
                                        // ❗ validation
                                        if (!selectedReason) {
                                            toast.error("Please select at least one reason");
                                            return;
                                        }

                                        const reasonModal = document.getElementById('mainReason');
                                        const confirmModal = document.getElementById('ConfirmCancellation');

                                        // Close current modal
                                        if (reasonModal) {
                                            const instance = (window as any).bootstrap.Modal.getInstance(reasonModal);
                                            instance?.hide();
                                        }

                                        // Open next modal (with slight delay for smooth transition)
                                        setTimeout(() => {
                                            if (confirmModal) {
                                                new (window as any).bootstrap.Modal(confirmModal).show();
                                            }
                                        }, 300);
                                    }}>Continue to cancel</button>
                                </div>
                            </div>
                        </div>
                    </div>


                    {/* Confirm Cancellation? Modal */}
                    <div className="modal fade" id="ConfirmCancellation" tabIndex={-1} aria-labelledby="ConfirmCancellation" aria-hidden="true" data-bs-backdrop="static" data-bs-keyboard="false">
                        <div className="modal-dialog modal-dialog-centered">
                            <div className="modal-content secondary-bg p-4">
                                <button type="button" className="close_modal" data-bs-dismiss="modal" aria-label="Close"><i className="hgi hgi-stroke hgi-cancel-01" /></button>
                                <div className="modal-body px-0 pt-0 mt-2">
                                    <div className="modal_content_wrapper">
                                        <div className="modal_confirm_content vstack justify-content-center align-items-center gap-3 my-12">
                                            <span className="modal_big_icon" style={{ background: '#34A853' }}>
                                                <i className="hgi hgi-stroke hgi-rounded hgi-cancel-01 text-white" />
                                            </span>
                                            <div>
                                                <h2 className="text-center fw-semibold heading-clr mb-2">Confirm Cancellation?</h2>
                                                <p className="text-clr fs-14 mb-0 text-center">Your subscription will be canceled.</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <div className="modal-footer justify-content-center gap-2 border-0 m-0 p-0">
                                    <button type="button" className="bg_primary_outline_btn m-0 px-md-4 flex-grow-1" onClick={() => {
                                        const confirmModal = document.getElementById('ConfirmCancellation');
                                        const reasonModal = document.getElementById('mainReason');

                                        // Close current modal
                                        if (confirmModal) {
                                            const instance = (window as any).bootstrap.Modal.getInstance(confirmModal);
                                            instance?.hide();
                                        }

                                        // Re-open previous modal
                                        setTimeout(() => {
                                            if (reasonModal) {
                                                new (window as any).bootstrap.Modal(reasonModal).show();
                                            }
                                        }, 300);
                                    }}>Go back</button>
                                    <button type="button" className="primary-btn m-0 px-md-4 flex-grow-1" onClick={handleCancel}>Confirm cancellation</button>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Exit Survey Modal */}
                    <div className="modal fade" id="exitSurvey" tabIndex={-1} aria-labelledby="exitSurvey" aria-hidden="true" data-bs-backdrop="static" data-bs-keyboard="false">
                        <div className="modal-dialog modal-dialog-centered">
                            <div className="modal-content secondary-bg p-4">
                                <button type="button" className="close_modal" data-bs-dismiss="modal" aria-label="Close"><i className="hgi hgi-stroke hgi-cancel-01" /></button>
                                <div className="modal-body px-0 pt-0 mt-2">
                                    <div className="modal_content_wrapper">
                                        <div className="modal_confirm_content vstack justify-content-center align-items-center gap-3 my-12">
                                            <span className="modal_big_icon" style={{ background: '#F44336' }}>
                                                <i className="hgi hgi-stroke hgi-rounded hgi-cancel-01 text-white" />
                                            </span>
                                            <div>
                                                <h2 className="text-center fw-semibold heading-clr">Exit Survey</h2>
                                            </div>
                                        </div>
                                        <div className="form_field">
                                            <label htmlFor="description">What could we have done better?</label>
                                            <div className="input_field">
                                                <textarea className="form-control" rows={3} name="description" id="description" placeholder="Write here..." value={feedback}
                                                    onChange={(e) => setFeedback(e.target.value)} />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <div className="modal-footer justify-content-center gap-2 border-0 m-0 p-0">
                                    <button type="button" className="bg_primary_outline_btn m-0 px-md-4 flex-grow-1" onClick={handleNextModal}>Skip</button>
                                    <button type="button" className="primary-btn m-0 px-md-4 flex-grow-1" onClick={handleSubmitFeedback}>{surveyLoading ? <PulseLoader color="#ffffff" size={15} /> : 'Submit feedback'}</button>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Access Until Cancellation? Modal */}
                    <div className="modal fade" id="cancelUntil" tabIndex={-1} aria-labelledby="cancelUntil" aria-hidden="true" data-bs-backdrop="static" data-bs-keyboard="false">
                        <div className="modal-dialog modal-dialog-centered">
                            <div className="modal-content secondary-bg p-4">
                                <button type="button" className="close_modal" data-bs-dismiss="modal" aria-label="Close"><i className="hgi hgi-stroke hgi-cancel-01" /></button>
                                <div className="modal-body px-0 pt-0 mt-2">
                                    <div className="modal_content_wrapper">
                                        <div className="modal_confirm_content vstack justify-content-center align-items-center gap-3 my-12">
                                            <span className="modal_big_icon" style={{ background: '#34A853' }}>
                                                <i className="hgi hgi-stroke hgi-rounded hgi-cancel-01 text-white" />
                                            </span>
                                            <div>
                                                <h2 className="text-center fw-semibold heading-clr mb-2">Your subscription has been canceled.</h2>
                                                {/* <p className="text-clr fs-14 mb-0 text-center">You’ll have access until [date]</p> */}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <div className="modal-footer justify-content-center gap-2 border-0 m-0 p-0">
                                    {/* <button type="button" className="bg_primary_outline_btn m-0 px-md-4 flex-grow-1" onClick={handleGoToDashboard} >Go to dashboard</button> */}
                                    <button type="button" className="primary-btn m-0 px-md-4 flex-grow-1" data-bs-dismiss="modal">Reactivate anytime</button>
                                </div>
                                <div className="common-outer-card primary-lgt-bg mt-3">
                                    <div className="hstack justify-content-between gap-2 mb-0">
                                        <span className="common_icon_box bg-white">
                                            <i className="hgi hgi-stroke hgi-rounded hgi-discount text-primary fs-4" />
                                        </span>
                                        <div className="calc_div">
                                            <h3 className="fs-6 fw-medium heading-clr mb-0">Comeback Offer:</h3>
                                            <p className="text-clr fs-14 mb-0">Come back anytime and get 20% off your first month</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>


                </section>
    )
}