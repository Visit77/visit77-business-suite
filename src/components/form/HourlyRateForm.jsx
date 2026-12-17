import React, { useEffect } from "react";
import { Button, Form, InputNumber, Radio, Select } from "antd";
import { useNavigate } from "react-router-dom";
import {
  HOUR_RATE_SLOTS,
  LAST_HOUR_SLOT,
  TIME_OPTIONS,
  isEmptyRate,
} from "../../utils/hourlyRates";

const slotLabel = (hours) => `${hours} Hour${hours > 1 ? "s" : ""}`;

const HourlyRateForm = ({
  handleFinish,
  initialValues,
  loading = false,
  notes = [],
}) => {
  const [form] = Form.useForm();
  const navigate = useNavigate();

  useEffect(() => {
    if (initialValues) {
      form.setFieldsValue(initialValues);
    }
  }, [initialValues, form]);

  const watchedAvailable24 = Form.useWatch("available_24_hours", form);
  const available24 =
    watchedAvailable24 ?? initialValues?.available_24_hours ?? true;

  const positiveRateRule = (_, value) =>
    isEmptyRate(value) || Number(value) > 0
      ? Promise.resolve()
      : Promise.reject(new Error("Rate must be greater than 0"));

  // A filled slot forces every following slot up to 6 Hours to be filled
  // too, so there is never a gap (4 set -> 5 and 6 required as well).
  const requireFollowingSlot = (hours) => (_, value) => {
    if (isEmptyRate(value)) return Promise.resolve();

    const nextValue = form.getFieldValue(`hours_${hours + 1}`);
    if (isEmptyRate(nextValue)) {
      return Promise.reject(
        new Error(
          `${slotLabel(hours + 1)} is required when ${slotLabel(hours)} is set`,
        ),
      );
    }
    return Promise.resolve();
  };

  return (
    <Form
      form={form}
      layout="vertical"
      onFinish={handleFinish}
      requiredMark={false}
      initialValues={initialValues}
    >
      <Form.Item name="available_24_hours" className="mb-5">
        <Radio.Group className="flex flex-col gap-3">
          <Radio value={true}>Available 24 hours</Radio>
          <Radio value={false}>Available</Radio>
        </Radio.Group>
      </Form.Item>

      {available24 ? null : (
        <div className="grid grid-cols-2 gap-3 mb-6">
          <Form.Item
            label={<span className="text-neutral-600 text-sm">From</span>}
            name="start_time"
            dependencies={["available_24_hours"]}
            rules={[{ required: true, message: "Please select start time" }]}
            className="mb-0"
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
          <Form.Item
            label={<span className="text-neutral-600 text-sm">To</span>}
            name="end_time"
            dependencies={["available_24_hours"]}
            rules={[{ required: true, message: "Please select end time" }]}
            className="mb-0"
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
      )}

      <p className="text-neutral-800 font-semibold text-sm mb-3">Rate</p>
      <div className="space-y-3 mb-6">
        {HOUR_RATE_SLOTS.map((hours) => (
          <div
            key={hours}
            className="grid grid-cols-[92px_1fr] items-center gap-3"
          >
            <label
              htmlFor={`hours_${hours}`}
              className="text-neutral-700 text-sm font-medium"
            >
              {slotLabel(hours)} :
            </label>
            <Form.Item
              name={`hours_${hours}`}
              dependencies={
                hours < LAST_HOUR_SLOT ? [`hours_${hours + 1}`] : undefined
              }
              className="mb-0"
              rules={[
                ...(hours === LAST_HOUR_SLOT
                  ? [
                      {
                        required: true,
                        message: `Please enter ${slotLabel(hours)} rate`,
                      },
                    ]
                  : []),
                { validator: positiveRateRule },
                ...(hours < LAST_HOUR_SLOT
                  ? [{ validator: requireFollowingSlot(hours) }]
                  : []),
              ]}
            >
              <InputNumber
                id={`hours_${hours}`}
                min={0}
                controls={false}
                placeholder="Type ..."
                prefix="MMK"
                className="w-full! h-12! rounded-xl!"
              />
            </Form.Item>
          </div>
        ))}
      </div>

      {notes.length > 0 ? (
        <div className="space-y-1 mb-6">
          {notes.map((note) => (
            <p key={note} className="text-red-500 text-sm m-0">
              {note}
            </p>
          ))}
        </div>
      ) : null}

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
          Save
        </Button>
      </div>
    </Form>
  );
};

export default HourlyRateForm;
