"use client"

export default function AudioRecapSkeleton() {
    return (
        <div className="col animate-pulse">
            <div className="common-outer-card d-block h-100 p-10">
                <div className="library_content_card vstack justify-content-between gap-2">
                    <div>
                        {/* Mimics the Folder/Recap Image Box */}
                        <div className="library_img_blg common-inner-card hstack justify-content-center position-relative bg-light border-0"
                            style={{ height: '140px' }}>
                            {/* Large icon placeholder */}
                            <div className="bg-white opacity-25 rounded-circle" style={{ width: '60px', height: '60px' }}></div>
                        </div>

                        {/* Mimics the Title & Option Dots row */}
                        <div className="hstack justify-content-between py-2">
                            {/* Title line */}
                            <div className="bg-light" style={{ height: '18px', width: '65%', borderRadius: '4px' }}></div>
                            {/* Option dots circle */}
                            <div className="bg-light" style={{ height: '24px', width: '24px', borderRadius: '50%' }}></div>
                        </div>

                        {/* Mimics the Description/Date line (only for recaps) */}
                        <div className="bg-light mt-1" style={{ height: '12px', width: '40%', borderRadius: '4px', opacity: 0.7 }}></div>
                    </div>
                </div>
            </div>
        </div>
    );
}