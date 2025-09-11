import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  id: null,
  userName: null,
  email: null,
  role: null,   // optional: useful if you want roles from BoardCollaborator
};

const userSlice = createSlice({
  name: "user",
  initialState,
  reducers: {
    addUser: (state, action) => {
      const { id, userName, email, role } = action.payload;
    //   state.id = id;
      state.userName = userName;
      state.email = email;
    //   state.role = role || null;
    },
    removeUser: (state) => {
  
      state.userName = null;
      state.email = null;
      
    },
  },
});

export const { addUser, removeUser } = userSlice.actions;
export default userSlice.reducer;
