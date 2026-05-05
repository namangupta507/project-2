"use client"

export default function MaterialCard({ item }: { item: any }) {

    const getStatusIcon = () => {
        if (item.status === "processing")
            return "hgi-progress-02 text-warning";

        if (item.status === "completed")
            return "hgi-checkmark-circle-03 text-success";

        if (item.status === "failed")
            return "hgi-cancel-circle text-danger";
    };

    return (
        <div className="common_lgt_primary_card material_card justify-content-start flex-row mw-100 p-3">

            <span className="common_icon_box bg-white">
                <i className="hgi hgi-stroke hgi-user-group-03 text-primary fs-4" />
            </span>

            <div className="calc_div_3">
                <h3 className="fs-6 fw-medium heading-clr mb-0 text-truncate">
                    {item.fileName}
                </h3>

                <p className="fs-14 text-clr mb-0">
                    {item.status === "processing"
                        ? `Uploading... ${item.progress}%`
                        : item.status === "completed"
                            ? "Completed"
                            : "Upload Failed"}
                </p>
            </div>

            <div className="hstack justify-content-end gap-3 ms-auto">
                <i className={`hgi hgi-stroke ${getStatusIcon()} fs-4`} />
            </div>
        </div>
    );
};