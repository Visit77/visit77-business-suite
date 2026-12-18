import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { MinusCircleOutlined } from "@ant-design/icons";
import { message } from "antd";
import { selectBusinessId } from "../store/slices/businessSlice";
import {
  getHourlyRoomQuantity,
  hourlyManagementSelector,
} from "../store/slices/hourlyManagementSlice";
import AddHourlyRoomsModal from "../components/modal/AddHourlyRoomsModal";

const firstDefined = (...values) =>
  values.find((value) => value !== undefined && value !== null);

const getRoomLabel = (room) => {
  if (room && typeof room === "object") {
    return room.room_number ?? room.number ?? room.code ?? room.name ?? "Room";
  }
  return String(room ?? "Room");
};

const getRooms = (roomType) => {
  const rooms =
    roomType?.rooms ?? roomType?.room_numbers ?? roomType?.hourly_rooms ?? [];
  return Array.isArray(rooms) ? rooms : [];
};

const HourlyRoomTypeCard = ({
  roomType,
  onAddRoom,
  onCloseRoom,
  onRemoveRoom,
}) => {
  const name =
    roomType?.room_type_name ??
    roomType?.name ??
    roomType?.title ??
    "Room type";
  const totalRoom = firstDefined(
    roomType?.total_room_count,
    roomType?.total_rooms,
    roomType?.total_hourly_room_count,
    0,
  );
  const booking = firstDefined(
    roomType?.booking_count,
    roomType?.booked_rooms,
    roomType?.total_booking_count,
    0,
  );
  const rooms = getRooms(roomType);

  return (
    <div className="bg-white rounded-2xl border border-neutral-200 shadow-sm p-4 sm:p-5">
      <h2 className="text-base font-bold text-neutral-800 m-0 mb-3">{name}</h2>

      <div className="flex items-center justify-between gap-3 text-sm font-medium text-neutral-600 mb-3">
        <span>
          Total Room:{" "}
          <span className="font-semibold text-neutral-800">{totalRoom}</span>
        </span>
        <span>
          Booking:{" "}
          <span className="font-semibold text-neutral-800">{booking}</span>
        </span>
      </div>

      {rooms.length > 0 ? (
        <div className="flex flex-wrap gap-2 mb-4">
          {rooms.map((room, index) => (
            <div className="inline-flex items-center gap-2 rounded-full border border-neutral-200 bg-white px-3 py-1.5 text-sm font-medium text-neutral-700 hover:border-rose-300 hover:text-rose-600 transition-colors cursor-pointer">
              <button
                key={room?.id ?? getRoomLabel(room) ?? index}
                type="button"
                onClick={() => onRemoveRoom?.(room)}
                // className="inline-flex items-center gap-2 rounded-full border border-neutral-200 bg-white px-3 py-1.5 text-sm font-medium text-neutral-700 hover:border-rose-300 hover:text-rose-600 transition-colors cursor-pointer"
                aria-label={`Remove room ${getRoomLabel(room)}`}
              >
                <span>{getRoomLabel(room)}</span>
              </button>
              <MinusCircleOutlined className="text-rose-500" />
            </div>
          ))}
        </div>
      ) : null}

      <div className="flex items-stretch border-t border-neutral-100 pt-2">
        <button
          type="button"
          onClick={() => onAddRoom?.(roomType)}
          className="flex-1 text-center py-2.5 px-2 text-sm font-semibold text-blue-600 hover:text-blue-700 hover:bg-blue-50 rounded-lg transition-colors cursor-pointer "
        >
          Add Room
        </button>
        <span className="w-px bg-neutral-200 my-1.5" aria-hidden />
        <button
          type="button"
          onClick={() => onCloseRoom?.(roomType)}
          className="flex-1 py-2.5 pl-4 text-sm font-semibold text-rose-600 hover:text-rose-700 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer text-center"
        >
          Close
        </button>
      </div>
    </div>
  );
};

const HourlyRoomQuantity = () => {
  const dispatch = useDispatch();
  const businessId = useSelector(selectBusinessId);
  const { roomQuantity, isPending, hasError } = useSelector(
    hourlyManagementSelector,
  );
  const [addRoomTarget, setAddRoomTarget] = useState(null);

  useEffect(() => {
    if (businessId) {
      dispatch(getHourlyRoomQuantity({ business_id: businessId }));
    }
  }, [businessId, dispatch]);

  const totalRooms = roomQuantity?.total_hourly_room_count ?? 0;
  const totalBookings = roomQuantity?.total_booking_count ?? 0;
  const roomTypes = Array.isArray(roomQuantity?.room_types)
    ? roomQuantity.room_types
    : [];

  const handleNotAvailable = (label) => () => {
    message.info(`${label} is not available yet.`);
  };

  const handleAddRoom = (roomType) => {
    const roomTypeId = roomType?.room_type_id ?? roomType?.id;
    if (roomTypeId == null) {
      message.warning(
        "Room type id is missing. Refresh the page and try again.",
      );
      return;
    }
    setAddRoomTarget(roomType);
  };

  const refreshQuantity = () => {
    if (businessId) {
      dispatch(getHourlyRoomQuantity({ business_id: businessId }));
    }
  };

  return (
    <div className="space-y-4">
      {/* Summary bar */}
      <div className="flex flex-wrap items-center gap-3 sm:gap-4 bg-white px-4 py-3 rounded-2xl border border-neutral-200 shadow-sm text-sm">
        <span className="font-bold text-indigo-700">
          Total Hourly Rooms: <span>{totalRooms}</span>
        </span>
        <span className="hidden sm:block h-4 w-px bg-neutral-200" />
        <span className="font-bold text-green-600">
          Total Bookings: <span>{totalBookings}</span>
        </span>
      </div>

      {isPending && !roomQuantity ? (
        <div className="p-8 text-center text-slate-500 font-medium">
          Loading...
        </div>
      ) : hasError && !roomQuantity ? (
        <div className="p-8 text-center text-red-500 font-medium">
          Failed to load room quantity. Please try again.
        </div>
      ) : roomTypes.length === 0 ? (
        <div className="p-8 text-center text-sm text-neutral-400">
          No room types found.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {roomTypes.map((roomType, index) => (
            <div key={roomType?.id ?? roomType?.room_type_id ?? index}>
              <div className=" font-medium text-neutral-600 mb-1">
                {roomType?.package_name}
              </div>
              <HourlyRoomTypeCard
                roomType={roomType}
                onAddRoom={handleAddRoom}
                onCloseRoom={handleNotAvailable("Close")}
                onRemoveRoom={handleNotAvailable("Room remove")}
              />
            </div>
          ))}
        </div>
      )}

      <AddHourlyRoomsModal
        open={addRoomTarget != null}
        onClose={() => setAddRoomTarget(null)}
        businessId={businessId}
        roomTypeId={addRoomTarget?.room_type_id ?? addRoomTarget?.id}
        roomTypeName={
          addRoomTarget?.room_type_name ??
          addRoomTarget?.name ??
          addRoomTarget?.title
        }
        onSaved={refreshQuantity}
      />
    </div>
  );
};

export default HourlyRoomQuantity;
