import React from "react";
import { Dropdown, Tag } from "antd";
import { HugeiconsIcon } from "@hugeicons/react";
import { MoreVerticalCircle01Icon } from "@hugeicons/core-free-icons";
import { DEFAULT_MENU_ITEMS } from "../../utils/helpers";

export const OTABookingStatusDropdown = ({
  booking,
  onSelectStatus,
  items = DEFAULT_MENU_ITEMS,
  className = "",
}) => {
  if (booking?.check_in_date_status === "past") {
    return null;
  }

  if (booking?.hotel_ota_status == null || booking?.hotel_ota_status == "") {
    const menuItems = items.map((item) => ({
      ...item,
      onClick: ({ key, domEvent }) => {
        domEvent?.stopPropagation();
        onSelectStatus?.(key, domEvent);
      },
    }));

    return (
      <div
        onClick={(e) => e.stopPropagation()}
        className={`flex items-center gap-1.5 z-50  ${className}`}
      >
        <Dropdown
          menu={{ items: menuItems }}
          trigger={["click"]}
          placement="topRight"
        >
          <button
            type="button"
            className="bg-neutral-300 hover:bg-neutral-400/70 rounded p-2 transition-colors cursor-pointer"
          >
            <HugeiconsIcon
              icon={MoreVerticalCircle01Icon}
              size={16}
              className="text-slate-600 shrink-0"
            />
          </button>
        </Dropdown>
      </div>
    );
  }

  return (
    <div
      className={`flex items-center gap-1.5 text-xs font-semibold text-red-700 capitalize ${className}`}
    >
      <Tag
        color="red"
        variant="solid"
        className="font-semibold uppercase rounded-full px-3 py-0.5 border-none bg-orange-100 text-orange-600"
      >
        {booking?.hotel_ota_status_label}
      </Tag>
    </div>
  );
};
