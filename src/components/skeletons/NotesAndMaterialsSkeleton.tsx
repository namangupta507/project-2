"use client"

export default function NoteMaterialSkeleton() {
    return (
        <div className="col animate-pulse">
            <div className="common-outer-card grid_card position-relative d-flex align-items-center">
                {/* Mimics common_icon_box */}
                <div className="common_icon_box bg-light rounded-50" style={{ width: '45px', height: '45px', flexShrink: 0 }}></div>

                {/* Mimics the text area */}
                <div className="ms-3 w-100">
                    <div className="bg-light" style={{ height: '16px', width: '70%', borderRadius: '4px' }}></div>
                </div>
            </div>
        </div>
    );
}