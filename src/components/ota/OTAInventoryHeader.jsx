import React from "react";
import { Link } from "react-router-dom";
import { Button, Radio } from "antd";
import { PlusOutlined } from "@ant-design/icons";

const INVENTORY_OPTIONS = [
  { label: "OTA Only", value: "room_type_count" },
  { label: "OTA+PMS", value: "physical_room" },
];

export const OTAInventoryHeader = ({ value, onChange }) => (
  <div className="flex justify-between items-center">
    <Radio.Group
      block
      options={INVENTORY_OPTIONS}
      value={value}
      optionType="button"
      buttonStyle="solid"
      onChange={(event) => onChange?.(event.target.value)}
    />

    {value == "physical_room" && (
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
);
