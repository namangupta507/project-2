import { configureStore } from "@reduxjs/toolkit"
import myLibraryReducer from './slices/my-library/GetLibrarySlice'
import sendOtpReducer from './slices/auth/SendOtpSlice'
import resetPasswordReducer from './slices/auth/ResetPasswordSlice'
import buySubscriptionReducer from './slices/subscription/BuySubscriptionSlice'
import createFolderReducer from './slices/my-library/CreateFolderSlice'
import createLibraryReducer from './slices/my-library/CreateLibrarySlice'
import loginReducer from './slices/auth/LoginSlice'
import registerReducer from './slices/auth/RegisterSlice'
import subscriptionPlansReducer from './slices/subscription/GetSubscriptionPlansSlice'
import logoutReducer from './slices/auth/LogoutSlice'
import changePasswordReducer from './slices/auth/ChangePasswordSlice'
import userProfileReducer from './slices/profile/GetProfileSlice'
import deleteLibraryReducer from './slices/my-library/DeleteLibrarySlice'
import deleteFolderReducer from './slices/my-library/DeleteFolderSlice'
import viewMaterialsReducer from './slices/my-library/ViewMaterialsSlice'
import libraryByIdReducer from './slices/my-library/GetLibraryByIdSlice'
import updateLibraryReducer from './slices/my-library/UpdateLibrarySlice'
import updateFolderReducer from './slices/my-library/UpdateFolderSlice'
import folderByIdReducer from './slices/my-library/GetFolderByIdSlice'
import libraryMaterialsReducer from './slices/my-library/GetLIbraryMaterialsSlice'
import updateProfileReducer from './slices/profile/UpdateProfileSlice'
import socialLoginReducer from './slices/auth/SocialLoginSlice'
import generatePatientSimulatorReducer from './slices/patient-simulator/GenerateSlice'
import getCategoriesAndLevelsReducer from './slices/patient-simulator/GetCategoriesAndLevelsSlice'
import getPatientsReducer from './slices/patient-simulator/GetPateintsSlice'
import patientDetailReducer from './slices/patient-simulator/PatientDetailSlice'
import addMaterialsReducer from './slices/notes/AddMaterialsSlice'
import repeatSessionReducer from './slices/patient-simulator/RepeatSessionSlice'
import completeSessionReducer from './slices/patient-simulator/CompleteSessionSlice'
import getAudioRecapRedcuer from './slices/audio-recap/GetAudioRecapSlice'
import getMaterialsRedcuer from './slices/notes/GetMaterialsSlice'
import getConfigurationDataRedcuer from './slices/audio-recap/GetConfigurationDataSlice'
import generateAudioRecapRedcuer from './slices/audio-recap/GenerateAudioRecap'
import deleteAudioRecapFolderRedcuer from './slices/audio-recap/DeleteAudioRecapFolderSlice'
import deleteAudioRecapRedcuer from './slices/audio-recap/DeleteAudioRecapSlice'
import updateAudioRecapFolderRedcuer from './slices/audio-recap/EditAudioRecapFolderSlice'
import getAudioRecapDetailRedcuer from './slices/audio-recap/GetAudioRecapDetailSlice'
import createSessionRedcuer from './slices/notes/CreateSessionSlice'
import getUploadHistoryRedcuer from './slices/notes/GetUploadHistorySlice'
import getFileDataRedcuer from './slices/notes/GetFileDataSlice'
import getMaterialDetailRedcuer from './slices/notes/GetMaterialDetailSlice'
import uploadYoutubeVideoRedcuer from './slices/notes/UploadYoutubeVideoSlice'
import uploadPasteNotesRedcuer from './slices/notes/UploadPasteNotesSlice'
import uploadNoMaterialRedcuer from './slices/notes/UploadNoMaterialSlice'
import getNoMaterialDataRedcuer from './slices/notes/GetNoMaterialDataSlice'
import generateAccessTokenRedcuer from './slices/auth/GenerateAccessTokenSlice'
import addFlashCardRedcuer from './slices/flash-card/AddFlashCardSlice'
import getFlashCardsRedcuer from './slices/flash-card/GetFlashCardsDataSlice'
import increementDecreementRedcuer from './slices/flash-card/IncreementDecreementSlice'
import getFlashCardDetailRedcuer from './slices/flash-card/GetFlashCardDetailSlice'
import getFlashCardFoldersRedcuer from './slices/flash-card/GetFoldersDataSlice'
import moveToFolderRedcuer from './slices/flash-card/MoveToFolderSlice'
import deleteFlashCardSetRedcuer from './slices/flash-card/DeleteFlashCardSetSlice'
import getEssayGradingRedcuer from './slices/essay-grading/GetEssayGradingSlice'
import createEssayAssignmentRedcuer from './slices/essay-grading/CreateAssignmentSlice'
import getEssayGradingByIdRedcuer from './slices/essay-grading/GetEssayGradingByIdSlice'
import editRubricRedcuer from './slices/essay-grading/EditRubricSlice'
import getQRImagesRedcuer from './slices/essay-grading/GetQRImagesSlice'
import deleteEssayAssignmentRedcuer from './slices/essay-grading/DeleteEssayGradingSlice'
import updateDefaultLibraryRedcuer from './slices/auth/UpdateDefaultLibrarySlice'
import sidebarLibrariesReducer from './slices/profile/GetAllLibrariesSlice'
import createLectureReducer from './slices/live-lecture/create-lecture-slice'
import enhanceNotesReducer from './slices/live-lecture/enhance-notes-slice'
import saveLectureReducer from './slices/live-lecture/save-lecture-slice'
import getLiveLecturesReducer from './slices/live-lecture/GetLiveLecturesSlice'
import getLectureDetailReducer from './slices/live-lecture/GetLectureDetailSlice'
import updateLectureReducer from './slices/live-lecture/update-lecture-slice'
import generateCopyUrlTokenReducer from './slices/notes/copy-link/GenerateTokenSlice'
import copyLinkUserDataReducer from './slices/notes/copy-link/GetUserDataSlice'
import guestUploadReducer from './slices/notes/guest-upload/GuestUploadSlice'
import getFolderDetailForAllReducer from './slices/my-library/GetFolderDetailSlice'
import createTestAndQuizesReducer from './slices/test-and-quizes/CreateTestAndQuizesSlice'
import getTestAndQuizesReducer from './slices/test-and-quizes/GetTestAndQuizesSlice'
import getTestAndQuizesDetailReducer from './slices/test-and-quizes/TestAndQuizDetailSlice'
import submitTestAndQuizesDetailReducer from './slices/test-and-quizes/SubmitTestOrQuizSlice'
import getTestAndQuizesResultReducer from './slices/test-and-quizes/GetTestAndQuizesResultSlice'
import getTestAndQuizesAnswersReducer from './slices/test-and-quizes/GetTestAndQuizesAnswersSlice'
import quizCloneReducer from './slices/test-and-quizes/QuizCloneSlice'
import notificationReducer from './slices/notifications/NotificationSlice'
import getChateTemplatesReducer from './slices/chat/GetTemplatesSlice'
import createScenarioReducer from './slices/chat/CreateScenarioSlice'
import getScenarioListReducer from './slices/chat/GetScenariosSlice'
import getScenarioDetailReducer from './slices/chat/ScenarioDetailSlice'
import createAIScenarioReducer from './slices/chat/CreateAiScenarioSlice'
import getChatHistporyReducer from './slices/chat/GetChatHistory'
import getScenarioResultReducer from './slices/chat/GetResultSlice'
import getTutorMeReducer from './slices/tutor-me/GetSessionsSlice'
import createTutorMeReducer from './slices/tutor-me/CreateSessionSlice'
import createTaskReducer from './slices/calendar/CreateTaskSlice'
import getTutorMeDetailReducer from './slices/tutor-me/GetParticularSessionSlice'
import deleteTutorMeReducer from './slices/tutor-me/DeleteSessionSlice'
import createTagReducer from './slices/calendar/CreateTagSlice'
import getTagsReducer from './slices/calendar/GetTagsSlice'
import getCalendarDataReducer from './slices/calendar/GetCalendarDataSlice'
import mySubscriptionPlansReducer from './slices/my-subcription/GetSubscriptionPlansSlice'
import upgradeSubscriptionReducer from './slices/my-subcription/UpgradeSubscriptionSlice'
import deleteMaterialReducer from './slices/notes/DeleteMaterialSlice'
import updateTaskReducer from './slices/calendar/UpdateTaskSlice'
import deleteTaskReducer from './slices/calendar/DeleteTaskSlice'
import getCalendarTopicsReducer from './slices/calendar/GetTopicsSlice'
import taskDetailReducer from './slices/calendar/TaskDetailSlice'
import addExamDateReducer from './slices/calendar/AddExamDateSlice'
import importCalendarReducer from './slices/calendar/ImportCalendarSlice'
import cancelSubscriptionReducer from './slices/my-subcription/CancelSubscription'
import deleteMainTaskReducer from './slices/calendar/DeleteMainTaskSlice'
import deleteEventReducer from './slices/calendar/DeleteEventSlice'
import getLegacyDataReducer from './slices/legacy/GetLegacyDataSlice'
import sessionStatusReducer from './slices/notes/GetSessionStatusSlice'
import applyDiscountReducer from './slices/my-subcription/ApplyDiscountSlice'
import postSurveyReducer from './slices/my-subcription/PostSurveySlice'
import pauseSubscriptionReducer from './slices/my-subcription/PauseSubscriptionSlice'
import restartOnboardingReducer from './slices/my-subcription/RestartOnboardingSlice'

export const store = configureStore({
    reducer: {
        login: loginReducer,
        notifications: notificationReducer,
        socialLogin: socialLoginReducer,
        sidebarLibraries: sidebarLibrariesReducer,
        logout: logoutReducer,
        register: registerReducer,
        changePassword: changePasswordReducer,
        userProfile: userProfileReducer,
        updateProfile: updateProfileReducer,
        myLibrary: myLibraryReducer,
        sendOtp: sendOtpReducer,
        resetPassword: resetPasswordReducer,
        buySubscription: buySubscriptionReducer,
        subscriptionPlans: subscriptionPlansReducer,
        createFolder: createFolderReducer,
        createLibrary: createLibraryReducer,
        deleteLibrary: deleteLibraryReducer,
        deleteFolder: deleteFolderReducer,
        viewMaterials: viewMaterialsReducer,
        libraryById: libraryByIdReducer,
        updateLibrary: updateLibraryReducer,
        updateFolder: updateFolderReducer,
        folderById: folderByIdReducer,
        libraryMaterials: libraryMaterialsReducer,
        generatePatientSimulator: generatePatientSimulatorReducer,
        getCategoriesAndLevels: getCategoriesAndLevelsReducer,
        getPatients: getPatientsReducer,
        patientDetail: patientDetailReducer,
        addMaterials: addMaterialsReducer,
        repeatSession: repeatSessionReducer,
        completeSession: completeSessionReducer,
        getAudioRecap: getAudioRecapRedcuer,
        getMaterials: getMaterialsRedcuer,
        getConfigurationData: getConfigurationDataRedcuer,
        generateAudioRecap: generateAudioRecapRedcuer,
        deleteAudioRecapFolder: deleteAudioRecapFolderRedcuer,
        deleteAudioRecap: deleteAudioRecapRedcuer,
        updateAudioRecapFolder: updateAudioRecapFolderRedcuer,
        getAudioRecapDetail: getAudioRecapDetailRedcuer,
        createSession: createSessionRedcuer,
        getUploadHistory: getUploadHistoryRedcuer,
        getFileData: getFileDataRedcuer,
        getMaterialDetail: getMaterialDetailRedcuer,
        uploadYoutubeVideo: uploadYoutubeVideoRedcuer,
        uploadPasteNotes: uploadPasteNotesRedcuer,
        uploadNoMaterial: uploadNoMaterialRedcuer,
        getNoMaterialData: getNoMaterialDataRedcuer,
        generateAccessToken: generateAccessTokenRedcuer,
        addFlashCard: addFlashCardRedcuer,
        getFlashCards: getFlashCardsRedcuer,
        increementDecreement: increementDecreementRedcuer,
        getFlashCardDetail: getFlashCardDetailRedcuer,
        getFlashCardFolders: getFlashCardFoldersRedcuer,
        moveToFolder: moveToFolderRedcuer,
        deleteFlashCardSet: deleteFlashCardSetRedcuer,
        getEssayGrading: getEssayGradingRedcuer,
        createEssayAssignment: createEssayAssignmentRedcuer,
        getEssayGradingById: getEssayGradingByIdRedcuer,
        editRubric: editRubricRedcuer,
        getQRImages: getQRImagesRedcuer,
        deleteEssayAssignment: deleteEssayAssignmentRedcuer,
        updateDefaultLibrary: updateDefaultLibraryRedcuer,
        createLecture: createLectureReducer,
        enhanceNotes: enhanceNotesReducer,
        saveLecture: saveLectureReducer,
        getLiveLectures: getLiveLecturesReducer,
        getLectureDetail: getLectureDetailReducer,
        updateLecture: updateLectureReducer,
        generateCopyUrlToken: generateCopyUrlTokenReducer,
        copyLinkUserData: copyLinkUserDataReducer,
        getFolderDetailForAll: getFolderDetailForAllReducer,
        guestUpload: guestUploadReducer,
        createTestAndQuizes: createTestAndQuizesReducer,
        getTestAndQuizes: getTestAndQuizesReducer,
        getTestAndQuizesDetail: getTestAndQuizesDetailReducer,
        getTestAndQuizesResult: getTestAndQuizesResultReducer,
        getTestAndQuizesAnswers: getTestAndQuizesAnswersReducer,
        quizClone: quizCloneReducer,
        getChateTemplates: getChateTemplatesReducer,
        submitTestAndQuizesDetail: submitTestAndQuizesDetailReducer,
        createScenario: createScenarioReducer,
        createAIScenario: createAIScenarioReducer,
        getScenarioList: getScenarioListReducer,
        getScenarioDetail: getScenarioDetailReducer,
        getChatHistory: getChatHistporyReducer,
        getScenarioResult: getScenarioResultReducer,
        getTutorMe: getTutorMeReducer,
        getTutorMeDetail: getTutorMeDetailReducer,
        createTutorMe: createTutorMeReducer,
        deleteTutorMe: deleteTutorMeReducer,
        createTask: createTaskReducer,
        createTag: createTagReducer,
        getTags: getTagsReducer,
        getCalendarTopics: getCalendarTopicsReducer,
        getCalendarData: getCalendarDataReducer,
        mySubscriptionPlans: mySubscriptionPlansReducer,
        upgradeSubscription: upgradeSubscriptionReducer,
        deleteMaterial: deleteMaterialReducer,
        updateTask: updateTaskReducer,
        deleteTask: deleteTaskReducer,
        taskDetail: taskDetailReducer,
        addExamDate: addExamDateReducer,
        importCalendar: importCalendarReducer,
        deleteMainTask: deleteMainTaskReducer,
        deleteEvent: deleteEventReducer,
        getLegacyData: getLegacyDataReducer,
        cancelSubscription: cancelSubscriptionReducer,
        sessionStatus: sessionStatusReducer,
        applyDiscount: applyDiscountReducer,
        postSurvey: postSurveyReducer,
        pauseSubscription: pauseSubscriptionReducer,
        restartOnboarding: restartOnboardingReducer,
    }
})

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;