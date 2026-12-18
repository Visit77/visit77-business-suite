import React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Search01Icon } from "@hugeicons/core-free-icons";
import { OTABookingCard } from "../card/OTABookingCard";

// Bookings tab: search box plus bookings grouped by check-in date.
export const OTABookingsList = ({
  searchQuery = "",
  onSearchChange,
  isPending = false,
  groups = [],
  onOpenBooking,
  onConfirmStatus,
}) => (
  <div className="space-y-6">
    <div className="relative max-w-xl">
      <HugeiconsIcon
        icon={Search01Icon}
        size={20}
        className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400"
      />
      <input
        type="text"
        value={searchQuery}
        onChange={(event) => onSearchChange?.(event.target.value)}
        placeholder="Search Room, Guest Info..."
        className="w-full bg-white border border-neutral-200 rounded-2xl pl-11 pr-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 shadow-sm transition-all"
      />
    </div>

    {isPending ? (
      <div className="p-8 text-center text-slate-500 font-medium">
        Loading...
      </div>
    ) : (
      <div className="space-y-8">
        {groups.map((group) => (
          <div key={group?.check_in} className="space-y-3">
            <h3 className="text-sm sm:text-base font-bold text-neutral-800">
              {group?.check_in}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {group?.rooms?.map((room) => (
                <div key={room?.id} onClick={() => onOpenBooking?.(room)}>
                  <OTABookingCard
                    booking={room}
                    onConfirmStatus={onConfirmStatus}
                  />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    )}
  </div>
);
