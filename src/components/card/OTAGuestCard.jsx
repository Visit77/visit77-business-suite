import React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Calendar03Icon,
  Moon02Icon,
  UserGroupIcon,
} from "@hugeicons/core-free-icons";

const formatShortDate = (dateStr) => {
  if (!dateStr) return "";
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return dateStr;
  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
  });
};

const formatTime12h = (timeStr) => {
  if (!timeStr) return "";
  const [hoursStr, minutesStr] = timeStr.split(":");
  const hours = Number(hoursStr);
  if (Number.isNaN(hours)) return timeStr;
  const period = hours >= 12 ? "PM" : "AM";
  const hour12 = hours % 12 || 12;
  return `${String(hour12).padStart(2, "0")}:${minutesStr || "00"} ${period}`;
};

const getInitials = (name = "") => {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "G";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
};

const formatDisplayTime = (guestItem) => {
  if (guestItem?.created_at_label === "Today" && guestItem?.created_time) {
    return formatTime12h(guestItem.created_time);
  }
  return (
    guestItem?.created_at_label || formatTime12h(guestItem?.created_time) || ""
  );
};

export const OTAGuestCard = ({ item, onSelectGuest }) => {
  const guestName = item?.guest?.name || "Guest Name";
  const bookingCode = item?.booking_code || item?.booking_reference || "";
  const roomTypeName =
    item?.room_type_name || item?.rooms?.[0]?.room_type_name || "";
  const checkIn = formatShortDate(item?.check_in);
  const checkOut = formatShortDate(item?.check_out);
  const nights = item?.nights ?? 1;
  const guestCount = item?.guest_count ?? 1;
  const timeLabel = formatDisplayTime(item);

  return (
    <div
      onClick={() => onSelectGuest?.(item)}
      className="flex items-start justify-between gap-3 px-4 sm:px-6 py-4 bg-white hover:bg-neutral-50/80 transition-colors cursor-pointer"
    >
      <div className="flex items-start gap-3 min-w-0">
        {/* Avatar Circle */}
        <div className="w-9 h-9 rounded-full bg-indigo-500 text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5 select-none">
          {getInitials(guestName)}
        </div>

        {/* Guest & Booking Info */}
        <div className="min-w-0 space-y-1">
          <p className="text-sm font-bold text-neutral-800 truncate">
            {guestName}
          </p>

          {bookingCode && (
            <p className="text-xs text-neutral-500 truncate">{bookingCode}</p>
          )}

          {roomTypeName && (
            <p className="text-xs font-medium text-neutral-700 truncate">
              {roomTypeName}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 pt-0.5 text-xs text-neutral-500">
            <span className="inline-flex items-center gap-1">
              <HugeiconsIcon icon={Calendar03Icon} size={13} />
              <span>
                {checkIn} - {checkOut}
              </span>
            </span>

            <span>·</span>

            <span className="inline-flex items-center gap-1">
              <HugeiconsIcon icon={Moon02Icon} size={13} />
              <span>{nights}</span>
            </span>

            <span>·</span>

            <span className="inline-flex items-center gap-1">
              <HugeiconsIcon icon={UserGroupIcon} size={13} />
              <span>{guestCount}</span>
            </span>
          </div>
        </div>
      </div>

      {/* Right Timestamp / Label */}
      {timeLabel && (
        <span className="text-xs text-neutral-400 whitespace-nowrap shrink-0 mt-0.5">
          {timeLabel}
        </span>
      )}
    </div>
  );
};
