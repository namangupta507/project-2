"use client"

export default function AssignmentSkeleton() {
    // Add the return keyword here!
    return (
        <div className="common-outer-card animate-pulse">
            <div className="common_lgt_primary_card material_card flex-row mw-100 p-3 mb-3" style={{ opacity: 0.6 }}>
                <div className="common_icon_box bg-light" style={{ width: '40px', height: '40px', borderRadius: '8px' }}></div>
                <div className="ms-3 w-50">
                    <div className="bg-light mb-2" style={{ height: '15px', width: '70%', borderRadius: '4px' }}></div>
                    <div className="bg-light" style={{ height: '12px', width: '40%', borderRadius: '4px' }}></div>
                </div>
                <div className="ms-auto bg-light" style={{ height: '35px', width: '100px', borderRadius: '4px' }}></div>
            </div>
        </div>
    );
}