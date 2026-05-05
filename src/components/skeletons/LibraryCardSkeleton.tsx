"use client"

export const LibraryCardSkeleton = () => {
    return (
        <div className="col animate-pulse">
            <div className="common-outer-card h-100 p-10" style={{ opacity: 0.7 }}>
                <div className="library_content_card h-100 vstack justify-content-between gap-2">
                    <div>
                        {/* Image Placeholder */}
                        <div className="library_img_blg bg-light mb-3" style={{ height: '140px', borderRadius: '8px' }}></div>

                        {/* Title & Dots Placeholder */}
                        <div className="hstack justify-content-between mb-2">
                            <div className="bg-light" style={{ height: '20px', width: '60%', borderRadius: '4px' }}></div>
                            <div className="bg-light" style={{ height: '20px', width: '20px', borderRadius: '50%' }}></div>
                        </div>

                        {/* Description Placeholder */}
                        <div className="bg-light mb-1" style={{ height: '14px', width: '90%', borderRadius: '4px' }}></div>
                        <div className="bg-light mb-3" style={{ height: '14px', width: '40%', borderRadius: '4px' }}></div>

                        {/* List Items Placeholder */}
                        <div className="vstack gap-2">
                            <div className="hstack gap-2">
                                <div className="bg-light" style={{ height: '16px', width: '16px', borderRadius: '4px' }}></div>
                                <div className="bg-light" style={{ height: '14px', width: '50%', borderRadius: '4px' }}></div>
                            </div>
                            <div className="hstack gap-2">
                                <div className="bg-light" style={{ height: '16px', width: '16px', borderRadius: '4px' }}></div>
                                <div className="bg-light" style={{ height: '14px', width: '70%', borderRadius: '4px' }}></div>
                            </div>
                        </div>
                    </div>

                    {/* Button Placeholder */}
                    <div className="bg-light mt-3" style={{ height: '40px', width: '100%', borderRadius: '8px' }}></div>
                </div>
            </div>
        </div>
    );
};