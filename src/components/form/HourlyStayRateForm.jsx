import React, { useEffect } from "react";
import { Button, Form, InputNumber, Radio, Select } from "antd";
import { useNavigate } from "react-router-dom";
import { TIME_OPTIONS } from "../../utils/hourlyRates";

const HourlyStayRateForm = ({
  handleFinish,
  initialValues,
  loading = false,
  showBreakfast = false,
  notes = [],
}) => {
  const [form] = Form.useForm();
  const navigate = useNavigate();
  useEffect(() => {
    if (initialValues) {
      form.setFieldsValue(initialValues);
    }
  }, [initialValues, form]);

  return (
    <Form
      form={form}
      layout="vertical"
      onFinish={handleFinish}
      requiredMark={false}
      initialValues={initialValues}
    >
      <p className="text-neutral-800 font-semibold text-sm mb-2">Time-Slot</p>
      <div className="grid grid-cols-[1fr_auto_1fr] items-end gap-3 mb-1">
        <Form.Item
          label={<span className="text-neutral-600 text-sm">From</span>}
          name="start_time"
          rules={[{ required: true, message: "Please select start time" }]}
          className="mb-5"
        >
          <Select
            size="large"
            options={TIME_OPTIONS}
            placeholder="Start"
            showSearch
            optionFilterProp="label"
            className="w-full"
          />
        </Form.Item>
        <span className="text-neutral-500 pb-7">to</span>
        <Form.Item
          label={<span className="text-neutral-600 text-sm">To</span>}
          name="end_time"
          rules={[{ required: true, message: "Please select end time" }]}
          className="mb-5"
        >
          <Select
            size="large"
            options={TIME_OPTIONS}
            placeholder="End"
            showSearch
            optionFilterProp="label"
            className="w-full"
          />
        </Form.Item>
      </div>

      <Form.Item
        label={
          <span className="text-neutral-800 font-semibold text-sm">Rate</span>
        }
        name="price"
        rules={[{ required: true, message: "Please enter rate" }]}
        className="mb-5"
      >
        <InputNumber
          min={0}
          className="w-full! h-12! rounded-xl!"
          placeholder="0"
          addonBefore="MMK"
          controls={false}
        />
      </Form.Item>

      {showBreakfast ? (
        <Form.Item
          name="breakfast_included"
          rules={[
            {
              validator: (_, value) =>
                value === "yes" || value === "no"
                  ? Promise.resolve()
                  : Promise.reject(
                      new Error("Please choose a breakfast option"),
                    ),
            },
          ]}
          className="mb-4"
        >
          <Radio.Group className="flex flex-col gap-3">
            <Radio value="no">No Breakfast</Radio>
            <Radio value="yes">Breakfast Included</Radio>
          </Radio.Group>
        </Form.Item>
      ) : null}

      {notes.length > 0 ? (
        <div className="space-y-1 mb-8">
          {notes.map((note) => (
            <p key={note} className="text-red-500 text-sm m-0">
              {note}
            </p>
          ))}
        </div>
      ) : (
        <div className="mb-8" />
      )}

      <div className="flex justify-center pt-4">
        <Button
          type="primary"
          htmlType="submit"
          loading={loading}
          className="h-12 min-w-40 bg-[#4338ca] hover:bg-[#3730a3] border-none text-white font-semibold rounded-xl text-sm shadow-md shadow-indigo-200"
        >
          Save
        </Button>
      </div>
      <div className="flex justify-center mt-3">
        <Button
          type="link"
          onClick={() => navigate(-1)}
          className="text-neutral-500"
        >
          Cancel
        </Button>
      </div>
    </Form>
  );
};

export default HourlyStayRateForm;
