import React, { useEffect, useState } from "react";
import { Modal, Button, Spin, Empty, Checkbox, message } from "antd";
import { useDispatch } from "react-redux";
import * as _ from "lodash-es";
import {
  extractRoomTypeList,
  getHourlyRoomTypes,
  saveHourlyRoomTypes,
} from "../../store/slices/hourlyPackageSlice";
import { apiErrorMessage } from "../../utils/hourlyRates";
import { API_URL } from "../../constants";

const SelectRoomTypesModal = ({
  open,
  onClose,
  businessId,
  packageId,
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
    if (!open || !businessId || !packageId) return undefined;

    let active = true;
    setLoading(true);
    setLoadError("");
    setRooms([]);
    setSelectedIds([]);
    setInitialIds([]);

    dispatch(
      getHourlyRoomTypes({ business_id: businessId, package_id: packageId }),
    ).then((res) => {
      if (!active) return;
      setLoading(false);
      if (_.endsWith(res.type, "fulfilled")) {
        const list = extractRoomTypeList(res.payload);
        const ids = list
          .filter((room) => room?.is_selected)
          .map((room) => String(room.id));
        setRooms(list);
        setSelectedIds(ids);
        setInitialIds(ids);
      } else {
        setLoadError(
          apiErrorMessage(res.payload, "Failed to load room types."),
        );
      }
    });

    return () => {
      active = false;
    };
  }, [open, businessId, packageId, dispatch]);

  const toggleRoom = (roomId) => {
    setSelectedIds((prev) =>
      prev.includes(roomId)
        ? prev.filter((id) => id !== roomId)
        : [...prev, roomId],
    );
  };

  const handleSave = async () => {
    if (saving) return;

    const original = new Set(initialIds);
    const current = new Set(selectedIds);
    const data = {
      selected_room_type_ids: [...current]
        .filter((id) => !original.has(id))
        .map(Number),
      deselected_room_type_ids: [...original]
        .filter((id) => !current.has(id))
        .map(Number),
    };

    setSaving(true);
    try {
      const res = await dispatch(
        saveHourlyRoomTypes({
          business_id: businessId,
          package_id: packageId,
          data,
        }),
      );
      if (_.endsWith(res.type, "fulfilled")) {
        message.success("Room types saved.");
        onSaved?.();
        onClose();
      } else {
        message.error(
          apiErrorMessage(res.payload, "Failed to save room types."),
        );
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
        <div className="text-lg font-medium text-slate-800">
          Select Room Types
        </div>
      }
      open={open}
      onCancel={handleClose}
      footer={null}
      centered
      width={560}
    >
      <div className="flex items-center justify-between mb-3">
        <span className="text-sm font-medium text-slate-500">
          Selected:{" "}
          <span className="font-semibold text-slate-800">
            {selectedIds.length}
          </span>
        </span>
      </div>

      {loading ? (
        <div className="flex justify-center items-center py-12">
          <Spin tip="Loading room types..." />
        </div>
      ) : loadError ? (
        <div className="text-center py-8 text-red-500">{loadError}</div>
      ) : rooms.length === 0 ? (
        <Empty description="No room types found" className="py-8" />
      ) : (
        <div className="grid grid-cols-1 gap-3 w-full max-h-80 overflow-y-auto p-1">
          {rooms.map((room) => {
            const roomId = String(room.id);
            const checked = selectedIds.includes(roomId);
            return (
              <label
                key={roomId}
                className={`flex items-center gap-3 p-3 rounded-xl border transition-all cursor-pointer ${
                  checked
                    ? "border-primary/60 bg-primary/5"
                    : "border-slate-200 bg-slate-50/50 hover:border-primary/50 hover:bg-slate-100/50"
                }`}
              >
                <Checkbox
                  checked={checked}
                  onChange={() => toggleRoom(roomId)}
                />
                {room.cover_image_url ? (
                  <img
                    src={`${API_URL}${room.cover_image_url}`}
                    alt=""
                    className="w-10 h-10 rounded-lg object-cover shrink-0"
                  />
                ) : (
                  <span className="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center text-slate-400 text-xs shrink-0">
                    RT
                  </span>
                )}
                <span className="font-semibold text-sm text-slate-800">
                  {room.name || room.title || "Room type"}
                </span>
              </label>
            );
          })}
        </div>
      )}

      <div className="flex items-center justify-end space-x-3 border-t border-slate-100 pt-4 mt-4">
        <Button
          onClick={handleClose}
          disabled={saving}
          className="rounded-xl px-5 h-10 font-medium"
        >
          Cancel
        </Button>
        <Button
          type="primary"
          onClick={handleSave}
          loading={saving}
          disabled={loading || !!loadError}
          className="bg-primary hover:bg-primary-container rounded-xl px-6 h-10 font-medium"
        >
          Save
        </Button>
      </div>
    </Modal>
  );
};

export default SelectRoomTypesModal;
