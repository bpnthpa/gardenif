import { BrowserRouter, Route, Routes } from 'react-router-dom'
import './App.css'
import Homepage from './Homepage'
import Signup from './Signup'
import Signin from './Signin'
import Dashboard from './Dashboard'

export default function App() {
  return (
    <>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Homepage />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/signin" element={<Signin />} />
          <Route path="/dashboard" element={<Dashboard />} />

        </Routes>
      </BrowserRouter>
    </>
  )
}


