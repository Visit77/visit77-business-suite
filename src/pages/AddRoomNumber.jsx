import React, { useEffect, useState } from "react";
import AddRoomNumberForm from "../components/form/AddRoomNumberForm";
import { useDispatch, useSelector } from "react-redux";
import { getOneRoomType, roomTypeSelector } from "../store/slices/roomTypeSlice";
import { useNavigate, useParams } from "react-router-dom";
import PageLoading from "../components/PageLoading";
import { selectBusinessId } from "../store/slices/businessSlice";
import { getHotelBuilding } from "../store/slices/buildingSlice";
import { createPhysicalRoom } from "../store/slices/physicalRoomSlice";
import { message } from "antd";
import * as _ from "lodash-es";

export default function AddRoomNumber() {
  const { id } = useParams();
  const businessId = useSelector(selectBusinessId);
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (id) {
      dispatch(getOneRoomType(id));
    }
    dispatch(
      getHotelBuilding({
        business_id: businessId,
      }),
    );
  }, [dispatch, id, businessId]);

  const { details: roomTypeData, isPending: isLoadingRoomType } =
    useSelector(roomTypeSelector);

  if (isLoadingRoomType) {
    return <PageLoading message="Loading room data..." />;
  }

  const handleSubmit = async (values) => {
    setLoading(true);
    dispatch(
      createPhysicalRoom({
        data: {
          business_id: businessId,
          room_type_id: id,
          ...values,
          beds: [
            {
              bed_type_id: values?.beds,
              quantity: values?.bed_quantity,
            },
          ],
        },
      }),
    ).then((res) => {
      if (_.endsWith(res.type, "fulfilled")) {
        message.success("Success !");
        navigate(-1);
      } else {
      }
    });
    setLoading(false);
  };

  return (
    <div>
      <AddRoomNumberForm
        roomType={roomTypeData}
        onSubmit={handleSubmit}
        loading={loading}
      />
    </div>
  );
}
