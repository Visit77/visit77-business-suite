import { message, Tag } from "antd";
import * as _ from "lodash-es";
import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { selectBusinessId } from "../store/slices/businessSlice";
import {
  getPolicy,
  policySelector,
  updatePolicy,
} from "../store/slices/policySlice";
import { GeneralDescriptionCollapseForm } from "../components/form/GeneralDescriptionCollapseForm";

const GeneralDescription = () => {
  const businessId = useSelector(selectBusinessId);
  const dispatch = useDispatch();
  const [collapseOpenKey, setCollapseOpenKey] = useState(0);

  useEffect(() => {
    if (businessId) {
      dispatch(
        getPolicy({
          business_id: businessId,
          policy_type: "general_description",
        }),
      );
    }
  }, [businessId, dispatch]);

  const { data, isPending } = useSelector(policySelector);
  const currentPolicy = Array.isArray(data)
    ? (data.find((item) => item?.policy_type === "general_description") ??
      data[0])
    : data;

  const policyId =
    currentPolicy?.id ?? (Array.isArray(data) ? data[0]?.id : null);

  const description =
    currentPolicy?.description ?? currentPolicy?.config?.description ?? "";

  const formInitialValues = {
    description,
  };

  const handleSavePolicy = (values) => {
    if (!policyId) {
      message.error("Policy record not found.");
      return;
    }

    const updatedDescription = values.description ?? "";

    const saveData = {
      business_id: businessId,
      policy_type: currentPolicy?.policy_type ?? "general_description",
      title: currentPolicy?.title ?? "General Description",
      description: updatedDescription,
      config: {
        ...currentPolicy?.config,
        description: updatedDescription,
      },
      is_active: currentPolicy?.is_active ?? true,
      is_configured: true,
      is_general_condition: true,
    };

    dispatch(
      updatePolicy({
        id: policyId,
        data: saveData,
      }),
    ).then((res) => {
      if (_.endsWith(res.type, "fulfilled")) {
        message.success("General description updated successfully.");
        dispatch(
          getPolicy({
            business_id: businessId,
            policy_type: "general_description",
          }),
        );
        setCollapseOpenKey((prev) => prev + 1);
      } else {
        message.error("Failed to update general description.");
      }
    });
  };

  return (
    <div className="mx-auto p-4 sm:p-6">
      {/* Title & Status */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">
            General Description
          </h2>
          <p className="text-xs text-slate-500 font-medium mt-0.5">
            Manage general property notes and additional information for guests
          </p>
        </div>
        <Tag
          color={description ? "processing" : "default"}
          className="rounded-full! px-3! py-0.5! font-medium! m-0!"
        >
          {description ? "Configured" : "Empty"}
        </Tag>
      </div>

      {/* Current Description Summary */}
      <div className="mb-4 mt-4 rounded-xl bg-slate-50/90 border border-slate-200/80 p-4 space-y-2">
        <div className="text-xs font-semibold uppercase tracking-wide text-black">
          Current Description
        </div>
        <div className="text-sm font-semibold text-slate-800 whitespace-pre-line">
          {description ? description : "No general description."}
        </div>
      </div>

      {/* Collapsible Edit Form */}
      <GeneralDescriptionCollapseForm
        key={`${policyId ?? "general_description"}-${collapseOpenKey}`}
        initialValues={formInitialValues}
        submitting={isPending}
        onSave={handleSavePolicy}
        onCancel={() => {
          setCollapseOpenKey((prev) => prev + 1);
        }}
      />
    </div>
  );
};

export default GeneralDescription;
