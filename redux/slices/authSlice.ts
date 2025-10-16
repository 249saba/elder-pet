import { createSlice } from "@reduxjs/toolkit";
import { userInfo } from "os";

const initialState = {
  loading: false,
  userInfo: {
    availability: {},
    createdAt: "",
    email: "",
    isVerified: false,
    isCompleted:false,isApprove:false,
    liscenceImages: [],
    phoneNumber: "",
    profilePicUrl: "",
    updatedAt: "",
    userName: "",
    userType: "",
    id: "",
    _id:"",
    role: null,
    password: "",
    accountId:"",
    connected_external_acc_id:"",
    connected_acc_id:"",
    isCompletedPaymentSetup:false,

  },
  accessToken: null,
  //   role: null,
  //   error: null,
  //   isAuthenticated: false,
  //   password: "",
};
export const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setUserInfo: (state, action) => {
      state.loading = action?.payload?.user ? true : false;
        state.userInfo = {
          ...state.userInfo,
          ...action.payload.user,
             ...(action.payload.userName && { userName: action.payload.userName }),
               ...(action.payload.phoneNumber && { phoneNumber: action.payload.phoneNumber }),
          ...(action.payload.password && { password: action.payload.password }),
          ...(action.payload.role && { role: action.payload.role }),
             ...(action.payload.accountId && { accountId: action.payload.accountId }),
        };
        state.loading = true;
      
      if (action.payload.accessToken) {
        state.accessToken = action.payload.accessToken;
      }
    },
    
    removeUserInfo: () => {
      return initialState;
    },
  },
});
export const { setUserInfo, removeUserInfo } = authSlice.actions;
export default authSlice.reducer;
