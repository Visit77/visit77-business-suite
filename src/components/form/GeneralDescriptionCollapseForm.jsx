import { Collapse, Form, Input } from "antd";
import React, { useEffect, useState } from "react";

export const GeneralDescriptionCollapseForm = ({
  initialValues,
  onSave,
  onCancel,
  submitting = false,
  defaultOpen = false,
}) => {
  const [form] = Form.useForm();
  const [isOpen, setIsOpen] = useState(Boolean(defaultOpen));

  const descriptionValue = initialValues?.description ?? "";

  useEffect(() => {
    form.setFieldsValue({
      description: descriptionValue,
    });
  }, [form, descriptionValue]);

  const handleFinish = (values) => {
    onSave?.({
      description: values?.description ?? "",
    });
  };

  const handleCancel = (e) => {
    e?.stopPropagation();
    form.setFieldsValue({
      description: descriptionValue,
    });
    setIsOpen(false);
    onCancel?.();
  };

  return (
    <Collapse
      activeKey={isOpen ? ["general-description"] : []}
      onChange={(keys) => setIsOpen(Array.isArray(keys) && keys.length > 0)}
      expandIconPlacement="end"
      className="rounded-xl! font-medium! overflow-hidden border border-slate-200 bg-white [&_.ant-collapse-header]:bg-slate-50! [&_.ant-collapse-header]:px-4! [&_.ant-collapse-header]:py-3.5! [&_.ant-collapse-content-box]:p-4!"
      items={[
        {
          key: "general-description",
          label: (
            <div className="flex items-center justify-between pr-2">
              <span className="text-base font-bold text-slate-900">
                Edit General Description
              </span>
            </div>
          ),
          children: (
            <Form
              form={form}
              layout="vertical"
              initialValues={{
                description: descriptionValue,
              }}
              onFinish={handleFinish}
              requiredMark={false}
            >
              <Form.Item name="description" className="mb-6!">
                <Input.TextArea
                  rows={8}
                  placeholder="Type Here ..."
                  className="rounded-xl! border-slate-200! px-3.5! py-3! text-sm! text-slate-800! placeholder:text-slate-400! focus:border-blue-900!"
                />
              </Form.Item>

              <div className="grid grid-cols-2 gap-3 pt-1">
                <button
                  type="button"
                  onClick={handleCancel}
                  disabled={submitting}
                  className="w-full rounded-xl bg-neutral-200 hover:bg-neutral-300 disabled:opacity-60 py-3 px-4 text-sm font-semibold text-slate-900 transition-colors cursor-pointer"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full rounded-xl bg-blue-900 hover:bg-blue-950 disabled:bg-blue-400 py-3 px-4 text-sm font-semibold text-white transition-colors cursor-pointer"
                >
                  {submitting ? "Saving..." : "Save"}
                </button>
              </div>
            </Form>
          ),
        },
      ]}
    />
  );
};
