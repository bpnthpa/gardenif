import { BrowserRouter, Route, Routes } from 'react-router-dom'
import './App.css'
import Homepage from './Homepage'
import Signup from './SignUp'
import Signin from './SignIn'
import Dashboard from './Dashboard'
import SignOut from './SignOut'
import Device from './Device'

export default function App() {
  return (
    <>
      <BrowserRouter>
        <Routes>
          <Route path="/signup" element={<Signup />} />
          <Route path="/signin" element={<Signin />} />
          <Route path="/signout" element={<SignOut />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/device/:id" element={<Device />} />
          <Route path="*" element={<Homepage />} />
        </Routes>
      </BrowserRouter>
    </>
  )
}


