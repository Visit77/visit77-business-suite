import React, { useMemo, useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { FilterIcon } from "@hugeicons/core-free-icons";
import { Dropdown, Pagination } from "antd";
import { OTANotificationCard } from "./card/OTANotificationCard";
import OTANotificationConfirmModal from "./modal/OTANotificationConfirmModal";

const formatFullDate = (dateStr) => {
  if (!dateStr) return "";
  const date = new Date(dateStr);
  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

export const OTANotificationList = ({
  notifications = [],
  filterType = "all",
  onFilterChange,
  onSelectBooking,
  onConfirmMarkAsNoted,
  onConfirmRemoveNotification,
  isActionLoading = false,
  currentPage = 1,
  pageSize = 10,
  total = 0,
  onPageChange,
  isPending,
}) => {
  const [confirmState, setConfirmState] = useState({
    open: false,
    type: null, // "mark_as_noted" | "remove_notification"
    item: null,
  });

  const groupedNotifications = useMemo(() => {
    const list = Array.isArray(notifications)
      ? notifications
      : notifications?.results || [];

    const activeItems = list.filter((item) => !item.is_deleted);

    const groups = {};
    activeItems.forEach((item) => {
      const dateKey = formatFullDate(item.created);
      if (!groups[dateKey]) {
        groups[dateKey] = [];
      }
      groups[dateKey].push(item);
    });

    return Object.entries(groups);
  }, [notifications]);

  const filterMenuItems = [
    { key: "ota", label: "All" },
    { key: "ota", label: "New" },
    { key: "cancelled", label: "Cancel" },
    { key: "updated", label: "Updated" },
  ];

  const openConfirmModal = (type, item) => {
    setConfirmState({
      open: true,
      type,
      item,
    });
  };

  const closeConfirmModal = () => {
    if (isActionLoading) return;
    setConfirmState({
      open: false,
      type: null,
      item: null,
    });
  };

  const handleConfirm = async () => {
    const { type, item } = confirmState;
    if (!item) return;

    if (type === "mark_as_noted") {
      await onConfirmMarkAsNoted?.(item);
    } else if (type === "remove_notification") {
      await onConfirmRemoveNotification?.(item);
    }

    setConfirmState({
      open: false,
      type: null,
      item: null,
    });
  };

  const isRemoveAction = confirmState.type === "remove_notification";

  return (
    <div className="">
      <div className="flex justify-end items-center">
        <Dropdown
          menu={{
            items: filterMenuItems,
            selectedKeys: [filterType],
            onClick: ({ key }) => onFilterChange?.(key),
          }}
          trigger={["click"]}
          placement="bottomRight"
        >
          <button
            type="button"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs sm:text-sm font-semibold text-indigo-700 bg-indigo-50/60 hover:bg-indigo-100/70 border border-indigo-200 rounded-lg transition-colors cursor-pointer"
          >
            <HugeiconsIcon icon={FilterIcon} size={15} />
            <span>Filter</span>
          </button>
        </Dropdown>
      </div>
      {isPending ? (
        <div className="p-8 text-center text-slate-500 font-medium">
          Loading...
        </div>
      ) : (
        <>
          {groupedNotifications.length === 0 ? (
            <div className="p-10 text-center text-sm text-neutral-400">
              No notifications found.
            </div>
          ) : (
            <>
              {groupedNotifications.map(([dateHeader, items]) => (
                <div key={dateHeader} className="my-2">
                  {/* Date Section Header */}
                  <div className="flex items-center justify-between px-4 sm:px-6 py-3.5 bg-neutral-50/70 border-b border-neutral-200/80">
                    <h3 className="text-sm sm:text-base font-bold text-neutral-800">
                      {dateHeader}
                    </h3>
                  </div>

                  {/* Notification Items under this Date */}
                  <div className="divide-y divide-neutral-100">
                    {items.map((item) => (
                      <OTANotificationCard
                        key={item.id}
                        item={item}
                        onSelectBooking={onSelectBooking}
                        onRequestMarkAsNoted={(targetItem) =>
                          openConfirmModal("mark_as_noted", targetItem)
                        }
                        onRequestRemove={(targetItem) =>
                          openConfirmModal("remove_notification", targetItem)
                        }
                      />
                    ))}
                  </div>
                </div>
              ))}

              {total > 0 && (
                <div className="flex justify-end items-center pt-4 pb-2 px-2">
                  <Pagination
                    current={currentPage}
                    pageSize={pageSize}
                    total={total}
                    showSizeChanger
                    pageSizeOptions={["10", "20", "50"]}
                    onChange={(page, nextPageSize) => {
                      onPageChange?.(page, nextPageSize);
                    }}
                  />
                </div>
              )}
            </>
          )}
        </>
      )}
      <OTANotificationConfirmModal
        open={confirmState.open}
        onClose={closeConfirmModal}
        onConfirm={handleConfirm}
        loading={isActionLoading}
        title={
          isRemoveAction
            ? "Remove this notification?"
            : "Mark this notification as Noted?"
        }
        description={
          isRemoveAction
            ? "Are you sure you want to remove this notification from your list?"
            : "This notification will be marked as Noted."
        }
        confirmText={isRemoveAction ? "Remove" : "Mark as Noted"}
        confirmType={isRemoveAction ? "danger" : "primary"}
      />
    </div>
  );
};
