"use client"

export default function PatientSimulatorSkeleton() {
    return (
        <div className="col animate-pulse">
            <div className="gen_patient_card common-outer-card d-block p-3 m-0">
                {/* Header: Name and Age/Gender */}
                <div className="gen_patient_header hstack align-items-start gap-2 mb-12">
                    <div className="gen_patient_info w-75">
                        <div className="bg-light mb-2" style={{ height: '20px', width: '60%', borderRadius: '4px' }}></div>
                        <div className="bg-light" style={{ height: '14px', width: '40%', borderRadius: '4px' }}></div>
                    </div>
                    {/* Level Badge */}
                    <div className="ms-auto">
                        <div className="bg-light" style={{ height: '24px', width: '60px', borderRadius: '4px' }}></div>
                    </div>
                </div>

                {/* Case Summary Placeholder */}
                <div className="mb-3">
                    <div className="bg-light mb-2" style={{ height: '12px', width: '100%', borderRadius: '4px' }}></div>
                    <div className="bg-light" style={{ height: '12px', width: '85%', borderRadius: '4px' }}></div>
                </div>

                {/* Vital Signs Placeholder */}
                <div className="patient_health_measurement hstack flex-wrap gap-3 mt-10">
                    <div className="bg-light" style={{ height: '12px', width: '50px', borderRadius: '4px' }}></div>
                    <div className="bg-light" style={{ height: '12px', width: '50px', borderRadius: '4px' }}></div>
                    <div className="bg-light" style={{ height: '12px', width: '50px', borderRadius: '4px' }}></div>
                </div>

                {/* Symptoms Badge Placeholder */}
                <div className="hstack gap-2 mt-10">
                    <div className="bg-light" style={{ height: '20px', width: '70px', borderRadius: '12px' }}></div>
                    <div className="bg-light" style={{ height: '20px', width: '70px', borderRadius: '12px' }}></div>
                </div>

                {/* Footer Placeholder */}
                <div className="hstack justify-content-between mt-3">
                    <div className="bg-light" style={{ height: '14px', width: '80px', borderRadius: '4px' }}></div>
                    <div className="bg-light" style={{ height: '14px', width: '100px', borderRadius: '4px' }}></div>
                </div>
            </div>
        </div>
    );
}