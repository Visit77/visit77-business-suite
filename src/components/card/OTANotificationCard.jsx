import React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Calendar03Icon,
  Moon02Icon,
  UserMultiple02Icon,
  ArrowRight01Icon,
  MoreHorizontalIcon,
} from "@hugeicons/core-free-icons";
import { Dropdown } from "antd";

const formatShortDate = (dateStr) => {
  if (!dateStr) return "";
  const date = new Date(dateStr);
  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
  });
};

export const OTANotificationCard = ({
  item,
  onSelectBooking,
  onRequestMarkAsNoted,
  onRequestRemove,
}) => {
  const payload =
    item.payload_data ||
    (typeof item.payload === "string" ? JSON.parse(item.payload) : {});

  const firstRoom = payload?.rooms?.[0] || {};
  const roomNumber = firstRoom?.physical_rooms?.[0]?.room_number || "R000";
  const roomTypeName = firstRoom?.room_type_name || "";
  const totalGuests = (payload?.adults || 0) + (payload?.children || 0);
  const isUpdated = item.noti_type === "ota_updated";

  const menuItems = [];

  if (!item.read) {
    menuItems.push({
      key: "mark_as_noted",
      label: "Mark as Noted",
    });
  }

  menuItems.push({
    key: "remove_notification",
    label: "Remove this notification",
    danger: true,
  });

  const handleMenuClick = ({ key, domEvent }) => {
    domEvent?.stopPropagation?.();
    if (key === "mark_as_noted") {
      onRequestMarkAsNoted?.(item);
    } else if (key === "remove_notification") {
      onRequestRemove?.(item);
    }
  };

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => onSelectBooking?.(payload, item)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onSelectBooking?.(payload, item);
        }
      }}
      className="flex items-start justify-between gap-4 px-4 sm:px-6 py-4 hover:bg-neutral-50/80 transition-colors cursor-pointer"
    >
      {/* Left Side: Booking Details */}
      <div className="space-y-1 min-w-0">
        <div
          className={`text-sm sm:text-[15px] font-bold truncate ${
            isUpdated ? "text-amber-600" : "text-emerald-600"
          }`}
        >
          {item.body}
        </div>

        <div className="text-xs sm:text-sm font-medium text-neutral-800">
          {roomNumber}
          {roomTypeName ? ` · ${roomTypeName}` : ""}
        </div>

        <div className="text-xs sm:text-sm text-neutral-500">
          {payload?.guest_name || "Guest"}
          {payload?.guest_phone ? ` · ${payload.guest_phone}` : ""}
        </div>

        <div className="flex flex-wrap items-center gap-3.5 pt-1 text-xs sm:text-[13px] text-neutral-600">
          <span className="inline-flex items-center gap-1.5">
            <HugeiconsIcon
              icon={Calendar03Icon}
              size={15}
              className="text-neutral-500"
            />
            <span>
              {formatShortDate(payload?.check_in)} -{" "}
              {formatShortDate(payload?.check_out)}
            </span>
          </span>

          <span className="inline-flex items-center gap-1">
            <HugeiconsIcon
              icon={Moon02Icon}
              size={14}
              className="text-neutral-600"
            />
            <span>{payload?.nights || 1}</span>
          </span>

          <span className="inline-flex items-center gap-1">
            <HugeiconsIcon
              icon={UserMultiple02Icon}
              size={15}
              className="text-neutral-600"
            />
            <span>{totalGuests}</span>
          </span>
        </div>
      </div>

      {/* Right Side: Date Link, Noted Badge & More Menu */}
      <div
        className="flex flex-col items-end justify-between gap-3 shrink-0"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={() => onSelectBooking?.(payload, item)}
          className="inline-flex items-center gap-1 text-xs sm:text-sm text-neutral-500 hover:text-neutral-800 transition-colors cursor-pointer"
        >
          <span>{formatShortDate(item.created)}</span>
          <HugeiconsIcon icon={ArrowRight01Icon} size={15} />
        </button>

        <div className="flex items-center gap-2">
          {item.read && (
            <span className="px-3 py-0.5 rounded-full text-xs font-semibold bg-pink-500 text-white shadow-2xs">
              Noted
            </span>
          )}

          <Dropdown
            menu={{
              items: menuItems,
              onClick: handleMenuClick,
            }}
            trigger={["click"]}
            placement="bottomRight"
          >
            <button
              type="button"
              aria-label="More options"
              onClick={(e) => e.stopPropagation()}
              className="w-9 h-9 rounded bg-neutral-100 hover:bg-neutral-200 flex items-center justify-center text-neutral-600 transition-colors cursor-pointer"
            >
              <HugeiconsIcon icon={MoreHorizontalIcon} size={15} />
            </button>
          </Dropdown>
        </div>
      </div>
    </div>
  );
};
