import React, { useMemo } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  FilterIcon,
  Calendar03Icon,
  Moon02Icon,
  UserMultiple02Icon,
  ArrowRight01Icon,
  MoreHorizontalIcon,
} from "@hugeicons/core-free-icons";
import { Dropdown } from "antd";

export const OTANotificationList = ({
  notifications = [],
  filterType = "all",
  onFilterChange,
  onSelectBooking,
}) => {
  const formatFullDate = (dateStr) => {
    if (!dateStr) return "";
    const date = new Date(dateStr);
    return date.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const formatShortDate = (dateStr) => {
    if (!dateStr) return "";
    const date = new Date(dateStr);
    return date.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
    });
  };

  const groupedNotifications = useMemo(() => {
    const list = Array.isArray(notifications)
      ? notifications
      : notifications?.results || [];

    const activeItems = list.filter((item) => !item.is_deleted);

    const groups = {};
    activeItems.forEach((item) => {
      const dateKey = formatFullDate(item.created);
      if (!groups[dateKey]) {
        groups[dateKey] = [];
      }
      groups[dateKey].push(item);
    });

    return Object.entries(groups);
  }, [notifications]);

  const filterMenuItems = [
    { key: "ota", label: "All" },
    { key: "ota", label: "New" },
    { key: "cancelled", label: "Cancel" },
    { key: "updated", label: "Updated" },
  ];

  return (
    <div className="">
      <div className=" flex justify-end items-center">
        <Dropdown
          menu={{
            items: filterMenuItems,
            selectedKeys: [filterType],
            onClick: ({ key }) => onFilterChange?.(key),
          }}
          trigger={["click"]}
          placement="bottomRight"
        >
          <button
            type="button"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs sm:text-sm font-semibold text-indigo-700 bg-indigo-50/60 hover:bg-indigo-100/70 border border-indigo-200 rounded-lg transition-colors cursor-pointer"
          >
            <HugeiconsIcon icon={FilterIcon} size={15} />
            <span>Filter</span>
          </button>
        </Dropdown>
      </div>
      {groupedNotifications.length === 0 ? (
        <div className="p-10 text-center text-sm text-neutral-400">
          No notifications found.
        </div>
      ) : (
        groupedNotifications.map(([dateHeader, items], groupIndex) => (
          <div key={dateHeader} className="my-2">
            {/* Date Section Header + Filter Button (Top Right on first group) */}
            <div className="flex items-center justify-between px-4 sm:px-6 py-3.5 bg-neutral-50/70 border-b border-neutral-200/80">
              <h3 className="text-sm sm:text-base font-bold text-neutral-800">
                {dateHeader}
              </h3>
            </div>

            {/* Notification Items under this Date */}
            <div className="divide-y divide-neutral-100">
              {items.map((item) => {
                const payload =
                  item.payload_data ||
                  (typeof item.payload === "string"
                    ? JSON.parse(item.payload)
                    : {});

                const firstRoom = payload?.rooms?.[0] || {};
                const roomNumber =
                  firstRoom?.physical_rooms?.[0]?.room_number || "R000";
                const roomTypeName = firstRoom?.room_type_name || "";
                const totalGuests =
                  (payload?.adults || 0) + (payload?.children || 0);

                const isUpdated = item.noti_type === "ota_updated";

                return (
                  <div
                    key={item.id}
                    onClick={() => onSelectBooking?.(payload)}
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
                        {payload?.guest_phone
                          ? ` · ${payload.guest_phone}`
                          : ""}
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

                    {/* Right Side: Date Link & Noted Badge */}
                    <div
                      className="flex flex-col items-end justify-between gap-3 shrink-0"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        onClick={() => onSelectBooking?.(payload)}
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

                        <button
                          type="button"
                          onClick={() => onSelectBooking?.(payload)}
                          className="w-7 h-7 rounded-full bg-neutral-100 hover:bg-neutral-200 flex items-center justify-center text-neutral-600 transition-colors cursor-pointer"
                        >
                          <HugeiconsIcon icon={MoreHorizontalIcon} size={15} />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))
      )}
    </div>
  );
};
