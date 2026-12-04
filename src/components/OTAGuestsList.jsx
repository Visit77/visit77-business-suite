import React, { useMemo, useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Search01Icon } from "@hugeicons/core-free-icons";
import { Pagination } from "antd";
import { OTAGuestCard } from "./card/OTAGuestCard";

const formatGroupDate = (dateStr) => {
  if (!dateStr) return "Other";
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return dateStr;
  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

export const OTAGuestList = ({
  guests = [],
  onSelectGuest,
  searchTerm = "",
  onSearchChange,
  currentPage = 1,
  pageSize = 10,
  total = 0,
  onPageChange,
  isPending,
}) => {
  const [internalSearch, setInternalSearch] = useState("");
  const activeSearch = onSearchChange ? searchTerm : internalSearch;

  const handleSearchInput = (e) => {
    const value = e.target.value;
    if (onSearchChange) {
      onSearchChange(value);
    } else {
      setInternalSearch(value);
    }
  };

  const filteredGuests = useMemo(() => {
    const list = Array.isArray(guests) ? guests : [];
    const query = activeSearch.trim().toLowerCase();
    if (!query) return list;

    return list.filter((item) => {
      const name = (item?.guest?.name || "").toLowerCase();
      const phone = (item?.guest?.phone || "").toLowerCase();
      const bookingCode = (item?.booking_code || "").toLowerCase();
      const bookingRef = (item?.booking_reference || "").toLowerCase();
      const roomType = (item?.room_type_name || "").toLowerCase();

      return (
        name.includes(query) ||
        phone.includes(query) ||
        bookingCode.includes(query) ||
        bookingRef.includes(query) ||
        roomType.includes(query)
      );
    });
  }, [guests, activeSearch]);

  const groupedGuests = useMemo(() => {
    const groups = {};
    filteredGuests.forEach((item) => {
      const dateSource = item?.created_date || item?.created_at;
      const key = formatGroupDate(dateSource);
      if (!groups[key]) {
        groups[key] = [];
      }
      groups[key].push(item);
    });
    return Object.entries(groups);
  }, [filteredGuests]);

  return (
    <div className="space-y-4">
      {/* Header & Search Input */}
      <div className="bg-white border border-neutral-200 rounded-2xl p-4 sm:p-5 shadow-sm space-y-4">
        <h2 className="text-base sm:text-lg font-bold text-neutral-800">
          Guests
        </h2>

        <div className="relative">
          <HugeiconsIcon
            icon={Search01Icon}
            size={18}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400"
          />
          <input
            type="text"
            value={activeSearch}
            onChange={handleSearchInput}
            placeholder="Search Guest Name, Booking ID"
            className="w-full bg-white border border-neutral-200 rounded-xl pl-10 pr-4 py-2.5 text-sm text-neutral-800 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
          />
        </div>
      </div>
      {isPending ? (
        <div className="p-8 text-center text-slate-500 font-medium">
          Loading...
        </div>
      ) : (
        <>
          {" "}
          {/* Grouped Guest List */}
          {groupedGuests.length === 0 ? (
            <div className="bg-white border border-neutral-200 rounded-2xl p-10 text-center text-sm text-neutral-400 shadow-sm">
              No guests found.
            </div>
          ) : (
            <>
              <div className="bg-white border border-neutral-200 rounded-2xl shadow-sm overflow-hidden">
                {groupedGuests.map(([dateHeader, items]) => (
                  <div key={dateHeader}>
                    {/* Date Header + Count Badge */}
                    <div className="flex items-center gap-2.5 px-4 sm:px-6 py-3 bg-neutral-50/80 border-b border-neutral-200/80">
                      <h3 className="text-sm font-bold text-neutral-800">
                        {dateHeader}
                      </h3>
                      <span className="inline-flex items-center justify-center min-w-5 h-5 px-1.5 rounded-full text-xs font-bold bg-indigo-500 text-white">
                        {items.length}
                      </span>
                    </div>

                    {/* Guest Cards */}
                    <div className="divide-y divide-neutral-100">
                      {items.map((item) => (
                        <OTAGuestCard
                          key={`${item.guest_id}-${item.booking_id}`}
                          item={item}
                          onSelectGuest={onSelectGuest}
                        />
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              {total > 0 && (
                <div className="flex justify-end items-center pt-2 pb-2 px-2">
                  <Pagination
                    current={currentPage}
                    pageSize={pageSize}
                    total={total}
                    showSizeChanger
                    pageSizeOptions={["5", "10", "20", "50"]}
                    onChange={(nextPage, nextPageSize) => {
                      onPageChange?.(nextPage, nextPageSize);
                    }}
                  />
                </div>
              )}
            </>
          )}
        </>
      )}
    </div>
  );
};
