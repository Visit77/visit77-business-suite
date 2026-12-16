import React, { useEffect, useMemo, useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  FilterIcon,
  DollarCircleIcon,
  Search01Icon,
  ArrowUp01Icon,
  ArrowDown01Icon,
  Delete02Icon,
} from "@hugeicons/core-free-icons";
import { TabNavigation } from "../components/TabNavigation";
import { OTARoomCard } from "../components/card/OTARoomCard";
import { OTABookingCard } from "../components/card/OTABookingCard";
import { selectBusinessId } from "../store/slices/businessSlice";
import { useDispatch, useSelector } from "react-redux";
import {
  changeInventoryMode,
  deleteNotification,
  deleteRoomForOta,
  getOTAGuests,
  getOTANotifications,
  getOTARecord,
  getOTARoom,
  manageOTARoom,
  otaManagementSelector,
  readNotification,
  reopenRoomForOta,
  updateHotalOTAStatus,
} from "../store/slices/otaManagementSlice";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Button, message, Radio } from "antd";
import { PlusOutlined } from "@ant-design/icons";
import * as _ from "lodash-es";
import { INVENTORY_MODE } from "../constants";
import AddRoomModalForOTA from "../components/modal/AddRoomModalForOTA";
import OTARoomCloseModal from "../components/modal/OTARoomCloseModal";
import DeleteConfirmModal from "../components/modal/DeleteConfirmModal";
import ReopenModal from "../components/modal/ReopenModal";
import { OTANotificationList } from "../components/OTANotificationList";
import { OTAGuestList } from "../components/OTAGuestsList";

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

  const [collapsedGroups, setCollapsedGroups] = useState({});
  const [isCloseModalOpen, setIsCloseModalOpen] = useState(false);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const [isReopenModal, setIsReopenModal] = useState(false);
  const [isReopen, setIsReopen] = useState(false);

  const [isAddRoomOpen, setIsAddRoomOpen] = useState(false);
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

  const toggleGroup = (groupName) => {
    setCollapsedGroups((prev) => ({ ...prev, [groupName]: !prev[groupName] }));
  };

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

  const options = [
    { label: "OTA Only", value: "room_type_count" },
    { label: "OTA+PMS", value: "physical_room" },
  ];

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
      <div className="flex justify-between items-center">
        <Radio.Group
          block
          options={options}
          value={inventoryMode}
          optionType="button"
          buttonStyle="solid"
          onChange={(e) => {
            const newValue = e.target.value;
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
          }}
        />

        {inventoryMode == "physical_room" && (
          <Link to={`/ota-revenue/add-room`}>
            <Button
              type="default"
              icon={<PlusOutlined />}
              className="h-9 px-3 sm:px-4 rounded-xl bg-primary! border-blue-100 text-white! hover:bg-blue-100! hover:text-blue-700! font-semibold text-xs flex items-center gap-1 shadow-none"
            >
              Add Room For OTA
            </Button>
          </Link>
        )}
      </div>

      {/* Tabs Bar */}
      <TabNavigation />

      {/* Main Container */}
      <main className="mx-auto px-4 sm:px-6 py-4 sm:py-6 max-w-7xl">
        {/* ROOMS TAB CONTENT */}
        {activeTab === "rooms" && (
          <div className="space-y-6">
            {/* Summary Statistics & Filter Bar */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-neutral-200 shadow-sm">
              <div className="flex flex-wrap items-center gap-3 sm:gap-4 text-xs sm:text-sm">
                <div className="font-bold text-neutral-600">
                  Total OTA Room:{" "}
                  <span className="text-neutral-800">
                    {otaManagement?.total_ota_rooms || 0}
                  </span>
                </div>
                <div className="hidden sm:block h-4 w-px bg-neutral-200" />

                <div className="font-bold text-blue-600">
                  Total Booking:{" "}
                  <span className="text-neutral-800">
                    {otaManagement?.total_booking_count || 0}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2 self-end md:self-auto">
                <button className="p-2.5 bg-neutral-100 hover:bg-neutral-200 rounded-xl text-neutral-600 transition-colors">
                  <HugeiconsIcon icon={FilterIcon} size={18} />
                </button>
                <button className="p-2.5 bg-blue-600 hover:bg-blue-700 rounded-xl text-white transition-colors">
                  <HugeiconsIcon icon={DollarCircleIcon} size={18} />
                </button>
              </div>
            </div>
            {isPending ? (
              <div className="p-8 text-center text-slate-500 font-medium">
                Loading...
              </div>
            ) : (
              <>
                {inventoryMode == "physical_room" ? (
                  <>
                    {otaManagement?.room_types?.map((roomType) => {
                      const groupId =
                        roomType.room_type_id || roomType.room_type_name;
                      const isCollapsed = collapsedGroups[groupId];
                      const roomsInGroup = roomType.rooms || [];

                      return (
                        <div key={groupId} className="space-y-3">
                          <div
                            onClick={() => toggleGroup(groupId)}
                            className="flex items-center justify-between cursor-pointer select-none py-1.5 px-1 rounded-lg hover:bg-neutral-100/60 transition-colors"
                          >
                            <div>
                              <h2 className="text-base sm:text-lg font-bold text-neutral-800">
                                {roomType.room_type_name}
                              </h2>
                              <p className="text-xs font-semibold text-emerald-600">
                                Selected OTA: {roomType.selected_count || 0} /
                                Total:{" "}
                                {roomType.total_rooms || roomsInGroup.length}
                              </p>
                            </div>
                            <button
                              type="button"
                              className="p-1 text-neutral-400"
                            >
                              <HugeiconsIcon
                                icon={
                                  isCollapsed ? ArrowDown01Icon : ArrowUp01Icon
                                }
                                size={20}
                              />
                            </button>
                          </div>

                          {!isCollapsed && (
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                              {roomsInGroup.map((room) => (
                                <OTARoomCard
                                  key={
                                    room.physical_room_id ||
                                    room.core_physical_room_id
                                  }
                                  room={room}
                                />
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                    {otaManagement?.room_types?.map((roomType) => {
                      const groupId =
                        roomType.room_type_id || roomType.room_type_name;

                      return (
                        <div
                          key={groupId}
                          className="bg-white rounded-2xl border border-neutral-200 shadow-sm hover:shadow-md transition-all duration-200 p-5 flex flex-col justify-between"
                        >
                          {/* Header & Stats Section */}
                          <div className="space-y-3">
                            {/* Room Title */}
                            <h2 className="text-lg font-bold text-neutral-800 tracking-tight">
                              {roomType.room_type_name}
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

                            {/* Close Condition Status Alert Box */}
                            {roomType?.close_conditions?.length > 0 && (
                              <>
                                {roomType?.close_conditions?.map(
                                  (condition, idx) => {
                                    return (
                                      <div
                                        key={condition?.id || idx}
                                        className="mt-3 p-3 bg-red-50/70 border border-red-100 rounded-xl space-y-2"
                                      >
                                        <div className="flex justify-between items-center">
                                          <span className="text-xs font-medium text-red-700">
                                            Close Condition:{" "}
                                            <strong className="font-bold">
                                              {condition?.closed_room_count}{" "}
                                              Rooms
                                            </strong>
                                          </span>
                                          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-red-600 text-white shadow-xs">
                                            Closed
                                          </span>
                                        </div>
                                        {condition?.closure_mode ==
                                          "scheduled" && (
                                          <div className=" text-xs font-medium my-2">
                                            {condition?.start_date} to&nbsp;
                                            {condition?.end_date}
                                          </div>
                                        )}

                                        {/* Action Links for Closed State */}
                                        <div className="flex items-center justify-between pt-1 border-t border-red-100/60">
                                          {condition?.closure_mode !=
                                            "scheduled" && (
                                            <button
                                              type="button"
                                              onClick={() => {
                                                setSelectedRoomType(condition);
                                                setIsReopenModal(true);
                                              }}
                                              className="text-xs font-bold text-emerald-600 hover:text-emerald-700 hover:underline transition-colors cursor-pointer"
                                            >
                                              Reopen
                                            </button>
                                          )}

                                          <button
                                            type="button"
                                            onClick={() => {
                                              setSelectedRoomType(condition);
                                              setIsModalOpen(true);
                                            }}
                                            className="p-1 text-red-500 hover:text-red-700 hover:bg-red-100/50 rounded-lg transition-colors cursor-pointer"
                                            title="Delete condition"
                                          >
                                            <HugeiconsIcon
                                              icon={Delete02Icon}
                                              size={16}
                                            />
                                          </button>
                                        </div>
                                      </div>
                                    );
                                  },
                                )}
                              </>
                            )}
                          </div>

                          {/* Card Footer Actions */}
                          <div className="pt-4 mt-4 border-t border-neutral-100 flex items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedRoomType(roomType);
                                setIsAddRoomOpen(true);
                              }}
                              className="flex-1 sm:flex-none px-4 py-2 text-xs font-semibold text-blue-600 bg-blue-50/80 hover:bg-blue-100/80 border border-blue-200/60 rounded-xl transition-all cursor-pointer text-center"
                            >
                              + Add Room
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                setSelectedRoomType(roomType);
                                setIsCloseModalOpen(true);
                              }}
                              className="flex-1 sm:flex-none px-4 py-2 text-xs font-semibold text-rose-600 bg-rose-50/80 hover:bg-rose-100/80 border border-rose-200/60 rounded-xl transition-all cursor-pointer text-center"
                            >
                              Close Room
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {/* BOOKINGS TAB CONTENT */}
        {activeTab === "bookings" && (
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
                onChange={(e) => {
                  const value = e.target.value;
                  setSearchQuery(value);
                  if (activeTab === "bookings") {
                    debouncedSearchRecord(businessId, value);
                  }
                }}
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
                {recordData?.map((group) => (
                  <div key={group?.check_in} className="space-y-3">
                    <h3 className="text-sm sm:text-base font-bold text-neutral-800">
                      {group?.check_in}
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {group?.rooms?.map((room) => (
                        <div
                          key={room?.id}
                          onClick={() => {
                            navigate(`/booking-details/${room?.booking_id}`, {
                              state: {
                                values: {
                                  ...room,
                                },
                              },
                            });
                          }}
                        >
                          <OTABookingCard
                            booking={room}
                            onConfirmStatus={handleConfirmBookingStatus}
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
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

      <OTARoomCloseModal
        isOpen={isCloseModalOpen}
        onClose={() => setIsCloseModalOpen(false)}
        roomTypeId={selectedRoomType?.room_type_id}
        maxAvailableRooms={selectedRoomType?.available_rooms}
        roomTypeName={selectedRoomType?.room_type_name}
      />

      <AddRoomModalForOTA
        isOpen={isAddRoomOpen}
        onClose={() => setIsAddRoomOpen(false)}
        roomType={selectedRoomType}
        onSave={(data) => {
          dispatch(
            manageOTARoom({
              business_id: businessId,
              data: {
                room_types: [
                  {
                    room_type_id: data?.room_type_id,
                    total_rooms: data?.total_rooms,
                  },
                ],
              },
            }),
          ).then((response) => {
            if (_.endsWith(response.type, "fulfilled")) {
              message.success("Success");
              setIsAddRoomOpen(false);
              dispatch(
                getOTARoom({ business_id: businessId, timeline_status: "all" }),
              );
            } else {
              message.error("Error");
            }
          });
        }}
      />

      <DeleteConfirmModal
        open={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onConfirm={() => {
          setIsDeleting(true);
          dispatch(
            deleteRoomForOta({
              id: selectedRoomType?.id,
              business_id: businessId,
            }),
          )
            .then((response) => {
              if (_.endsWith(response.type, "fulfilled")) {
                message.success("Success");
                setIsModalOpen(false);
                dispatch(
                  getOTARoom({
                    business_id: businessId,
                    timeline_status: "all",
                  }),
                );
              } else {
                message.error("Error");
              }
            })
            .finally(() => {
              setIsDeleting(false);
            });
        }}
        loading={isDeleting}
        title={`Delete ${selectedRoomType?.room_type_name || ""} ?`}
      />

      <ReopenModal
        open={isReopenModal}
        onClose={() => setIsReopenModal(false)}
        onConfirm={() => {
          setIsReopen(true);
          dispatch(
            reopenRoomForOta({
              id: selectedRoomType?.id,
              business_id: businessId,
            }),
          )
            .then((response) => {
              if (_.endsWith(response.type, "fulfilled")) {
                message.success("Success");
                setIsReopenModal(false);
                dispatch(
                  getOTARoom({
                    business_id: businessId,
                    timeline_status: "all",
                  }),
                );
              } else {
                message.error("Error");
              }
            })
            .finally(() => {
              setIsReopen(false);
            });
        }}
        loading={isReopen}
        title={`Reopen ${selectedRoomType?.room_type_name || ""} ?`}
      />
    </div>
  );
}
