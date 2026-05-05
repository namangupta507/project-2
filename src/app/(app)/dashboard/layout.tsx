"use client"

import { useEffect, type ReactNode } from "react";
import Sidebar from "@/src/components/layout/Sidebar";
import Header from "@/src/components/layout/Header";
import { usePathname } from "next/navigation";
import { startPendingUploads } from "@/src/lib/uploadManager";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "@/src/redux/store";
import NotesButton from "@/src/components/NotesButton";
import { GetMyLibraryApi } from "@/src/redux/actions/my-library/GetLibraryAction";
import { toast } from "react-toastify";
import { useSearch } from "../../context/SearchContext";
import { useSideBarContext } from "../../context/SidebarContext";
import { initNotifications } from "@/src/lib/notification";

export default function DashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  const { search } = useSearch()
  const pathname = usePathname();
  const dispatch = useDispatch<AppDispatch>()

  const { isSidebarHidden, toggleSidebar } = useSideBarContext();
  const { response: profileResponse } = useSelector((state: RootState) => state.userProfile)
  const { response: myLibraryResponse } = useSelector((state: RootState) => state.myLibrary)

  useEffect(() => {
    console.log("reached");

    const resumeUploads = async () => {
      const result = await startPendingUploads(dispatch);

      console.log(result, "result of pending uploads");

      if (result.successCount > 0) {
        toast.success(`${result.successCount} file(s) uploaded successfully`);
      }

      if (result.failedCount > 0) {
        toast.error(`${result.failedCount} file(s) failed to upload`);
      }
    };

    resumeUploads();
  }, [pathname]);

  // useEffect(() => {
  //   const timer = setTimeout(() => {
  //     dispatch(GetMyLibraryApi(search));
  //   }, 400);

  //   return () => clearTimeout(timer);
  // }, [search])

  useEffect(() => {
    initNotifications(dispatch);
  }, []);

  return (
    <div className="dashboard-layout">
      <Sidebar isOpen={isSidebarHidden} toggleSidebar={toggleSidebar} profileData={profileResponse} libraryData={myLibraryResponse} />

      <div className={`main-wrapper ${isSidebarHidden ? 'main-width' : ''}`}>
        <Header />
        <div className="content-wrapper">{children}</div>
        {
          pathname.includes('/dashboard/notes/material-detail') &&
          <NotesButton />
        }
      </div>
    </div>
  );
}
