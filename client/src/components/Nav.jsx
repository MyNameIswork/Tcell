import { Outlet } from "react-router-dom";
import HeaderBar from "./HeaderBar";

export default function Nav() {
  return (
    <div className="">
      <HeaderBar />
      <Outlet />
    </div>
  );
}
