import React, { useEffect } from "react";
import { Form, Input, InputNumber, Switch, Button, Select } from "antd";
import { useNavigate } from "react-router-dom";

const HourlyPackageForm = ({
  handleFinish,
  initialValues,
  isEdit = false,
  loading = false,
}) => {
  const [form] = Form.useForm();
  const navigate = useNavigate();

  useEffect(() => {
    if (initialValues) {
      form.setFieldsValue({
        name: initialValues.name || "",
        currency: initialValues.currency || "MMK",
        cleaning_minutes: initialValues.cleaning_minutes ?? 0,
        is_active: initialValues.is_active ?? true,
      });
    }
  }, [initialValues, form]);

  return (
    <div className="font-sans">
      <Form
        form={form}
        layout="vertical"
        onFinish={handleFinish}
        requiredMark={false}
        initialValues={{
          currency: "MMK",
          cleaning_minutes: 0,
          is_active: true,
        }}
      >
        <Form.Item
          label={
            <span className="text-neutral-800 font-semibold text-sm">
              Package Name <span className="text-red-500">*</span>
            </span>
          }
          name="name"
          rules={[{ required: true, message: "Please enter package name" }]}
          className="mb-5"
        >
          <Input
            placeholder="e.g. Time-Slot Package A"
            className="h-12 bg-[#f4f6fb] border-gray-300 hover:border-indigo-400 focus:border-indigo-500 rounded-xl text-neutral-700 placeholder:text-gray-400 font-medium"
          />
        </Form.Item>

        <Form.Item
          label={
            <span className="text-neutral-800 font-semibold text-sm">
              Currency <span className="text-red-500">*</span>
            </span>
          }
          name="currency"
          rules={[{ required: true, message: "Please select currency" }]}
          className="mb-5"
        >
          <Select
            size="large"
            className="h-12"
            options={[
              { value: "MMK", label: "MMK" },
              { value: "USD", label: "USD" },
            ]}
          />
        </Form.Item>

        <Form.Item
          label={
            <span className="text-neutral-800 font-semibold text-sm">
              Cleaning Minutes
            </span>
          }
          name="cleaning_minutes"
          className="mb-5"
        >
          <InputNumber
            min={0}
            className="w-full! h-12! rounded-xl!"
            placeholder="0"
          />
        </Form.Item>

        <Form.Item
          label={
            <span className="text-neutral-800 font-semibold text-sm">
              Active
            </span>
          }
          name="is_active"
          valuePropName="checked"
          className="mb-8"
        >
          <Switch />
        </Form.Item>

        <div className="grid grid-cols-2 gap-3 pt-2 pb-4">
          <Button
            type="default"
            onClick={() => {
              form.resetFields();
              navigate(-1);
            }}
            className="h-12 bg-[#eeeff4] border-none hover:bg-gray-200 text-neutral-800 font-semibold rounded-xl text-sm"
          >
            Cancel
          </Button>
          <Button
            type="primary"
            htmlType="submit"
            loading={loading}
            className="h-12 bg-[#4338ca] hover:bg-[#3730a3] border-none text-white font-semibold rounded-xl text-sm shadow-md shadow-indigo-200"
          >
            {isEdit ? "Update" : "Save"}
          </Button>
        </div>
      </Form>
    </div>
  );
};

export default HourlyPackageForm;
