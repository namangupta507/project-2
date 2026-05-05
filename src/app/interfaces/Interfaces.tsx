export interface ApiError {
    data?: string | string[];
    status?: number;
    detail?: string | string[];
    code?: string;
}

export interface ValidationErrors {
    email?: string;
}

export interface EditLibraryValidationErrors {
    name?: string;
    image?: string
}

export interface EditFolderValidationErrors {
    name?: string;
}

export interface NoMaterialValidationErrors {
    topic?: string;
}

export interface ChangePasswordValidationErrors {
    oldPassword?: string;
    newPassword?: string;
    confirmPassword?: string;
    userName?: string;
}

export interface LoginValidationErrors {
    email?: string;
    password?: string
}

export interface RegisterValidationErrors {
    email?: string;
    password?: string
    name?: string;
    confirmPassword?: string
}

export interface ResetPasswordValidationErrors {
    password?: string;
    confirmPassword?: string;
}

export interface LibraryModalValidationErrors {
    libraryName?: string;
    libraryDescription?: string;
}

export interface FolderModalValidationErrors {
    folderName?: string;
    folderDescription?: string;
}

export interface FlashCardValidationErrors {
    termText?: string;
    definitionText?: string;
    choices?: Record<number, string> | undefined;
    topic?: string;
    name?: string;
    language?: string;
    learning_mode?: string;

}

export interface ColorFolderModalValidationErrors {
    folderName?: string;
}
export interface EditColorFolderModalValidationErrors {
    editFolderName?: string;
}

export interface GenerateAIPatientValidationErrors {
    category?: string;
    difficulty_level?: string;
    objectives?: string;
}

export interface AudioRecapValidationErrors {
    title?: string;
    topic?: string;
    length?: string;
    type?: string;
    configuration?: string;
    language?: string;
    voice?: string;
    voice1?: string;
    voice2?: string;
}

export interface LibraryModalValidationErrors {
    libraryName?: string;
    libraryDescription?: string;
}

export interface SendOtpResponse {
    detail: string;
}
export interface UpdateAudioRecapFolderResponse {
    detail: string;
}

export interface ResetPasswordResponse {
    detail: string;
}

export interface ApiResponse {
    detail: string;
    code?: string;
    data?: any;
    flashcard_set_id?: string;
    results?: any,
    token?: string
    count?: number,
    status?: number,
    topics?: any

}
export interface ChangePasswordResponse {
    detail: string;
}

export interface CreateFolderData {
    id: string;
    name: string;
    description: string;
    color_code: string;
    created_at: string;
    updated_at: string;
    materials_count: number;
}

export interface CreateFolderResponse {
    detail: string;
    data: CreateFolderData;
}

export interface GeneratePatientSimulatorResponse {
    detail: string;
    code: string;
    data: GeneratePatientSimulatorData;
}

export interface AddMaterialResponse {
    status: string;
    upload_id: string;
    file_id: string;
    filename: string;
    progress: string;
    file_completed: boolean;
    session: {
        session_id: string;
        completed_files: number;
        total_files: number;
        session_completed: boolean;
    };
    file_url: string;
    detail: string
}

export interface CreateSessionResponse {
    session_id: string;
    total_files: number;
    detail: string;
}


export interface GeneratePatientSimulatorData {
    id: string;
    created_at: string;
    category: string;
    level: string;
    objective: string;

    patient: any;

    sessions: {
        id: string;
        score: number;
        created_at: string;
    }[];
}
export interface LibraryMaterialsResponse {
    detail: string;
    data:
    {
        id: string,
        title: string,
        description: string,
        visibility: "public" | "private",
        logo: string | null,
        created_at: string,
        files_count: number,
        materials: any[]
    }
}

export interface CreateLibraryData {
    title: string;
    description: string;
    visibility: "public" | "private";
    logo: string | null;
}

export interface CreateLibraryResponse {
    detail: string;
    data: CreateLibraryData;
}

export interface LoginUserData {
    id: string;
    name: string;
    email: string;
    is_verified: boolean;
    auth_type: string;
    language: string;
    education_level: string;
    referral_source: string;
    is_subscription: boolean;
}

export interface LoginDeviceData {
    id: string;
    device_id: string;
    device_name: string;
    device_type: string;
    is_active: boolean;
    last_login: string;
    is_current_device: boolean;
}

export interface LoginResponse {
    detail: string;          // "Login successful"
    access: string;          // access token
    refresh: string;         // refresh token
    data: LoginUserData;     // user info
    device: LoginDeviceData; // current device info
}

export interface RegisterUserData {
    id: string;
    name: string;
    email: string;
    is_verified: boolean;
    auth_type: string;
    language: string;
    education_level: string | null;
    referral_source: string | null;
    is_subscription: boolean;
}

export interface RegisterResponse {
    detail: string;
    data: RegisterUserData;
}

export interface SubscriptionFeature {
    id: string;
    title: string;
    description: string;
}

export interface SubscriptionPlan {
    id: string;
    name: string;
    price: string;
    currency: string;
    billing_cycle: "monthly" | "yearly";
    features: SubscriptionFeature[];
}

export interface SubscriptionPlansResponse {
    count: number;
    next: string | null;
    previous: string | null;
    results: SubscriptionPlan[];
}

export interface BuySubscriptionResponse {
    data?: string;
    checkout_url: string;
}

export interface LogoutResponse {
    detail?: string;
}

export interface DeleteLibraryResponse {
    detail?: string;
}

export interface DeleteAudioRecapFolderResponse {
    detail?: string;
}

export interface DeleteAudioRecapResponse {
    detail?: string;
}

export interface DeleteFolderResponse {
    detail?: string;
}

export interface MyLibraryResponse {
    detail: string;
    folders: any[];
    data: any[];
    study_library: any[];
}

export interface CategoryOrLevel {
    id: string;
    name: string;
}

export interface CategoriesAndLevelsResponse {
    detail: string;
    code: string;
    data: {
        category: CategoryOrLevel[];
        level: CategoryOrLevel[];
    };
}

export interface ActiveSession {
    id: string;
    device_id: string;
    device_name: string;
    device_type: string;
    is_active: boolean;
    last_login: string;
    is_current_device: boolean;
}

export interface Subscription {
    id: string;
    plan_name: string;
    status: string;
    start_date: string;
    expiry_date: string;
    cancellation_date: string | null;
}

export interface Library {
    id: string;
    title: string;
    description: string;
    visibility: "public" | "private";
    logo: string | null;
    created_at: string;
    files_count: number;
    materials: any[];
}

export interface GetLibraryByIdResponse {
    detail: string;
    data: Library;
}

export interface GetFolderByIdResponse {
    id: string;
    name: string;
    description: string;
    created_at: string;
    files_count: number;
    materials_count: number;
}

export interface UserProfileResponse {
    id: string;
    name: string | null;
    email: string;
    account_status: string;
    language: string;
    education_level: string;
    profile_pic: string;
    referral_source: string | null;
    subscription: Subscription;
    active_sessions: ActiveSession[];
    streak_count?: number,
    default_library: any
}

export interface UpdateLibraryResponse {
    detail: string;
    data: {
        title: string;
        description: string;
        visibility: "private" | "public";
        logo: string | null;
    };
}

export interface UpdateFolderResponse {
    detail: string;
    data: {
        title: string;
        description: string;
        visibility: "private" | "public";
        logo: string | null;
    };
}

export interface Patient {
    id: string;
    created_at: string;
    category: string;
    level: string;
    objective: string;

    patient: {
        age: string;
        name: string;
        gender: string;
    };

    vital_signs: {
        bp: string;
        hr: string;
        rr: string;
        spo2: string;
        temp: string;
    };

    symptoms: string[];
    allergies: string;

    case_info: {
        short_case_summary: string;
        patient_condition_narrative: string;
        medical_history: string;
        medication?: string[];
    };

    sessions: {
        id: string;
        score: number;
        created_at: string;
    }[];
}

export interface PatientsDataResponse {
    count: number;
    next: string | null;
    previous: string | null;
    results: Patient[];
}

export interface PatientDetailsResponse {
    detail: string;
    results: {
        id: string;
        created_at: string;
        category: string;
        level: string;
        objective: string;
        patient: {
            age: string;
            name: string;
            gender: string;
        };

        vital_signs: {
            bp: string;
            hr: string;
            rr: string;
            spo2: string;
            temp: string;
        };

        symptoms: string[];
        allergies: string;
        case_info: {
            medication: string[];
            medical_history: string;
            short_case_summary: string;
            patient_condition_narrative: string
        };
        repeat_session: boolean;
        sessions: {
            id: string;
            score: number;
            created_at: string;
        }[];
    }
}

export interface MaterialItem {
    id: string;
    created_at: string;
    updated_at: string;
    note: string;
    note_name: string;
}

export interface MaterialsInnerResult {
    detail: string;
    materials: MaterialItem[];
    folders: any[]
}

export interface MaterialsDataResponse {
    count: number;
    next: string | null;
    previous: string | null;
    results: MaterialsInnerResult;
}

// Common types
export interface MusicDuration {
    id: string;
    duration: number;
    unit: "min" | "sec";
    unit_display: string;
}

export interface AudioDuration {
    id: string;
    duration: "short" | "medium" | "long" | "extended" | "complete" | "ultra";
}

export interface RecapType {
    id: string;
    name: string;
    icon_url: string;
    description: string;
    option: string[];
}

export interface AudioVoice {
    id: string;
    name: string;
    icon_url: string;
}

export interface Language {
    code: string;
    label: string;
}

// Main data object
export interface ConfigurationData {
    music_durations: MusicDuration[];
    audio_durations: AudioDuration[];
    recap_types: RecapType[];
    audio_voices: AudioVoice[];
    languages: Language[];
}

// Full API response
export interface ConfigurationResponse {
    detail: string;
    code: "SUCCESS" | "ERROR";
    data: ConfigurationData;
}

export interface AudioRecap {
    id: string;
    title: string;
    focus_topic: string;
    file: string;
    status: string
}

export interface AudioRecapFolder {
    id: string;
    name: string;
    color_code: string;
    description: string | null;
}

export interface AudioRecapResponseData {
    recaps: AudioRecap[];
    folders: AudioRecapFolder[];
    libraries: AudioRecapLibrary[]
}

export interface AudioRecapLibrary {
    id: string;
    title: string;
}

export interface AudioRecapApiResponse {
    detail: string;
    code: "SUCCESS" | string;
    data: AudioRecapResponseData;
}

// interfaces/AudioRecap.ts

export interface AudioRecapScriptItem {
    speaker: number;
    text: string;
}

export interface AudioRecapTranscript {
    is_nursing_topic: boolean;
    reason: string;
    quiz_id: string;
    source_type: string;
    title: string;
    script: AudioRecapScriptItem[];
}

export interface AudioRecapData {
    id: string;
    title: string;
    focus_topic: string;
    length: string;
    type: string;
    voice: string;
    language: string;
    transcript: AudioRecapTranscript;
    file: string;
    file_url: string;
    material: string;
    topic: string | null;
    is_web_search: boolean;
    theme: string | null;
    thumbnail: string
}

export interface GenerateAudioRecapResponse {
    detail: string;
    code: string;
    data: AudioRecapData;
}

export interface UploadHistoryItem {
    id: string;               // backend unique ID
    filename: string;
    file: string;             // file URL
    completed: boolean;
    file_id: string;          // unique file identifier for Zustand
    file_size: number;
    uploaded_chunks: number;
    completed_on: string;     // ISO timestamp
    upload_status: "success" | "failed" | "processing";
    session_id: string;
}


export interface UploadHistoryData {
    total_file_count: number;
    success_file_count: number;
    failed_file_count: number;
    processing_file_count: number;
    all: UploadHistoryItem[];
    // success: UploadHistoryItem[];
    // failed: UploadHistoryItem[];
    // processing: UploadHistoryItem[];
}


export interface UploadHistoryResponse {
    detail: string;  // "Session fetched successfully"
    code: string;    // e.g., "SUCCESS"
    data: UploadHistoryData;
}

export interface SuggestionItem {
    id: string;
    name: string;
}

export interface TopicsSubjectsSkillsResponse {
    detail: string;
    topics: SuggestionItem[];
    subjects: SuggestionItem[];
    skills: SuggestionItem[];
}

export interface FlashCardsDataResponse {
    detail: string;
    code: string;
    data: { flashcard_sets: FlashcardSet[], folders: any[] };
}

export interface FlashcardSet {
    id: string;
    title: string;
    description: string;
    is_public: boolean;
    flashcards: Flashcard[]; // ✅ array of Flashcard
}

export type FlashcardType =
    | "term_definition"
    | "cloze"
    | "fill_blank"
    | "multiple_choice"
    | "image_occlusion";

export interface Flashcard {
    id: string;
    type: FlashcardType;
    termText: string;
    descriptionText: string;
    termImage: string | null;
    definitionImage: string | null;
    occlusionImage: string | null;
    occlusionAreas: any[];
    settings: any;
    choices: any[];
}



