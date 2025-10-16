import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  petInfo: { name: "", id: "", ownerId: "", profile: "" },
};
export const petSlice = createSlice({
  name: "pet",
  initialState,
  reducers: {
    setPetInfo: (state, action) => {
      state.petInfo = {
        name: action?.payload?.petName,
        id: action?.payload?._id,
        ownerId: action?.payload?.ownerId,
        profile: action?.payload?.image,
      };
    },
  },
});
export const { setPetInfo } = petSlice.actions;
export default petSlice.reducer;
