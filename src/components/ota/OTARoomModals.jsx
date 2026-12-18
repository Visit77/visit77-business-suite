import React, { useState } from "react";
import { message } from "antd";
import { useDispatch } from "react-redux";
import * as _ from "lodash-es";
import AddRoomModalForOTA from "../modal/AddRoomModalForOTA";
import OTARoomCloseModal from "../modal/OTARoomCloseModal";
import DeleteConfirmModal from "../modal/DeleteConfirmModal";
import ReopenModal from "../modal/ReopenModal";
import {
  deleteRoomForOta,
  manageOTARoom,
  reopenRoomForOta,
} from "../../store/slices/otaManagementSlice";

// All room related modals of the OTA rooms tab. `open` keys:
// closeRoom | addRoom | deleteCondition | reopenCondition.
export const OTARoomModals = ({
  businessId,
  selectedRoomType,
  open = {},
  onClose,
  onRoomsChanged,
}) => {
  const dispatch = useDispatch();
  const [isDeleting, setIsDeleting] = useState(false);
  const [isReopening, setIsReopening] = useState(false);

  const closeModal = (name) => onClose?.(name);

  const refreshRooms = () => onRoomsChanged?.();

  const handleAddRoom = (data) => {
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
        closeModal("addRoom");
        refreshRooms();
      } else {
        message.error("Error");
      }
    });
  };

  const handleDeleteCondition = () => {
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
          closeModal("deleteCondition");
          refreshRooms();
        } else {
          message.error("Error");
        }
      })
      .finally(() => {
        setIsDeleting(false);
      });
  };

  const handleReopen = () => {
    setIsReopening(true);
    dispatch(
      reopenRoomForOta({
        id: selectedRoomType?.id,
        business_id: businessId,
      }),
    )
      .then((response) => {
        if (_.endsWith(response.type, "fulfilled")) {
          message.success("Success");
          closeModal("reopenCondition");
          refreshRooms();
        } else {
          message.error("Error");
        }
      })
      .finally(() => {
        setIsReopening(false);
      });
  };

  return (
    <>
      <OTARoomCloseModal
        isOpen={Boolean(open.closeRoom)}
        onClose={() => closeModal("closeRoom")}
        roomTypeId={selectedRoomType?.room_type_id}
        maxAvailableRooms={selectedRoomType?.available_rooms}
        roomTypeName={selectedRoomType?.room_type_name}
      />

      <AddRoomModalForOTA
        isOpen={Boolean(open.addRoom)}
        onClose={() => closeModal("addRoom")}
        roomType={selectedRoomType}
        onSave={handleAddRoom}
      />

      <DeleteConfirmModal
        open={Boolean(open.deleteCondition)}
        onClose={() => closeModal("deleteCondition")}
        onConfirm={handleDeleteCondition}
        loading={isDeleting}
        title={`Delete ${selectedRoomType?.room_type_name || ""} ?`}
      />

      <ReopenModal
        open={Boolean(open.reopenCondition)}
        onClose={() => closeModal("reopenCondition")}
        onConfirm={handleReopen}
        loading={isReopening}
        title={`Reopen ${selectedRoomType?.room_type_name || ""} ?`}
      />
    </>
  );
};
