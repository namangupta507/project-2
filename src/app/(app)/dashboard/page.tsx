"use client"

import { GetMyLibraryApi } from "@/src/redux/actions/my-library/GetLibraryAction";
import { AppDispatch, RootState } from "@/src/redux/store";
import { useLibraryStore } from "@/src/zustand/libraryStore";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useSearch } from "../../context/SearchContext";
import { PulseLoader } from "react-spinners";

export default function DashboardPage() {
  const router = useRouter()
  const dispatch = useDispatch<AppDispatch>()
  const { search } = useSearch()
  const { selectedLibraryTitle } = useLibraryStore()
  const [userData, setUserData] = useState<any>(null);
  const { response, error, loading } = useSelector((state: RootState) => state.myLibrary)

  useEffect(() => {
    const rawData = localStorage.getItem('userData');

    if (rawData) {
      try {
        // IMPORTANT: Convert the string from localStorage back into an Object
        setUserData(JSON.parse(rawData));
      } catch (error) {
        console.error("Error parsing user data:", error);
      }
    }
  }, [])

  useEffect(() => {
    const timer = setTimeout(() => {
      dispatch(GetMyLibraryApi(search));
    }, 400);

    return () => clearTimeout(timer);
  }, [search])

  console.log(userData, "dvn")
  return (
    <section className="main-section spacer-t-10 spacer-b">
      <div className="container">
        <div className="row gy-4">
          <div className="col-xl-12">
            <div className="common_main_heading_wrapper">
              <div className="hstack gap-2">
                <h1>Welcome back, {userData?.name ? userData.name.charAt(0).toUpperCase() + userData.name.slice(1) : ''}</h1>
              </div>
            </div>
            <div className="dashboard-card-wrapper">
              <div className="row g-4">
                <div className="col-md-5 col-lg-4 col-xxl-3">
                  <div className="common-outer-card" onClick={() => router.push('/dashboard/my-library')}>
                    <div className="hstack">
                      <h2 className="mb-0 fs-5 heading-clr fw-semibold mb-0">My Library</h2>
                    </div>
                    <div className="common-inner-card my-12 hstack gap-2 p-3">
                      <span className="common_icon_box primary-lgt-bg rounded-50">
                        <img src="/assets/images/dartboard-icon.svg" alt="Dart" />
                      </span>
                      <div className="calc_div">
                        <h3 className="fs-6 heading-clr fw-medium mb-0">{selectedLibraryTitle || 'Active Study Set'}</h3>
                        <p className="fs-14 text-clr fw-medium mb-0">Current set you are working</p>
                      </div>
                    </div>
                    <div>
                      <button className="for_btn_icon bg_primary_outline_btn w-100"><i className="hgi hgi-stroke hgi-plus-sign" /> View Materials</button>
                    </div>
                  </div>
                  <div className="common-outer-card">
                    <div className="hstack">
                      <h2 className="mb-0 fs-5 heading-clr fw-semibold mb-0">Material</h2>
                    </div>
                    <div className="my-12">
                      <p className="text-clr fw-medium mb-0">Uploaded materials appear here and can be used to generate flashcards, quizzes, explainers, and more.</p>
                    </div>
                    <div>
                      <button className="for_btn_icon bg_primary_outline_btn w-100" onClick={() => router.push('/dashboard/flash-cards')}>
                        <svg width={23} height={17} viewBox="0 0 23 17" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <path d="M22.5014 8.24682C22.5061 10.0329 21.9266 11.7716 20.8514 13.1978C20.7922 13.2766 20.718 13.3429 20.6331 13.393C20.5483 13.4432 20.4544 13.4761 20.3568 13.4899C20.2592 13.5038 20.1598 13.4983 20.0644 13.4737C19.9689 13.4492 19.8792 13.406 19.8004 13.3468C19.7216 13.2876 19.6553 13.2134 19.6052 13.1286C19.555 13.0437 19.5221 12.9498 19.5083 12.8522C19.4944 12.7546 19.4999 12.6553 19.5245 12.5598C19.549 12.4644 19.5922 12.3747 19.6514 12.2959C20.5315 11.1299 21.0057 9.70773 21.0014 8.24682C21.0014 6.45661 20.2902 4.73972 19.0243 3.47385C17.7585 2.20798 16.0416 1.49682 14.2514 1.49682C12.4612 1.49682 10.7443 2.20798 9.47841 3.47385C8.21254 4.73972 7.50138 6.45661 7.50138 8.24682C7.50138 8.44573 7.42236 8.6365 7.28171 8.77715C7.14106 8.9178 6.95029 8.99682 6.75138 8.99682C6.55247 8.99682 6.3617 8.9178 6.22105 8.77715C6.0804 8.6365 6.00138 8.44573 6.00138 8.24682C6.00101 7.48996 6.1048 6.73664 6.30982 6.00807C6.20763 5.99682 6.1045 5.99682 6.00138 5.99682C4.8079 5.99682 3.66331 6.47093 2.8194 7.31484C1.97548 8.15876 1.50138 9.30335 1.50138 10.4968C1.50138 11.6903 1.97548 12.8349 2.8194 13.6788C3.66331 14.5227 4.8079 14.9968 6.00138 14.9968H8.25138C8.45029 14.9968 8.64106 15.0758 8.78171 15.2165C8.92236 15.3571 9.00138 15.5479 9.00138 15.7468C9.00138 15.9457 8.92236 16.1365 8.78171 16.2772C8.64106 16.4178 8.45029 16.4968 8.25138 16.4968H6.00138C5.17654 16.497 4.36053 16.3271 3.60429 15.9978C2.84806 15.6684 2.16786 15.1867 1.60617 14.5827C1.04447 13.9786 0.613355 13.2653 0.339739 12.4872C0.066122 11.709 -0.0441162 10.8828 0.015909 10.0602C0.0759342 9.23754 0.304933 8.4361 0.688604 7.70593C1.07228 6.97576 1.60238 6.33254 2.2458 5.81644C2.88923 5.30034 3.63215 4.92245 4.42818 4.70637C5.22421 4.49028 6.05624 4.44065 6.87232 4.56057C7.70331 2.89853 9.07108 1.5657 10.7541 0.777977C12.437 -0.00975063 14.3367 -0.206243 16.1452 0.220327C17.9538 0.646897 19.5654 1.67155 20.719 3.12831C21.8726 4.58507 22.5007 6.38861 22.5014 8.24682ZM14.032 7.7162C13.9623 7.64646 13.8796 7.59115 13.7886 7.5534C13.6975 7.51566 13.5999 7.49623 13.5014 7.49623C13.4028 7.49623 13.3052 7.51566 13.2142 7.5534C13.1231 7.59115 13.0404 7.64646 12.9708 7.7162L9.97075 10.7162C9.90107 10.7859 9.84579 10.8686 9.80808 10.9597C9.77037 11.0507 9.75096 11.1483 9.75096 11.2468C9.75096 11.3454 9.77037 11.4429 9.80808 11.534C9.84579 11.625 9.90107 11.7078 9.97075 11.7774C10.1115 11.9182 10.3024 11.9972 10.5014 11.9972C10.5999 11.9972 10.6975 11.9778 10.7886 11.9401C10.8796 11.9024 10.9623 11.8471 11.032 11.7774L12.7514 10.0571V15.7468C12.7514 15.9457 12.8304 16.1365 12.971 16.2772C13.1117 16.4178 13.3025 16.4968 13.5014 16.4968C13.7003 16.4968 13.8911 16.4178 14.0317 16.2772C14.1724 16.1365 14.2514 15.9457 14.2514 15.7468V10.0571L15.9708 11.7774C16.0404 11.8471 16.1232 11.9024 16.2142 11.9401C16.3053 11.9778 16.4028 11.9972 16.5014 11.9972C16.5999 11.9972 16.6975 11.9778 16.7886 11.9401C16.8796 11.9024 16.9623 11.8471 17.032 11.7774C17.1017 11.7078 17.157 11.625 17.1947 11.534C17.2324 11.4429 17.2518 11.3454 17.2518 11.2468C17.2518 11.1483 17.2324 11.0507 17.1947 10.9597C17.157 10.8686 17.1017 10.7859 17.032 10.7162L14.032 7.7162Z" fill="#FF7427" />
                        </svg> Upload material
                      </button>
                    </div>
                  </div>
                  <div className="common-outer-card">
                    <div className="hstack">
                      <h2 className="mb-0 fs-5 heading-clr fw-semibold mb-0">Upcoming</h2>
                    </div>
                    <div className="my-12">
                      <p className="text-clr fw-medium mb-0">Displays upcoming scheduled events, reminders, or deadlines.</p>
                    </div>
                    <div>
                      <button className="for_btn_icon bg_primary_outline_btn w-100" onClick={() => router.push('/dashboard/coming-soon')}>View All</button>
                    </div>
                  </div>
                </div>
                <div className="col-md-7 col-lg-8 col-xxl-9">
                  <div className="common-outer-card">
                    <div className="common_heading_flex">
                      <div>
                        <h2 className="mb-0 fs-5 heading-clr fw-semibold mb-2">Start</h2>
                        <p className="text-clr mb-0">Begin by uploading your materials or generating content using AI to create a personalized study plan.</p>
                      </div>
                    </div>
                    <div className="common_content_blk mt-4">
                      <div className="row">
                        <div className="col-12 col-sm-6 col-md-6">
                          <div className="form_field">
                            <div className="main_upload_file" onClick={() => router.push('/dashboard/notes')}>
                              <input type="file" className="d-none" id="dragDropFile" disabled />
                              <label htmlFor="dragDropFile">
                                <span className="vstack align-items-center gap-1">
                                  <span><img src="/assets/images/upload-icon-with-bg.png" /></span>
                                  <span className="heading-clr fw-medium">Drop your file here</span>
                                  <span className="text-clr">PowerPoints, PDF, Audio, Video, Quizlet, YouTube</span>
                                  <span className="primary-btn fs-14 py-2 mt-12">Browse file</span>
                                </span>
                              </label>
                            </div>
                          </div>
                        </div>
                        <div className="col-12 col-sm-6 col-md-6" onClick={() => router.push('/dashboard/audio-recap')}>
                          <div className="common-outer-card h-100 vstack justify-content-center align-items-center gap-2">
                            <span className="common_icon_box primary-lgt-bg">
                              <i className="hgi hgi-stroke hgi-ai-content-generator-01 text-primary fs-4" />
                            </span>
                            <h3 className="fs-6 fw-medium text-primary text-center mb-0">Generate material from materials/topics</h3>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="common-outer-card">
                    <div className="common_heading_flex">
                      <h2 className="mb-0 fs-5 heading-clr fw-semibold mb-0">Library Title</h2>
                      <div className="pagination_slider hstack justify-content-end gap-2 position-relative">
                        {/* <div class="swiper-pagination"></div> */}
                        <div className="swiper-button-prev" />
                        <div className="swiper-button-next" />
                      </div>
                    </div>
                    <div className="common_card_wrapper">
                      {loading ? <div><PulseLoader color="#ff7427"
                        size={15} /></div> :
                        error ? <div><p className="text-danger">{"Something went wrong"}</p></div> :

                          <div className="swiper library-slider">
                            {/* Additional required wrapper */}
                            <div className="swiper-wrapper">
                              {/* Slides */}
                              {(response?.study_library && response?.study_library?.length > 0) ? response?.study_library?.map((l, index) => {
                                return (
                                  <div className="swiper-slide" key={index} onClick={() => router.push('/dashboard/my-library')}>
                                    <div className="common_lgt_primary_card">
                                      <span className="common_icon_box bg-white">
                                        <i className="hgi hgi-stroke hgi-teaching text-primary fs-4" />
                                      </span>
                                      <h3 className="fs-6 fw-medium text-center heading-clr mb-0">{l?.title}</h3>
                                    </div>
                                  </div>
                                )
                              })
                                : <p>No data available</p>
                              }
                            </div>
                          </div>
                      }
                    </div>
                    <div className="hstack justify-content-center gap-3 mt-3">
                      <button className="primary-btn px-md-5" onClick={() => router.push('/dashboard/live-lecture')}>Start Learning</button>
                    </div>
                  </div>

                  {/* <div className="main_action_blk hstack justify-content-start my-4">
                    <button className="primary-btn px-md-5 w-100" style={{ maxWidth: 345 }}>Add Exam Date</button>
                    <button className="bg_primary_outline_btn px-md-5 w-100" style={{ maxWidth: 345 }}>Continue Learning</button>
                  </div> */}
                  {/* <div className="common-outer-card">
                    <div className="common_heading_flex">
                      <h2 className="mb-0 fs-5 heading-clr fw-semibold mb-0">Explore More</h2>
                      <div className="pagination_slider hstack justify-content-end gap-2 position-relative">
                       
                        <div className="swiper-button-prev" />
                        <div className="swiper-button-next" />
                      </div>
                    </div>
                    <div className="common_card_wrapper">
                      <div className="swiper explore-slider">
                    
                        <div className="swiper-wrapper">
                
                          <div className="swiper-slide">
                            <div className="common_lgt_primary_card">
                              <span className="common_icon_box bg-white">
                                <i className="hgi hgi-stroke hgi-teaching text-primary fs-4" />
                              </span>
                              <h3 className="fs-6 fw-medium heading-clr mb-0">Tutor me</h3>
                            </div>
                          </div>
                          <div className="swiper-slide">
                            <div className="common_lgt_primary_card">
                              <span className="common_icon_box bg-white">
                                <i className="hgi hgi-stroke hgi-audio-wave-01 text-primary fs-4" />
                              </span>
                              <h3 className="fs-6 fw-medium heading-clr mb-0">Audio recap</h3>
                            </div>
                          </div>
                          <div className="swiper-slide">
                            <div className="common_lgt_primary_card">
                              <span className="common_icon_box bg-white">
                                <i className="hgi hgi-stroke hgi-cards-02 text-primary fs-4" />
                              </span>
                              <h3 className="fs-6 fw-medium heading-clr mb-0">Flash Cards</h3>
                            </div>
                          </div>
                          <div className="swiper-slide">
                            <div className="common_lgt_primary_card">
                              <span className="common_icon_box bg-white">
                                <i className="hgi hgi-stroke hgi-video-01 text-primary fs-4" />
                              </span>
                              <h3 className="fs-6 fw-medium heading-clr mb-0">Live Lecture</h3>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div> */}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
