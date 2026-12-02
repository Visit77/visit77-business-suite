import React from "react";
import { NavLink } from "react-router-dom";

export const TabNavigation = () => {
  const tabs = [
    {
      id: "rooms",
      label: "Rooms",
      to: "/ota-revenue/management/rooms",
      end: true,
    },
    {
      id: "bookings",
      label: "Bookings",
      to: "/ota-revenue/management/bookings",
    },
    {
      id: "guests",
      label: "Guests",
      to: "/ota-revenue/management/guests",
    },
    {
      id: "notifications",
      label: "Notifications",
      to: "/ota-revenue/management/notifications",
    },
  ];

  return (
    <div className="border-b border-neutral-200 bg-white px-6">
      <nav className="flex gap-8">
        {tabs.map((tab) => (
          <NavLink
            key={tab.id}
            to={tab.to}
            end={tab.end}
            className={({ isActive }) =>
              `py-4 px-1 font-semibold text-sm relative transition-colors ${
                isActive
                  ? "text-blue-600"
                  : "text-neutral-500 hover:text-neutral-700"
              }`
            }
          >
            {({ isActive }) => (
              <>
                {tab.label}
                {isActive && (
                  <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 rounded-t-md" />
                )}
              </>
            )}
          </NavLink>
        ))}
      </nav>
    </div>
  );
};
