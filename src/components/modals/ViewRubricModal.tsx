"use client";
import { EditRubricAPI } from "@/src/redux/actions/essay-grading/EditRubricAction";
import { GetEssayGradingByIdApi } from "@/src/redux/actions/essay-grading/GetEssayGradingByIdAction";
import { editRubricAssignmentStateReset } from "@/src/redux/slices/essay-grading/EditRubricSlice";
import { AppDispatch, RootState } from "@/src/redux/store";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { PulseLoader } from "react-spinners";
import { toast } from "react-toastify";

interface ScoreLevel {
    points: number;
    description: string;
}

interface Criterion {
    id: string;
    max_points: string;
    criterion: string;
    description: string;
    score_levels: ScoreLevel[];
}

interface RubricProps {
    rubricData: {
        rubric_criteria: Criterion[];
    };
    assignmentId: string; // 👈 add this,
    attemptId: string
}

export default function AssignmentRubricModal({
    rubricData,
    assignmentId,
    attemptId
}: RubricProps) {
    if (!rubricData) return null;

    const dispatch = useDispatch<AppDispatch>();
    const [savingIndex, setSavingIndex] = useState<number | null>(null);
    const [criteriaData, setCriteriaData] = useState<Criterion[]>([]);
    const [originalCriteria, setOriginalCriteria] = useState<Criterion[]>([]);
    const [editingIndex, setEditingIndex] = useState<number | null>(null);
    const { response, loading, error } = useSelector((state: RootState) => state.editRubric)

    useEffect(() => {
        if (rubricData?.rubric_criteria) {
            const cloned = structuredClone(rubricData.rubric_criteria);
            setCriteriaData(cloned);
            setOriginalCriteria(cloned);
        }
    }, [rubricData]);

    const resetModal = () => {
        setCriteriaData(structuredClone(originalCriteria));
        setEditingIndex(null);
    };

    const handleScoreLevelChange = (
        criteriaIndex: number,
        ruleIndex: number,
        field: "points" | "description",
        value: string
    ) => {
        setCriteriaData(prev =>
            prev.map((criterion, cIdx) =>
                cIdx === criteriaIndex
                    ? {
                        ...criterion,
                        score_levels: criterion.score_levels.map((rule, rIdx) => {
                            if (rIdx !== ruleIndex) return rule;

                            // if (field === "points") {
                            //     const numericValue = Math.max(0, Number(value));
                            //     return { ...rule, points: numericValue.toString() };
                            // }

                            if (field === "points") {
                                const numericValue = Math.max(0, Number(value));
                                return { ...rule, points: numericValue };   // ✅ store as number
                            }

                            return { ...rule, description: value };
                        }),
                    }
                    : criterion
            )
        );
    };

    const handleRemoveBreakdown = (criteriaIndex: number, ruleIndex: number) => {
        setCriteriaData(prev =>
            prev.map((criterion, cIdx) =>
                cIdx === criteriaIndex
                    ? {
                        ...criterion,
                        score_levels: criterion.score_levels.filter(
                            (_, i) => i !== ruleIndex
                        ),
                    }
                    : criterion
            )
        );
    };

    const handleAddBreakdown = (criteriaIndex: number) => {
        setCriteriaData(prev =>
            prev.map((criterion, cIdx) =>
                cIdx === criteriaIndex
                    ? {
                        ...criterion,
                        score_levels: [
                            ...criterion.score_levels,
                            { points: 0, description: "" },
                        ],
                    }
                    : criterion
            )
        );
    };

    const handleSave = (index: number) => {
        const updated = criteriaData[index];
        const original = originalCriteria[index];

        const hasInvalid = updated.score_levels.some(
            rule =>
                Number(rule.points) < 0 ||
                rule.description.trim() === ""
        );

        if (hasInvalid) {
            toast.error("Points cannot be negative and description cannot be empty.");
            return;
        }

        console.log(updated, "updated")
        const isChanged =
            JSON.stringify(updated) !== JSON.stringify(original);

        if (!isChanged) {
            toast.info("No changes detected.");
            return;
        }

        // 👇 mark which one is being saved
        setSavingIndex(index);
        dispatch(EditRubricAPI(assignmentId, attemptId, updated?.id, updated));

        // setOriginalCriteria(prev =>
        //     prev.map((item, i) =>
        //         i === index ? structuredClone(updated) : item
        //     )
        // );
    };

    useEffect(() => {
        if (response && savingIndex !== null) {

            toast.success("Rubric updated successfully");

            // ✅ Now update original data
            setOriginalCriteria(prev =>
                prev.map((item, i) =>
                    i === savingIndex
                        ? structuredClone(criteriaData[savingIndex])
                        : item
                )
            );

            setEditingIndex(null);
            setSavingIndex(null);
            dispatch(editRubricAssignmentStateReset())
            dispatch(GetEssayGradingByIdApi(assignmentId));
        }
    }, [response]);
    useEffect(() => {
        if (error) {
            toast.error(error?.data || "Failed to update rubric");

            setCriteriaData(structuredClone(originalCriteria));
            setEditingIndex(null);
            dispatch(editRubricAssignmentStateReset())
            setSavingIndex(null);
        }
    }, [error]);
    return (
        <div
            className="modal fade"
            id="assignmentRubric"
            tabIndex={-1}
            aria-labelledby="assignmentRubricLabel"
            aria-hidden="true"
            data-bs-keyboard="false"
        >
            <div className="modal-dialog modal-dialog-centered modal-696">
                <div className="modal-content secondary-bg p-4">
                    <button
                        type="button"
                        className="close_modal"
                        data-bs-dismiss="modal"
                        aria-label="Close"
                        onClick={resetModal}
                    >
                        <i className="hgi hgi-stroke hgi-cancel-01" />
                    </button>

                    <div className="modal-header p-0 border-0">
                        <h2
                            className="modal-title w-100 text-center fs-5 fw-semibold heading-clr"
                            id="assignmentRubricLabel"
                        >
                            Assignment Rubric
                        </h2>
                    </div>

                    <div className="modal-body px-0 pb-0">
                        <div className="modal_content_wrapper">
                            {criteriaData.length > 0 ? (
                                criteriaData.map((criteria, cIdx) => (
                                    <div
                                        className="assignment_rubric_wrapper mb-4"
                                        key={cIdx}
                                    >
                                        {/* MAX POINTS */}
                                        <div className="max_point_blk hstack justify-content-end gap-2 mb-1">
                                            <h3 className="fs-6 fw-medium heading-clr mb-0">
                                                Max Points:
                                            </h3>

                                            <span className="max_points_value fs-6 fw-medium heading-clr mb-0">
                                                {criteria.max_points}
                                            </span>

                                            {editingIndex !== cIdx ? (
                                                <button
                                                    className="edit_rubric for_btn_icon bg_primary_outline_btn py-1 px-2"
                                                    onClick={() =>
                                                        setEditingIndex(cIdx)
                                                    }
                                                >
                                                    <i className="hgi hgi-stroke hgi-pencil-edit-01" /> Edit
                                                </button>
                                            ) : null}
                                        </div>

                                        <h3 className="fs-6 fw-medium heading-clr mb-1">
                                            {criteria.criterion}
                                        </h3>

                                        <p className="fs-14 fw-medium text-clr mb-3">
                                            {criteria.description}
                                        </p>

                                        <div className="point_rule_wrapper">
                                            {criteria.score_levels.map((rule, rIdx) => (
                                                <div
                                                    className="point_rule_list mb-2"
                                                    key={rIdx}
                                                >
                                                    {editingIndex !== cIdx ? (
                                                        <p className="fs-14 fw-medium text-clr mb-0">
                                                            <span className="heading-clr">
                                                                {rule.points} points:-
                                                            </span>{" "}
                                                            {rule.description}
                                                        </p>
                                                    ) : (
                                                        <div className="point_rule_fields hstack gap-2">
                                                            <input
                                                                type="number"
                                                                min={0}
                                                                className="form-control text-center"
                                                                style={{ width: "60px" }}
                                                                value={rule.points ?? 0}
                                                                onChange={(e) =>
                                                                    handleScoreLevelChange(
                                                                        cIdx,
                                                                        rIdx,
                                                                        "points",
                                                                        e.target.value
                                                                    )
                                                                }
                                                            />

                                                            <input
                                                                type="text"
                                                                className="form-control"
                                                                value={rule.description}
                                                                onChange={(e) =>
                                                                    handleScoreLevelChange(
                                                                        cIdx,
                                                                        rIdx,
                                                                        "description",
                                                                        e.target.value
                                                                    )
                                                                }
                                                            />

                                                            <button
                                                                type="button"
                                                                className="border-0 bg-transparent text-danger"
                                                                onClick={() =>
                                                                    handleRemoveBreakdown(
                                                                        cIdx,
                                                                        rIdx
                                                                    )
                                                                }
                                                            >
                                                                <i className="hgi hgi-stroke hgi-cancel-01 fs-5" />
                                                            </button>
                                                        </div>
                                                    )}
                                                </div>
                                            ))}

                                            {editingIndex === cIdx && (
                                                <div className="mt-2">
                                                    <button
                                                        type="button"
                                                        className="primary-text-tsp-btn gap-1 fs-14 fw-medium"
                                                        onClick={() =>
                                                            handleAddBreakdown(cIdx)
                                                        }
                                                    >
                                                        <i className="hgi hgi-stroke hgi-plus-sign fs-5" />
                                                        Add Point Breakdown
                                                    </button>
                                                </div>
                                            )}
                                        </div>

                                        {editingIndex === cIdx && (
                                            <div className="modal-footer justify-content-center gap-2 border-0">
                                                <button
                                                    className="bg_primary_outline_btn"
                                                    onClick={() => {
                                                        setCriteriaData(prev =>
                                                            prev.map((item, i) =>
                                                                i === cIdx
                                                                    ? structuredClone(
                                                                        originalCriteria[cIdx]
                                                                    )
                                                                    : item
                                                            )
                                                        );
                                                        setEditingIndex(null);
                                                    }}
                                                >
                                                    Cancel
                                                </button>

                                                <button
                                                    className="primary-btn"
                                                    onClick={() =>
                                                        handleSave(cIdx)
                                                    }
                                                >
                                                    {loading ? <PulseLoader color="#ffffff" size={15} /> : 'Save Changes'}
                                                </button>
                                            </div>
                                        )}

                                        {cIdx < criteriaData.length - 1 && (
                                            <hr className="my-4 opacity-25" />
                                        )}
                                    </div>
                                ))
                            ) : (
                                <p className="text-center">No data</p>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}