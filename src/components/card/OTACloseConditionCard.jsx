import React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Delete02Icon } from "@hugeicons/core-free-icons";

// Single "close condition" row shown inside OTARoomTypeCard.
export const OTACloseConditionCard = ({ condition, onReopen, onDelete }) => (
  <div className="mt-3 p-3 bg-red-50/70 border border-red-100 rounded-xl space-y-2">
    <div className="flex justify-between items-center">
      <span className="text-xs font-medium text-red-700">
        Close Condition:{" "}
        <strong className="font-bold">
          {condition?.closed_room_count} Rooms
        </strong>
      </span>
      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-red-600 text-white shadow-xs">
        Closed
      </span>
    </div>
    {condition?.closure_mode == "scheduled" && (
      <div className=" text-xs font-medium my-2">
        {condition?.start_date} to&nbsp;
        {condition?.end_date}
      </div>
    )}

    {/* Action Links for Closed State */}
    <div className="flex items-center justify-between pt-1 border-t border-red-100/60">
      {condition?.closure_mode != "scheduled" && (
        <button
          type="button"
          onClick={() => onReopen?.(condition)}
          className="text-xs font-bold text-emerald-600 hover:text-emerald-700 hover:underline transition-colors cursor-pointer"
        >
          Reopen
        </button>
      )}

      <button
        type="button"
        onClick={() => onDelete?.(condition)}
        className="p-1 text-red-500 hover:text-red-700 hover:bg-red-100/50 rounded-lg transition-colors cursor-pointer"
        title="Delete condition"
      >
        <HugeiconsIcon icon={Delete02Icon} size={16} />
      </button>
    </div>
  </div>
);
