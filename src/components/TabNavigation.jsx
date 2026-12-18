import React from "react";
import { NavLink } from "react-router-dom";

const DEFAULT_TABS = [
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

const tabClass = (isActive) =>
  `py-4 px-1 font-semibold text-sm relative transition-colors ${
    isActive ? "text-blue-600" : "text-neutral-500 hover:text-neutral-700"
  }`;

const ActiveUnderline = () => (
  <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 rounded-t-md" />
);

// Tabs with a `to` render as NavLinks; tabs without one render as plain
// buttons (hand them to `onTabClick` for coming-soon handling).
export const TabNavigation = ({ tabs = DEFAULT_TABS, onTabClick }) => {
  return (
    <div className="border-b border-neutral-200 bg-white px-6">
      <nav className="flex gap-8">
        {tabs.map((tab) =>
          tab.to ? (
            <NavLink
              key={tab.id}
              to={tab.to}
              end={tab.end}
              className={({ isActive }) => tabClass(isActive)}
            >
              {({ isActive }) => (
                <>
                  {tab.label}
                  {isActive && <ActiveUnderline />}
                </>
              )}
            </NavLink>
          ) : (
            <button
              key={tab.id}
              type="button"
              onClick={() => onTabClick?.(tab)}
              className="py-4 px-1 font-semibold text-sm relative transition-colors text-neutral-500 hover:text-neutral-700 bg-transparent border-0 cursor-pointer"
            >
              {tab.label}
            </button>
          ),
        )}
      </nav>
    </div>
  );
};
