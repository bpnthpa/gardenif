import { useEffect, useState } from "react";
import Header from "./Header";
import { useNavigate } from "react-router-dom";
import { IDeviceInfo } from "../interfaces";
import DeviceList from "./DeviceList";
import DeviceDashboard from "./DeviceDashboard";

export default function Dashboard() {
    return (
        <>
            <Header />
            <h1>Dashboard</h1>
            <DeviceDashboard />
        </>
    )
}