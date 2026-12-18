import React, { useEffect, useState } from "react";
import { Modal, Button, Spin, Empty, Checkbox, message } from "antd";
import { useDispatch } from "react-redux";
import * as _ from "lodash-es";
import {
  extractRoomSelectionList,
  getHourlyRoomSelection,
  saveHourlyRooms,
} from "../../store/slices/hourlyManagementSlice";
import { apiErrorMessage } from "../../utils/hourlyRates";

const AddHourlyRoomsModal = ({
  open,
  onClose,
  businessId,
  roomTypeId,
  roomTypeName,
  onSaved,
}) => {
  const dispatch = useDispatch();
  const [rooms, setRooms] = useState([]);
  const [selectedIds, setSelectedIds] = useState([]);
  const [initialIds, setInitialIds] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open || !businessId || !roomTypeId) return undefined;

    let active = true;
    setLoading(true);
    setLoadError("");
    setRooms([]);
    setSelectedIds([]);
    setInitialIds([]);

    dispatch(
      getHourlyRoomSelection({
        business_id: businessId,
        room_type_id: roomTypeId,
      }),
    ).then((res) => {
      if (!active) return;
      setLoading(false);
      if (_.endsWith(res.type, "fulfilled")) {
        const list = extractRoomSelectionList(res.payload);
        const ids = list
          .filter((room) => room?.is_selected)
          .map((room) => String(room.id));
        setRooms(list);
        setSelectedIds(ids);
        setInitialIds(ids);
      } else {
        setLoadError(apiErrorMessage(res.payload, "Failed to load rooms."));
      }
    });

    return () => {
      active = false;
    };
  }, [open, businessId, roomTypeId, dispatch]);

  const allSelected = rooms.length > 0 && selectedIds.length === rooms.length;
  const typeName =
    roomTypeName || rooms[0]?.room_type_name || "Standard Room";

  const toggleRoom = (roomId) => {
    setSelectedIds((prev) =>
      prev.includes(roomId)
        ? prev.filter((id) => id !== roomId)
        : [...prev, roomId],
    );
  };

  const toggleSelectAll = () => {
    setSelectedIds(allSelected ? [] : rooms.map((room) => String(room.id)));
  };

  const handleSave = async () => {
    if (saving) return;

    const original = new Set(initialIds);
    const current = new Set(selectedIds);
    const data = {
      selected_room_ids: [...current]
        .filter((id) => !original.has(id))
        .map(Number),
      deselected_room_ids: [...original]
        .filter((id) => !current.has(id))
        .map(Number),
    };

    setSaving(true);
    try {
      const res = await dispatch(
        saveHourlyRooms({
          business_id: businessId,
          room_type_id: roomTypeId,
          data,
        }),
      );
      if (_.endsWith(res.type, "fulfilled")) {
        message.success("Rooms saved.");
        onSaved?.();
        onClose();
      } else {
        message.error(apiErrorMessage(res.payload, "Failed to save rooms."));
      }
    } finally {
      setSaving(false);
    }
  };

  const handleClose = () => {
    if (saving) return;
    onClose();
  };

  return (
    <Modal
      title={
        <div className="flex items-center justify-between gap-3">
          <span className="text-base font-bold text-gray-900">Add Room</span>
          <span className="text-sm font-semibold text-green-600">
            Selected: {selectedIds.length}
          </span>
        </div>
      }
      open={open}
      onCancel={handleClose}
      footer={null}
      centered
      width={640}
    >
      {loading ? (
        <div className="flex justify-center items-center py-12">
          <Spin tip="Loading rooms..." />
        </div>
      ) : loadError ? (
        <div className="text-center py-8 text-red-500">{loadError}</div>
      ) : rooms.length === 0 ? (
        <Empty description="No rooms found" className="py-8" />
      ) : (
        <>
          <label className="flex items-center gap-3 py-2.5 px-1 border-b border-slate-100 cursor-pointer">
            <Checkbox checked={allSelected} onChange={toggleSelectAll} />
            <span className="text-sm font-medium text-slate-700">
              Select All {typeName}
            </span>
          </label>

          <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
            {rooms.map((room) => {
              const roomId = String(room.id);
              const checked = selectedIds.includes(roomId);
              return (
                <label
                  key={roomId}
                  className="flex items-center gap-3 py-2.5 px-1 cursor-pointer"
                >
                  <Checkbox
                    checked={checked}
                    onChange={() => toggleRoom(roomId)}
                  />
                  <span
                    className={`text-sm font-semibold w-24 shrink-0 ${
                      checked ? "text-green-600" : "text-slate-800"
                    }`}
                  >
                    #{room.room_number}
                  </span>
                  <span className="text-sm text-slate-500 w-20 shrink-0">
                    {room.floor}
                  </span>
                  <span className="text-sm text-slate-700 flex-1 text-right">
                    {room.building}
                  </span>
                </label>
              );
            })}
          </div>
        </>
      )}

      <div className="flex items-center justify-center gap-4 border-t border-slate-100 pt-4 mt-4">
        <Button
          onClick={handleClose}
          disabled={saving}
          className="min-w-32 rounded-xl px-8 h-10 font-medium bg-gray-100 hover:bg-gray-200 border-none text-gray-700"
        >
          Cancel
        </Button>
        <Button
          type="primary"
          onClick={handleSave}
          loading={saving}
          disabled={loading || !!loadError}
          className="min-w-32 rounded-xl px-8 h-10 font-medium bg-blue-600 hover:bg-blue-700"
        >
          Save
        </Button>
      </div>
    </Modal>
  );
};

export default AddHourlyRoomsModal;
