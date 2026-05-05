"use client"
import AiChatWrapper from "@/src/components/ai-assistant/AiChatWrapper";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import { EventInput, Calendar as FullCalendar } from "@fullcalendar/core";
import dayGridPlugin from "@fullcalendar/daygrid";
import timeGridPlugin from "@fullcalendar/timegrid";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "@/src/redux/store";
import { GetMyLibraryApi } from "@/src/redux/actions/my-library/GetLibraryAction";
import * as FaIcons from "react-icons/fa";
import { FaBook, FaCalendarAlt, FaClock, FaLightbulb } from "react-icons/fa";
import { CreateTaskAPI } from "@/src/redux/actions/calendar/CreateTaskAction";
import { createTaskStateReset } from "@/src/redux/slices/calendar/CreateTaskSlice";
import { toast } from "react-toastify";
import { PulseLoader } from "react-spinners";
import { CreateTagAPI } from "@/src/redux/actions/calendar/CreateTagAction";
import { createTagStateReset } from "@/src/redux/slices/calendar/CreateTagSlice";
import { create } from "lodash";
import { GetTagsApi } from "@/src/redux/actions/calendar/GetTagsAction";
import { GetCalendarDataApi } from "@/src/redux/actions/calendar/GetCalendarDataAction";
import StudyLibraryDropdown from "@/src/components/StudyLibraryDropdown";
import { useCalendarChatWebSocket } from "@/src/hooks/websocket";
import { useSearch } from "@/src/app/context/SearchContext";
import { GetCalendarTopicsApi } from "@/src/redux/actions/calendar/GetTopicsAction";
import { UpdateTaskAPI } from "@/src/redux/actions/calendar/UpdateTaskAction";
import { DeleteTaskAPI } from "@/src/redux/actions/calendar/DeleteTaskAction";
import Swal from "sweetalert2";
import { DeleteTaskStateReset } from "@/src/redux/slices/calendar/DeleteTaskSlice";
import { TaskDetailApi } from "@/src/redux/actions/calendar/TaskDetailAction";
import { UpdateTaskStateReset } from "@/src/redux/slices/calendar/UpdateTaskSlice";
import { AddExamDateAPI } from "@/src/redux/actions/calendar/AddExamDateAction";
import { AddExamDateStateReset } from "@/src/redux/slices/calendar/AddExamDateSlice";
import { ImportCalendarAPI } from "@/src/redux/actions/calendar/ImportCalendarAction";
import { ImportCalendarStateReset } from "@/src/redux/slices/calendar/ImportCalendarSlice";
import { useRouter } from "next/navigation";
import { DeleteEventAPI } from "@/src/redux/actions/calendar/DeleteEventAction";
import { DeleteMainTaskAPI } from "@/src/redux/actions/calendar/DeleteMainTaskAction";
import { DeleteMainTaskStateReset } from "@/src/redux/slices/calendar/DeleteMainTaskSlice";
import { DeleteEventStateReset } from "@/src/redux/slices/calendar/DeleteEventSlice";
import { projectUpdate } from "next/dist/build/swc/generated-native";

const iconOptions = [
  { name: "book", icon: <FaBook /> },
  { name: "calendar", icon: <FaCalendarAlt /> },
  { name: "clock", icon: <FaClock /> },
  { name: "idea", icon: <FaLightbulb /> },
];

export default function Page() {
  const dispatch = useDispatch<AppDispatch>()
  const [showPopup, setShowPopup] = useState(false);
  const [popupData, setPopupData] = useState<any>(null);
  const [popupPosition, setPopupPosition] = useState<any>(null);
  const defaultFilters = {
    hideCompleted: false,
    hidePast: false,
    selectedTags: [] as { id: string; name: string }[]
  };

  const router = useRouter()
  const [filters, setFilters] = useState(defaultFilters);
  const [currentTitle, setCurrentTitle] = useState("");
  const [isChildModalOpen, setIsChildModalOpen] = useState(false);
  const [isChildModalTwoOpen, setIsChildModalTwoOpen] = useState(false);
  const [isChildModalThreeOpen, setIsChildModalThreeOpen] = useState(false);
  const [calendarData, setCalendarData] = useState<any>(null);
  const [uploadedImage, setUploadedImage] = useState<File | null>(null);
  const [selectedTopics, setSelectedTopics] = useState<any[]>([]);
  const [savedTopics, setSavedTopics] = useState<any[]>([]);
  const iconKeys = Object.keys(FaIcons);
  const [search, setSearch] = useState("");

  const [dateFilter, setDateFilter] = useState("");

  const [chat_wrapper, setChat_wrapper] = useState(false)

  const [selectedActivity, setSelectedActivity] = useState<string | null>(null);
  const [activityError, setActivityError] = useState("");
  const [selectedTask, setSelectedTask] = useState<any>(null);
  const [selectedEvent, setSelectedEvent] = useState<any>(null);
  console.log(selectedTask, "selectedtaskdata")
  const [selectedMainTask, setSelectedMainTask] = useState<any>(null);
  const [selectedMainEvent, setSelectedMainEvent] = useState<any>(null);
  const { search: headerSearch } = useSearch()
  const [selectedIcon, setSelectedIcon] = useState<any>(null);
  const { messages, sendMessage, disconnect, resetMessages, connect, setSessionId, connected, sessionId } = useCalendarChatWebSocket();
  const { response, loading, error } = useSelector((state: RootState) => state.myLibrary);
  const { response: createTaskResponse, loading: createTaskLoading, error: createTaskError } = useSelector((state: RootState) => state.createTask);
  const { response: createTagResponse, loading: createTagLoading, error: createTagError } = useSelector((state: RootState) => state.createTag);
  const { response: getCalendarDataResponse, loading: getCalendarDataLoading, error: getCalendarDataError } = useSelector((state: RootState) => state.getCalendarData);
  const { response: getTagsResponse, loading: getTagsLoading, error: getTagsError } = useSelector((state: RootState) => state.getTags);
  const { response: getTopicsResponse, loading: getTopicsLoading, error: getTopicsError } = useSelector((state: RootState) => state.getCalendarTopics);
  const { response: deleteTaskResponse, loading: deleteTaskLoading, error: deleteTaskError } = useSelector((state: RootState) => state.deleteTask);
  const { response: deleteMainTaskResponse, loading: deleteMainTaskLoading, error: deleteMainTaskError } = useSelector((state: RootState) => state.deleteMainTask);
  const { response: deleteEventResponse, loading: deleteEventLoading, error: deleteEventError } = useSelector((state: RootState) => state.deleteEvent);
  const { response: taskDetailResponse, loading: taskDetailLoading, error: taskDetailError } = useSelector((state: RootState) => state.taskDetail);
  const { response: updateTaskResponse, loading: updateTaskLoading, error: updateTaskError } = useSelector((state: RootState) => state.updateTask);
  const { response: createExamResponse, loading: createExamLoading, error: createExamError } = useSelector((state: RootState) => state.addExamDate);
  const { response: importMaterialResponse, loading: importMaterialLoading, error: importMaterialError } = useSelector((state: RootState) => state.importCalendar);
  console.log(getCalendarDataResponse, "getcalenderdataresposne<<<<<<<<<<<")

  const [chatKey, setChatKey] = useState(0);
  const [studySessionData, setStudySessionData] = useState({

    selectedTopics: [] as any[],

    activities: [] as string[], // flashcard, quiz, test etc.

    studyDays: [] as string[], // Mon, Tue...

    colors: ["#FF7427", "#5B5A5A", "#B3AAF8", "#50A58E"],

    notes: ""
  });

  console.log(dateFilter, "datefilter")
  const resetFilters = () => {
    setFilters(defaultFilters);
    dispatch(GetCalendarDataApi({}))
  };
  const displayDate = dateFilter
    ? new Date(dateFilter)
    : new Date();

  const displayDay = displayDate.toLocaleDateString("en-IN", {
    weekday: "long",
  });
  const [studyErrors, setStudyErrors] = useState<any>({});

  const [view, setView] = useState('tasks');
  const prevViewRef = useRef(view);

  const calendarRef = useRef<HTMLDivElement | null>(null);
  const calendarInstance = useRef<any>(null);
  const [headerDate, setHeaderDate] = useState(new Date());
  const [activeTab, setActiveTab] = useState<"tasks" | "events">("tasks");

  const [tagName, setTagName] = useState("");
  const [tagColor, setTagColor] = useState("#ff0000");

  const [taskName, setTaskName] = useState("");
  const [taskLibrary, setTaskLibrary] = useState("");
  const [taskDescription, setTaskDescription] = useState("");
  const [taskDueDate, setTaskDueDate] = useState("");
  const [taskTime, setTaskTime] = useState("")
  const [taskReminders, setTaskReminders] = useState<string[]>([]);
  const [taskTags, setTaskTags] = useState<any[]>([]);

  const [eventName, setEventName] = useState("");
  const [eventDescription, setEventDescription] = useState("");
  const [eventColor, setEventColor] = useState("#000000");
  const [eventIcon, setEventIcon] = useState("");
  const [eventStartTime, setEventStartTime] = useState("");
  const [eventEndTime, setEventEndTime] = useState("");
  const [eventStartDate, setEventStartDate] = useState("");
  const [eventEndDate, setEventEndDate] = useState("");
  const [eventRecurring, setEventRecurring] = useState(false);
  const [eventRepeatFrequency, setEventRepeatFrequency] = useState<string>("");
  const [eventReminders, setEventReminders] = useState<string[]>([]);
  const [eventTags, setEventTags] = useState<any[]>([]);

  const [taskErrors, setTaskErrors] = useState<any>({});
  const [eventErrors, setEventErrors] = useState<any>({});
  const [tagErrors, setTagErrors] = useState<any>({});

  const [isExamModalOpen, setIsExamModalOpen] = useState(false);
  const [examName, setExamName] = useState("");
  const [examSubject, setExamSubject] = useState("");
  const [examDate, setExamDate] = useState("");
  const [examTime, setExamTime] = useState("");
  const [examDateErrors, setExamDateErrors] = useState<any>({});

  const [examEditName, setExamEditName] = useState("");
  const [examEditSubject, setExamEditSubject] = useState("");
  const [examEditDate, setExamEditDate] = useState("");
  const [examEditTime, setExamEditTime] = useState("");
  const [examEditTags, setExamEditTags] = useState<any[]>([]);
  const [examDateEditErrors, setExamDateEditErrors] = useState<any>({});

  console.log(eventStartTime, "start date")

  const openExamModal = () => setIsExamModalOpen(true);
  const closeExamModal = () => {
    setIsExamModalOpen(false);

  };

  const resetStudySessionModal = () => {
    // exam fields
    setExamName("");
    setExamSubject("");
    setExamDate("");
    setExamTime("");
    setExamDateErrors({});

    // study session data
    setStudySessionData({
      selectedTopics: [],
      activities: [],
      studyDays: [],
      colors: ["#FF7427", "#5B5A5A", "#B3AAF8", "#50A58E"],
      notes: ""
    });

    // topics
    setSelectedTopics([]);
    setSavedTopics([]);

    // errors
    setStudyErrors({});
  };

  const handleFilterToggle = (key: "hideCompleted" | "hidePast") => {
    setFilters(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  // 🔥 Step 1: Create common handler
  const handleCalendarChange = (type: "prev" | "next" | "today") => {
    if (!calendarInstance.current) return;

    if (type === "prev") {
      calendarInstance.current.prev();
    } else if (type === "next") {
      calendarInstance.current.next();
    } else {
      calendarInstance.current.today();
    }

    const currentDate = calendarInstance.current.getDate();

    const formattedDate = formatLocalDate(new Date(currentDate));

    dispatch(
      GetCalendarDataApi({
        date: formattedDate, // 👈 send to backend
      })
    );
  };

  const handleTagToggle = (id: string, name: string) => {
    setFilters(prev => {
      const exists = prev.selectedTags.find(tag => tag.id === id);

      return {
        ...prev,
        selectedTags: exists
          ? prev.selectedTags.filter(tag => tag.id !== id)
          : [...prev.selectedTags, { id, name }]
      };
    });
  };

  const toggleEventRepeat = (value: string) => {
    setEventRepeatFrequency(prev =>
      prev === value ? "" : value
    );
  };

  const handleTopicChange = (id: string, name: string) => {
    setSelectedTopics((prev) => {
      const exists = prev.find((item) => item.id === id);

      if (exists) {
        // remove
        return prev.filter((item) => item.id !== id);
      } else {
        // add
        return [...prev, { id, name }];
      }
    });
  };

  const handleActivityToggle = (activity: string) => {
    setStudySessionData(prev => {
      const exists = prev.activities.includes(activity);

      return {
        ...prev,
        activities: exists
          ? prev.activities.filter(a => a !== activity)
          : [...prev.activities, activity]
      };
    });
  };
  console.log(selectedTask, "Selecteddddddddddd")

  const validateStudySession = () => {
    let errors: any = {};

    // Topics
    if (!savedTopics || savedTopics.length === 0) {
      errors.topics = "Please select at least one topic";
    }

    // Activities
    if (!studySessionData.activities.length) {
      errors.activities = "Select at least one activity";
    }

    // Study Days
    if (!studySessionData.studyDays.length) {
      errors.studyDays = "Select at least one study day";
    }

    // Colors
    if (!studySessionData.colors || studySessionData.colors.length === 0) {
      errors.colors = "Please select at least one color";
    }

    // Notes (optional but if you want validation)
    if (studySessionData.notes && studySessionData.notes.trim().length < 5) {
      errors.notes = "Notes should be at least 5 characters";
    }

    setStudyErrors(errors);

    return Object.keys(errors).length === 0;
  };
  const handleDayToggle = (day: string) => {
    setStudySessionData(prev => {
      const exists = prev.studyDays.includes(day);

      return {
        ...prev,
        studyDays: exists
          ? prev.studyDays.filter(d => d !== day)
          : [...prev.studyDays, day]
      };
    });
  };

  const handleColorChange = (color: string, index: number) => {
    setStudySessionData(prev => {
      const newColors = [...prev.colors];
      newColors[index] = color;

      return { ...prev, colors: newColors };
    });
  };

  const handleNotesChange = (value: string) => {
    setStudySessionData(prev => ({
      ...prev,
      notes: value
    }));
  };

  const handleSelectAllTopics = () => {
    if (selectedTopics.length === getTopicsResponse?.topics?.length) {
      // unselect all
      setSelectedTopics([]);
    } else {
      // select all (store id + name)
      const allTopics = getTopicsResponse?.topics?.map((t: any) => ({
        id: t.id,
        name: t.name,
      }));

      setSelectedTopics(allTopics);
    }
  };

  const handleReminderChange = (value: string) => {
    if (activeTab === "tasks") {
      setTaskReminders((prev) =>
        prev.includes(value)
          ? prev.filter((item) => item !== value) // remove
          : [...prev, value] // add
      );
    } else {
      setEventReminders((prev) =>
        prev.includes(value)
          ? prev.filter((item) => item !== value) // remove
          : [...prev, value] // add
      );
    }
  };

  const handleCloseChat = () => {
    setChat_wrapper(false);

    // 🔥 force reset of wrapper
    setChatKey(prev => prev + 1);

    // also reset session + messages
    resetMessages();
    setSessionId(null);
  }


  const handleSaveTopics = () => {
    // store selected topics permanently
    setSavedTopics(selectedTopics);
    setIsChildModalThreeOpen(false)

    console.log("Saved Topics:", selectedTopics);
    const modal = document.getElementById("selectTopics");
    if (modal) {
      const instance = window.bootstrap?.Modal.getInstance(modal);
      instance?.hide();
    }
  };

  useEffect(() => {
    if (isChildModalThreeOpen) {
      setSelectedTopics(savedTopics);
    }
  }, [isChildModalThreeOpen]);

  const validateTag = () => {
    const errors: any = {};

    if (!tagName.trim()) errors.tagName = "Tag name is required";
    if (!tagColor) errors.tagColor = "Tag color is required";

    setTagErrors(errors);
    return Object.keys(errors).length === 0;
  };


  const handleCreateTag = async () => {
    if (!validateTag()) return;
    const newTag = {
      name: tagName,
      color: tagColor
    };
    try {

      await dispatch(CreateTagAPI(newTag))
    } catch (error) {
      console.log(error, "error while creating tag")
    }

  };
  const getTomorrowDate = () => {
    const today = new Date();
    today.setDate(today.getDate() + 0);
    return today.toISOString().split("T")[0];
  };

  const getTodayDate = () => {
    return new Date().toISOString().split("T")[0];
  };

  const getCurrentTime = () => {
    const now = new Date();
    return now.toTimeString().slice(0, 5); // HH:MM format
  };

  const validateTask = () => {
    const errors: any = {};

    const today = new Date().toISOString().split("T")[0];
    const currentTime = getCurrentTime();
    if (!taskName.trim()) errors.taskName = "Task name is required";
    if (!taskLibrary) errors.taskLibrary = "Library is required";
    if (!taskDueDate) {
      errors.taskDueDate = "Due date is required";
    }
    if (!taskTime) {
      errors.taskTime = "Time is required";
    } else if (taskTime < currentTime) (
      errors.taskTime = "You cannot select past time"
    )
    setTaskErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const validateExamDate = () => {
    const errors: any = {};

    const today = new Date().toISOString().split("T")[0];

    if (!examName.trim()) errors.examName = "Exam name is required";
    if (!examSubject) errors.examSubject = "Description is required";
    if (!examDate) {
      errors.examDate = "Date is required";
    } else if (examDate <= today) {
      // 🚀 restrict past + today
      errors.examDate = "Date must be in future";
    }
    if (!examTime) {
      errors.examTime = "Time is required";
    }

    setExamDateErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const validateEvent = () => {
    const errors: any = {};
    const currentTime = getCurrentTime()

    const today = new Date().toISOString().split("T")[0];
    if (!eventName.trim()) errors.eventName = "Event name is required";
    if (!eventStartTime) errors.eventStartTime = "Start time required";
    if (!eventIcon) errors.eventIcon = "Icon is required";

    if (!eventStartTime) {
      errors.eventStartTime = "Start time required";
    }
    // else if (eventStartTime < currentTime) {
    //   errors.eventStartTime = "You cannot select past time";
    // }
    if (!eventEndTime) {
      errors.eventEndTime = "End time required";
    } else if (
      eventStartTime &&
      eventEndTime &&
      eventStartDate === eventEndDate && // 🚀 only compare if same day
      eventEndTime <= eventStartTime
    ) {
      // 🚀 time validation
      errors.eventEndTime = "End time must be after start time";
    }
    if (!eventStartDate) {
      errors.eventStartDate = "Start date required";
    } else if (eventStartDate <= today) {
      // 🚀 no past + no today
      errors.eventStartDate = "Start date must be in future";
    }

    if (!eventEndDate) {
      errors.eventEndDate = "End date required";
    } else if (eventStartDate && eventEndDate < eventStartDate) {
      // 🚀 end < start
      errors.eventEndDate = "End date cannot be before start date";
    }

    setEventErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const validateEditTask = () => {
    const errors: any = {};
    const today = new Date().toISOString().split("T")[0];
    if (!examEditName.trim()) errors.examEditName = "Exam name is required";
    if (!examEditSubject) errors.examEditSubject = "Description is required";
    if (!examEditDate) {
      errors.examEditDate = "Date is required";
    } else if (examEditDate <= today) {
      // 🚀 restrict past + today
      errors.examEditDate = "Date must be in future";
    }
    if (!examEditTime) errors.examEditDate = "Time is required";

    setExamDateEditErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async () => {

    if (!validateTask() || !validateEvent()) return;

    const tasks_payload = {
      name: taskName,
      study_library: taskLibrary,
      description: taskDescription,
      due_date: taskDueDate,
      reminders: taskReminders,
      tags: taskTags.map(tag => tag.id), // only ids,
      time: taskTime
    };

    console.log("TASK PAYLOAD", tasks_payload);

    const event_payload = {
      title: eventName,
      description: eventDescription,
      color: eventColor,
      icon: eventIcon,
      start_time: eventStartTime,
      end_time: eventEndTime,
      start_date: eventStartDate,
      end_date: eventEndDate,
      is_recurring: eventRecurring,
      repeat_frequency: eventRepeatFrequency,
      reminders: eventReminders,
      tags: eventTags.map(tag => tag.id), // only ids
    };

    console.log("EVENT PAYLOAD", event_payload);

    try {
      await dispatch(CreateTaskAPI({ task: tasks_payload, event: event_payload }));
    } catch (error) {
      console.log(error, "error while creating task")
    }
  };

  const handleEditSubmit = async () => {

    if (!validateEditTask()) return;

    // 🔥 Normalize current values
    const currentData = {
      name: examEditName?.trim(),
      description: examEditSubject?.trim(),
      date: examEditDate,
      time: examEditTime,
    };

    // 🔥 Normalize original values
    const originalData = {
      name: selectedTask?.name?.trim(),
      description: selectedTask?.subject?.trim(),
      date: selectedTask?.date,
      time: selectedTask?.time,
    };

    // ✅ Check if anything changed
    const isSame =
      currentData.name === originalData.name &&
      currentData.description === originalData.description &&
      currentData.date === originalData.date &&
      currentData.time === originalData.time;

    if (isSame) {
      // SHOW POPUP (you can use toast or swal)
      toast.info("No changes made");
      return;
    }

    const payload = {
      name: examEditName,
      subject: examEditSubject,
      date: examEditDate,
      time: examEditTime,
      // tags: examEditTags.map(tag => tag.id), // only ids,
    };


    try {
      await dispatch(UpdateTaskAPI(payload, selectedTask?.id));
    } catch (error) {
      console.log(error, "error while creating task")
    }

  };

  const handleDeleteTask = async (id: string) => {
    Swal.fire({
      title: 'Are you sure?',
      text: `You want to delete this exam?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ff7427',
      cancelButtonColor: '#ffffff',
      confirmButtonText: 'Yes',
      cancelButtonText: 'No, cancel',
      customClass: {
        cancelButton: 'custom-cancel-btn'
      }
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await dispatch(DeleteTaskAPI(id));

        } catch (error: any) {
          Swal.fire(error?.detail);
        }
      }
    });
  }

  const handleDeleteMainTask = async (id: string) => {
    Swal.fire({
      title: 'Are you sure?',
      text: `You want to delete this task?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ff7427',
      cancelButtonColor: '#ffffff',
      confirmButtonText: 'Yes',
      cancelButtonText: 'No, cancel',
      customClass: {
        cancelButton: 'custom-cancel-btn'
      }
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await dispatch(DeleteMainTaskAPI(id));

        } catch (error: any) {
          Swal.fire(error?.detail);
        }
      }
    });
  }

  const handleDeleteEvent = async (id: string) => {
    Swal.fire({
      title: 'Are you sure?',
      text: `You want to delete this event?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ff7427',
      cancelButtonColor: '#ffffff',
      confirmButtonText: 'Yes',
      cancelButtonText: 'No, cancel',
      customClass: {
        cancelButton: 'custom-cancel-btn'
      }
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await dispatch(DeleteEventAPI(id));

        } catch (error: any) {
          Swal.fire(error?.detail);
        }
      }
    });
  }

  const convertToUTC = (date: any, time: any) => {
    const localDate = new Date(`${date}T${time}`); // IST time
    return localDate.toISOString(); // UTC
  };

  const keepAsIs = (date: string, time: string) => {
    if (!date || !time) return '';
    return `${date}T${time}`; // raw value, no conversion
  };
  const formatToLocalTime = (utcString: any) => {
    return new Date(utcString).toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  };

  const formatDate = (date: any) => {
    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const handleGenerateSessions = async () => {
    if (!validateStudySession()) return

    const payload = {
      name: examName,
      subject: examSubject,
      date: examDate,
      time: examTime,
      activities: studySessionData.activities,
      study_days: studySessionData.studyDays,
      task_colors: studySessionData.colors,
      additional_info: studySessionData.notes
    }

    try {
      await dispatch(AddExamDateAPI(payload))
    } catch (error) {
      console.log(error, "error in creating session")
    }
  }

  const getCalendarDate = () => {
    if (!calendarInstance.current) return "";

    const date = calendarInstance.current.getDate();

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
    });
  };

  const removeExamEditTag = (id: number) => {
    setExamEditTags((prev: any[]) =>
      prev.filter((tag) => tag.id !== id)
    );
  };

  const getDaysUntilExam = (date: string) => {
    if (!date) return;

    const today = new Date();
    const exam = new Date(date);

    // remove time (important)
    today.setHours(0, 0, 0, 0);
    exam.setHours(0, 0, 0, 0);

    const diffTime = exam.getTime() - today.getTime();

    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    return diffDays > 0 ? diffDays : 0; // avoid negative
  };

  const handleApplyFilters = () => {
    console.log("Applied Filters:", filters);
    dispatch(GetCalendarDataApi({ hide_completed: filters.hideCompleted?.toString(), hide_past: filters.hidePast?.toString(), tags: filters.selectedTags.map(tag => tag.name) }))
    // Close modal
    const modal = document.getElementById("filterMdl");
    const instance = window.bootstrap?.Modal.getInstance(modal);
    instance?.hide();
  };

  const resetModal = () => {
    // Task reset
    setTaskName("");
    setTaskLibrary("");
    setTaskDescription("");
    setTaskDueDate("");
    setTaskReminders([]);
    setTaskTags([]);
    setTaskTime("")

    // Event reset
    setEventName("");
    setEventDescription("");
    setEventColor("#000000");
    setEventIcon("");
    setEventStartTime("");
    setEventEndTime("");
    setEventStartDate("");
    setEventEndDate("");
    setEventRecurring(false);
    setEventRepeatFrequency("");
    setEventReminders([]);
    setEventTags([]);

    setSelectedIcon("")
    setTaskErrors({});
    setEventErrors({});

    setActiveTab('tasks')
  };

  const resetEditModal = () => {
    // clear form fields
    setExamEditName("");
    setExamEditDate("");
    setExamEditTime("");
    setExamEditSubject("");
    setExamEditTags([]);

    // clear errors
    setExamDateEditErrors({});

    // close child modal overlay
    setIsChildModalTwoOpen(false);

    // optional (recommended)
    setSelectedTask(null);
  };

  const handleCloseIconModal = () => {
    setSearch(""); // ✅ clear search
    setIsChildModalOpen(false);

    setIsChildModalTwoOpen(false)

    const modalEl = document.getElementById("iconPickerModal");
    const instance = window.bootstrap?.Modal.getInstance(modalEl);

    instance?.hide();
  };

  const handleStartStudying = () => {
    if (!selectedActivity) {
      setActivityError("Please select at least one study activity");
      return;
    }

    // close modal manually
    const modal = document.getElementById("studySessionDetail");
    if (modal) {
      const instance =
        window.bootstrap?.Modal.getInstance(modal) ||
        new window.bootstrap.Modal(modal);

      instance.hide();
    }
    // ✅ REMOVE BACKDROP FORCEFULLY
    setTimeout(() => {
      document.querySelectorAll(".modal-backdrop").forEach(el => el.remove());
      document.body.classList.remove("modal-open");
      document.body.style.removeProperty("padding-right");
    }, 300);

    if (selectedActivity === 'flashcards') {
      router.push(`/dashboard/flash-cards/detail/${selectedTask?.flashcard?.id}`)
      // if (selectedTask?.flashcard?.status === 'generating') {

      //   // close modal manually
      //   const modal = document.getElementById("createAR");
      //   if (modal) {
      //     const instance =
      //       window.bootstrap?.Modal.getInstance(modal) ||
      //       new window.bootstrap.Modal(modal);

      //     instance.show();
      //   }

      // } else {


      // }
    } else if (selectedActivity === 'audio') {
      router.push(`/dashboard/audio-recap/media-summary/${selectedTask?.audio_recap?.id}`)
      // if (selectedTask?.audio_recap?.status === 'generating') {
      //   // close modal manually
      //   const modal = document.getElementById("createAR");
      //   if (modal) {
      //     const instance =
      //       window.bootstrap?.Modal.getInstance(modal) ||
      //       new window.bootstrap.Modal(modal);

      //     instance.show();
      //   }
      // } else {


      // }
    } else if (selectedActivity === 'quiz') {
      router.push(`/dashboard/tests/overview/${selectedTask?.quizzes?.id}`)
      // if (selectedTask?.quizzes?.status === 'generating') {
      //   // close modal manually
      //   const modal = document.getElementById("createAR");
      //   if (modal) {
      //     const instance =
      //       window.bootstrap?.Modal.getInstance(modal) ||
      //       new window.bootstrap.Modal(modal);

      //     instance.show();
      //   }
      // } else {


      // }
    } else if (selectedActivity === 'test') {
      router.push(`/dashboard/tests/overview/${selectedTask?.tests?.id}`)
      // if (selectedTask?.tests?.status === 'generating') {
      //   // close modal manually
      //   const modal = document.getElementById("createAR");
      //   if (modal) {
      //     const instance =
      //       window.bootstrap?.Modal.getInstance(modal) ||
      //       new window.bootstrap.Modal(modal);

      //     instance.show();
      //   }
      // } else {


      // }
    }
  };

  const formatLocalDate = (date: Date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  };

  const handleUpload = () => {
    if (!uploadedImage) {
      toast.error("Please upload an image first");
      return;
    }
    const formData = new FormData();
    formData.append("image", uploadedImage);

    dispatch(ImportCalendarAPI(formData));
  };

  useEffect(() => {
    setEventIcon(selectedIcon);
  }, [selectedIcon])

  useEffect(() => {
    if (!calendarRef.current) return;

    if (!calendarInstance.current) {
      calendarInstance.current = new FullCalendar(calendarRef.current, {
        plugins: [dayGridPlugin, timeGridPlugin],
        initialView: "timeGridWeek",
        height: 650,
        headerToolbar: false,
        // ✅ ADD THIS
        eventDidMount: (info) => {
          info.el.style.cursor = "pointer";
        },

        // eventClick: (info: any) => {

        //   console.log(info, "info")
        //   const id = info.event._def.publicId;
        //   const type = info.event.extendedProps?.type;

        //   console.log(id, "TYPE");
        //   console.log(calendarData, "calendarData")
        //   if (type === "task") {
        //     const task = Object.values(calendarData?.task?.tasks || {})
        //       .map((d: any) => d.tasks)
        //       .find((t: any) => String(t.id) === String(id));

        //     if (task) {
        //       setSelectedMainTask(task);

        //       setTimeout(() => openModal("taskDetail"), 0);

        //     }
        //   }

        //   else if (type === "event") {
        //     const event = calendarData?.events?.find(
        //       (e: any) => String(e.id) === String(id)
        //     );

        //     console.log(event, "v12")
        //     if (event) {
        //       setSelectedMainEvent(event);


        //       setTimeout(() => openModal("eventDetail"), 0);
        //     }
        //   }

        //   else if (type === "exam") {
        //     const exam = calendarData?.exam?.find(
        //       (e: any) => String(e.id) === String(id)
        //     );

        //     if (exam) {
        //       setSelectedTask(exam);


        //       setTimeout(() => openModal("studySessionDetail"), 0);

        //     }
        //   }
        // },
        eventClick: (info) => {
          console.log(info, "info")
          const { clientX, clientY } = info.jsEvent;

          const container = calendarRef.current;
          if (!container) return;

          const rect = container.getBoundingClientRect();

          // 👇 initial position
          let top = clientY - rect.top;
          let left = clientX - rect.left;

          // 👇 popup size (approx or exact)
          const POPUP_WIDTH = 250;
          const POPUP_HEIGHT = 120;

          const containerWidth = rect.width;
          const containerHeight = rect.height;

          // ✅ RIGHT EDGE FIX
          if (left + POPUP_WIDTH > containerWidth) {
            left = containerWidth - POPUP_WIDTH - 10;
          }

          // ✅ BOTTOM EDGE FIX
          if (top + POPUP_HEIGHT > containerHeight) {
            top = containerHeight - POPUP_HEIGHT - 10;
          }

          // ✅ OPTIONAL: avoid sticking to edges
          if (left < 10) left = 10;
          if (top < 10) top = 10;

          setPopupPosition({ top, left });

          const event = info.event;

          const type = event.extendedProps.type;
          if (type === "task") {
            setSelectedMainTask({ id: event.id });
            setPopupData(event);
            setShowPopup(true);
          }

          if (type === "event") {
            setSelectedMainEvent({ id: event.id });
            setPopupData(event);
            setShowPopup(true);
          }

          if (type === "exam") {
            setSelectedTask({ id: event.id });
            setPopupData(event);
            setShowPopup(true);
          }
        },

        datesSet: (info) => {
          const currentDate = calendarInstance.current.getDate(); // ✅ FIX
          const start = new Date(currentDate);

          const formattedDate = formatLocalDate(new Date(currentDate));

          dispatch(
            GetCalendarDataApi({
              date: formattedDate,
            })
          );

          let title = "";

          if (info.view.type === "timeGridDay") {
            title = start.toLocaleDateString("en-IN", {
              day: "numeric",
              month: "short",
              year: "numeric",
            });
          }

          else if (info.view.type === "timeGridWeek") {
            const weekStart = new Date(info.startStr);
            const weekEnd = new Date(info.endStr);
            weekEnd.setDate(weekEnd.getDate() - 1);

            title = `${weekStart.toLocaleDateString("en-IN", {
              day: "numeric",
              month: "short",
            })} - ${weekEnd.toLocaleDateString("en-IN", {
              day: "numeric",
              month: "short",
              year: "numeric",
            })}`;
          }

          else if (info.view.type === "dayGridMonth") {
            // ✅ THIS FIXES YOUR ISSUE
            title = start.toLocaleDateString("en-IN", {
              month: "long",
              year: "numeric",
            });
          }

          setCurrentTitle(title);

          // ✅ sync header date also
          setHeaderDate(new Date(currentDate));
        },
      });

      calendarInstance.current.render();
    }

    // view switching
    if (calendarInstance.current) {
      const calendarApi = calendarInstance.current;
      if (view === "day") {
        calendarInstance.current.changeView("timeGridDay");
      } else if (view === "week") {
        calendarInstance.current.changeView("timeGridWeek");
      } else if (view === "month") {
        calendarInstance.current.changeView("dayGridMonth");
      }
      // ✅ ONLY reset when view actually changes
      if (prevViewRef.current !== view) {
        calendarApi.today(); // 🔥 reset to today
        prevViewRef.current = view;
      }
    }
  }, [view]);

  const openModal = (id: string) => {
    console.log("rrrrr")
    const modal = document.getElementById(id);
    if (!modal) return;

    const instance =
      window.bootstrap?.Modal.getInstance(modal) ||
      new window.bootstrap.Modal(modal);

    instance.show();
  };

  // useEffect(() => {
  //   if (!calendarRef.current) return;

  //   // Initialize only once
  //   if (!calendarInstance.current) {
  //     calendarInstance.current = new FullCalendar(calendarRef.current, {
  //       plugins: [dayGridPlugin, timeGridPlugin],
  //       initialView: "dayGridMonth",
  //       height: 650,
  //       headerToolbar: false,
  //       // headerToolbar: {
  //       //   left: "",
  //       //   center: "title",
  //       //   right: "prev,today,next",
  //       // },
  //       // // 🔥 Replace Today text
  //       // buttonText: {
  //       //   today: new Date().toLocaleDateString("en-IN", {
  //       //     day: "numeric",
  //       //     month: "short",
  //       //   }),
  //       // },
  //       // // 🔥 THIS IS THE FIX
  //       // datesSet: (info) => {
  //       //   const currentDate = new Date(info.start);

  //       //   const formatted = currentDate.toLocaleDateString("en-IN", {
  //       //     day: "numeric",
  //       //     month: "short",
  //       //   });

  //       //   calendarInstance.current?.setOption("buttonText", {
  //       //     today: formatted,
  //       //   });
  //       // },

  //       datesSet: (info) => {
  //         const start = new Date(info.startStr);
  //         const end = new Date(info.endStr);

  //         let title = "";

  //         const viewType = info.view.type;

  //         if (viewType === "timeGridDay") {
  //           // 👉 2 Apr 2026
  //           title = start.toLocaleDateString("en-IN", {
  //             day: "numeric",
  //             month: "short",
  //             year: "numeric",
  //           });
  //         }

  //         else if (viewType === "timeGridWeek") {
  //           // 👉 2 Apr - 8 Apr 2026
  //           const endDate = new Date(end);
  //           endDate.setDate(endDate.getDate() - 1);

  //           title = `${start.toLocaleDateString("en-IN", {
  //             day: "numeric",
  //             month: "short",
  //           })} - ${endDate.toLocaleDateString("en-IN", {
  //             day: "numeric",
  //             month: "short",
  //             year: "numeric",
  //           })}`;
  //         }

  //         else if (viewType === "dayGridMonth") {
  //           // 👉 April 2026
  //           title = start.toLocaleDateString("en-IN", {
  //             month: "long",
  //             year: "numeric",
  //           });
  //         }

  //         setCurrentTitle(title);
  //       },
  //     });

  //     calendarInstance.current.render();
  //   }

  //   // Change view based on state
  //   if (calendarInstance.current) {
  //     if (view === "day") {
  //       calendarInstance.current.changeView("timeGridDay");
  //     } else if (view === "week") {
  //       calendarInstance.current.changeView("timeGridWeek");
  //     } else if (view === "month") {
  //       calendarInstance.current.changeView("dayGridMonth");
  //     }
  //   }

  //   // Resize fix (important when toggling visibility)
  //   setTimeout(() => {
  //     calendarInstance.current?.updateSize();
  //   }, 0);

  // }, [view]);

  const getActivityStatus = (activity: string) => {
    if (activity === "flashcards") return selectedTask?.flashcard?.status;
    if (activity === "audio") return selectedTask?.audio_recap?.status;
    if (activity === "quiz") return selectedTask?.quizzes?.status;
    if (activity === "test") return selectedTask?.tests?.status;
    return null;
  };

  useEffect(() => {
    dispatch(GetMyLibraryApi())
    dispatch(GetCalendarDataApi({}))
    dispatch(GetTagsApi())
    dispatch(GetCalendarTopicsApi())
  }, [dispatch])

  console.log(createTagResponse, "createTagResponse")

  useEffect(() => {
    if (createTagResponse) {
      toast.success(createTagResponse?.detail || 'Tag created successfully')
      dispatch(createTagStateReset())

      const newTag = {
        id: createTagResponse?.data?.id,
        name: createTagResponse?.data?.name,
        color: createTagResponse?.data?.color
      }

      if (activeTab === "tasks") {
        setTaskTags(prev => [...prev, newTag]);
      } else {
        setEventTags(prev => [...prev, newTag]);
      }

      if (selectedTask) {
        setExamEditTags(prev => [...prev, newTag])
      }

      // reset fields
      setIsChildModalOpen(false);
      setIsChildModalTwoOpen(false)
      setTagName("");
      setTagColor("#ff0000");

      // close modal manually
      const modal = document.getElementById("addNewTag");
      if (modal) {
        const instance = window.bootstrap?.Modal.getInstance(modal);
        instance?.hide();
      }
    }
  }, [createTagResponse])

  useEffect(() => {
    const modalEl = document.getElementById("studySessionDetail");

    if (!modalEl) return;

    const handleHidden = () => {
      // ✅ reset validation errors
      setActivityError("");
      setSelectedActivity(null); // optional (recommended)
    };

    modalEl.addEventListener("hidden.bs.modal", handleHidden);

    return () => {
      modalEl.removeEventListener("hidden.bs.modal", handleHidden);
    };
  }, []);

  useEffect(() => {
    if (createTagError) {
      toast.error(createTagError?.data || 'Something went wrong while creating tag')
      dispatch(createTagStateReset())
    }
  }, [createTagError])

  useEffect(() => {
    if (createTaskResponse) {
      toast.success(createTaskResponse?.detail || 'Task created successfully')
      dispatch(createTaskStateReset());
      resetModal()

      const modalEl = document.getElementById("addTask");
      if (!modalEl) return;

      const bootstrap = (window as any).bootstrap;

      const modalInstance =
        bootstrap.Modal.getInstance(modalEl) ||
        new bootstrap.Modal(modalEl);

      modalInstance.hide();
    }

    dispatch(GetCalendarDataApi({}))
  }, [createTaskResponse])

  useEffect(() => {
    if (createTaskError) {
      toast.error(createTaskError?.data || 'Error creating task')
      dispatch(createTaskStateReset());
    }
  }, [createTaskError])

  useEffect(() => {
    if (updateTaskResponse) {
      toast.success(updateTaskResponse?.detail || 'Task updated successfully')
      dispatch(UpdateTaskStateReset());
      resetEditModal()

      const modalEl = document.getElementById("editSdySessionDetail");
      if (!modalEl) return;

      const bootstrap = (window as any).bootstrap;

      const modalInstance =
        bootstrap.Modal.getInstance(modalEl) ||
        new bootstrap.Modal(modalEl);

      modalInstance.hide();
    }

    dispatch(GetCalendarDataApi({}))
  }, [updateTaskResponse])

  useEffect(() => {
    if (updateTaskError) {
      toast.error(updateTaskError?.data || 'Error updating task')
      dispatch(UpdateTaskStateReset());
    }
  }, [createTaskError])

  useEffect(() => {
    setExamEditName(selectedTask?.name || '');
    setExamEditDate(selectedTask?.date || '');
    setExamEditTime(selectedTask?.time || '');
    setExamEditSubject(selectedTask?.subject || '')
    setExamEditTags(selectedTask?.tags || [])
    // dispatch(TaskDetailApi(selectedTask?.id));
  }, [selectedTask])

  console.log(selectedTask, "selectedTask")
  console.log(selectedEvent, "selectedTask")

  useEffect(() => {
    // ✅ reset date filter on tab change
    setDateFilter("");

    // ✅ call API without date
    dispatch(GetCalendarDataApi({}));

  }, [view]);

  useEffect(() => {

    const timer = setTimeout(() => {
      dispatch(
        GetCalendarDataApi({
          search: headerSearch
        })
      );
    }, 400);

    return () => clearTimeout(timer);
  }, [headerSearch]);


  useEffect(() => {
    const initDatepicker = () => {
      const $ = (window as any).$;
      if (!$ || !$.fn || !$.fn.datepicker || !$("#datepicker").length) return;

      const el = $("#datepicker");

      // destroy if exists
      if (el.data("datepicker")) el.datepicker("destroy");

      const today = new Date();

      el.datepicker({
        dateFormat: "dd-mm-yy",
        duration: "fast",
        showOn: "button",
        buttonImage: "/assets/images/cal-dash-icon.svg",
        buttonImageOnly: true,
        buttonText: "Filter by Date",
        showButtonPanel: true,
        closeText: "Apply",
        defaultDate: today,

        beforeShow: (input: any, inst: any) => {
          setTimeout(() => {
            const buttonPane = $(inst.dpDiv).find(".ui-datepicker-buttonpane");
            if (buttonPane.find(".ui-datepicker-clear").length === 0) {
              $("<button>", {
                text: "Clear",
                class: "ui-datepicker-clear ui-state-default ui-priority-primary ui-corner-all",
                click: () => {
                  el.val("");
                  el.datepicker("setDate", null);

                  setDateFilter(""); // ✅ reset UI
                  dispatch(GetCalendarDataApi({ date: "" }));
                },
              }).appendTo(buttonPane);
            }
          }, 1);
        },

        onSelect: (dateText: string) => {
          console.log("Selected date:", dateText);

          // 🔥 convert dd-mm-yyyy → yyyy-mm-dd
          const [dd, mm, yyyy] = dateText.split("-");
          const formatted = `${yyyy}-${mm}-${dd}`;

          // ✅ update state
          setDateFilter(formatted);

          // ✅ call API
          dispatch(GetCalendarDataApi({ date: formatted }));
        },
      });

      // ✅ Set today's date AND trigger onSelect
      el.datepicker("setDate", today);
      const formattedToday = $.datepicker.formatDate("dd-mm-yy", today);

      const [dd, mm, yyyy] = formattedToday.split("-");
      const convertedToday = `${yyyy}-${mm}-${dd}`;

      setDateFilter(convertedToday);
      dispatch(GetCalendarDataApi({ date: convertedToday }));
    };

    const interval = setInterval(() => {
      const $ = (window as any).$;
      if ($ && $.fn && $.fn.datepicker) {
        initDatepicker();
        clearInterval(interval);
      }
    }, 100);

    return () => {
      clearInterval(interval);
      const $ = (window as any).$;
      if ($ && $("#datepicker").data("datepicker")) {
        $("#datepicker").datepicker("destroy");
      }
    };
  }, []);

  type ExamTask = {
    id: string;
    flashcard?: any;
    audio_recap?: any;
    quizzes?: any;
    tests?: any;
    activities?: string[];
    // add other fields if needed
  };

  useEffect(() => {
    if (getCalendarDataResponse) {
      console.log(getCalendarDataResponse?.data, "calenderdataresponse??>>>>>>")
      setCalendarData(getCalendarDataResponse?.data);

      if (selectedTask) {
        const updatedExam = getCalendarDataResponse?.data?.exam?.find(
          (exam: any) => exam.id === selectedTask.id
        );


        if (updatedExam) {
          setSelectedTask((prev: ExamTask | null) => {
            if (!prev) return prev;

            return {
              ...prev,
              flashcard: updatedExam.flashcard,
              audio_recap: updatedExam.audio_recap,
              quizzes: updatedExam.quizzes,
              tests: updatedExam.tests,
              activities: updatedExam.activities
            };
          });

        }
      }
    }
  }, [getCalendarDataResponse])

  const taskEntries = calendarData?.task
    ? Object.entries(calendarData.task)
    : [];

  // const firstDate = calendarData?.task
  //   ? Object.keys(calendarData.task)[0]
  //   : new Date().toISOString().split("T")[0];

  // useEffect(() => {
  //   if (!calendarData || !calendarInstance.current) return;

  //   const events: any[] = [];

  //   Object.entries(calendarData.task || {}).forEach(
  //     ([date, value]: any) => {
  //       value.tasks.forEach((task: any) => {
  //         events.push({
  //           id: task.id,
  //           title: task.name,
  //           start: task.time
  //             ? `${task.due_date}T${task.time}`
  //             : task.due_date,
  //           allDay: !task.time,
  //           backgroundColor: task.tags?.[0]?.color || "#ff7427",
  //           borderColor: task.tags?.[0]?.color || "#ff7427",
  //         });
  //       });
  //     }
  //   );

  //   // remove old events
  //   calendarInstance.current.removeAllEvents();

  //   // add new events
  //   calendarInstance.current.addEventSource(events);
  const addMinutes = (time: string, mins: number) => {
    const [h, m, s] = time.split(":").map(Number);
    const date = new Date();
    date.setHours(h);
    date.setMinutes(m + mins);

    return date.toTimeString().slice(0, 8);
  };


  const generateDateRangeEvents = ({
    id,
    title,
    startDate,
    endDate,
    startTime,
    endTime,
    color,
    type,
    data
  }: any) => {
    const results: EventInput[] = [];
    const hasTime = startTime && endTime;

    const start = new Date(startDate);
    const end = new Date(endDate);

    if (hasTime) {
      // 🔥 split per day
      let current = new Date(start);

      while (current <= end) {
        const dateStr = current.toISOString().split("T")[0];

        results.push({
          id: `${id}_${dateStr}`,
          title,
          start: `${dateStr}T${startTime}`,
          end: `${dateStr}T${endTime}`,
          allDay: false,
          backgroundColor: color,
          borderColor: color,
          extendedProps: { type, data }
        });

        current.setDate(current.getDate() + 1);
      }
    } else {
      // 🔥 all-day → fix exclusive end
      const endFix = new Date(end);
      endFix.setDate(endFix.getDate() + 1);

      results.push({
        id,
        title,
        start: startDate,
        end: endFix.toISOString().split("T")[0],
        allDay: true,
        backgroundColor: color,
        borderColor: color,
        extendedProps: { type, data }
      });
    }

    return results;
  };

  useEffect(() => {
    if (!calendarData || !calendarInstance.current) return;

    const events: EventInput[] = [];

    // ✅ TASKS
    Object.entries(calendarData.task || {}).forEach(([date, value]: [string, any]) => {
      value.tasks.forEach((task: any) => {
        events.push(
          ...generateDateRangeEvents({
            id: task.id,
            title: `📝 ${task.name}`,
            startDate: task.due_date,
            endDate: task.due_date, // tasks are single-day (safe)
            startTime: task.time,
            endTime: task.time ? addMinutes(task.time, 60) : null,
            color: task.tags?.[0]?.color || "#ff7427",
            type: "task",
            data: task
          })
        );
      });
    });

    // ✅ EVENTS
    (calendarData.event || []).forEach((event: any) => {
      events.push(
        ...generateDateRangeEvents({
          id: event.id,
          title: `📅 ${event.title}`,
          startDate: event.start_date,
          endDate: event.end_date,
          startTime: event.start_time,
          endTime: event.end_time,
          color: event.color || "#11d096",
          type: "event",
          data: event
        })
      );
    });

    // ✅ EXAMS
    (calendarData.exam || []).forEach((exam: any) => {
      events.push(
        ...generateDateRangeEvents({
          id: exam.id,
          title: `🎯 ${exam.name}`,
          startDate: exam.date,
          endDate: exam.date,
          startTime: exam.time,
          endTime: exam.time ? addMinutes(exam.time, 120) : null,
          color: "#ff4d4f",
          type: "exam",
          data: exam
        })
      );
    });

    calendarInstance.current.removeAllEvents();
    calendarInstance.current.addEventSource(events);

  }, [calendarData]);

  // useEffect(() => {
  //   if (!calendarData || !calendarInstance.current) return;

  //   const events: EventInput[] = [];

  //   // ✅ 1. TASKS
  //   Object.entries(calendarData.task || {}).forEach(([date, value]: [string, any]) => {
  //     value.tasks.forEach((task: any) => {
  //       // const start = task.time
  //       //   ? `${task.due_date}T${task.time}`
  //       //   : task.due_date;

  //       // const end = task.time
  //       //   ? `${task.due_date}T${addMinutes(task.time, 60)}` // ✅ add duration
  //       //   : task.due_date;
  //       let start, end, allDay;
  //       if (task.time) {
  //         // ✅ Timed task
  //         start = `${task.due_date}T${task.time}`;
  //         end = `${task.due_date}T${addMinutes(task.time, 60)}`;
  //         allDay = false;
  //       } else {
  //         // ✅ All-day task (IMPORTANT FIX)
  //         start = task.due_date;

  //         // 👉 add 1 day for end
  //         const nextDay = new Date(task.due_date);
  //         nextDay.setDate(nextDay.getDate() + 1);

  //         end = nextDay.toISOString().split("T")[0];
  //         allDay = true;
  //       }

  //       events.push({
  //         id: task.id,
  //         title: `📝 ${task.name}`,
  //         start,
  //         end,
  //         allDay,
  //         backgroundColor: task.tags?.[0]?.color || "#ff7427",
  //         borderColor: task.tags?.[0]?.color || "#ff7427",
  //         extendedProps: {
  //           type: "task",
  //           data: task
  //         }
  //       });
  //     });
  //   });

  //   // ✅ 2. EVENTS (IMPORTANT PART)
  //   (calendarData.event || []).forEach((event: any) => {
  //     const hasTime = event.start_time && event.end_time;

  //     if (hasTime) {
  //       const startDate = new Date(event.start_date);
  //       const endDate = new Date(event.end_date);

  //       let current = new Date(startDate);

  //       while (current <= endDate) {
  //         const dateStr = current.toISOString().split("T")[0];

  //         events.push({
  //           id: `${event.id}_${dateStr}`, // unique per day
  //           title: `📅 ${event.title}`,
  //           start: `${dateStr}T${event.start_time}`,
  //           end: `${dateStr}T${event.end_time}`,
  //           allDay: false,
  //           backgroundColor: event.color || "#11d096",
  //           borderColor: event.color || "#11d096",
  //           extendedProps: {
  //             type: "event",
  //             data: event
  //           }
  //         });

  //         current.setDate(current.getDate() + 1);
  //       }
  //     } else {
  //       // all-day (keep your +1 fix here)
  //       const endDate = new Date(event.end_date);
  //       endDate.setDate(endDate.getDate() + 1);

  //       events.push({
  //         id: event.id,
  //         title: `📅 ${event.title}`,
  //         start: event.start_date,
  //         end: endDate.toISOString().split("T")[0],
  //         allDay: true
  //       });
  //     }
  //   });

  //   // ✅ 2. EXAMS (IMPORTANT PART)
  //   (calendarData.exam || []).forEach((exam: any) => {
  //     const start = exam.time
  //       ? `${exam.date}T${exam.time}`
  //       : exam.date;

  //     const end = exam.time
  //       ? `${exam.date}T${addMinutes(exam.time, 120)}` // ✅ 2-hour exam
  //       : exam.date;

  //     events.push({
  //       id: exam.id,
  //       title: `🎯 ${exam.name}`,
  //       start,
  //       end,
  //       allDay: !exam.time,
  //       backgroundColor: "#ff4d4f",
  //       borderColor: "#ff4d4f",
  //       extendedProps: {
  //         type: "exam",
  //         data: exam
  //       }
  //     });
  //   });

  //   // ✅ Clear old + add new
  //   calendarInstance.current.removeAllEvents();
  //   calendarInstance.current.addEventSource(events);

  // }, [calendarData]);

  useEffect(() => {
    if (deleteTaskResponse) {
      toast.success(deleteTaskResponse?.detail || 'Exam deleted successfully');
      dispatch(DeleteTaskStateReset())

      dispatch(
        GetCalendarDataApi({})
      );

      const modalEl = document.getElementById("editSdySessionDetail");
      if (!modalEl) return;

      const bootstrap = (window as any).bootstrap;

      const modalInstance =
        bootstrap.Modal.getInstance(modalEl) ||
        new bootstrap.Modal(modalEl);

      modalInstance.hide();

    }
  }, [deleteTaskResponse])

  useEffect(() => {
    if (deleteTaskError) {
      toast.error(deleteTaskError?.data || 'Something went wrong');
      dispatch(DeleteTaskStateReset())
    }
  }, [deleteTaskError])

  useEffect(() => {
    if (deleteMainTaskResponse) {
      toast.success(deleteMainTaskResponse?.detail || 'Task deleted successfully');
      dispatch(DeleteMainTaskStateReset())

      dispatch(
        GetCalendarDataApi({})
      );

      const modalEl = document.getElementById("taskDetail");
      if (!modalEl) return;

      const bootstrap = (window as any).bootstrap;

      const modalInstance =
        bootstrap.Modal.getInstance(modalEl) ||
        new bootstrap.Modal(modalEl);

      modalInstance.hide();

    }
  }, [deleteMainTaskResponse])

  useEffect(() => {
    if (deleteMainTaskError) {
      toast.error(deleteMainTaskError?.data || 'Something went wrong');
      dispatch(DeleteMainTaskStateReset())
    }
  }, [deleteMainTaskError])

  useEffect(() => {
    if (deleteEventResponse) {
      toast.success(deleteEventResponse?.detail || 'Event deleted successfully');
      dispatch(DeleteEventStateReset())

      dispatch(
        GetCalendarDataApi({})
      );

      const modalEl = document.getElementById("eventDetail");
      if (!modalEl) return;

      const bootstrap = (window as any).bootstrap;

      const modalInstance =
        bootstrap.Modal.getInstance(modalEl) ||
        new bootstrap.Modal(modalEl);

      modalInstance.hide();

    }
  }, [deleteEventResponse])

  useEffect(() => {
    if (deleteEventError) {
      toast.error(deleteEventError?.data || 'Something went wrong');
      dispatch(DeleteEventStateReset())
    }
  }, [deleteEventError])

  useEffect(() => {
    if (importMaterialResponse) {
      toast.success(importMaterialResponse?.detail || 'Imported Successfully')
      dispatch(ImportCalendarStateReset())


      const modalEl = document.getElementById("importSync");
      if (!modalEl) return;

      const bootstrap = (window as any).bootstrap;

      const modalInstance =
        bootstrap.Modal.getInstance(modalEl) ||
        new bootstrap.Modal(modalEl);

      modalInstance.hide();

      setUploadedImage(null)
    }
    dispatch(GetCalendarDataApi({}))
  }, [importMaterialResponse])

  useEffect(() => {
    if (importMaterialError) {
      toast.error(importMaterialError?.detail || 'Something went wrong')
      dispatch(ImportCalendarStateReset())
    }
  }, [importMaterialError])


  const hasGeneratingActivity = selectedTask?.activities?.every(
    (s: string) => getActivityStatus(s) === "generating"
  );
  // }, [calendarData]);

  // useEffect(() => {
  //   if (!calendarInstance.current || !calendarData) return;

  //   const firstDate = Object.keys(calendarData.task || {})[0];

  //   if (firstDate) {
  //     calendarInstance.current.gotoDate(firstDate); // ✅ FIX
  //   }

  // }, [calendarData]);

  useEffect(() => {

    const interval = setInterval(() => {
      if (filters && !dateFilter) {

        dispatch(GetCalendarDataApi({ hide_completed: filters.hideCompleted?.toString(), hide_past: filters.hidePast?.toString(), tags: filters.selectedTags.map(tag => tag.name) })); // 👈 your API call
      }
    }, 5000);

    return () => clearInterval(interval); // ✅ cleanup on unmount
  }, [filters, dateFilter]);

  useEffect(() => {
    connect()

    return () => {
      disconnect()
    }
  }, [])

  // useEffect(() => {
  //   dispatch(GetCalendarDataApi({ hide_completed: filters.hideCompleted?.toString(), hide_past: filters.hidePast?.toString(), tags: filters.selectedTags.map(tag => tag.name) }))
  // }, [filters])

  useEffect(() => {
    if (createExamResponse) {
      toast.success(createExamResponse?.detail || 'Exam date added successfully')
      dispatch(AddExamDateStateReset())

      // ✅ reset everything
      resetStudySessionModal();

      dispatch(GetCalendarDataApi({}))

      // ✅ close modal
      const modalEl = document.getElementById("genStudySessions");

      if (modalEl) {
        const bootstrap = (window as any).bootstrap;

        const modalInstance =
          bootstrap.Modal.getInstance(modalEl) ||
          new bootstrap.Modal(modalEl);

        modalInstance.hide();
      }
    }
  }, [createExamResponse])

  useEffect(() => {
    if (createExamError) {
      toast.error(createExamError?.data || 'Something went wrong')
      dispatch(AddExamDateStateReset())
    }
  }, [createExamError])

  console.log(savedTopics, "savedTopics")
  console.log(getCalendarDataResponse?.data?.exam, "11111111111111")
  return (
    <>
      <section className="main-section spacer-t-10 spacer-b">
        <div className="container">
          <div className="row gy-4">
            <div className="col-xl-12">
              <div className="common_main_heading_wrapper">
                <div className="vstack">
                  <div className="hstack justify-content-between gap-2">
                    <h1>Calendar</h1>
                  </div>
                </div>
              </div>
              <div className="collapsible_wrapper">
                <div className="collapsible_div" style={{ maxWidth: '750px' }}>
                  <div className="row g-2 g-sm-4">
                    <div className="col-lg-12">
                      <div className="common-outer-card position-relative">
                        <div className="outline_tab_card">
                          <nav>
                            <div className="nav nav-tabs border-0" id="nav-tab" role="tablist">
                              <button className={`nav-link text-clr fw-medium px-0 ${view === 'tasks' ? 'active' : ''}`} id="nav-tasks" onClick={() => setView('tasks')}>Tasks</button>
                              <button className={`nav-link text-clr fw-medium px-0 ${view === 'day' ? 'active' : ''}`} id="nav-day" onClick={() => setView('day')}>Day</button>
                              <button className={`nav-link text-clr fw-medium px-0 ${view === 'week' ? 'active' : ''}`} id="nav-week" onClick={() => setView('week')}>Week</button>
                              <button className={`nav-link text-clr fw-medium px-0 ${view === 'month' ? 'active' : ''}`} id="nav-month" onClick={() => setView('month')}>Month</button>
                            </div>
                          </nav>
                        </div>
                        <div className="tab_blk">
                          <div className="cal_all_tab_content" style={{ display: view === "tasks" ? "block" : "none" }}>
                            <div className="common_heading_flex mb-0 mt-20">
                              <div className="w-100">
                                <h2 className="fs-5 heading-clr fw-semibold mb-0">My Tasks</h2>
                              </div>
                            </div>
                            <div className="hstack justify-content-between flex-wrap gap-3 mt-3">
                              <div className="hstack gap-3">
                                <h2 className="fs-6 fw-medium text-clr mb-0">
                                  {formatDate(displayDate)} ({displayDay})
                                </h2>
                                <div className="fs-6 fw-medium text-clr mb-0">
                                  <input type="text" id="datepicker" className="d-none" />
                                </div>
                              </div>
                              <div className="custom_outer_dropdown">
                                {/* <div className="dropdown">
                                  <button type="button" className="white-outline-btn dropdown-toggle" data-bs-toggle="dropdown" aria-expanded="false" data-bs-auto-close="outside" data-bs-offset="0,10">
                                    Pharmacology
                                  </button>
                                  <form className="custom_drop_menu dropdown-menu dropdown-menu-end p-4">
                                    <h3 className="fs-6 fw-semibold mb-10">Your Study Library</h3>
                                    <div className="header_search input_field">
                                      <input type="search" className="form-control primary-lgt-bg" name="search" id="headerSearch" placeholder="Start typing" />
                                      <span className="search_icon"><i className="hgi hgi-stroke hgi-search-01" /></span>
                                    </div>
                                    <div className="mt-3">
                                      <div className="select_check_list_item">
                                        <input type="checkbox" className="d-none" id="selectCheck_1" />
                                        <label htmlFor="selectCheck_1" className="select_check_label">
                                          <span className="select_check_title fw-medium heading-clr">Pharmacology</span>
                                          <span className="select_check_box" />
                                        </label>
                                      </div>
                                      <div className="select_check_list_item">
                                        <input type="checkbox" className="d-none" id="selectCheck_2" />
                                        <label htmlFor="selectCheck_2" className="select_check_label">
                                          <span className="select_check_title fw-medium heading-clr">Youtube Video</span>
                                          <span className="select_check_box" />
                                        </label>
                                      </div>
                                      <div className="select_check_list_item">
                                        <input type="checkbox" className="d-none" id="selectCheck_3" />
                                        <label htmlFor="selectCheck_3" className="select_check_label">
                                          <span className="select_check_title fw-medium heading-clr">Nursing notes</span>
                                          <span className="select_check_box" />
                                        </label>
                                      </div>
                                    </div>
                                    <div className="my-3">
                                      <div className="select_check_list_item">
                                        <input type="checkbox" className="d-none" id="selectCheck_All" />
                                        <label htmlFor="selectCheck_All" className="select_check_label justify-content-start gap-2">
                                          <span className="select_check_box" />
                                          <span className="select_check_title fw-medium text-clr">Select All</span>
                                        </label>
                                      </div>
                                    </div>
                                    <button type="submit" className="primary-btn w-100">Apply</button>
                                  </form>
                                </div> */}
                                <StudyLibraryDropdown path="calendar" date={dateFilter} search={search} />
                              </div>
                            </div>
                            <div className="header_action_blk hstack gap-2 mt-4">
                              <button className="for_btn_icon primary-btn" data-bs-toggle="modal" data-bs-target="#addTask"><i className="hgi hgi-stroke hgi-plus-sign" /> Add a Task</button>
                            </div>
                            <div className="common-inner-card create_study_schedule_blk vstack align-items-center gap-2 spacer mt-4 mw-100">
                              <span className="common_icon_box primary-lgt-bg">
                                <img src="/assets/images/teacher.svg" alt="Study" />
                              </span>
                              <h2 className="fs-5 fw-medium heading-clr mb-0">Create Study Schedule</h2>
                              <p className="text-clr text-center">Add your exam date to generate personalized study sessions on your calendar with review tasks scheduled leading up to your exam</p>
                              <div className="main_action_blk hstack justify-content-center flex-wrap mt-0">
                                <button className="primary-btn fw-medium px-md-4" onClick={openExamModal}>Add exam date</button>
                                <button className="bg_primary_outline_btn fw-medium px-md-4" data-bs-toggle="modal" data-bs-target="#importSync">Import &amp; Sync</button>
                              </div>
                            </div>
                            <div className="task_list mt-4">
                              {taskEntries.map(([date, value]: any) => (
                                <div key={date}>
                                  <div className="common_heading_flex mb-0">

                                    <div className="w-100">
                                      <h2 className="fs-6 text-clr fw-medium mb-2">
                                        {formatDate(displayDate)} ({displayDay})
                                      </h2>
                                    </div>
                                  </div>


                                  {value.tasks.length === 0 ? (
                                    <p className="text-muted">No tasks available</p>
                                  ) : (
                                    <div className="material_card_wrapper mt-2">
                                      <h4 className="fs-6 heading-clr fw-semibold mb-2">Tasks</h4>
                                      {value.tasks.map((task: any, index: number) => (
                                        <div key={index} className="task_card_item hstack">

                                          <button className="common_lgt_primary_card material_card justify-content-start flex-row mw-100 p-3" onClick={() => setSelectedMainTask(task)} data-bs-toggle="modal" data-bs-target="#taskDetail">
                                            <span className="common_icon_box bg-white text-primary">{index + 1}</span>
                                            <div className="calc_div_130">
                                              <h3 className="fs-6 fw-medium heading-clr text-start mb-0">{task.name}</h3>
                                              <p className="fs-14 text-clr text-start mb-0"> {task.description}</p>
                                            </div>
                                            <div className="hstack justify-content-end align-items-start gap-3 ms-auto">
                                              <p className="fs-14 text-clr mb-0">
                                                {
                                                  task.time
                                                    ? formatToLocalTime(convertToUTC(task.due_date, task.time))
                                                    : task.due_date
                                                }</p>
                                            </div>
                                          </button>

                                        </div>
                                      ))}
                                      {/* {value.events.length === 0 ? (
                                      <p className="text-muted">No Events available</p>
                                    ) : (
                                      <div className="material_card_wrapper mt-2">
                                        <h4 className="fs-6 heading-clr fw-semibold mb-2">Events</h4>
                                        {value.events.map((event: any, index: number) => (
                                          <div key={index} className="task_card_item hstack">

                                            <button className="common_lgt_primary_card material_card justify-content-start flex-row mw-100 p-3" onClick={() => setSelectedMainTask(event)} data-bs-toggle="modal" data-bs-target="#taskDetail">
                                              <span className="common_icon_box bg-white text-primary">{index + 1}</span>
                                              <div>
                                                <h3 className="fs-6 fw-medium heading-clr text-start mb-0"> {event.title}</h3>
                                                <p className="fs-14 text-clr text-start mb-0"> {event.description}</p>
                                              </div>
                                              <div className="hstack justify-content-end align-items-start gap-3 ms-auto">
                                                <p className="fs-14 text-clr mb-0">
                                                  {
                                                    event.start_time
                                                      ? formatToLocalTime(convertToUTC(event.start_date, event.start_time))
                                                      : event.start_date
                                                  }</p>
                                              </div>
                                            </button>

                                          </div>
                                        ))}
                                      </div>
                                    )
                                    } */}
                                      <h4 className="fs-6 heading-clr fw-semibold mb-2 mt-2">Events</h4>
                                      {getCalendarDataResponse?.data?.event && getCalendarDataResponse?.data?.event?.length > 0 ? getCalendarDataResponse?.data?.event?.map((event: any, index: number) => (

                                        <div key={index} className="task_card_item hstack">
                                          {/* <input type="checkbox" id="task_check_1" className="outline_circle_check d-none" disabled />
                                          <label htmlFor="task_check_1"></label> */}
                                          <button className="common_lgt_primary_card material_card justify-content-start flex-row mw-100 p-3" onClick={() => setSelectedMainEvent(event)} data-bs-toggle="modal" data-bs-target="#eventDetail">
                                            <span className="common_icon_box bg-white text-primary">{index + 1}</span>
                                            <div className="calc_div_130">
                                              <h3 className="fs-6 fw-medium heading-clr text-start mb-0"> {event?.title}</h3>
                                              <p className="fs-14 text-clr text-start mb-0"> {event?.description}</p>
                                            </div>
                                            <div className="hstack justify-content-end align-items-start gap-3 ms-auto">
                                              <p className="fs-14 text-clr mb-0">
                                                {
                                                  event?.created_at
                                                    ? formatToLocalTime(convertToUTC(event.start_date, event.start_time))
                                                    : event.start_date
                                                }</p>
                                            </div>
                                          </button>

                                        </div>
                                      ))
                                        : ' No events available'
                                      }
                                      <h4 className="fs-6 heading-clr fw-semibold mb-2 mt-2">Exams</h4>
                                      {getCalendarDataResponse?.data?.exam && getCalendarDataResponse?.data?.exam?.length > 0 ? getCalendarDataResponse?.data?.exam?.map((exam: any, index: number) => (

                                        <div key={index} className="task_card_item hstack">
                                          {/* <input type="checkbox" id="task_check_1" className="outline_circle_check d-none" disabled />
                                          <label htmlFor="task_check_1"></label> */}
                                          <button className="common_lgt_primary_card material_card justify-content-start flex-row mw-100 p-3" onClick={() => setSelectedTask(exam)} data-bs-toggle="modal" data-bs-target="#studySessionDetail">
                                            <span className="common_icon_box bg-white text-primary">{index + 1}</span>
                                            <div className="calc_div_130">
                                              <h3 className="fs-6 fw-medium heading-clr text-start mb-0"> {exam.name}</h3>
                                              <p className="fs-14 text-clr text-start mb-0"> {exam.subject}</p>
                                            </div>
                                            <div className="hstack justify-content-end align-items-start gap-3 ms-auto">
                                              <p className="fs-14 text-clr mb-0">
                                                {
                                                  exam.time
                                                    ? formatToLocalTime(convertToUTC(exam.date, exam.time))
                                                    : exam.date
                                                }</p>
                                            </div>
                                          </button>

                                        </div>
                                      ))
                                        : ' No exams available'
                                      }
                                    </div>
                                  )}
                                  {/* )
                                  } */}
                                </div>
                              ))}

                            </div>
                          </div>
                          <div className="calender_blk" style={{ display: view !== "tasks" ? "block" : "none", position: 'relative' }}>
                            {/* 🔥 CUSTOM HEADER */}
                            <div className="calendar_header d-flex justify-content-between align-items-center mt-3 mb-3">

                              {/* CENTER: Dynamic Title */}
                              <h4 className="mb-0">{currentTitle}</h4>

                              {/* RIGHT: Controls */}
                              <div className="d-flex align-items-center gap-1">

                                <button className="cal_btns" onClick={() => handleCalendarChange("prev")}>
                                  ◀
                                </button>

                                <button className="cal_btns" onClick={() => handleCalendarChange("today")}>
                                  {headerDate.toLocaleDateString("en-IN", {
                                    day: "numeric",
                                    month: "short",
                                  })}
                                </button>

                                <button className="cal_btns" onClick={() => handleCalendarChange("next")}>
                                  ▶
                                </button>

                              </div>
                            </div>
                            <div id="calendar" ref={calendarRef} />

                            {showPopup && popupData && (
                              <div
                                className="custom-popup"
                                style={{ position: "absolute", top: popupPosition.top, left: popupPosition.left, zIndex: 999999 }}
                              >
                                <div className="popup-content">
                                  <span
                                    onClick={() => setShowPopup(false)}
                                    style={{
                                      position: "absolute",
                                      top: "0",
                                      right: "10px",
                                      cursor: "pointer",
                                      fontSize: "24px",
                                      fontWeight: "bold"
                                    }}
                                  >
                                    ×
                                  </span>
                                  <h4>{popupData.title}</h4>

                                  <p>
                                    📅 {popupData.start?.toLocaleString()}
                                  </p>

                                  <p>
                                    Type: {popupData.extendedProps.type}
                                  </p>

                                  {/* ✅ NEW BUTTON */}
                                  <button
                                    className="primary-btn mt-2 w-100"
                                    onClick={() => {
                                      const type = popupData.extendedProps.type;
                                      const data = popupData.extendedProps.data;
                                      console.log(popupData, "popupDatapopupData")
                                      setShowPopup(false); // close popup first

                                      if (type === "task") {
                                        setSelectedMainTask(data); // set selected task/event/exam based on popup data
                                        openModal("taskDetail");
                                      } else if (type === "event") {
                                        setSelectedMainEvent(data); // set selected task/event/exam based on popup data
                                        openModal("eventDetail");
                                      } else if (type === "exam") {
                                        setSelectedTask(data); // set selected task/event/exam based on popup data
                                        openModal("studySessionDetail");
                                      }
                                    }}
                                  >
                                    View Details
                                  </button>
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="event_wrapper common-outer-card p-0 mb-0">
                  <div>
                    <div className="common_heading_flex mb-0 p-20 border-0 border-bottom">
                      <div className="w-100">
                        <h2 className="fs-5 heading-clr fw-semibold mb-0">Events</h2>
                      </div>
                    </div>
                    <div className="manage_sch_sortby hstack flex-wrap mt-12 px-3">
                      <button className="primary-lgt-btn heading-clr" data-bs-toggle="modal" data-bs-target="#filterMdl"><i className="hgi hgi-stroke hgi-filter fs-5" /> Filters</button>
                      <button className="primary-lgt-btn heading-clr" data-bs-toggle="modal" data-bs-target="#manageTags"><i className="hgi hgi-stroke hgi-tag-01 fs-5" /> Tags</button>
                      {/* <button className="primary-lgt-btn heading-clr"><i className="hgi hgi-stroke hgi-upload-01 fs-5" /> Import</button> */}
                    </div>
                    {
                      calendarData?.event && calendarData?.event?.length > 0 &&

                      <div className="manage_sch_header">
                        <h3 className="fs-6 fw-medium heading-clr">Manage your schedule</h3>

                      </div>
                    }
                    {
                      calendarData?.event && calendarData?.event?.length === 0 ? (
                        <div className="no_upcoming_event_wrapper">
                          <div className="vstack align-items-center gap-2 spacer mt-4">
                            <span className="common_icon_box primary-lgt-bg" style={{ width: 64, height: 64 }}>
                              <i className="hgi hgi-stroke hgi-calendar-03 fs-3 text-primary" />
                            </span>
                            <h2 className="fs-5 fw-medium heading-clr mb-0">No upcoming events.</h2>
                            <p className="text-clr text-center">Your upcoming list is currently empty.</p>
                            <div className="main_action_blk hstack justify-content-center mt-0">
                              <button className="for_btn_icon primary-btn fw-medium" data-bs-toggle="modal" data-bs-target="#addTask"><i className="hgi hgi-stroke hgi-plus-sign" /> Add Event</button>
                            </div>
                          </div>
                        </div>
                      ) :
                        (
                          <div className="event_list_wrapper">
                            {
                              calendarData?.event && calendarData?.event?.length > 0 && calendarData?.event?.map((event: any) => {
                                return (
                                  <div className="common_lgt_primary_card material_card justify-content-start flex-row mw-100 p-3" key={event?.id}>
                                    <div>
                                      <h3 className="fs-6 fw-medium heading-clr mb-0 text-truncate w-100" style={{ maxWidth: 300 }}>{
                                        event?.title}</h3>
                                      <p className="fs-14 text-clr mb-0">{formatDate(event?.start_date)} - {event?.start_time}</p>
                                    </div>
                                  </div>
                                )
                              })
                            }
                            <div className="main_action_blk hstack justify-content-center mt-4">
                              <button className="for_btn_icon primary-btn fw-medium" data-bs-toggle="modal" data-bs-target="#addTask"><i className="hgi hgi-stroke hgi-plus-sign" /> Add Event</button>
                            </div>
                          </div>
                        )
                    }


                  </div>
                </div>

                {chat_wrapper && (
                  <AiChatWrapper
                    key={chatKey} // 🔥 THIS is the magic
                    sessionId={sessionId}
                    messages={messages}
                    sendMessage={sendMessage}
                    type={'calendar'}
                    onClose={handleCloseChat}
                  />
                )}
                {
                  !chat_wrapper &&
                  <button className="ai_bot_click" onClick={() => setChat_wrapper(prev => !prev)}><img src="/assets/images/cute-tiger.gif" alt="AI" /></button>
                }
                {/* AI chat */}
                {/* <AiChatWrapper
                  sessionId={sessionId}
                  messages={messages}
                  sendMessage={sendMessage}
                  type={'calendar'}
                /> */}
              </div>
            </div>
          </div>
        </div>


      </section >

      <>
        {/* Import & Sync Modal */}
        <div className="modal fade" id="importSync" tabIndex={-1} aria-labelledby="importSyncLabel" aria-hidden="true" data-bs-backdrop="static">
          <div className="modal-dialog modal-dialog-centered modal-lg">
            <div className="modal-content secondary-bg p-4">
              <button type="button" className="close_modal" data-bs-dismiss="modal" aria-label="Close"><i className="hgi hgi-stroke hgi-cancel-01" /></button>
              <div className="modal-header p-0 border-0">
                <h2 className="modal-title w-100 text-center fs-5 fw-semibold heading-clr" id="importSyncLabel">Import &amp; Connect</h2>
              </div>
              <div className="modal-body px-0 pb-0">
                <div className="modal_content_wrapper">
                  <div className="common-outer-card">
                    {/* <div className="hstack justify-content-start gap-2 mb-10"> */}
                    <div className="mb-10">
                      <div className="form_field">
                        <label className="mb-2">Upload Image Or File</label>

                        <div className="input_field">
                          <input
                            type="file"
                            className="form-control"
                            onChange={(e) => {
                              const file = e.target.files?.[0];

                              if (!file) return;

                              // ✅ validation (extra safety)
                              const allowedTypes = [
                                "image/jpeg",
                                "image/png",
                                "image/jpg",
                                "application/pdf",
                                "application/msword",
                                "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                              ];

                              if (!allowedTypes.includes(file.type)) {
                                alert("Only images, PDF, and Word files are allowed.");
                                return;
                              }


                              // store file in state
                              setUploadedImage(file);
                            }}
                          />
                        </div>
                        <div>
                          {/* <h3 className="fs-6 fw-medium heading-clr mb-0">Import From Photo</h3> */}
                          <p className="text-clr fs-14 mb-0">Upload photos of schedules, calendars, or handwritten notes to extract events</p>
                        </div>
                      </div>
                      {/* <span className="common_icon_box primary-lgt-bg">
                        <img src="/assets/images/upload-icon-with-bg.png" alt="cloud" />

                      </span> */}

                    </div>
                    <button className="for_btn_icon primary-btn mt-3" onClick={handleUpload}>
                      <svg width={23} height={17} viewBox="0 0 23 17" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M22.5014 8.24682C22.5061 10.0329 21.9266 11.7716 20.8514 13.1978C20.7922 13.2766 20.718 13.3429 20.6331 13.393C20.5483 13.4432 20.4544 13.4761 20.3568 13.4899C20.2592 13.5038 20.1598 13.4983 20.0644 13.4737C19.9689 13.4492 19.8792 13.406 19.8004 13.3468C19.7216 13.2876 19.6553 13.2134 19.6052 13.1286C19.555 13.0437 19.5221 12.9498 19.5083 12.8522C19.4944 12.7546 19.4999 12.6553 19.5245 12.5598C19.549 12.4644 19.5922 12.3747 19.6514 12.2959C20.5315 11.1299 21.0057 9.70773 21.0014 8.24682C21.0014 6.45661 20.2902 4.73972 19.0243 3.47385C17.7585 2.20798 16.0416 1.49682 14.2514 1.49682C12.4612 1.49682 10.7443 2.20798 9.47841 3.47385C8.21254 4.73972 7.50138 6.45661 7.50138 8.24682C7.50138 8.44573 7.42236 8.6365 7.28171 8.77715C7.14106 8.9178 6.95029 8.99682 6.75138 8.99682C6.55247 8.99682 6.3617 8.9178 6.22105 8.77715C6.0804 8.6365 6.00138 8.44573 6.00138 8.24682C6.00101 7.48996 6.1048 6.73664 6.30982 6.00807C6.20763 5.99682 6.1045 5.99682 6.00138 5.99682C4.8079 5.99682 3.66331 6.47093 2.8194 7.31484C1.97548 8.15876 1.50138 9.30335 1.50138 10.4968C1.50138 11.6903 1.97548 12.8349 2.8194 13.6788C3.66331 14.5227 4.8079 14.9968 6.00138 14.9968H8.25138C8.45029 14.9968 8.64106 15.0758 8.78171 15.2165C8.92236 15.3571 9.00138 15.5479 9.00138 15.7468C9.00138 15.9457 8.92236 16.1365 8.78171 16.2772C8.64106 16.4178 8.45029 16.4968 8.25138 16.4968H6.00138C5.17654 16.497 4.36053 16.3271 3.60429 15.9978C2.84806 15.6684 2.16786 15.1867 1.60617 14.5827C1.04447 13.9786 0.613355 13.2653 0.339739 12.4872C0.066122 11.709 -0.0441162 10.8828 0.015909 10.0602C0.0759342 9.23754 0.304933 8.4361 0.688604 7.70593C1.07228 6.97576 1.60238 6.33254 2.2458 5.81644C2.88923 5.30034 3.63215 4.92245 4.42818 4.70637C5.22421 4.49028 6.05624 4.44065 6.87232 4.56057C7.70331 2.89853 9.07108 1.5657 10.7541 0.777977C12.437 -0.00975063 14.3367 -0.206243 16.1452 0.220327C17.9538 0.646897 19.5654 1.67155 20.719 3.12831C21.8726 4.58507 22.5007 6.38861 22.5014 8.24682ZM14.032 7.7162C13.9623 7.64646 13.8796 7.59115 13.7886 7.5534C13.6975 7.51566 13.5999 7.49623 13.5014 7.49623C13.4028 7.49623 13.3052 7.51566 13.2142 7.5534C13.1231 7.59115 13.0404 7.64646 12.9708 7.7162L9.97075 10.7162C9.90107 10.7859 9.84579 10.8686 9.80808 10.9597C9.77037 11.0507 9.75096 11.1483 9.75096 11.2468C9.75096 11.3454 9.77037 11.4429 9.80808 11.534C9.84579 11.625 9.90107 11.7078 9.97075 11.7774C10.1115 11.9182 10.3024 11.9972 10.5014 11.9972C10.5999 11.9972 10.6975 11.9778 10.7886 11.9401C10.8796 11.9024 10.9623 11.8471 11.032 11.7774L12.7514 10.0571V15.7468C12.7514 15.9457 12.8304 16.1365 12.971 16.2772C13.1117 16.4178 13.3025 16.4968 13.5014 16.4968C13.7003 16.4968 13.8911 16.4178 14.0317 16.2772C14.1724 16.1365 14.2514 15.9457 14.2514 15.7468V10.0571L15.9708 11.7774C16.0404 11.8471 16.1232 11.9024 16.2142 11.9401C16.3053 11.9778 16.4028 11.9972 16.5014 11.9972C16.5999 11.9972 16.6975 11.9778 16.7886 11.9401C16.8796 11.9024 16.9623 11.8471 17.032 11.7774C17.1017 11.7078 17.157 11.625 17.1947 11.534C17.2324 11.4429 17.2518 11.3454 17.2518 11.2468C17.2518 11.1483 17.2324 11.0507 17.1947 10.9597C17.157 10.8686 17.1017 10.7859 17.032 10.7162L14.032 7.7162Z" fill="#ffffff" />
                      </svg> {importMaterialLoading ? <PulseLoader color="#ffffff" size={15} /> : 'Upload Material'}</button>
                  </div>
                  {/* <div className="common-outer-card">
                    <div className="hstack justify-content-between gap-2 mb-10">
                      <span className="common_icon_box primary-lgt-bg">
                        <i className="hgi hgi-stroke hgi-more-03 text-primary fs-4" />
                      </span>
                      <div>
                        <h3 className="fs-6 fw-medium heading-clr mb-0">More Import Options</h3>
                        <p className="text-clr fs-14 mb-0">Outlook, Apple Calendar, and more coming soon...</p>
                      </div>
                      <div className="hstack justify-content-end align-items-start gap-3 ms-auto">
                        <span className="custom_badge in_progress">Coming Soon</span>
                      </div>
                    </div>
                  </div> */}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Add Exam Date Modal */}
        <div className={`modal fade ${isExamModalOpen ? "show d-block" : ""}`} id="addExamDate" tabIndex={-1} aria-labelledby="addExamDateLabel" aria-hidden="true" data-bs-backdrop="static" style={{ background: "rgba(0,0,0,0.5)" }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content secondary-bg p-4">
              <button type="button" className="close_modal" onClick={() => {
                closeExamModal();
                setExamDate('');
                setExamName('');
                setExamSubject('');
                setExamTime('');
                setExamDateErrors({})
              }} data-bs-dismiss="modal" aria-label="Close"><i className="hgi hgi-stroke hgi-cancel-01" /></button>
              <div className="modal-header p-0 border-0">
                <h2 className="modal-title w-100 text-center fs-5 fw-semibold heading-clr" id="addExamDateLabel">Add Exam Date</h2>
              </div>
              <div className="modal-body px-0">
                <div className="modal_content_wrapper">
                  <h3 className="fs-6 fw-medium heading-clr pe-md-4">Set your exam date to generate personalized study sessions</h3>
                  <div className="form_field">
                    <label htmlFor="name">Exam Name</label>
                    <div className="input_field">
                      <input type="text" className="form-control" name="Exam name" placeholder="e.g., Final Exam, Midterm, Quiz 1" value={examName} onChange={(e) => {
                        const value = e.target.value;
                        if (value.length === 1 && value === ' ') return;
                        setExamName(value);
                        if (examDateErrors.examName) {
                          setExamDateErrors((prev: any) => ({ ...prev, examName: undefined }));
                        }
                      }} />
                    </div>
                    <span className={`error ${examDateErrors?.examName ? 'd-block' : 'd-none'}`}>{examDateErrors?.examName}</span>
                  </div>
                  <div className="form_field">
                    <label htmlFor="name">Subject/Topic</label>
                    <div className="input_field">
                      <input type="text" className="form-control" name="Subject" placeholder="e.g.Pharmacology" value={examSubject} onChange={(e) => {
                        const value = e.target.value;
                        if (value.length === 1 && value === ' ') return;
                        setExamSubject(value);
                        if (examDateErrors.examSubject) {
                          setExamDateErrors((prev: any) => ({ ...prev, examSubject: undefined }));
                        }
                      }} />
                    </div>
                    <span className={`error ${examDateErrors?.examSubject ? 'd-block' : 'd-none'}`}>{examDateErrors?.examSubject}</span>
                  </div>
                  <div className="form_field">
                    <label htmlFor="name">Exam Date</label>
                    <div className="input_field">
                      <input type="date" className="form-control" name="Exam Date" min={getTomorrowDate()} value={examDate} onChange={(e) => {
                        const value = e.target.value;
                        if (value.length === 1 && value === ' ') return;
                        setExamDate(value);
                        if (examDateErrors.examDate) {
                          setExamDateErrors((prev: any) => ({ ...prev, examDate: undefined }));
                        }
                      }} />
                    </div>
                    <span className={`error ${examDateErrors?.examDate ? 'd-block' : 'd-none'}`}>{examDateErrors?.examDate}</span>
                  </div>
                  <div className="form_field">
                    <label htmlFor="name">Exam Time</label>
                    <div className="input_field">
                      <input type="time" className="form-control" name="Exam Time" value={examTime} onChange={(e) => {
                        const value = e.target.value;
                        if (value.length === 1 && value === ' ') return;
                        setExamTime(value);
                        if (examDateErrors.examTime) {
                          setExamDateErrors((prev: any) => ({ ...prev, examTime: undefined }));
                        }
                      }} />
                    </div>
                    <span className={`error ${examDateErrors?.examTime ? 'd-block' : 'd-none'}`}>{examDateErrors?.examTime}</span>
                  </div>
                </div>
                <div className="hstack align-items-start gap-2 mt-12">
                  <img src="/assets/images/info.svg" alt="info" />
                  <p className="fs-14 text-clr mb-0">Once you set an exam date, you can generate study sessions that create calendar events with flashcards, quizzes, and other study activities scheduled progressively up to your exam.</p>
                </div>
              </div>
              <div className="modal-footer justify-content-center gap-2 border-0 m-0 p-0">
                <button type="button" className="bg_primary_outline_btn m-0 px-md-4" onClick={() => {
                  closeExamModal();
                  setExamDate('');
                  setExamName('');
                  setExamSubject('');
                  setExamTime('');
                  setExamDateErrors({})
                }} data-bs-dismiss="modal">Cancel</button>
                <button type="button" className="primary-btn m-0 px-md-4" onClick={() => {
                  if (!validateExamDate()) return;
                  const modal = document.getElementById("genStudySessions");

                  if (modal) {
                    const instance =
                      window.bootstrap &&
                      new (window as any).bootstrap.Modal(modal, {
                        backdrop: "static",
                      });

                    instance.show();
                  }
                  closeExamModal()
                }}
                >Next</button>
              </div>
            </div>
          </div>
        </div>

        {/* {
  task detail
} */}
        <div className="modal fade " id="taskDetail" tabIndex={-1} aria-labelledby="taskDetailLabel" aria-hidden="true" data-bs-backdrop="static">
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content secondary-bg p-4">
              <button type="button" className="close_modal" data-bs-dismiss="modal" aria-label="Close"><i className="hgi hgi-stroke hgi-cancel-01" /></button>
              <div className="modal-header p-0 border-0">
                <h2 className="modal-title w-100 text-center fs-5 fw-semibold heading-clr" id="taskDetailLabel">Details</h2>
              </div>
              <div className="modal-body px-0">
                <div className="modal_content_wrapper">

                  <div className="form_field">
                    <label htmlFor="name">Name</label>
                    <div className="input_field">
                      <input type="text" className="form-control" readOnly name="Exam name" placeholder="e.g., Final Exam, Midterm, Quiz 1" value={selectedMainTask?.name || selectedMainTask?.title || ''} />
                    </div>
                    {/* <span className={`error ${examDateErrors?.examName ? 'd-block' : 'd-none'}`}>{examDateErrors?.examName}</span> */}
                  </div>
                  <div className="form_field">
                    <label htmlFor="name">Description</label>
                    <div className="input_field">
                      <input type="text" className="form-control" readOnly name="Subject" placeholder="e.g.Pharmacology" value={selectedMainTask?.description || ''} />
                    </div>
                    {/* <span className={`error ${examDateErrors?.examSubject ? 'd-block' : 'd-none'}`}>{examDateErrors?.examSubject}</span> */}
                  </div>
                  <div className="form_field">
                    <label htmlFor="name">Date</label>
                    <div className="input_field">
                      <input type="date" className="form-control" readOnly name="Exam Date" min={getTomorrowDate()} value={selectedMainTask?.due_date || selectedMainTask?.start_date || ''} />
                    </div>
                    {/* <span className={`error ${examDateErrors?.examDate ? 'd-block' : 'd-none'}`}>{examDateErrors?.examDate}</span> */}
                  </div>
                </div>
              </div>
              <div className="modal-footer gap-2 border-0 m-0 p-0">
                <button type="button" className="primary-btn w-100 m-0" onClick={() => handleDeleteMainTask(selectedMainTask?.id)}>{deleteMainTaskLoading ? <PulseLoader color="#ffffff" size={15} /> : 'Delete'}</button>
              </div>
            </div>
          </div>
        </div>

        {/* events detail modal */}
        <div className="modal fade " id="eventDetail" tabIndex={-1} aria-labelledby="eventDetailLabel" aria-hidden="true" data-bs-backdrop="static">
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content secondary-bg p-4">
              <button type="button" className="close_modal" data-bs-dismiss="modal" aria-label="Close"><i className="hgi hgi-stroke hgi-cancel-01" /></button>
              <div className="modal-header p-0 border-0">
                <h2 className="modal-title w-100 text-center fs-5 fw-semibold heading-clr" id="eventDetailLabel">Details</h2>
              </div>
              <div className="modal-body px-0">
                <div className="modal_content_wrapper">

                  <div className="form_field">
                    <label htmlFor="name">Name</label>
                    <div className="input_field">
                      <input type="text" className="form-control" readOnly name="Exam name" placeholder="e.g., Final Exam, Midterm, Quiz 1" value={selectedMainEvent?.name || selectedMainEvent?.title || ''} />
                    </div>
                    {/* <span className={`error ${examDateErrors?.examName ? 'd-block' : 'd-none'}`}>{examDateErrors?.examName}</span> */}
                  </div>
                  <div className="form_field">
                    <label htmlFor="name">Description</label>
                    <div className="input_field">
                      <input type="text" className="form-control" readOnly name="Subject" placeholder="e.g.Pharmacology" value={selectedMainEvent?.description || ''} />
                    </div>
                    {/* <span className={`error ${examDateErrors?.examSubject ? 'd-block' : 'd-none'}`}>{examDateErrors?.examSubject}</span> */}
                  </div>
                  <div className="form_field">
                    <label htmlFor="name">Start Date</label>
                    <div className="input_field">
                      <input
                        type="datetime-local"
                        className="form-control"
                        readOnly
                        value={
                          selectedMainEvent?.start_date && selectedMainEvent?.start_time
                            ?
                            keepAsIs(selectedMainEvent?.start_date, selectedMainEvent?.start_time)
                            : ''
                        }
                      />
                    </div>
                    {/* <span className={`error ${examDateErrors?.examDate ? 'd-block' : 'd-none'}`}>{examDateErrors?.examDate}</span> */}
                  </div>
                  {(selectedMainEvent?.end_date !== null)

                    ? (
                      <div className="form_field">
                        <label>End Date</label>
                        <div className="input_field">
                          <input
                            type="datetime-local"
                            className="form-control"
                            readOnly
                            value={
                              selectedMainEvent?.end_date && selectedMainEvent?.end_time
                                ? (() => {
                                  try {
                                    const utcString = convertToUTC(selectedMainEvent.end_date, selectedMainEvent.end_time);
                                    return utcString ? utcString.slice(0, 16) : '';
                                  } catch {
                                    return '';
                                  }
                                })()
                                : ''
                            }
                          />
                        </div>
                      </div>
                    ) : null}
                </div>
              </div>
              <div className="modal-footer gap-2 border-0 m-0 p-0">
                <button type="button" className="primary-btn w-100 m-0" onClick={() => handleDeleteEvent(selectedMainEvent?.id)}>{deleteEventLoading ? <PulseLoader color="#ffffff" size={15} /> : 'Delete'}</button>
              </div>
            </div>
          </div>
        </div>

        {/* Generate Study Sessions Modal */}
        <div className="modal fade" id="genStudySessions" tabIndex={-1} aria-labelledby="genStudySessionsLabel" aria-hidden="true" data-bs-backdrop="static" style={{
          opacity: isChildModalThreeOpen ? 0.4 : 1,
          pointerEvents: isChildModalThreeOpen ? "none" : "auto", // optional (prevents clicks)
        }}>
          <div className="modal-dialog modal-dialog-centered modal-696">
            <div className="modal-content secondary-bg p-4">
              <button type="button" className="close_modal" data-bs-dismiss="modal" aria-label="Close"><i className="hgi hgi-stroke hgi-cancel-01" /></button>
              <div className="modal-header p-0 border-0">
                <h2 className="modal-title w-100 text-center fs-5 fw-semibold heading-clr" id="genStudySessionsLabel">Generate Study Sessions</h2>
              </div>
              <div className="modal-body px-0">
                <div className="modal_content_wrapper">
                  <div className="hstack gap-4 my-12">
                    <div className="common-inner-card w-100 hstack gap-2 p-3">
                      <span className="common_icon_box primary-lgt-bg rounded-50">
                        <i className="hgi hgi-stroke hgi-calendar-03 text-primary fs-4" />
                      </span>
                      <div>
                        <h3 className="fs-14 text-clr fw-medium mb-0">Exam Date</h3>
                        <p className="fs-14 heading-clr fw-semibold mb-0">{examDate}</p>
                      </div>
                    </div>
                    <div className="common-inner-card w-100 hstack gap-2 p-3">
                      <span className="common_icon_box primary-lgt-bg rounded-50">
                        <i className="hgi hgi-stroke hgi-clock-01 text-primary fs-4" />
                      </span>
                      <div>
                        <h3 className="fs-14 text-clr fw-medium mb-0">Days Until Exam</h3>
                        <p className="fs-14 heading-clr fw-semibold mb-0">{getDaysUntilExam(examDate)} Days</p>
                      </div>
                    </div>
                  </div>
                  <div className="my-4">
                    <div className="hstack justify-content-between gap-2">
                      <h3 className="fs-6 heading-clr fw-semibold mb-0">Topics To Include</h3>
                      <button className="white-btn gap-1" onClick={() => {
                        setIsChildModalThreeOpen(true);
                        const modal = document.getElementById("selectTopics");

                        if (modal) {
                          const instance =
                            window.bootstrap &&
                            new (window as any).bootstrap.Modal(modal, {
                              backdrop: "static",
                            });

                          instance.show();
                        }

                        closeExamModal()
                      }}

                      >
                        <svg width={24} height={24} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <path d="M22 4.84969V16.7397C22 17.7097 21.21 18.5997 20.24 18.7197L19.93 18.7597C18.29 18.9797 15.98 19.6597 14.12 20.4397C13.47 20.7097 12.75 20.2197 12.75 19.5097V5.59969C12.75 5.22969 12.96 4.88969 13.29 4.70969C15.12 3.71969 17.89 2.83969 19.77 2.67969H19.83C21.03 2.67969 22 3.64969 22 4.84969Z" fill="#FF7427" />
                          <path d="M10.7083 4.70969C8.87828 3.71969 6.10828 2.83969 4.22828 2.67969H4.15828C2.95828 2.67969 1.98828 3.64969 1.98828 4.84969V16.7397C1.98828 17.7097 2.77828 18.5997 3.74828 18.7197L4.05828 18.7597C5.69828 18.9797 8.00828 19.6597 9.86828 20.4397C10.5183 20.7097 11.2383 20.2197 11.2383 19.5097V5.59969C11.2383 5.21969 11.0383 4.88969 10.7083 4.70969ZM4.99828 7.73969H7.24828C7.65828 7.73969 7.99828 8.07969 7.99828 8.48969C7.99828 8.90969 7.65828 9.23969 7.24828 9.23969H4.99828C4.58828 9.23969 4.24828 8.90969 4.24828 8.48969C4.24828 8.07969 4.58828 7.73969 4.99828 7.73969ZM7.99828 12.2397H4.99828C4.58828 12.2397 4.24828 11.9097 4.24828 11.4897C4.24828 11.0797 4.58828 10.7397 4.99828 10.7397H7.99828C8.40828 10.7397 8.74828 11.0797 8.74828 11.4897C8.74828 11.9097 8.40828 12.2397 7.99828 12.2397Z" fill="#FF7427" />
                        </svg>Select Topics
                      </button>
                    </div>
                    {
                      savedTopics?.length > 0 && <div className="topics_chips_blk hstack flex-wrap mt-10">
                        {savedTopics?.map((topic: any, index: number) => {
                          return (

                            <span className="topics_chips bg_primary_outline_btn" key={index}>{topic?.name}</span>
                          )
                        })}
                      </div>
                    }


                    <span className={`error ${studyErrors.topics ? '' : 'd-none'}`}>
                      {studyErrors.topics}
                    </span>

                  </div>
                  <div className="my-4">
                    <div className="hstack justify-content-between gap-2">
                      <h3 className="fs-6 heading-clr fw-semibold mb-0">Study Activities</h3>
                    </div>
                    <div className="activities_card_blk hstack gap-4 flex-wrap mt-10">
                      <div className="study_act_card">
                        <input
                          type="checkbox"
                          id="sacheck_1"
                          className="d-none"
                          checked={studySessionData.activities.includes("flashcards")}
                          onChange={() => handleActivityToggle("flashcards")}
                        />
                        <label htmlFor="sacheck_1">
                          <span className="sac_check_icon"><i className="hgi hgi-stroke hgi-checkmark-circle-03 text-primary fs-4" /></span>
                          <div className="common-outer-card h-100 vstack justify-content-center align-items-center gap-2">
                            <span className="common_icon_box primary-lgt-bg">
                              <i className="hgi hgi-stroke hgi-change-screen-mode text-primary fs-4" />
                            </span>
                            <h3 className="fs-6 fw-medium heading-clr mb-0">Flashcard</h3>
                          </div>
                        </label>
                      </div>
                      <div className="study_act_card">
                        <input
                          type="checkbox"
                          id="sacheck_2"
                          className="d-none"
                          checked={studySessionData.activities.includes("quiz")}
                          onChange={() => handleActivityToggle("quiz")}
                        />
                        <label htmlFor="sacheck_2">
                          <span className="sac_check_icon"><i className="hgi hgi-stroke hgi-checkmark-circle-03 text-primary fs-4" /></span>
                          <div className="common-outer-card h-100 vstack justify-content-center align-items-center gap-2">
                            <span className="common_icon_box primary-lgt-bg">
                              <i className="hgi hgi-stroke hgi-quiz-03 text-primary fs-4" />
                            </span>
                            <h3 className="fs-6 fw-medium heading-clr mb-0">Quizess</h3>
                          </div>
                        </label>
                      </div>
                      <div className="study_act_card">
                        <input
                          type="checkbox"
                          id="sacheck_3"
                          className="d-none"
                          checked={studySessionData.activities.includes("test")}
                          onChange={() => handleActivityToggle("test")}
                        />
                        <label htmlFor="sacheck_3">
                          <span className="sac_check_icon"><i className="hgi hgi-stroke hgi-checkmark-circle-03 text-primary fs-4" /></span>
                          <div className="common-outer-card h-100 vstack justify-content-center align-items-center gap-2">
                            <span className="common_icon_box primary-lgt-bg">
                              <i className="hgi hgi-stroke hgi-task-01 text-primary fs-4" />
                            </span>
                            <h3 className="fs-6 fw-medium heading-clr mb-0">Tests</h3>
                          </div>
                        </label>
                      </div>
                      <div className="study_act_card">
                        <input
                          type="checkbox"
                          id="sacheck_4"
                          className="d-none"
                          checked={studySessionData.activities.includes("audio")}
                          onChange={() => handleActivityToggle("audio")}
                        />
                        <label htmlFor="sacheck_4">
                          <span className="sac_check_icon"><i className="hgi hgi-stroke hgi-checkmark-circle-03 text-primary fs-4" /></span>
                          <div className="common-outer-card h-100 vstack justify-content-center align-items-center gap-2">
                            <span className="common_icon_box primary-lgt-bg">
                              <i className="hgi hgi-stroke hgi-audio-wave-01 text-primary fs-4" />
                            </span>
                            <h3 className="fs-6 fw-medium heading-clr mb-0">Audio Recap</h3>
                          </div>
                        </label>
                      </div>
                      {/* <div className="study_act_card">
                        <input
                          type="checkbox"
                          id="sacheck_5"
                          className="d-none"
                          checked={studySessionData.activities.includes("tutor_me")}
                          onChange={() => handleActivityToggle("tutor_me")}
                        />
                        <label htmlFor="sacheck_5">
                          <span className="sac_check_icon"><i className="hgi hgi-stroke hgi-checkmark-circle-03 text-primary fs-4" /></span>
                          <div className="common-outer-card h-100 vstack justify-content-center align-items-center gap-2">
                            <span className="common_icon_box primary-lgt-bg">
                              <i className="hgi hgi-stroke hgi-teaching text-primary fs-4" />
                            </span>
                            <h3 className="fs-6 fw-medium heading-clr mb-0">Tutor Me</h3>
                          </div>
                        </label>
                      </div> */}
                    </div>
                    <span className={`error ${studyErrors.activities ? '' : 'd-none'}`}>
                      {studyErrors.activities}
                    </span>
                  </div>
                  <div className="my-4">
                    <div className="w-100">
                      <h3 className="fs-6 heading-clr fw-semibold mb-1">Study Days</h3>
                      <p className="fs-14 text-clr mb-0">Select days and customize time slots for each day</p>
                    </div>
                    <div className="days_list hstack mt-12">
                      <div className="day_check">
                        <input
                          type="checkbox"
                          id="mon"
                          className="d-none"
                          checked={studySessionData.studyDays.includes("mon")}
                          onChange={() => handleDayToggle("mon")}
                        />
                        <label htmlFor="mon">Mon</label>
                      </div>
                      <div className="day_check">
                        <input
                          type="checkbox"
                          id="tue"
                          className="d-none"
                          checked={studySessionData.studyDays.includes("tue")}
                          onChange={() => handleDayToggle("tue")}
                        />
                        <label htmlFor="tue">Tue</label>
                      </div>
                      <div className="day_check">
                        <input
                          type="checkbox"
                          id="wed"
                          className="d-none"
                          checked={studySessionData.studyDays.includes("wed")}
                          onChange={() => handleDayToggle("wed")}
                        />
                        <label htmlFor="wed">Wed</label>
                      </div>
                      <div className="day_check">
                        <input
                          type="checkbox"
                          id="thu"
                          className="d-none"
                          checked={studySessionData.studyDays.includes("thu")}
                          onChange={() => handleDayToggle("thu")}
                        />
                        <label htmlFor="thu">Thu</label>
                      </div>
                      <div className="day_check">
                        <input
                          type="checkbox"
                          id="fri"
                          className="d-none"
                          checked={studySessionData.studyDays.includes("fri")}
                          onChange={() => handleDayToggle("fri")}
                        />
                        <label htmlFor="fri">Fri</label>
                      </div>
                      <div className="day_check">
                        <input
                          type="checkbox"
                          id="sat"
                          className="d-none"
                          checked={studySessionData.studyDays.includes("sat")}
                          onChange={() => handleDayToggle("sat")}
                        />
                        <label htmlFor="sat">Sat</label>
                      </div>
                      <div className="day_check">
                        <input
                          type="checkbox"
                          id="sun"
                          className="d-none"
                          checked={studySessionData.studyDays.includes("sun")}
                          onChange={() => handleDayToggle("sun")}
                        />
                        <label htmlFor="sun">Sun</label>
                      </div>
                      <span className={`error ${studyErrors.days ? '' : 'd-none'}`}>
                        {studyErrors.days}
                      </span>
                    </div>
                    <div className="common_lgt_primary_card material_card justify-content-start align-items-start flex-row mw-100 p-3 mt-3">
                      <span className="common_icon_box bg-white text-primary">
                        <img src="/assets/images/info-primary.svg" alt="info" />
                      </span>
                      <div className="calc_div">
                        <h3 className="fs-6 fw-semibold heading-clr mb-1">Limited study days available</h3>
                        <p className="fs-14 text-clr mb-0">Only 6 days until your exam : Monday, Tuesday, Thursday, Friday, Saturday, Sunday. Days that only occur on or after your exam date are disabled.</p>
                      </div>
                    </div>
                  </div>
                  <div className="form_field my-4">
                    <label htmlFor="name">Tasks Color</label>
                    <div className="hstack gap-2">
                      <div className="input_field">
                        <input type="color" className="form-control" value={studySessionData.colors[0] || "#FF7427"}
                          onChange={(e) => handleColorChange(e.target.value, 0)} />
                      </div>
                      <div className="input_field">
                        <input type="color" className="form-control" value={studySessionData.colors[1] || "#5B5A5A"}
                          onChange={(e) => handleColorChange(e.target.value, 1)} />
                      </div>
                      <div className="input_field">
                        <input type="color" className="form-control" value={studySessionData.colors[2] || "#B3AAF8"}
                          onChange={(e) => handleColorChange(e.target.value, 2)} />
                      </div>
                      <div className="input_field">
                        <input type="color" className="form-control" value={studySessionData.colors[3] || "#50A58E"}
                          onChange={(e) => handleColorChange(e.target.value, 3)} />
                      </div>
                    </div>
                    <span className={`error ${studyErrors.colors ? '' : 'd-none'}`}>This is required field</span>
                  </div>
                  <span className={`error ${studyErrors.colors ? '' : 'd-none'}`}>
                    {studyErrors.colors}
                  </span>
                  <div className="form_field">
                    <label htmlFor="description">Additional Information (Optional)</label>
                    <div className="input_field">
                      <textarea className="form-control" value={studySessionData.notes}
                        onChange={(e) => {
                          const value = e.target.value;
                          if (value.length === 1 && value === ' ') return;
                          handleNotesChange(e.target.value)
                          if (studyErrors.notes) {
                            setStudyErrors((prev: any) => ({ ...prev, notes: undefined }));
                          }
                        }}
                        rows={5} name="description" id="description" placeholder="e.g., I have other commitments on Tuesday afternoons, prefer shorter study sessions..." />
                    </div>
                    <span className={`error ${studyErrors.notes ? '' : 'd-none'}`}>{studyErrors.notes}</span>
                  </div>
                  <div className="common_lgt_primary_card material_card justify-content-start flex-row mw-100 p-3">
                    <span className="common_icon_box bg-white text-primary">
                      <img src="/assets/images/info-primary.svg" alt="info" />
                    </span>
                    <div className="calc_div">
                      <h3 className="fs-6 fw-semibold heading-clr mb-0">AI Assistant will create personalized study sessions with your selected activities distributed across your schedule</h3>
                    </div>
                  </div>
                  {/* <p className="hstack align-items-center gap-2 text-clr fs-6 mb-0">461 topics <span className="span_dot" /> 4 of 6 available days <span className="span_dot" /> 3 activities</p> */}
                </div>
              </div>
              <div className="modal-footer justify-content-center gap-2 border-0 m-0 p-0">
                <button type="button" className="bg_primary_outline_btn m-0 px-md-4">Cancel</button>
                <button type="button" className="primary-btn m-0 px-md-4" onClick={handleGenerateSessions}>{createExamLoading ? <PulseLoader color="#ffffff" size={15} /> : 'Generate Study Sessions'}</button>
              </div>
            </div>
          </div>
        </div>

        {/* Select Topics Modal */}
        <div className="modal fade" id="selectTopics" tabIndex={-1} aria-labelledby="selectTopicsLabel" aria-hidden="true" data-bs-backdrop="static">
          <div className="modal-dialog modal-dialog-centered modal-696">
            <div className="modal-content secondary-bg p-4">
              <button type="button" className="close_modal" data-bs-dismiss="modal" onClick={() => {
                setIsChildModalThreeOpen(false);
              }
              } aria-label="Close"><i className="hgi hgi-stroke hgi-cancel-01" /></button>
              <div className="modal-header p-0 border-0">
                <h2 className="modal-title w-100 text-center fs-5 fw-semibold heading-clr" id="selectTopicsLabel">Select Topics</h2>
              </div>
              {
                getTopicsLoading ? <div className="d-flex justify-content-center">
                  <PulseLoader color="#ff8742" size={15} />
                </div>
                  :
                  getTopicsError ? <p className="text-danger text-center">Something went wrong</p>
                    :
                    <>
                      <div className="my-12">
                        <div className="hstack justify-content-between gap-2">
                          <h3 className="fs-6 heading-clr fw-medium mb-0">Choose topics to include in your study plan</h3>
                          <button className="primary-btn" onClick={handleSelectAllTopics}>
                            {selectedTopics.length === getTopicsResponse?.topics?.length
                              ? "Unselect All"
                              : "Select All"}
                          </button>
                        </div>
                      </div>
                      <div className="modal-body px-0 pt-0 mt-12">
                        <div className="modal_content_wrapper">
                          <div className="category_list">
                            <div className="check_inner_topics_list">
                              {
                                getTopicsResponse?.topics && getTopicsResponse?.topics?.length > 0 ? getTopicsResponse?.topics?.map((t: any) => {
                                  return (
                                    <div className="inner_topic_item" key={t?.id}>
                                      <div className="tcat_check">
                                        <input type="checkbox" className="d-none" id={`tcat_${t.id}`}
                                          checked={selectedTopics.some((item) => item.id === t.id)}
                                          onChange={() => handleTopicChange(t.id, t.name)} />
                                        <label htmlFor={`tcat_${t.id}`} />
                                      </div>
                                      <div>
                                        <div className="hstack justify-content-between gap-2 mb-1">
                                          <h3 className="fs-6 heading-clr fw-medium mb-0">{t?.name}</h3>
                                          {/* <span className="fs-14 fw-medium text-primary">1 material</span> */}
                                        </div>
                                        {/* <p className="fs-14 text-clr mb-0">Understand the core definitions of pharmacology and advanced pharmacology, including their scope and importance in medicine.</p> */}
                                      </div>
                                    </div>

                                  )
                                })
                                  :
                                  <p className="text-center">No topics available</p>
                              }


                            </div>
                          </div>
                          {/* <p className="hstack align-items-center gap-2 text-clr fs-6 mb-0">0 of 461 topic selected</p> */}
                        </div>
                      </div>
                    </>
              }

              <div className="modal-footer justify-content-center gap-2 border-0 m-0 p-0">
                <button type="button" className="bg_primary_outline_btn m-0 px-md-4" onClick={() => {
                  setIsChildModalThreeOpen(false);
                }
                }>Cancel</button>
                <button type="button" className="primary-btn m-0 px-md-4" onClick={handleSaveTopics}>Save</button>
              </div>
            </div>
          </div>
        </div>

        {/* Study Session Details Modal */}
        <div className="modal fade" id="studySessionDetail" tabIndex={-1} aria-labelledby="studySessionDetailLabel" aria-hidden="true" data-bs-backdrop="static">
          <div className="modal-dialog modal-dialog-centered modal-696">
            <div className="modal-content secondary-bg p-4">
              <button type="button" className="close_modal" data-bs-dismiss="modal" aria-label="Close"><i className="hgi hgi-stroke hgi-cancel-01" /></button>
              <div className="modal-header p-0 border-0">
                <h2 className="modal-title w-100 text-center fs-5 fw-semibold heading-clr" id="studySessionDetailLabel">Study Session Details</h2>
              </div>

              <div className="mt-4">
                <h3 className="fs-6 fw-medium heading-clr pe-md-4">Set your exam date to generate personalized study sessions</h3>
                <div className="hstack justify-content-between gap-2">
                  <h3 className="fs-6 heading-clr fw-semibold mb-0">{selectedTask?.name}</h3>
                  <button className="for_btn_icon bg_primary_outline_btn py-1 px-2" data-bs-target="#editSdySessionDetail" data-bs-toggle="modal"><i className="hgi hgi-stroke hgi-pencil-edit-01" /> Edit</button>
                </div>
              </div>
              <div className="modal-body px-0 pt-0 mt-2">
                <div className="modal_content_wrapper">
                  <div className="common-inner-card w-100 hstack gap-2 p-3">
                    <span className="common_icon_box primary-lgt-bg rounded-50">
                      <i className="hgi hgi-stroke hgi-book-02 text-primary fs-4" />
                    </span>
                    <div>
                      <h3 className="fs-6 heading-clr fw-semibold mb-0">Study session for {selectedTask?.name}</h3>
                      <p className="fs-14 text-clr fw-medium mb-0">Study session for {selectedTask?.name}</p>
                    </div>
                  </div>
                  <div className="hstack gap-4 my-12">
                    <div className="common-inner-card w-100 hstack gap-2 p-3">
                      <span className="common_icon_box primary-lgt-bg rounded-50">
                        <i className="hgi hgi-stroke hgi-clock-01 text-primary fs-4" />
                      </span>
                      <div>
                        <h3 className="fs-14 text-clr fw-medium mb-0">Date</h3>
                        <p className="fs-14 heading-clr fw-semibold mb-0">{selectedTask?.date}</p>
                      </div>
                    </div>
                    {/* <div className="common-inner-card w-100 hstack gap-2 p-3">
                                <span className="common_icon_box primary-lgt-bg rounded-50">
                                  <i className="hgi hgi-stroke hgi-clock-01 text-primary fs-4" />
                                </span>
                                <div>
                                  <h3 className="fs-14 text-clr fw-medium mb-0">End Time</h3>
                                  <p className="fs-14 heading-clr fw-semibold mb-0">{selectedTask?.end_time}</p>
                                </div>
                              </div> */}
                  </div>
                  <div className="mt-4">
                    <h2 className="fs-6 heading-clr fw-semibold mb-12">Study Content</h2>
                    {!selectedTask?.activities ? (
                      <p>Loading Study Content...</p> // 🔥 shows immediately
                    ) : selectedTask.activities.length === 0 ? (
                      <p>No Content found</p>
                    ) :
                      selectedTask?.activities && selectedTask?.activities?.length > 0 && selectedTask?.activities?.filter((s: string) => s !== "tutor_me")?.map((s: any, index: number) => {
                        const isSelected = selectedActivity === s;
                        const status = getActivityStatus(s);
                        const isGenerating = status === "generating";
                        return (
                          <div
                            key={index}
                            className={`common-inner-card align-items-start w-100 hstack gap-2 p-3 mb-2 
            ${isSelected ? "border border-primary" : ""} 
            ${isGenerating ? "opacity-50" : ""}`}

                            style={{
                              cursor: isGenerating ? "not-allowed" : "pointer",
                              background: isSelected ? "#f0f8ff" : "",
                            }}

                            onClick={() => {
                              if (isGenerating) return; // ❌ prevent click
                              setSelectedActivity(s);
                              setActivityError("");
                            }}
                          >
                            <span className="common_icon_box primary-lgt-bg rounded-50 text-primary">{index + 1}</span>

                            <div className="calc_div">
                              <h3 className="fs-6 heading-clr fw-medium mb-0">{s}</h3>
                              <p className="fs-14 text-clr fw-medium mb-0">{selectedTask?.name}{s}</p>
                              {/* <p className="fs-14 text-clr fw-medium mb-0">Learn about the primary biological targets of drugs, such as receptors, enzymes, ion channels, and transport proteins, and how drugs interact with them.</p> */}
                              {isGenerating && (
                                <span className="text-warning fw-semibold">
                                  ⏳ Generating...
                                </span>
                              )}
                            </div>
                          </div>

                        )
                      })
                    }
                  </div>
                  {
                    activityError && (
                      <p className="text-danger fs-14 mt-2">{activityError}</p>
                    )
                  }
                </div>
              </div>
              <div className="modal-footer justify-content-center gap-2 border-0 m-0 p-0">
                <button type="button" className="bg_primary_outline_btn m-0 px-md-4" data-bs-dismiss="modal">Cancel</button>
                <button type="button" className="primary-btn m-0 px-md-4" disabled={hasGeneratingActivity} style={{ cursor: hasGeneratingActivity ? 'not-allowwed' : 'pointer' }} onClick={handleStartStudying}>Start Studying</button>
              </div>


            </div>
          </div>
        </div>

        {/* Edit Study Session Details Modal */}
        <div className="modal fade" id="editSdySessionDetail" tabIndex={-1} aria-labelledby="editSdySessionDetailLabel" style={{
          opacity: isChildModalTwoOpen ? 0.4 : 1,
          pointerEvents: isChildModalTwoOpen ? "none" : "auto", // optional (prevents clicks)
        }} aria-hidden="true" data-bs-backdrop="static">
          <div className="modal-dialog modal-dialog-centered modal-696">
            <div className="modal-content secondary-bg p-4">
              <button type="button" className="close_modal" onClick={() => resetEditModal()} data-bs-dismiss="modal" aria-label="Close"><i className="hgi hgi-stroke hgi-cancel-01" /></button>
              <div className="modal-header p-0 border-0">
                <h2 className="modal-title w-100 text-center fs-5 fw-semibold heading-clr" id="editSdySessionDetailLabel">Edit Study Session Details</h2>
              </div>
              <div className="modal-body px-0 pt-0 mt-2">
                <div className="modal_content_wrapper">
                  <div className="form_field">
                    <label htmlFor="name">Task Name</label>
                    <div className="input_field">
                      <input type="text" className="form-control" name="Task Name" placeholder="e.g., Complete Chapter 5 Review" value={examEditName} onChange={(e) => {
                        const value = e.target.value;
                        if (value.length === 1 && value === ' ') return;
                        setExamEditName(value);
                        if (examDateEditErrors.examEditName) {
                          setExamDateEditErrors((prev: any) => ({ ...prev, examEditName: undefined }));
                        }
                      }} />
                    </div>
                    <span className={`error ${examDateEditErrors?.examEditName ? 'd-block' : 'd-none'}`}>{examDateEditErrors?.examEditName}</span>
                  </div>
                  <div className="form_field">
                    <label htmlFor="name">Description</label>
                    <div className="input_field">
                      <textarea className="form-control" placeholder="Add any additional details about this task..." value={examEditSubject} onChange={(e) => {
                        const value = e.target.value;
                        if (value.length === 1 && value === ' ') return;
                        setExamEditSubject(value);
                        if (examDateEditErrors.examEditSubject) {
                          setExamDateEditErrors((prev: any) => ({ ...prev, examEditSubject: undefined }));
                        }
                      }} />
                    </div>
                    <span className={`error ${examDateEditErrors?.examEditSubject ? 'd-block' : 'd-none'}`}>{examDateEditErrors?.examEditSubject}</span>
                  </div>
                  <div className="hstack align-items-start gap-3 flex-wrap">
                    <div className="form_field flex-grow-1">
                      <label htmlFor="name">Date</label>
                      <div className="input_field">
                        <input type="date" className="form-control" min={getTomorrowDate()} name="Date" value={examEditDate} onChange={(e) => {
                          const value = e.target.value;
                          setExamEditDate(value);
                          if (examDateEditErrors.examEditDate) {
                            setExamDateEditErrors((prev: any) => ({ ...prev, examEditDate: undefined }));
                          }
                        }} />
                      </div>
                      <span className={`error ${examDateEditErrors?.examEditDate ? 'd-block' : 'd-none'}`}>{examDateEditErrors?.examEditDate}</span>
                    </div>
                    <div className="form_field flex-grow-1">
                      <label htmlFor="name">Time</label>
                      <div className="input_field">
                        <input type="time" className="form-control" name="Time" value={examEditTime} onChange={(e) => {
                          const value = e.target.value;
                          setExamEditTime(value);
                          if (examDateEditErrors.examEditTime) {
                            setExamDateEditErrors((prev: any) => ({ ...prev, examEditTime: undefined }));
                          }
                        }} />
                      </div>
                      <span className={`error ${examDateEditErrors?.examEditTime ? 'd-block' : 'd-none'}`}>{examDateEditErrors?.examEditTime}</span>
                    </div>
                  </div>
                  {/* <div className="form_field">
                    <label htmlFor="name">Tags</label>
                    {
                      examEditTags && examEditTags?.length > 0 &&
                      <div className="tags_list_blk">
                        {examEditTags && examEditTags?.length > 0 && examEditTags?.map((t) => {
                          return (
                            <div className="tags_chips hstack" key={t?.id}>
                              <span className="tag_color" style={{ background: t?.color }} />
                              <span className="tag_name fs-14 fw-medium heading-clr">{t?.name}</span>
                              <button type="button" className="remove_tag_btn" onClick={() => removeExamEditTag(t.id)}><i className="hgi hgi-stroke hgi-cancel-01" /></button>
                            </div>
                          )
                        })}
                      </div>
                    }
                    <button className="primary-text-tsp-btn mt-2" onClick={() => {
                      setIsChildModalTwoOpen(true);
                      const modal = document.getElementById("addNewTag");

                      if (modal) {
                        const instance =
                          window.bootstrap &&
                          new (window as any).bootstrap.Modal(modal, {
                            backdrop: "static",
                          });

                        instance.show();
                      }
                    }}><i className="hgi hgi-stroke hgi-plus-sign" /> Add New Tag</button>
                  </div> */}
                </div>
              </div>
              <div className="modal-footer justify-content-center gap-2 border-0 m-0 p-0">
                <button type="button" className="bg_primary_outline_btn m-0 px-md-4" onClick={() => resetEditModal()} data-bs-dismiss="modal">Cancel</button>
                <button type="button" className="primary-btn m-0 px-md-4" onClick={handleEditSubmit}>{updateTaskLoading ? <PulseLoader color="#ffffff" size={15} /> : 'Save Changes'}</button>
              </div>
              <div className="hstack justify-content-center mt-2 pt-1">
                <button className="delete_text_btn d-inline-block bg-transparent border-0 p-0 m-0 text-danger fw-semibold text-decoration-underline" onClick={() => handleDeleteTask(selectedTask?.id)}>{deleteTaskLoading ? <PulseLoader color="rgb(220 46 70)" size={15} /> : 'Delete'}</button>
              </div>
            </div>
          </div>
        </div>

        {/* Create Audio Recap Modal */}
        <div className="modal fade" id="createAR" tabIndex={-1} aria-labelledby="createARLabel" aria-hidden="true" data-bs-backdrop="static">
          <div className="modal-dialog modal-dialog-centered modal-638">
            <div className="modal-content secondary-bg p-4">
              <button type="button" className="close_modal" data-bs-dismiss="modal" aria-label="Close"><i className="hgi hgi-stroke hgi-cancel-01" /></button>
              <div className="modal-header p-0 border-0">
                <h2 className="modal-title w-100 text-center fs-5 fw-semibold heading-clr" id="createARLabel">Create {selectedActivity}</h2>
              </div>
              <div className="modal-body px-0 pb-0">
                <div className="modal_content_wrapper">
                  <div className="common-outer-card primary-lgt-bg">
                    {/* <div className="hstack justify-content-start gap-2 mb-10">
                      <button className="media_control_btn text-primary rounded-circle"><i className="hgi hgi-stroke hgi-play-circle-02" /></button>
                      <div className="ai_progress_blk w-100 hstack gap-2">
                        <div className="ai_progress w-100 position-relative">
                          <div className="progress bg-white" role="progressbar" aria-label="Example 1px high" aria-valuenow={25} aria-valuemin={0} aria-valuemax={100} style={{ height: 8 }}>
                            <div className="progress-bar" style={{ width: '30%' }} />
                          </div>
                        </div>
                      </div>
                      <span className="percentage_counter position-static">0.05</span>
                    </div> */}
                    <div className="pe-md-4 pe-lg-5">
                      <p className="heading-clr fs-14 fw-medium mb-0">Welcome! AI Assistant here to help you master this material. Would you be ready to dive in?</p>
                    </div>
                  </div>
                  <div>
                    <div className="hstack justify-content-between gap-2 mb-10">
                      <div>
                        <h3 className="fs-5 fw-semibold heading-clr mb-0">Creating your {selectedActivity}</h3>
                        <p className="text-clr fs-14 fw-medium mb-0">This may take a few moments... We will Notify you once generated</p>
                      </div>
                    </div>
                    {/* <div className="hstack justify-content-start align-items-center flex-wrap flex-lg-nowrap gap-3 ms-auto">
                      <p className="text-clr fs-14 fw-medium mb-0 text-nowrap">Generating audio recap</p>
                      <div className="ai_progress_blk w-100 hstack gap-2">
                        <div className="ai_progress w-100 position-relative">
                          <div className="progress bg-white" role="progressbar" aria-label="Example 1px high" aria-valuenow={25} aria-valuemin={0} aria-valuemax={100} style={{ height: 8 }}>
                            <div className="progress-bar" style={{ width: '30%' }} />
                          </div>
                        </div>
                      </div>
                      <span className="percentage_counter position-static">52%</span>
                    </div> */}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Add a Task Modal */}
        <div className="modal fade" id="addTask" tabIndex={-1} aria-labelledby="addTaskLabel" aria-hidden="true" data-bs-backdrop="static" style={{
          opacity: isChildModalOpen ? 0.4 : 1,
          pointerEvents: isChildModalOpen ? "none" : "auto", // optional (prevents clicks)
        }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content secondary-bg p-4">
              <button type="button" className="close_modal" onClick={() => resetModal()} data-bs-dismiss="modal" aria-label="Close"><i className="hgi hgi-stroke hgi-cancel-01" /></button>
              <div className="modal-header p-0 border-0">
                <h2 className="modal-title w-100 text-center fs-5 fw-semibold heading-clr" id="addTaskLabel">Add a Task</h2>
              </div>
              <div className="modal-body px-0">
                <div className="modal_content_wrapper">
                  <h3 className="fs-6 fw-medium heading-clr mb-10 pb-1">{activeTab === 'tasks' ? 'Add a new task to your study plan' : 'Schedule a new event on your calendar'}</h3>
                  <div className="form_field">
                    <label htmlFor="name">{activeTab === 'tasks' ? 'Task Name' : 'Event Name'}</label>
                    <div className="input_field">
                      <input type="text" className="form-control" name={activeTab === 'tasks' ? "Task Name" : "Event Name"} value={activeTab === 'tasks' ? taskName : eventName} placeholder={activeTab === 'tasks' ? "e.g., Complete Chapter 5 Review" : "e.g., Study group Meeting"}
                        onChange={(e) => {
                          const value = e.target.value;
                          if (value.length === 1 && value === ' ') return;
                          activeTab === 'tasks' ? setTaskName(value) : setEventName(value);
                          if (activeTab === 'tasks' && taskErrors.taskName) {
                            setTaskErrors((prev: any) => ({ ...prev, taskName: undefined }));
                          } else if (activeTab === 'events' && eventErrors.eventName) {
                            setEventErrors((prev: any) => ({ ...prev, eventName: undefined }));
                          }
                        }}
                      />
                    </div>
                    <span className={`error ${activeTab === 'tasks' && taskErrors.taskName ? '' : 'd-none'}`}>{activeTab === 'tasks' ? taskErrors.taskName : ''}</span>
                    <span className={`error ${activeTab === 'events' && eventErrors.eventName ? '' : 'd-none'}`}>{activeTab === 'events' ? eventErrors.eventName : ''}</span>
                  </div>

                  <div className="outline_tab_card mt-3">
                    <nav>
                      <div className="nav nav-tabs border-0 gap-4" id="nav-tab" role="tablist">
                        <button className={`nav-link text-clr fw-medium px-0 flex-grow-1 ${activeTab === 'tasks' ? 'active' : ''}`} id="nav-1-tab" type="button" role="tab" aria-selected="true" onClick={() => setActiveTab('tasks')}>Task</button>
                        <button className={`nav-link text-clr fw-medium px-0 flex-grow-1 ${activeTab === 'events' ? 'active' : ''}`} id="nav-2-tab" type="button" role="tab" aria-selected="false" onClick={() => {
                          if (!validateTask()) return;
                          setActiveTab('events')
                        }}>Event</button>
                      </div>
                    </nav>
                  </div>
                  <div className="tab_blk">
                    <div className="tab-content" id="nav-tabContent">
                      <div className={`tab-pane fade ${activeTab === 'tasks' ? 'active show' : 'd-none'}`} id="nav-1" role="tabpanel" aria-labelledby="nav-1-tab" tabIndex={0}>

                        <div className="form_field mt-3">
                          <label htmlFor="name">Study Library</label>
                          <div className="input_field">
                            <select
                              className="form-select"
                              value={taskLibrary}
                              onChange={(e) => {
                                const value = e.target.value;
                                setTaskLibrary(value);

                                if (taskErrors.taskLibrary) {
                                  setTaskErrors((prev: any) => ({
                                    ...prev,
                                    taskLibrary: undefined
                                  }));
                                }
                              }}
                            >
                              {/* ✅ Always keep default outside map */}
                              <option value="">Select Study Library</option>

                              {loading ? (
                                <option value="">Loading...</option>
                              ) : error ? (
                                <option value="">Error loading study libraries</option>
                              ) : (
                                response?.study_library?.map((library: any) => (
                                  <option key={library.id} value={library.id}>
                                    {library.title}
                                  </option>
                                ))
                              )}
                            </select>
                          </div>
                          <span className={`error ${taskErrors.taskLibrary ? '' : 'd-none'}`}>This is required field</span>
                        </div>
                        <div className="form_field">
                          <label htmlFor="name">Description</label>
                          <div className="input_field">
                            <textarea className="form-control" rows={4} placeholder="Add any additional details about this task..." value={taskDescription} onChange={(e) => {
                              const value = e.target.value;
                              if (value.length === 1 && value === ' ') return;
                              setTaskDescription(value);
                              if (taskErrors.task_name) {
                                setTaskErrors((prev: any) => ({ ...prev, task_name: undefined }));
                              }
                            }} />
                          </div>
                          <span className={`error ${taskErrors.task_name ? '' : 'd-none'}`}>{activeTab === 'tasks' ? taskErrors.task_name : ''}</span>
                        </div>
                        <div className="form_field">
                          <label htmlFor="name">Due Date</label>
                          <div className="input_field">
                            <input type="date" className="form-control" min={getTodayDate()} name="Due Date" value={taskDueDate} onChange={(e) => {
                              const value = e.target.value;
                              setTaskDueDate(value);
                              if (taskErrors.taskDueDate) {
                                setTaskErrors((prev: any) => ({ ...prev, taskDueDate: undefined }));
                              }
                            }} />
                          </div>
                          <span className={`error ${taskErrors.taskDueDate ? '' : 'd-none'}`}>{activeTab === 'tasks' ? taskErrors.taskDueDate : ''}</span>
                        </div>

                        <div className="form_field">
                          <label htmlFor="time">Time</label>
                          <div className="input_field">
                            <input type="time" className="form-control" name="time" min={taskDueDate === new Date().toISOString().split("T")[0] ? getCurrentTime() : undefined} value={taskTime} onChange={(e) => {
                              const value = e.target.value;
                              setTaskTime(value);
                              if (taskErrors.taskTime) {
                                setTaskErrors((prev: any) => ({ ...prev, taskTime: undefined }));
                              }
                            }} />
                          </div>
                          <span className={`error ${taskErrors.taskTime ? '' : 'd-none'}`}>{activeTab === 'tasks' ? taskErrors.taskTime : ''}</span>
                        </div>

                        <div className="form_field">
                          <label htmlFor="Reminders">Reminders</label>
                          <div className="wtline_check_list hstack">
                            <div className="wtline_check">
                              <input type="checkbox" className="d-none" id="30_minutes" checked={taskReminders.includes("30_minutes")}
                                onChange={() => handleReminderChange("30_minutes")} />
                              <label htmlFor="30_minutes">30 minutes before</label>
                            </div>
                            <div className="wtline_check">
                              <input type="checkbox" className="d-none" id="1_hour" checked={taskReminders.includes("1_hour")}
                                onChange={() => handleReminderChange("1_hour")} />
                              <label htmlFor="1_hour">1 hour before</label>
                            </div>
                            <div className="wtline_check">
                              <input type="checkbox" className="d-none" id="1_day" checked={taskReminders.includes("1_day")}
                                onChange={() => handleReminderChange("1_day")} />
                              <label htmlFor="1_day">1 day before</label>
                            </div>
                            <div className="wtline_check">
                              <input type="checkbox" className="d-none" id="3_days" checked={taskReminders.includes("3_days")}
                                onChange={() => handleReminderChange("3_days")} />
                              <label htmlFor="3_days">3 days before</label>
                            </div>
                            <div className="wtline_check">
                              <input type="checkbox" className="d-none" id="1_week" checked={taskReminders.includes("1_week")}
                                onChange={() => handleReminderChange("1_week")} />
                              <label htmlFor="1_week">1 week before</label>
                            </div>
                          </div>
                        </div>
                        <div className="form_field">
                          <label htmlFor="name">Tags</label>
                          {
                            taskTags?.length > 0 &&
                            <div className="tags_list_blk">
                              {taskTags.map((tag, index) => (
                                <div className="tags_chips hstack" key={index}>
                                  <span className="tag_color" style={{ background: tag.color }} />
                                  <span className="tag_name">{tag.name}</span>
                                  <button
                                    className="remove_tag_btn"
                                    onClick={() =>
                                      setTaskTags(prev => prev.filter((_, i) => i !== index))
                                    }
                                  >
                                    ✕
                                  </button>
                                </div>
                              ))}
                            </div>
                          }

                          <span className="error d-none">This is required field</span>
                          <button className="primary-text-tsp-btn mt-2" onClick={() => {
                            setIsChildModalOpen(true);
                            const modal = document.getElementById("addNewTag");

                            if (modal) {
                              const instance =
                                window.bootstrap &&
                                new (window as any).bootstrap.Modal(modal, {
                                  backdrop: "static",
                                });

                              instance.show();
                            }
                          }}><i className="hgi hgi-stroke hgi-plus-sign" /> Add New Tag</button>
                        </div>
                      </div>
                      <div className={`tab-pane fade ${activeTab === 'events' ? 'active show' : 'd-none'}`} id="nav-2" role="tabpanel" aria-labelledby="nav-2-tab" tabIndex={0}>

                        <div className="form_field hstack gap-3 mt-3">
                          <div className="flex-grow-1">
                            <label htmlFor="icon">Icon</label>
                            <div
                              className="input_field icon_selector"
                              // data-bs-toggle="modal"
                              // data-bs-target="#iconPickerModal"
                              onClick={() => {
                                setIsChildModalOpen(true)
                                const modal = document.getElementById("iconPickerModal");
                                const instance =
                                  window.bootstrap &&
                                  new (window as any).bootstrap.Modal(modal, {
                                    backdrop: "static",
                                  });

                                instance.show();
                              }}
                            >
                              {selectedIcon ? (
                                (() => {
                                  const IconComp = (FaIcons as any)[selectedIcon];
                                  return <IconComp size={20} />;
                                })()
                              ) : (
                                <span>Select Icon</span>
                              )}
                            </div>
                            <span className={`error ${eventErrors.eventIcon ? 'd-block' : 'd-none'}`}>{eventErrors.eventIcon}</span>
                          </div>
                          <div className="flex-grow-1">
                            <label htmlFor="name">Color</label>
                            <div className="color-picker">
                              <input type="color" className="colorPicker" value={eventColor} onChange={(e) => setEventColor(e.target.value)} />
                              <div className="color_text_blk"><span className="colorCode" /></div>
                            </div>
                          </div>
                        </div>
                        <div className="form_field">
                          <label htmlFor="name">Description</label>
                          <div className="input_field">
                            <textarea className="form-control" rows={4} placeholder="Add any additional details about this event..." value={eventDescription} onChange={(e) => {
                              const value = e.target.value;
                              if (value.length === 1 && value === ' ') return;
                              setEventDescription(value);
                              if (eventErrors.eventDescription) {
                                setEventErrors((prev: any) => ({ ...prev, eventDescription: undefined }));
                              }
                            }} />
                          </div>
                          <span className={`error ${eventErrors.eventDescription ? '' : 'd-none'}`}>{eventErrors.eventDescription}</span>
                        </div>
                        <div className="form_field">
                          <div className="hstack justify-content-between gap-2">
                            <div>
                              <h3 className="fs-6 fw-medium heading-clr mb-1">Recurring Event</h3>
                              <p className="text-clr fs-14 mb-0">Make this event repeat automatically</p>
                            </div>
                            <div className="common_toggle_box">
                              <input type="checkbox" className="d-none" id="recurringEvent" checked={eventRecurring} onChange={() => setEventRecurring(prev => !prev)} />
                              <label htmlFor="recurringEvent" />
                            </div>
                          </div>
                        </div>
                        <div className="form_field hstack gap-3">
                          <div className="flex-grow-1">
                            <label htmlFor="name">Start Time</label>
                            <div className="input_field">
                              <input type="time" className="form-control" min={eventStartDate === new Date().toISOString().split("T")[0] ? getCurrentTime() : undefined} name="Start Time" value={eventStartTime} onChange={(e) => {
                                const value = e.target.value;
                                setEventStartTime(value);
                                if (eventErrors.eventStartTime) {
                                  setEventErrors((prev: any) => ({ ...prev, eventStartTime: undefined }));
                                }
                              }} />
                            </div>
                            <span className={`error ${eventErrors.eventStartTime ? '' : 'd-none'}`}>{eventErrors.eventStartTime}</span>
                          </div>
                          <div className="flex-grow-1">
                            <label htmlFor="name">End Time</label>
                            <div className="input_field">
                              <input type="time" className="form-control" name="End Time" value={eventEndTime} onChange={(e) => {
                                const value = e.target.value;
                                setEventEndTime(value);
                                if (eventErrors.eventEndTime) {
                                  setEventErrors((prev: any) => ({ ...prev, eventEndTime: undefined }));
                                }
                              }} />
                            </div>
                            <span className={`error ${eventErrors.eventEndTime ? '' : 'd-none'}`}>{eventErrors.eventEndTime}</span>
                          </div>
                        </div>
                        <div className="form_field hstack gap-3">
                          <div className="flex-grow-1">
                            <label htmlFor="name">Start Date</label>
                            <div className="input_field">
                              <input type="date" className="form-control" min={getTodayDate()} name="Start Date" value={eventStartDate} onChange={(e) => {
                                const value = e.target.value;
                                setEventStartDate(value);
                                if (eventErrors.eventStartDate) {
                                  setEventErrors((prev: any) => ({ ...prev, eventStartDate: undefined }));
                                }
                              }} />
                            </div>
                            <span className={`error ${eventErrors.eventStartDate ? '' : 'd-none'}`}>{eventErrors.eventStartDate}</span>
                          </div>
                          <div className="flex-grow-1">
                            <label htmlFor="name">End Date</label>
                            <div className="input_field">
                              <input type="date" className="form-control" min={eventStartDate || getTodayDate()} name="End Date" value={eventEndDate} onChange={(e) => {
                                const value = e.target.value;
                                setEventEndDate(value);
                                if (eventErrors.eventEndDate) {
                                  setEventErrors((prev: any) => ({ ...prev, eventEndDate: undefined }));
                                }
                              }} />
                            </div>
                            <span className={`error ${eventErrors.eventEndDate ? '' : 'd-none'}`}>{eventErrors.eventEndDate}</span>
                          </div>
                        </div>
                        <div className="form_field">
                          <label htmlFor="RepeatFrequency">Repeat Frequency</label>
                          <div className="wtline_check_list hstack">
                            <div className="wtline_check">
                              <input type="checkbox" className="d-none" id="daily" checked={eventRepeatFrequency.includes("daily")}
                                onChange={() => toggleEventRepeat("daily")} />
                              <label htmlFor="daily">Daily</label>
                            </div>
                            <div className="wtline_check">
                              <input type="checkbox" className="d-none" id="weekly" checked={eventRepeatFrequency.includes("weekly")}
                                onChange={() => toggleEventRepeat("weekly")} />
                              <label htmlFor="weekly">Weekly</label>
                            </div>
                            <div className="wtline_check">
                              <input type="checkbox" className="d-none" id="monthly" checked={eventRepeatFrequency.includes("monthly")}
                                onChange={() => toggleEventRepeat("monthly")} />
                              <label htmlFor="monthly">Monthly</label>
                            </div>
                          </div>
                        </div>
                        <div className="form_field">
                          <label htmlFor="Reminders">Reminders</label>
                          <div className="wtline_check_list hstack">
                            <div className="wtline_check">
                              <input type="checkbox" className="d-none" id="30_minutes" checked={eventReminders.includes("30_minutes")}
                                onChange={() => handleReminderChange("30_minutes")} />
                              <label htmlFor="30_minutes">30 minutes before</label>
                            </div>
                            <div className="wtline_check">
                              <input type="checkbox" className="d-none" id="1_hour" checked={eventReminders.includes("1_hour")}
                                onChange={() => handleReminderChange("1_hour")} />
                              <label htmlFor="1_hour">1 hour before</label>
                            </div>
                            <div className="wtline_check">
                              <input type="checkbox" className="d-none" id="1_day" checked={eventReminders.includes("1_day")}
                                onChange={() => handleReminderChange("1_day")} />
                              <label htmlFor="1_day">1 day before</label>
                            </div>
                            <div className="wtline_check">
                              <input type="checkbox" className="d-none" id="3_days" checked={eventReminders.includes("3_days")}
                                onChange={() => handleReminderChange("3_days")} />
                              <label htmlFor="3_days">3 days before</label>
                            </div>
                            <div className="wtline_check">
                              <input type="checkbox" className="d-none" id="1_week" checked={eventReminders.includes("1_week")}
                                onChange={() => handleReminderChange("1_week")} />
                              <label htmlFor="1_week">1 week before</label>
                            </div>
                          </div>
                        </div>
                        <div className="form_field">
                          <label htmlFor="name">Tags</label>
                          {
                            eventTags?.length > 0 &&
                            <div className="tags_list_blk">
                              {eventTags.map((tag, index: number) => (
                                <div className="tags_chips hstack" key={index}>
                                  <span className="tag_color" style={{ background: tag.color }} />
                                  <span className="tag_name">{tag.name}</span>
                                  <button
                                    className="remove_tag_btn"
                                    onClick={() =>
                                      setEventTags(prev => prev.filter((_, i) => i !== index))
                                    }
                                  >
                                    ✕
                                  </button>
                                </div>
                              ))}
                            </div>
                          }
                          <span className="error d-none">This is required field</span>
                          <button className="primary-text-tsp-btn mt-2" onClick={() => {
                            setIsChildModalOpen(true)
                            const modal = document.getElementById("addNewTag");

                            if (modal) {
                              const instance =
                                window.bootstrap &&
                                new (window as any).bootstrap.Modal(modal, {
                                  backdrop: "static",
                                });

                              instance.show();
                            }
                          }}><i className="hgi hgi-stroke hgi-plus-sign" /> Add New Tag</button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="modal-footer justify-content-center gap-2 border-0 m-0 p-0">
                <button type="button" className="bg_primary_outline_btn m-0 px-md-4" data-bs-dismiss="modal" onClick={() => resetModal()}>Cancel</button>
                {
                  activeTab === 'tasks' &&
                  <button type="button" className="primary-btn m-0 px-md-4" onClick={() => {
                    if (!validateTask()) return;
                    setActiveTab('events')
                  }
                  }>Next</button>
                }
                {
                  activeTab !== 'tasks' &&
                  <button type="button" className="primary-btn m-0 px-md-4" onClick={handleSubmit}>{createTaskLoading ? <PulseLoader color="#ffffff" size={14} /> : 'Add'}</button>
                }
              </div>
            </div>
          </div>
        </div>
        {/* Filters Modal */}
        <div className="modal fade" id="filterMdl" tabIndex={-1} aria-labelledby="filterMdlLabel" aria-hidden="true" data-bs-backdrop="static">
          <div className="modal-dialog modal-dialog-centered modal-696">
            <div className="modal-content secondary-bg p-4">
              <button type="button" className="close_modal" onClick={resetFilters} data-bs-dismiss="modal" aria-label="Close"><i className="hgi hgi-stroke hgi-cancel-01" /></button>
              <div className="modal-header p-0 border-0">
                <h2 className="modal-title w-100 text-center fs-5 fw-semibold heading-clr" id="filterMdlLabel">Calendar Filters</h2>
              </div>
              <div className="mt-4">
                <div className="hstack justify-content-between gap-2">
                  <h3 className="fs-6 heading-clr fw-semibold mb-0">Edit the calendar filters to customize your view.</h3>
                </div>
              </div>
              <div className="modal-body px-0 pt-0 mt-2">
                <div className="modal_content_wrapper">
                  <div className="hstack flex-wrap flex-sm-nowrap gap-4 my-12">
                    <div className="common-inner-card w-100 hstack gap-2 p-3">
                      <div className="hstack justify-content-between align-items-start gap-2 w-100">
                        <div>
                          <h3 className="fs-6 fw-medium heading-clr mb-1">Hide Completed Tasks</h3>
                          <p className="text-clr fs-14 mb-0">Hide completed tasks from your calendar.</p>
                        </div>
                        <div className="common_toggle_box">
                          <input type="checkbox" className="d-none" id="hideCompleteEvent" checked={filters.hideCompleted}
                            onChange={() => handleFilterToggle("hideCompleted")} />
                          <label htmlFor="hideCompleteEvent" />
                        </div>
                      </div>
                    </div>
                    <div className="common-inner-card w-100 hstack gap-2 p-3">
                      <div className="hstack justify-content-between align-items-start gap-2 w-100">
                        <div>
                          <h3 className="fs-6 fw-medium heading-clr mb-1">Hide Past Events/Tasks</h3>
                          <p className="text-clr fs-14 mb-0">Hide past events and tasks from your calendar.</p>
                        </div>
                        <div className="common_toggle_box">
                          <input type="checkbox" className="d-none" id="hidePastEvent" checked={filters.hidePast}
                            onChange={() => handleFilterToggle("hidePast")} />
                          <label htmlFor="hidePastEvent" />
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="common-inner-card primary-lgt-bg w-100 gap-2 p-3">
                    <div className="hstack gap-2">
                      <span className="common_icon_box bg-white rounded-50">
                        <i className="hgi hgi-stroke hgi-tag-01 text-primary fs-4" />
                      </span>
                      <div className="calc_div">
                        <h3 className="fs-6 heading-clr fw-semibold mb-0">Show Tags</h3>
                        <p className="fs-14 text-clr fw-medium mb-0">Only show events with the selected tags</p>
                      </div>
                    </div>
                    {/* <div className="show_tag_blk w-100">
                      {
                        getTagsLoading ? <PulseLoader color="#ff7427" size={15} /> :
                          getTagsError ? <p className="fs-6 text-clr fw-medium text-center py-5 mb-0">Error loading tags</p> :
                            getTagsResponse?.data && getTagsResponse?.data?.length > 0 ? getTagsResponse?.data?.map((tag: any) => {
                              return (
                                <div key={tag.id} className="tag_item">
                                  <input
                                    type="checkbox"
                                    id={`tag_${tag.id}`}
                                    className="d-none"
                                    checked={filters.selectedTags.some(t => t.id === tag.id)}
                                    onChange={() => handleTagToggle(tag.id, tag.name)}
                                  />
                                  <label htmlFor={`tag_${tag.id}`}>
                                    {tag.name}
                                  </label>
                                </div>
                              )
                            }) :
                              <p className="fs-6 text-clr fw-medium text-center py-5 mb-0">No tags</p>
                      }
                    </div> */}
                    <div className="show_tag_blk w-100">
                      {
                        getTagsLoading ? <PulseLoader color="#ff7427" size={15} /> :
                          getTagsError ? <p className="fs-6 text-clr fw-medium text-center py-5 mb-0">Error loading tags</p> :
                            getTagsResponse?.data && getTagsResponse?.data?.length > 0 ? getTagsResponse?.data?.map((tag: any) => {

                              const isActive = filters.selectedTags.some(t => t.id === tag.id);

                              return (
                                <div key={tag.id} className={`tag_item ${isActive ? 'active' : ''}`}>
                                  <input
                                    type="checkbox"
                                    id={`tag_${tag.id}`}
                                    className="d-none"
                                    checked={isActive}
                                    onChange={() => handleTagToggle(tag.id, tag.name)}
                                  />
                                  <label htmlFor={`tag_${tag.id}`}>
                                    {tag.name}
                                  </label>
                                </div>
                              )
                            }) :
                              <p className="fs-6 text-clr fw-medium text-center py-5 mb-0">No tags</p>
                      }
                    </div>
                  </div>
                  {/* <div className="mt-2">
                    <p className="fs-6 text-clr fw-medium mb-0">No changes made</p>
                  </div> */}
                </div>
              </div>
              <div className="modal-footer justify-content-center gap-2 border-0 m-0 p-0">
                <button type="button" className="bg_primary_outline_btn m-0 px-md-4" data-bs-dismiss="modal" onClick={resetFilters}>Cancel</button>
                <button type="button" className="primary-btn m-0 px-md-4" onClick={handleApplyFilters}>Apply Filters</button>
              </div>
            </div>
          </div>
        </div>

        {/* Manage Tags Modal */}
        <div className="modal fade" id="manageTags" tabIndex={-1} aria-labelledby="manageTagsLabel" aria-hidden="true" data-bs-backdrop="static">
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content secondary-bg p-4">
              <button type="button" className="close_modal" data-bs-dismiss="modal" aria-label="Close"><i className="hgi hgi-stroke hgi-cancel-01" /></button>
              <div className="modal-header p-0 border-0">
                <h2 className="modal-title w-100 text-center fs-5 fw-semibold heading-clr" id="manageTagsLabel">Manage Tags</h2>
              </div>
              <div className="mt-4">
                <div className="hstack justify-content-between gap-2">
                  <h3 className="fs-6 heading-clr fw-semibold mb-0">Manage your tags to organize your calendar.</h3>
                </div>
              </div>
              <div className="modal-body px-0 pt-0 mt-2">
                <div className="modal_content_wrapper">
                  {
                    getTagsLoading ? <PulseLoader color="#ff7427" size={15} /> :
                      getTagsError ? <p className="fs-6 text-clr fw-medium text-center py-5 mb-0">Error loading tags</p> :
                        <div className="tags_list_wrapper vstack gap-3 my-12">
                          {
                            getTagsResponse?.data && getTagsResponse?.data?.length > 0 && getTagsResponse?.data?.map((tag: any) => {
                              return (
                                <div className="common-inner-card w-100 hstack gap-2 p-3" key={tag.id}>
                                  <span className="common_icon_box primary-lgt-bg rounded-50">
                                    <i className="hgi hgi-stroke hgi-tag-01 text-primary fs-5" />
                                  </span>
                                  <div className="calc_div">
                                    <h3 className="fs-6 heading-clr fw-semibold mb-0">{tag?.name}</h3>
                                  </div>
                                </div>
                              )
                            })
                          }

                          <div className="common-inner-card w-100 hstack gap-2 p-3">
                            <span className="common_icon_box primary-lgt-bg rounded-50">
                              <i className="hgi hgi-stroke hgi-tag-01 text-primary fs-5" />
                            </span>
                            <div className="calc_div">
                              <h3 className="fs-6 heading-clr fw-semibold mb-0">23435</h3>
                            </div>
                          </div>
                        </div>
                  }

                </div>
              </div>
              <div className="modal-footer justify-content-center gap-2 border-0 m-0 p-0">
                <button type="button" className="bg_primary_outline_btn m-0 px-md-4" data-bs-dismiss="modal">Cancel</button>
                <button type="button" className="primary-btn m-0 px-md-4" data-bs-target="#addNewTag" data-bs-toggle="modal">Create Tag</button>
              </div>
            </div>
          </div>
        </div>

        {/* Add New Tag Modal */}
        <div className="modal fade" id="addNewTag" tabIndex={-1} aria-labelledby="addNewTagLabel" aria-hidden="true" data-bs-backdrop="static">
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content secondary-bg p-4">
              <button type="button" className="close_modal" data-bs-dismiss="modal" onClick={() => {
                setIsChildModalOpen(false);
                setIsChildModalTwoOpen(false)
              }
              } aria-label="Close"><i className="hgi hgi-stroke hgi-cancel-01" /></button>
              <div className="modal-header p-0 border-0">
                <h2 className="modal-title w-100 text-center fs-5 fw-semibold heading-clr" id="addNewTagLabel" >Add New Tag</h2>
              </div>
              <div className="modal-body px-0">
                <div className="modal_content_wrapper">
                  <div className="form_field">
                    <label htmlFor="name">Tag Name</label>
                    <div className="input_field">
                      <input type="text" className="form-control" name="name" id="name" placeholder="Enter tag name" value={tagName}

                        onChange={(e) => {
                          const value = e.target.value;
                          if (value.length === 1 && value === ' ') return;
                          setTagName(value);
                          if (tagErrors.tagName) {
                            setTagErrors((prev: any) => ({ ...prev, tagName: undefined }));
                          }
                        }}
                      />
                    </div>
                    <span className={`error ${tagErrors.tagName ? '' : 'd-none'}`}>{tagErrors.tagName}</span>
                  </div>
                  <div className="form_field">
                    <label htmlFor="description">Tag Color</label>
                    <div className="color-picker">
                      <input type="color" className="colorPicker" value={tagColor}
                        onChange={(e) => setTagColor(e.target.value)} />
                      <div className="color_text_blk"><span className="colorCode" /></div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="modal-footer gap-2 border-0 m-0 p-0">
                <button type="button" className="primary-btn w-100 m-0" onClick={handleCreateTag}>{createTagLoading ? <PulseLoader color="#ffffff" size={15} /> : 'Create'}</button>
              </div>
            </div>
          </div>
        </div>

        {/* {icons modal} */}
        <div
          className="modal fade"
          id="iconPickerModal"
          tabIndex={-1}
          data-bs-backdrop="static"
        >
          <div className="modal-dialog modal-dialog-centered modal-lg">
            <div className="modal-content p-3">
              <button type="button" className="close_modal" onClick={handleCloseIconModal} data-bs-dismiss="modal" aria-label="Close"><i className="hgi hgi-stroke hgi-cancel-01" /></button>
              <div className="modal-header p-0 border-0">
                <h2 className="modal-title w-100 text-center fs-5 fw-semibold heading-clr" id="addNewTagLabel" >Select Icon</h2>
              </div>

              <div className="modal-body">
                <input
                  type="text"
                  className="form-control mb-3"
                  placeholder="Search icon..."
                  value={search}
                  onChange={(e) => {
                    const value = e.target.value;
                    if (value.length === 1 && value === ' ') return;
                    setSearch(e.target.value)
                  }
                  }
                />

                <div className="icon_grid">
                  {iconKeys
                    .filter((key) =>
                      key.toLowerCase().includes(search.toLowerCase())
                    )
                    .slice(0, 100)
                    .map((key) => {
                      const IconComp = (FaIcons as any)[key];

                      return (
                        <div
                          key={key}
                          className="icon_item"
                          onClick={() => {
                            setSelectedIcon(key);
                            setIsChildModalOpen(false);
                            setSearch('')
                            const modalEl = document.getElementById("iconPickerModal");
                            const instance = window.bootstrap?.Modal.getInstance(modalEl);

                            instance?.hide();
                          }}
                        >
                          <IconComp size={20} />
                        </div>
                      );
                    })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </>
    </>
  );
}
