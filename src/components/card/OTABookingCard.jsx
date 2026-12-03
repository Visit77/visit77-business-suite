import React, { useState } from "react";
import { Checkbox, Dropdown, Modal } from "antd";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  UserIcon,
  Calendar01Icon,
  Moon02Icon,
  UserGroupIcon,
  ArrowRight01Icon,
  MoreVerticalCircle01Icon,
} from "@hugeicons/core-free-icons";
import moment from "moment";

const STATUS_CONFIG = {
  "no-show": { key: "no_show", label: "No Show" },
  cancel: { key: "cancel", label: "Cancel" },
  refund: { key: "refund", label: "Refund" },
};

export const OTABookingCard = ({
  booking,
  onConfirmStatus,
  onNoShow,
  onCancel,
  onRefund,
}) => {
  const [selectedStatus, setSelectedStatus] = useState(null);
  const [setRoomAvailable, setSetRoomAvailable] = useState(true);

  const openConfirmModal = (statusKey, domEvent) => {
    domEvent?.stopPropagation();
    setSelectedStatus(STATUS_CONFIG[statusKey] || null);
    setSetRoomAvailable(true);
  };

  const closeConfirmModal = (e) => {
    e?.stopPropagation();
    setSelectedStatus(null);
  };

  const handleConfirm = (e) => {
    e?.stopPropagation();
    if (!selectedStatus) return;

    const payload = {
      key: selectedStatus.key,
      status: selectedStatus.key,
      label: selectedStatus.label,
      setRoomBackToAvailable: setRoomAvailable,
      booking,
    };

    onConfirmStatus?.(payload);

    if (selectedStatus.key === "no-show") {
      onNoShow?.(booking, payload);
    } else if (selectedStatus.key === "cancel") {
      onCancel?.(booking, payload);
    } else if (selectedStatus.key === "refund") {
      onRefund?.(booking, payload);
    }

    setSelectedStatus(null);
  };

  const menuItems = [
    {
      key: "no-show",
      label: "No Show",
      onClick: ({ key, domEvent }) => openConfirmModal(key, domEvent),
    },
    {
      key: "cancel",
      label: "Cancel",
      danger: true,
      onClick: ({ key, domEvent }) => openConfirmModal(key, domEvent),
    },
    {
      key: "refund",
      label: "Refund",
      onClick: ({ key, domEvent }) => openConfirmModal(key, domEvent),
    },
  ];

  const renderStatusOrDropdown = () => {
    if (booking?.check_in_date_status === "past") {
      return null;
    }

    if (booking?.hotel_ota_status == null) {
      return (
        <div
          onClick={(e) => e.stopPropagation()}
          className="flex items-center gap-1.5 absolute z-50 bottom-0 right-0"
        >
          <Dropdown
            menu={{ items: menuItems }}
            trigger={["click"]}
            placement="topRight"
          >
            <button
              type="button"
              className="bg-neutral-300 hover:bg-neutral-400/70 rounded p-2 transition-colors"
            >
              <HugeiconsIcon
                icon={MoreVerticalCircle01Icon}
                size={16}
                className="text-slate-600 shrink-0"
              />
            </button>
          </Dropdown>
        </div>
      );
    }

    return (
      <div
        className={`flex items-center gap-1.5 absolute bottom-0 right-0 text-xs font-semibold text-red-700 capitalize`}
      >
        {booking?.hotel_ota_status_label}
      </div>
    );
  };

  return (
    <>
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between h-full">
        <div>
          {/* Top Banner */}
          <div className="bg-amber-100/70 px-4 sm:px-5 py-3 flex items-center justify-between gap-2">
            <div className="font-bold text-slate-800 text-sm sm:text-base truncate">
              {booking?.room_number}{" "}
              <span className="font-normal text-slate-500 text-xs sm:text-sm">
                ({booking?.room_type_name})
              </span>
            </div>
            <div className="text-xs font-semibold text-slate-500 shrink-0">
              {booking?.created_at
                ? moment(booking?.created_at).format("LT")
                : ""}
            </div>
          </div>

          {/* Main Content */}
          <div className="p-4 sm:p-5 space-y-4">
            {/* Pricing */}
            <div className="flex items-start justify-between border-b border-slate-100 pb-3 gap-2">
              <div>
                <span className="text-base sm:text-lg font-bold text-blue-600">
                  {booking?.currency}
                  {booking?.price_per_night}
                </span>
                <span className="text-xs text-slate-500"> / Night</span>
                <div className="text-xs text-slate-400 mt-0.5 line-clamp-2">
                  {booking?.bed_type?.name}
                  {booking?.room_views && booking?.room_views.length > 0 && (
                    <>
                      {booking?.room_views.map((view, index) => (
                        <span key={view?.id || index}>
                          {" • "} {view?.name}
                        </span>
                      ))}
                    </>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={(e) => e.stopPropagation()}
                className="text-slate-400 hover:text-slate-600 shrink-0 p-1 rounded-lg hover:bg-slate-50 transition-colors"
              >
                <HugeiconsIcon icon={ArrowRight01Icon} size={20} />
              </button>
            </div>

            {/* Guest and Invoice Details */}
            <div className="space-y-2 text-xs text-slate-600">
              <div className="font-semibold text-slate-800 truncate">
                {booking?.booking_code}
              </div>

              <div className="flex items-center gap-2 text-slate-700">
                <HugeiconsIcon
                  icon={UserIcon}
                  size={16}
                  className="text-slate-400 shrink-0"
                />
                <span className="font-medium truncate">
                  {booking?.guest?.name}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-y-2 gap-x-4 text-slate-500 pt-1 relative">
                <div className="flex items-center gap-1.5 whitespace-nowrap">
                  <HugeiconsIcon
                    icon={Calendar01Icon}
                    size={16}
                    className="text-slate-400 shrink-0"
                  />
                  <span>{booking?.check_in}</span> -{" "}
                  <span>{booking?.check_out}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <HugeiconsIcon
                    icon={Moon02Icon}
                    size={16}
                    className="text-slate-400 shrink-0"
                  />
                  <span>{booking?.nights} Nights</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <HugeiconsIcon
                    icon={UserGroupIcon}
                    size={16}
                    className="text-slate-400 shrink-0"
                  />
                  <span>{booking?.guest?.length || 1} Guests</span>
                </div>

                {/* Status / Ant Design Dropdown Menu */}
                {renderStatusOrDropdown()}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Confirm Status Modal */}
      <div onClick={(e) => e.stopPropagation()}>
        <Modal
          open={Boolean(selectedStatus)}
          onCancel={closeConfirmModal}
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
              <span className="font-medium">{selectedStatus?.label}</span>.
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
                onClick={closeConfirmModal}
                className="py-3 px-4 rounded-xl bg-[#e7e0ec] hover:bg-[#ddd4e4] text-slate-900 font-semibold text-base transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirm}
                className="py-3 px-4 rounded-xl bg-[#f04438] hover:bg-[#d92d20] text-white font-semibold text-base shadow-sm transition-colors cursor-pointer"
              >
                Confirm
              </button>
            </div>
          </div>
        </Modal>
      </div>
    </>
  );
};
