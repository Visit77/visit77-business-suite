import React from "react";
import { Modal } from "antd";

export default function OTANotificationConfirmModal({
  open,
  onClose,
  onConfirm,
  loading = false,
  title = "Confirm Action",
  description = "",
  confirmText = "Confirm",
  confirmType = "primary",
}) {
  const isDanger = confirmType === "danger";

  return (
    <Modal
      open={open}
      onCancel={onClose}
      footer={null}
      centered
      closable={!loading}
      maskClosable={!loading}
      width={400}
    >
      <div className="space-y-4 pt-1">
        <h3 className="text-base sm:text-lg font-bold text-neutral-800">
          {title}
        </h3>

        {description && (
          <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed">
            {description}
          </p>
        )}

        <div className="flex items-center justify-end gap-2.5 pt-2">
          <button
            type="button"
            disabled={loading}
            onClick={onClose}
            className="px-4 py-2 text-xs sm:text-sm font-semibold text-neutral-700 bg-neutral-100 hover:bg-neutral-200 disabled:opacity-50 rounded-xl transition-colors cursor-pointer"
          >
            Cancel
          </button>

          <button
            type="button"
            disabled={loading}
            onClick={onConfirm}
            className={`px-4 py-2 text-xs sm:text-sm font-semibold text-white disabled:opacity-50 rounded-xl transition-colors cursor-pointer ${
              isDanger
                ? "bg-rose-600 hover:bg-rose-700"
                : "bg-blue-600 hover:bg-blue-700"
            }`}
          >
            {loading ? "Processing..." : confirmText}
          </button>
        </div>
      </div>
    </Modal>
  );
}
