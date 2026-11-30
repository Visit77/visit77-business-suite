import React, { useEffect } from "react";
import { Form, Modal, InputNumber, DatePicker, Button, Divider } from "antd";
import dayjs from "dayjs";

const hasValue = (val) => val !== null && val !== undefined && val !== "";

const UpcomingRateModal = ({
  opened,
  onClose,
  initialData = null,
  onSubmit,
  isLoading = false,
}) => {
  const [form] = Form.useForm();

  const isEditMode = Boolean(initialData?.upcoming_id ?? initialData?.rate_id);

  const startDate = Form.useWatch("start_date", form);
  const localBasePrice = Form.useWatch("local_base_price", form);
  const localUsdPrice = Form.useWatch("local_usd_price", form);
  const foreignBasePrice = Form.useWatch("foreign_base_price", form);
  const foreignUsdPrice = Form.useWatch("foreign_usd_price", form);

  const hasStartDate = Boolean(startDate);
  const hasAnyPrice =
    hasValue(localBasePrice) ||
    hasValue(localUsdPrice) ||
    hasValue(foreignBasePrice) ||
    hasValue(foreignUsdPrice);

  const isFormReady = hasStartDate && hasAnyPrice;

  useEffect(() => {
    if (!opened) return;

    if (initialData) {
      form.setFieldsValue({
        start_date: initialData?.start_date
          ? dayjs(initialData.start_date)
          : null,
        local_base_price: hasValue(initialData?.local_base_price)
          ? Number(initialData.local_base_price)
          : null,
        local_usd_price: hasValue(initialData?.local_usd_price)
          ? Number(initialData.local_usd_price)
          : null,
        foreign_base_price: hasValue(initialData?.foreign_base_price)
          ? Number(initialData.foreign_base_price)
          : null,
        foreign_usd_price: hasValue(initialData?.foreign_usd_price)
          ? Number(initialData.foreign_usd_price)
          : null,
      });
    } else {
      form.resetFields();
    }
  }, [opened, initialData, form]);

  const handleClose = () => {
    if (isLoading) return;
    form.resetFields();
    onClose?.();
  };

  const handleFinish = (values) => {
    const roomTypeId = initialData?.room_type_id ?? initialData?.id ?? null;
    const rateId = initialData?.upcoming_id ?? initialData?.rate_id ?? null;

    const payload = {
      ...(roomTypeId ? { id: roomTypeId, room_type_id: roomTypeId } : {}),
      ...(rateId ? { upcoming_id: rateId, rate_id: rateId } : {}),
      start_date: values.start_date
        ? dayjs(values.start_date).format("YYYY-MM-DD")
        : null,
      local_base_price: hasValue(values.local_base_price)
        ? String(values.local_base_price)
        : null,
      local_usd_price: hasValue(values.local_usd_price)
        ? String(values.local_usd_price)
        : null,
      foreign_base_price: hasValue(values.foreign_base_price)
        ? String(values.foreign_base_price)
        : null,
      foreign_usd_price: hasValue(values.foreign_usd_price)
        ? String(values.foreign_usd_price)
        : null,
    };

    onSubmit?.(payload, isEditMode ? "update" : "create");
  };

  const renderNumberInput = (placeholder = "Type ...") => (
    <InputNumber
      placeholder={placeholder}
      controls={false}
      min={0}
      formatter={(value) =>
        hasValue(value) ? `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ",") : ""
      }
      parser={(value) => (value ? value.replace(/\$\s?|(,*)/g, "") : "")}
      className="w-full! h-11 flex items-center rounded-xl border-slate-300 text-base hover:border-slate-500 focus-within:border-blue-600"
    />
  );

  return (
    <Modal
      open={opened}
      onCancel={handleClose}
      title={
        <span className="text-lg font-bold text-slate-800">
          {isEditMode ? "Edit Upcoming Rate" : "Add Upcoming Rate"}
        </span>
      }
      centered
      width={460}
      maskClosable={!isLoading}
      keyboard={!isLoading}
      footer={null}
    >
      <Form
        form={form}
        layout="vertical"
        onFinish={handleFinish}
        className="pt-2 space-y-4"
      >
        {/* Start Date Card */}
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-sm font-semibold text-slate-800 mb-3">
            Start Date <span className="text-rose-500">*</span>
          </p>
          <Form.Item
            name="start_date"
            className="mb-0!"
            rules={[{ required: true, message: "Please select start date" }]}
          >
            <DatePicker
              placeholder="Select Start Date"
              format="YYYY-MM-DD"
              className="w-full! h-12 rounded-xl border-slate-300 hover:border-slate-500 focus-within:border-blue-600"
            />
          </Form.Item>
        </div>

        {/* Price Card */}
        <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-4">
          {/* For Local */}
          <div>
            <p className="text-sm font-semibold text-slate-800 mb-3">
              For Local
            </p>
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-3">
                <div className="w-16 h-11 flex items-center justify-center rounded-xl border border-slate-300 text-sm font-semibold text-blue-600 bg-white shrink-0">
                  MMK
                </div>
                <Form.Item name="local_base_price" className="flex-1 mb-0!">
                  {renderNumberInput("Type ...")}
                </Form.Item>
              </div>

              <div className="flex items-center justify-between gap-3">
                <div className="w-16 h-11 flex items-center justify-center rounded-xl border border-slate-300 text-sm font-semibold text-blue-600 bg-white shrink-0">
                  USD
                </div>
                <Form.Item name="local_usd_price" className="flex-1 mb-0!">
                  {renderNumberInput("Type ...")}
                </Form.Item>
              </div>
            </div>
          </div>

          <Divider className="my-3 border-slate-200" />

          {/* For Foreigner */}
          <div>
            <p className="text-sm font-semibold text-slate-800 mb-3">
              For Foreigner
            </p>
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-3">
                <div className="w-16 h-11 flex items-center justify-center rounded-xl border border-slate-300 text-sm font-semibold text-blue-600 bg-white shrink-0">
                  MMK
                </div>
                <Form.Item name="foreign_base_price" className="flex-1 mb-0!">
                  {renderNumberInput("Type ...")}
                </Form.Item>
              </div>

              <div className="flex items-center justify-between gap-3">
                <div className="w-16 h-11 flex items-center justify-center rounded-xl border border-slate-300 text-sm font-semibold text-blue-600 bg-white shrink-0">
                  USD
                </div>
                <Form.Item name="foreign_usd_price" className="flex-1 mb-0!">
                  {renderNumberInput("Type ...")}
                </Form.Item>
              </div>
            </div>
          </div>
        </div>

        {/* Confirm Button */}
        <div className="pt-1">
          <Button
            type="primary"
            htmlType="submit"
            loading={isLoading}
            disabled={!isFormReady}
            className={`w-full! h-12 rounded-xl border-none font-semibold text-base ${
              isFormReady
                ? "bg-indigo-600! hover:bg-indigo-700! text-white!"
                : "bg-slate-300! text-white! cursor-not-allowed"
            }`}
          >
            Confirm
          </Button>
        </div>
      </Form>
    </Modal>
  );
};

export default UpcomingRateModal;
