import { getAboutUser } from "@/config/redux/action/authAction";
import { getAllPost } from "@/config/redux/action/postAction";
import UserLayout from "@/layout/UserLayout";
import DashboardLayout from "@/layout/DashboardLayout";
import { useRouter } from "next/router";
import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

export default function Dashboard() {
  const router = useRouter();

  const dispatch = useDispatch();

  const authState = useSelector((state) => state.auth);

  const [isTokenThere, setIsTokenThere] = useState(false);

  useEffect(() => {
    if (localStorage.getItem("token") === null) {
      router.push("/login");
    }
    setIsTokenThere(true);
  }, []);

  useEffect(() => {
    if (isTokenThere) {
      dispatch(getAllPost());
      dispatch(getAboutUser({ token: localStorage.getItem("token") }));
    }
  }, [isTokenThere]);

  console.log("authState.user:", authState.user);

  return (
    <UserLayout>
    

    <DashboardLayout>
      <div>
        <h1>Dashbaord</h1>
      </div>
    </DashboardLayout>

    </UserLayout>
  );
}
