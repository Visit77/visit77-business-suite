import React from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { Card, Typography, message } from "antd";
import { RightOutlined } from "@ant-design/icons";
import { TabNavigation } from "../components/TabNavigation";

const { Text, Title } = Typography;

const SETUP_TABS = [
  { id: "pms", label: "PMS" },
  { id: "bookings", label: "Bookings" },
  { id: "notifications", label: "Notifications" },
  { id: "room-setup", label: "Room Setup", to: "/hourly" },
];

const SETUP_CARDS = [
  {
    id: "room-rate",
    title: "Room Rate",
    description: "Set the room rate for hourly stays.",
    path: "/hourly/room-rate",
  },
  {
    id: "room-quantity",
    title: "Room Quantity",
    description:
      "Enter the total number of rooms available for hourly bookings.",
    path: "/hourly/room-quantity",
  },
];

const SetupCard = ({ title, description, onClick }) => (
  <Card
    hoverable
    onClick={onClick}
    className="rounded-2xl! border! mb-2! border-gray-200! shadow-sm! hover:border-neutral-500! hover:shadow-md! transition-all! duration-200!"
  >
    <div className="flex items-center justify-between">
      <div>
        <Title level={5} className="text-gray-900! mb-1! font-medium!">
          {title}
        </Title>
        <Text className="text-gray-500 text-sm font-medium!">
          {description}
        </Text>
      </div>
      <div className="text-gray-400">
        <RightOutlined className="text-base font-medium" />
      </div>
    </div>
  </Card>
);

const HourlyRoomSetup = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const onRoomSetupTab =
    location.pathname.replace(/\/+$/, "") === "/hourly/room-setup";

  const handleTabClick = (tab) => {
    message.info(`${tab.label} is not available yet.`);
  };

  const handleCardClick = (card) => {
    if (card.comingSoon) {
      message.info(`${card.title} setup is not available yet.`);
      return;
    }
    navigate(card.path);
  };

  return (
    <div className="">
      <TabNavigation
        tabs={SETUP_TABS}
        onTabClick={handleTabClick}
        className={`mb-3`}
      />
      {onRoomSetupTab ? (
        <div className="p-5 max-w-2xl mx-auto space-y-4">
          {SETUP_CARDS.map((card) => (
            <SetupCard
              key={card.id}
              title={card.title}
              description={card.description}
              onClick={() => handleCardClick(card)}
            />
          ))}
        </div>
      ) : (
        <Outlet />
      )}
    </div>
  );
};

export default HourlyRoomSetup;
