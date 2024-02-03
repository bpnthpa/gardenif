import './App.css';
import Dashboard from './pages/Dashboard';
import SignInBox from './pages/SignInBox';
import SignUpBox from './pages/SignUpBox';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Layout } from './pages/Layout';
import DeviceMonitor from './pages/DeviceMonitor';

//console.log(document.cookie);
//console.log(JSON.stringify(stringToKeyValuePair(document.cookie, ";", "="), null, 2));

function App() {
  return (
    <>
      <BrowserRouter>
        <Routes>
          <Route path='/' element={<Layout />} />
          <Route path='dashboard' element={<Dashboard />} />
          <Route path='signin' element={<SignInBox />} />
          <Route path='signup' element={<SignUpBox />} />
          <Route path='dashboard/device/monitor' element={<DeviceMonitor />} />
        </Routes>
      </BrowserRouter>
    </>
  )
}

export default App;
