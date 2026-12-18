import React, { useEffect, useMemo, useState } from "react";
import { selectBusinessId } from "../store/slices/businessSlice";
import { useDispatch, useSelector } from "react-redux";
import {
  changeInventoryMode,
  deleteNotification,
  getOTAGuests,
  getOTANotifications,
  getOTARecord,
  getOTARoom,
  otaManagementSelector,
  readNotification,
  updateHotalOTAStatus,
} from "../store/slices/otaManagementSlice";
import { useLocation, useNavigate } from "react-router-dom";
import { message } from "antd";
import * as _ from "lodash-es";
import { INVENTORY_MODE } from "../constants";
import { TabNavigation } from "../components/TabNavigation";
import { OTAInventoryHeader } from "../components/ota/OTAInventoryHeader";
import { OTARoomsTab } from "../components/ota/OTARoomsTab";
import { OTABookingsList } from "../components/ota/OTABookingsList";
import { OTARoomModals } from "../components/ota/OTARoomModals";
import { OTANotificationList } from "../components/OTANotificationList";
import { OTAGuestList } from "../components/OTAGuestsList";

const ROOM_MODALS = {
  closeRoom: false,
  addRoom: false,
  deleteCondition: false,
  reopenCondition: false,
};

export default function OTAManagement() {
  const location = useLocation();
  const navigate = useNavigate();

  const activeTab = useMemo(() => {
    const pathname = location.pathname.replace(/\/+$/, "");
    if (pathname.endsWith("/bookings")) return "bookings";
    if (pathname.endsWith("/guests")) return "guests";
    if (pathname.endsWith("/notifications")) return "notifications";
    return "rooms";
  }, [location.pathname]);

  const [roomModals, setRoomModals] = useState(ROOM_MODALS);
  const [selectedRoomType, setSelectedRoomType] = useState(null);

  const [inventoryMode, setInventoryMode] = useState(
    () => localStorage.getItem(INVENTORY_MODE) || "physical_room",
  );
  const [searchQuery, setSearchQuery] = useState("");

  const {
    data: otaManagement,
    record,
    isPending,
    notifications,
    notiCount,
    guests,
    guestCount,
  } = useSelector(otaManagementSelector);

  const businessId = useSelector(selectBusinessId);
  const dispatch = useDispatch();
  const [filterType, setFilterType] = useState("ota");
  const [notiPage, setNotiPage] = useState(1);
  const [notiPageSize, setNotiPageSize] = useState(10);
  const [isNotiActionLoading, setIsNotiActionLoading] = useState(false);

  const [guestPage, setGuestPage] = useState(1);
  const [guestPageSize, setGuestPageSize] = useState(10);
  const [guestSearch, setGuestSearch] = useState("");

  const debouncedSearchRecord = React.useMemo(
    () =>
      _.debounce((bizId, query) => {
        const trimmed = query.trim();
        dispatch(
          getOTARecord({
            business_id: bizId,
            ...(trimmed ? { search: trimmed } : {}),
          }),
        );
      }, 700),
    [dispatch],
  );

  const debouncedSearchGuests = React.useMemo(
    () =>
      _.debounce((bizId, query, page, pageSize) => {
        const trimmed = query.trim();
        dispatch(
          getOTAGuests({
            business_id: bizId,
            offset: page,
            limit: pageSize,
            ...(trimmed ? { search: trimmed } : {}),
          }),
        );
      }, 700),
    [dispatch],
  );

  useEffect(() => {
    return () => {
      debouncedSearchRecord.cancel();
      debouncedSearchGuests.cancel();
    };
  }, [debouncedSearchRecord, debouncedSearchGuests]);

  useEffect(() => {
    if (activeTab === "rooms") {
      dispatch(
        getOTARoom({
          business_id: businessId,
          timeline_status: "all",
        }),
      );
    }
  }, [businessId, dispatch, activeTab]);

  useEffect(() => {
    if (activeTab === "bookings") {
      const trimmed = searchQuery.trim();
      dispatch(
        getOTARecord({
          business_id: businessId,
          ...(trimmed ? { search: trimmed } : {}),
        }),
      );
    } else if (activeTab === "notifications") {
      const params = {
        business_id: businessId,
        category: filterType,
        offset: notiPage,
        limit: notiPageSize,
      };

      dispatch(getOTANotifications(params));
    } else if (activeTab === "guests") {
      const trimmedGuestSearch = guestSearch.trim();
      dispatch(
        getOTAGuests({
          business_id: businessId,
          offset: guestPage,
          limit: guestPageSize,
          ...(trimmedGuestSearch ? { search: trimmedGuestSearch } : {}),
        }),
      );
    }
  }, [
    businessId,
    dispatch,
    activeTab,
    filterType,
    notiPage,
    notiPageSize,
    guestPage,
    guestPageSize,
    searchQuery,
    guestSearch,
  ]);

  const groupedData = record?.rooms
    ? Object.groupBy(record.rooms, (item) => item?.check_in)
    : {};
  const recordData = Object.entries(groupedData).map(([checkInDate, items]) => {
    return {
      check_in: checkInDate,
      rooms: items?.map((item) => ({
        ...item,
      })),
    };
  });

  const refreshRooms = () => {
    dispatch(getOTARoom({ business_id: businessId, timeline_status: "all" }));
  };

  const handleInventoryModeChange = (newValue) => {
    dispatch(
      changeInventoryMode({
        business_id: businessId,
        data: { inventory_mode: newValue },
      }),
    ).then((response) => {
      if (_.endsWith(response.type, "fulfilled")) {
        message.success("Success");
        localStorage.setItem(INVENTORY_MODE, newValue);
        setInventoryMode(newValue);
      } else {
        message.error("Error");
      }
    });
  };

  const openRoomModal = (name, roomType) => {
    setSelectedRoomType(roomType);
    setRoomModals((prev) => ({ ...prev, [name]: true }));
  };

  const closeRoomModal = (name) => {
    setRoomModals((prev) => ({ ...prev, [name]: false }));
  };

  const handleBookingSearch = (value) => {
    setSearchQuery(value);
    debouncedSearchRecord(businessId, value);
  };

  const handleOpenBooking = (room) => {
    navigate(`/booking-details/${room?.booking_id}`, {
      state: { values: { ...room } },
    });
  };

  const handleConfirmMarkAsNoted = async (item) => {
    if (!item?.id) return;
    setIsNotiActionLoading(true);
    try {
      const response = await dispatch(
        readNotification({
          id: item.id,
          business_id: businessId,
          data: { read: true },
        }),
      );
      if (_.endsWith(response.type, "fulfilled")) {
        message.success("Marked as Noted");
        dispatch(
          getOTANotifications({
            business_id: businessId,
            category: filterType,
            page: notiPage,
            page_size: notiPageSize,
          }),
        );
      } else {
        message.error("Failed to mark as noted");
      }
    } finally {
      setIsNotiActionLoading(false);
    }
  };

  const handleConfirmRemoveNotification = async (item) => {
    if (!item?.id) return;
    setIsNotiActionLoading(true);
    try {
      const response = await dispatch(
        deleteNotification({
          id: item.id,
          business_id: businessId,
        }),
      );
      if (_.endsWith(response.type, "fulfilled")) {
        message.success("Notification removed");
        dispatch(
          getOTANotifications({
            business_id: businessId,
            category: filterType,
            page: notiPage,
            page_size: notiPageSize,
          }),
        );
      } else {
        message.error("Failed to remove notification");
      }
    } finally {
      setIsNotiActionLoading(false);
    }
  };

  const handleConfirmBookingStatus = async ({
    key,
    setRoomBackToAvailable,
    booking,
  }) => {
    try {
      const response = await dispatch(
        updateHotalOTAStatus({
          id: booking.booking_id,
          business_id: businessId,
          data: {
            status: key,
            release_inventory: setRoomBackToAvailable,
          },
        }),
      );
      if (_.endsWith(response.type, "fulfilled")) {
        message.success("Marked as Noted");
        dispatch(
          getOTARecord({
            business_id: businessId,
          }),
        );
      } else {
        message.error("Failed to mark as noted");
      }
    } finally {
      // setIsNotiActionLoading(false);
    }
  };

  return (
    <div className="min-h-screen font-sans text-neutral-800 bg-neutral-50/50">
      <OTAInventoryHeader
        value={inventoryMode}
        onChange={handleInventoryModeChange}
      />

      {/* Tabs Bar */}
      <TabNavigation />

      {/* Main Container */}
      <main className="mx-auto px-4 sm:px-6 py-4 sm:py-6 max-w-7xl">
        {/* ROOMS TAB CONTENT */}
        {activeTab === "rooms" && (
          <OTARoomsTab
            inventoryMode={inventoryMode}
            roomTypes={otaManagement?.room_types || []}
            totalOtaRooms={otaManagement?.total_ota_rooms}
            totalBookingCount={otaManagement?.total_booking_count}
            isPending={isPending}
            onAddRoom={(roomType) => openRoomModal("addRoom", roomType)}
            onCloseRoom={(roomType) => openRoomModal("closeRoom", roomType)}
            onReopenCondition={(condition) =>
              openRoomModal("reopenCondition", condition)
            }
            onDeleteCondition={(condition) =>
              openRoomModal("deleteCondition", condition)
            }
          />
        )}

        {/* BOOKINGS TAB CONTENT */}
        {activeTab === "bookings" && (
          <OTABookingsList
            searchQuery={searchQuery}
            onSearchChange={handleBookingSearch}
            isPending={isPending}
            groups={recordData}
            onOpenBooking={handleOpenBooking}
            onConfirmStatus={handleConfirmBookingStatus}
          />
        )}

        {/* GUESTS TAB CONTENT */}
        {activeTab === "guests" && (
          <OTAGuestList
            isPending={isPending}
            guests={guests || []}
            searchTerm={guestSearch}
            onSearchChange={(nextSearch) => {
              setGuestSearch(nextSearch);
              setGuestPage(1);
              if (activeTab === "guests") {
                debouncedSearchGuests(businessId, nextSearch, 1, guestPageSize);
              }
            }}
            currentPage={guestPage}
            pageSize={guestPageSize}
            total={Number(guestCount) || 0}
            onPageChange={(nextPage, nextPageSize) => {
              debouncedSearchGuests.cancel();
              setGuestPage(nextPage);
              setGuestPageSize(nextPageSize);
            }}
          />
        )}

        {/* NOTIFICATIONS TAB CONTENT */}
        {activeTab === "notifications" && (
          <OTANotificationList
            isPending={isPending}
            notifications={notifications || []}
            filterType={filterType}
            onFilterChange={(nextFilter) => {
              setFilterType(nextFilter);
              setNotiPage(1);
            }}
            currentPage={notiPage}
            pageSize={notiPageSize}
            total={notiCount || 0}
            onPageChange={(nextPage, nextPageSize) => {
              setNotiPage(nextPage);
              setNotiPageSize(nextPageSize);
            }}
            isActionLoading={isNotiActionLoading}
            onSelectBooking={(payload) => {
              if (payload?.booking_id) {
                navigate(`/booking-details/${payload.booking_id}`, {
                  state: { values: { ...payload } },
                });
              }
            }}
            onConfirmMarkAsNoted={handleConfirmMarkAsNoted}
            onConfirmRemoveNotification={handleConfirmRemoveNotification}
          />
        )}
      </main>

      <OTARoomModals
        businessId={businessId}
        selectedRoomType={selectedRoomType}
        open={roomModals}
        onClose={closeRoomModal}
        onRoomsChanged={refreshRooms}
      />
    </div>
  );
}
