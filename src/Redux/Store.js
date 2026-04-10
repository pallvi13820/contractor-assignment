import { configureStore } from "@reduxjs/toolkit";
import rootreducer from "./RootReducer";



export const store = configureStore({
    reducer: rootreducer
  })
  