import { combineReducers } from "@reduxjs/toolkit";
import authSlice from './authSlice'
import jobsSlice from './jobsSlice'
import notesSlice from './notesSlice'
import syncSlice from './syncSlice'

const rootReducer = combineReducers({
   auth: authSlice,
   jobs: jobsSlice,
   notes: notesSlice,
   sync: syncSlice,
})

export default rootReducer;