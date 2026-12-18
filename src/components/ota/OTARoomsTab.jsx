import React, { useState } from "react";
import { OTASummaryBar } from "./OTASummaryBar";
import { OTARoomTypeGroup } from "./OTARoomTypeGroup";
import { OTARoomTypeCard } from "../card/OTARoomTypeCard";

export const OTARoomsTab = ({
  inventoryMode,
  roomTypes = [],
  totalOtaRooms,
  totalBookingCount,
  isPending = false,
  onAddRoom,
  onCloseRoom,
  onReopenCondition,
  onDeleteCondition,
}) => {
  const [collapsedGroups, setCollapsedGroups] = useState({});

  const toggleGroup = (groupName) => {
    setCollapsedGroups((prev) => ({ ...prev, [groupName]: !prev[groupName] }));
  };

  return (
    <div className="space-y-6">
      {/* Summary Statistics & Filter Bar */}
      <OTASummaryBar
        totalOtaRooms={totalOtaRooms}
        totalBookingCount={totalBookingCount}
      />

      {isPending ? (
        <div className="p-8 text-center text-slate-500 font-medium">
          Loading...
        </div>
      ) : inventoryMode == "physical_room" ? (
        <>
          {roomTypes.map((roomType) => {
            const groupId = roomType.room_type_id || roomType.room_type_name;

            return (
              <OTARoomTypeGroup
                key={groupId}
                roomType={roomType}
                isCollapsed={Boolean(collapsedGroups[groupId])}
                onToggle={() => toggleGroup(groupId)}
              />
            );
          })}
        </>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {roomTypes.map((roomType) => {
            const groupId = roomType.room_type_id || roomType.room_type_name;

            return (
              <>
                <OTARoomTypeCard
                  key={groupId}
                  roomType={roomType}
                  onAddRoom={onAddRoom}
                  onCloseRoom={onCloseRoom}
                  onReopenCondition={onReopenCondition}
                  onDeleteCondition={onDeleteCondition}
                />
              </>
            );
          })}
        </div>
      )}
    </div>
  );
};
