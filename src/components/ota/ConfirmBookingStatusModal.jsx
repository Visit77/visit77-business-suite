import React, { useEffect, useState } from "react";
import { Checkbox, Modal } from "antd";

export const ConfirmBookingStatusModal = ({
  statusOption,
  onClose,
  onConfirm,
  defaultSetRoomAvailable = true,
}) => {
  const [setRoomAvailable, setSetRoomAvailable] = useState(
    defaultSetRoomAvailable,
  );

  useEffect(() => {
    if (statusOption) {
      setSetRoomAvailable(defaultSetRoomAvailable);
    }
  }, [statusOption, defaultSetRoomAvailable]);

  const handleCancel = (e) => {
    e?.stopPropagation();
    onClose?.(e);
  };

  const handleConfirmClick = (e) => {
    e?.stopPropagation();
    if (!statusOption) return;
    onConfirm?.({
      statusOption,
      setRoomBackToAvailable: setRoomAvailable,
    });
  };

  return (
    <div onClick={(e) => e.stopPropagation()}>
      <Modal
        open={Boolean(statusOption)}
        onCancel={handleCancel}
        footer={null}
        centered
        closable={false}
        width={420}
        classNames={{
          content: "!bg-[#f3eef6] !rounded-3xl !p-6 !shadow-xl",
        }}
      >
        <div className="space-y-4">
          <h3 className="text-xl font-bold text-slate-900">Confirm Status</h3>

          <p className="text-base text-slate-800">
            The room will be marked as{" "}
            <span className="font-medium">{statusOption?.label}</span>.
          </p>

          <div className="pt-1">
            <Checkbox
              checked={setRoomAvailable}
              onChange={(e) => setSetRoomAvailable(e.target.checked)}
              className="text-base text-slate-800 [&_.ant-checkbox-inner]:w-5! [&_.ant-checkbox-inner]:h-5! [&_.ant-checkbox-checked_.ant-checkbox-inner]:bg-[#16a34a]! [&_.ant-checkbox-checked_.ant-checkbox-inner]:border-[#16a34a]!"
            >
              <span className="ml-2 text-base text-slate-800">
                Set the room back to available.
              </span>
            </Checkbox>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-4">
            <button
              type="button"
              onClick={handleCancel}
              className="py-3 px-4 rounded-xl bg-[#e7e0ec] hover:bg-[#ddd4e4] text-slate-900 font-semibold text-base transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleConfirmClick}
              className="py-3 px-4 rounded-xl bg-[#f04438] hover:bg-[#d92d20] text-white font-semibold text-base shadow-sm transition-colors cursor-pointer"
            >
              Confirm
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};