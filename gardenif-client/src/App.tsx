import { useState } from 'react';
import './App.css';
import Dashboard from './pages/Dashboard';
import SignInBox from './pages/SignInBox';
import { EnumUiTypes } from './interfaces';
import { stringToKeyValuePair } from './utilities';
import SignUpBox from './pages/SignUpBox';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Layout } from './pages/Layout';

console.log(document.cookie);
console.log(JSON.stringify(stringToKeyValuePair(document.cookie, ";", "="), null, 2));

function App() {
  const cookies = stringToKeyValuePair(document.cookie, ";", "=");



  return (
    <>
      <BrowserRouter>
        <Routes>
          <Route path='/' element={<Dashboard />} />
          <Route path='dashboard' element={<Dashboard />} />
          <Route path='signin' element={<SignInBox />} />
          <Route path='signup' element={<SignUpBox />} />
        </Routes>
      </BrowserRouter>
    </>
  )
}

export default App;
