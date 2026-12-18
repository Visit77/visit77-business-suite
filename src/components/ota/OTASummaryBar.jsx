import React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { DollarCircleIcon, FilterIcon } from "@hugeicons/core-free-icons";

export const OTASummaryBar = ({ totalOtaRooms = 0, totalBookingCount = 0 }) => (
  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-neutral-200 shadow-sm">
    <div className="flex flex-wrap items-center gap-3 sm:gap-4 text-xs sm:text-sm">
      <div className="font-bold text-neutral-600">
        Total OTA Room:{" "}
        <span className="text-neutral-800">{totalOtaRooms || 0}</span>
      </div>
      <div className="hidden sm:block h-4 w-px bg-neutral-200" />

      <div className="font-bold text-blue-600">
        Total Booking:{" "}
        <span className="text-neutral-800">{totalBookingCount || 0}</span>
      </div>
    </div>

    <div className="flex items-center gap-2 self-end md:self-auto">
      <button
        type="button"
        aria-label="Filter"
        className="p-2.5 bg-neutral-100 hover:bg-neutral-200 rounded-xl text-neutral-600 transition-colors"
      >
        <HugeiconsIcon icon={FilterIcon} size={18} />
      </button>
      <button
        type="button"
        aria-label="Revenue"
        className="p-2.5 bg-blue-600 hover:bg-blue-700 rounded-xl text-white transition-colors"
      >
        <HugeiconsIcon icon={DollarCircleIcon} size={18} />
      </button>
    </div>
  </div>
);
