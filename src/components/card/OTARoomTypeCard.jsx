import React from "react";
import { OTACloseConditionCard } from "./OTACloseConditionCard";

// Room type summary card used by the "OTA Only" (room type count) view.
export const OTARoomTypeCard = ({
  roomType,
  onAddRoom,
  onCloseRoom,
  onReopenCondition,
  onDeleteCondition,
}) => (
  <div className="bg-white rounded-2xl border border-neutral-200 shadow-sm hover:shadow-md transition-all duration-200 p-5 flex flex-col justify-between">
    {/* Header & Stats Section */}
    <div className="space-y-3">
      {/* Room Title */}
      <h2 className="text-lg font-bold text-neutral-800 tracking-tight">
        {roomType?.room_type_name}
      </h2>

      {/* Counts Info Badges */}
      <div className="flex items-center gap-4 text-xs font-medium text-neutral-600 bg-neutral-50 p-2.5 rounded-xl border border-neutral-100">
        <div className="flex-1">
          <span className="text-neutral-400 block text-[10px] uppercase font-bold tracking-wider">
            OTA Room
          </span>
          <span className="text-neutral-800 font-semibold text-sm">
            {roomType?.total_ota_rooms || 0}
          </span>
        </div>
        <div className="w-px h-6 bg-neutral-200" />
        <div className="flex-1">
          <span className="text-neutral-400 block text-[10px] uppercase font-bold tracking-wider">
            Booking
          </span>
          <span className="text-blue-600 font-semibold text-sm">
            {roomType?.booked_rooms || 0}
          </span>
        </div>
      </div>

      {/* Close Condition Status Alert Boxes */}
      {roomType?.close_conditions?.map((condition, idx) => (
        <OTACloseConditionCard
          key={condition?.id || idx}
          condition={condition}
          onReopen={onReopenCondition}
          onDelete={onDeleteCondition}
        />
      ))}
    </div>

    {/* Card Footer Actions */}
    <div className="pt-4 mt-4 border-t border-neutral-100 flex items-center justify-end gap-2">
      <button
        type="button"
        onClick={() => onAddRoom?.(roomType)}
        className="flex-1 sm:flex-none px-4 py-2 text-xs font-semibold text-blue-600 bg-blue-50/80 hover:bg-blue-100/80 border border-blue-200/60 rounded-xl transition-all cursor-pointer text-center"
      >
        + Add Room
      </button>

      <button
        type="button"
        onClick={() => onCloseRoom?.(roomType)}
        className="flex-1 sm:flex-none px-4 py-2 text-xs font-semibold text-rose-600 bg-rose-50/80 hover:bg-rose-100/80 border border-rose-200/60 rounded-xl transition-all cursor-pointer text-center"
      >
        Close Room
      </button>
    </div>
  </div>
);
