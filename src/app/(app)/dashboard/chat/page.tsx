"use client"

import { UnderDevelopment } from "@/src/components/common/UnderDevelopment";
import { useChatBotWebSocket } from "@/src/hooks/websocket";
import { GetChatHistoryApi } from "@/src/redux/actions/chat/GetChatHistoryAction";
import { CreateScenarioAPI } from "@/src/redux/actions/chat/CreateScenarioAction";
import { GetChatTemplatesApi } from "@/src/redux/actions/chat/GetTemplatesAction";
import { GetScenariosListApi } from "@/src/redux/actions/chat/GetScenariosListAction";
import { AppDispatch, RootState } from "@/src/redux/store";
import { useLibraryStore } from "@/src/zustand/libraryStore";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { use, useEffect, useLayoutEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { PulseLoader } from "react-spinners";
import { toast } from "react-toastify";
import { CreateAIScenarioAPI } from "@/src/redux/actions/chat/CreateAiScenarioAction";
import { createAIScenarioStateReset } from "@/src/redux/slices/chat/CreateAiScenarioSlice";
import remarkGfm from "remark-gfm";

import ReactMarkdown from "react-markdown";
import { createScenarioStateReset } from "@/src/redux/slices/chat/CreateScenarioSlice";
import { getFileIcon, getFileTypeLabel } from "@/src/lib/constant";

declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
  }
}

type CharacterError = {
  name?: string;
  role?: string;
  description?: string;
};

type ToolError = {
  name?: string;
  type?: string;
  description?: string;
  dataFormat?: string;
};

type RubricError = {
  criterionName?: string;
  description?: string;
  weight?: string;
};

type ScenarioValidationErrors = {
  scenarioName?: string;
  description?: string;
  greetingType?: string;
  greetingMessage?: string;
  scenarioContext?: string;
  scenarioGoal?: string;
  requirements?: string;

  characters?: CharacterError[];
  tools?: ToolError[];
  rubric?: RubricError[];
};

type Character = {
  name: string;
  role: string;
  description: string;
  image: File | null;
  preview?: string;
};

type Tool = {
  name: string;
  type: string;
  description: string;
  dataFormat: string;
  image: File | null;
  preview?: string;
};

type Rubric = {
  criterionName: string;
  description: string;
  weight: string;
};

type ScenarioData = {
  scenarioName: string;
  description: string;
  greetingType: string;
  greetingMessage: string;
  isPublic: boolean;
  scenarioContext: string;

  characters: Character[];
  tools: Tool[];

  scenarioGoal: string;
  requirements: string;
  requireFinalSubmission: boolean;

  responseFormat: string;

  rubric: Rubric[];
};

type AiRubric = {
  criterionName: string;
  description: string;
  weight: string;
};

type AiScenarioData = {
  topic: string;
  difficulty: string;
  scenarioType: string;
  learningObjectives: string;
  additionalInstructions: string;
  rubric: AiRubric[];
};

type AiRubricError = {
  criterionName?: string;
  description?: string;
  weight?: string;
};

type AiValidationErrors = {
  topic?: string;
  difficulty?: string;
  scenarioType?: string;
  learningObjectives?: string;
  rubric?: AiRubricError[];
};

export default function ChatPage() {

  const dispatch = useDispatch<AppDispatch>()
  const router = useRouter()
  const [validationErrors, setValidationErrors] =
    useState<ScenarioValidationErrors>({});
  const [text, setText] = useState("");
  const recognitionRef = useRef<any>(null);
  const [isListening, setIsListening] = useState(false);
  const [messageInput, setMessageInput] = useState("");
  const [sessionImage, setSessionImage] = useState<File | null>(null);
  const [sessionPreview, setSessionPreview] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const initialAiScenarioData: AiScenarioData = {
    topic: "",
    difficulty: "",
    scenarioType: "",
    learningObjectives: "",
    additionalInstructions: "",
    rubric: [],
  };

  const [aiScenarioData, setAiScenarioData] = useState<AiScenarioData>(initialAiScenarioData);

  const [aiValidationErrors, setAiValidationErrors] = useState<AiValidationErrors>({});

  const scenarioLibraryModalRef = useRef<HTMLDivElement | null>(null);
  // Pagination states for scenarios
  const [scenarioPage, setScenarioPage] = useState(1);
  const [myScenarioPage, setMyScenarioPage] = useState(1);
  const [scenarioLimit] = useState(9); // 3x3 grid
  const [activeScenarioTab, setActiveScenarioTab] = useState<'official' | 'my'>('official');

  const [scenarioData, setScenarioData] = useState<ScenarioData>({
    scenarioName: "",
    description: "",
    greetingType: "",
    greetingMessage: "",
    isPublic: false,
    scenarioContext: "",
    characters: [],
    tools: [],
    scenarioGoal: "",
    requirements: "",
    requireFinalSubmission: false,
    responseFormat: "",
    rubric: []
  });

  const { messages, sendMessage, disconnect, resetMessages, connect, connected, sessionId } = useChatBotWebSocket();
  console.log(messages, "<<<<<<<<<<messageduplicay data")
  const { selectedLibraryTitle, selectedLibraryId } = useLibraryStore()
  const { response, loading, error } = useSelector((state: RootState) => state.getChateTemplates)
  const { response: chatHistoryResponse, loading: chatHistoryLoading, error: chatHistoryError } = useSelector((state: RootState) => state.getChatHistory);
  const { response: aiScenarioResponse, loading: aiScenarioLoading, error: aiScenarioError } = useSelector((state: RootState) => state.createAIScenario)
  const [webSearch, setWebSearch] = useState(false);
  const [selectedTemplateId, setSelectedTemplateId] = useState<string | number | null>(null);
  const [selectedTemplateTitle, setSelectedTemplateTitle] = useState<string>("");
  console.log(chatHistoryResponse, "<<<<<<<<<<<<<<<chat hisroty response");
  const [templateLoading, setTemplateLoading] = useState(true)

  useEffect(() => {
    if (connected && response?.data && sessionId) {
      setTemplateLoading(false);
    }
  }, [connected, response, sessionId]);

  // Give the ref a proper type
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const chatBoxRef = useRef<HTMLDivElement | null>(null);
  const shouldStickToBottomRef = useRef(true);

  const handleMicClick = () => {
    if (isListening) {
      // ✅ STOP
      recognitionRef.current?.stop();
      setIsListening(false);
    } else {
      startListening();
    }
  };
  // Get scenarios from Redux store
  const {
    response: scenariosResponse,
    loading: scenariosLoading,
    error: scenariosError
  } = useSelector((state: RootState) => state.getScenarioList)

  const {
    loading: createScenarioLoading,
    response: createScenarioResponse,
    error: createScenarioError
  } = useSelector((state: RootState) => state.createScenario);

  const convertToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();

      reader.readAsDataURL(file);

      reader.onload = () => {
        resolve(reader.result as string);
      };

      reader.onerror = (error) => {
        reject(error);
      };
    });
  };

  const handleSend = async () => {


    if (!messageInput.trim() && !sessionImage) return;

    let base64Image = null;

    if (sessionImage) {
      base64Image = await convertToBase64(sessionImage);
    }

    console.log(base64Image, "base64Image")

    sendMessage({
      query: messageInput,
      image_base64: base64Image,
      web_search: webSearch
    });

    setMessageInput("");
    setSessionImage(null);
    setSessionPreview(null);

    if (fileInputRef.current && base64Image) {
      fileInputRef.current.value = "";
    }
  };


  // useEffect(() => {
  //   if (selectedTemplateTitle) {
  //     const handleSend = async () => {
  //       if (!selectedTemplateTitle.trim() && !sessionImage) return;

  //       let base64Image = null;

  //       if (sessionImage) {
  //         base64Image = await convertToBase64(sessionImage);
  //       }

  //       console.log(base64Image, "base64Image")

  //       sendMessage({
  //         query: selectedTemplateTitle,
  //         image_base64: base64Image,
  //         web_search: webSearch
  //       });

  //       setMessageInput("");
  //       setSessionImage(null);
  //       setSessionPreview(null);
  //     }
  //     handleSend()
  //   }

  // }, [selectedTemplateTitle])

  console.log(messages, "messages")

  const handleChange = (field: string, value: any) => {
    setScenarioData(prev => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleAiChange = (field: keyof AiScenarioData, value: any) => {
    setAiScenarioData(prev => ({
      ...prev,
      [field]: value,
    }));

    // remove error on typing
    if (aiValidationErrors[field as keyof AiValidationErrors]) {
      setAiValidationErrors(prev => ({
        ...prev,
        [field]: undefined,
      }));
    }
  };

  const addAiRubric = () => {
    setAiScenarioData(prev => ({
      ...prev,
      rubric: [
        ...prev.rubric,
        { criterionName: "", description: "", weight: "" },
      ],
    }));
  };

  const updateAiRubric = (
    index: number,
    field: keyof AiRubric,
    value: any
  ) => {
    const updated = [...aiScenarioData.rubric];
    updated[index][field] = value;

    setAiScenarioData(prev => ({
      ...prev,
      rubric: updated,
    }));

    // remove error
    if (aiValidationErrors.rubric?.[index]?.[field]) {
      const updatedErrors = [...(aiValidationErrors.rubric || [])];
      updatedErrors[index][field] = undefined;

      setAiValidationErrors(prev => ({
        ...prev,
        rubric: updatedErrors,
      }));
    }
  };

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  console.log(sessionPreview, "Session")

  const removeAiRubric = (index: number) => {
    const updated = aiScenarioData.rubric.filter((_, i) => i !== index);

    const updatedErrors = aiValidationErrors.rubric?.filter((_, i) => i !== index);

    setAiScenarioData(prev => ({
      ...prev,
      rubric: updated,
    }));

    setAiValidationErrors(prev => ({
      ...prev,
      rubric: updatedErrors,
    }));
  };

  const validateAiScenario = () => {
    const errors: AiValidationErrors = {};

    if (!aiScenarioData.topic.trim()) {
      errors.topic = "Scenario topic is required";
    }

    if (!aiScenarioData.difficulty || aiScenarioData.difficulty === "Select") {
      errors.difficulty = "Please select difficulty";
    }

    if (!aiScenarioData.scenarioType || aiScenarioData.scenarioType === "Select") {
      errors.scenarioType = "Please select scenario type";
    }

    if (!aiScenarioData.learningObjectives.trim()) {
      errors.learningObjectives = "Learning objectives are required";
    }

    // 🔹 Rubric validation (optional but if added → validate)
    const rubricErrors: AiRubricError[] = [];

    aiScenarioData.rubric.forEach((item, index) => {
      const err: AiRubricError = {};

      if (!item.criterionName.trim()) {
        err.criterionName = "Criterion name is required";
      }

      if (!item.description.trim()) {
        err.description = "Description is required";
      }

      if (!item.weight.trim()) {
        err.weight = "Weight is required";
      } else if (isNaN(Number(item.weight))) {
        err.weight = "Weight must be a number";
      }

      rubricErrors[index] = err;
    });

    if (rubricErrors.some(e => Object.keys(e).length > 0)) {
      errors.rubric = rubricErrors;
    }

    setAiValidationErrors(errors);

    return Object.keys(errors).length === 0;
  };


  console.log(scenarioData, "scenarioData")

  const resetAiModal = () => {
    setAiScenarioData(initialAiScenarioData);
    setAiValidationErrors({});
  };

  const updateCharacter = (index: number, field: keyof Character, value: any) => {
    const updated = [...scenarioData.characters];

    if (field === "image" && value) {
      updated[index].image = value;
      updated[index].preview = URL.createObjectURL(value); // ✅ ADD
    } else {
      updated[index][field] = value;
    }

    setScenarioData(prev => ({
      ...prev,
      characters: updated,
    }));
  };

  const addCharacter = () => {
    if (scenarioData.characters.length === 0) {
      setScenarioData((prev) => ({
        ...prev,
        characters: [
          { name: "", role: "", description: "", image: null, preview: "" },
        ],
      }));
      return;
    }

    const isValid = validateCharacters();

    if (!isValid) {
      return;
    }

    setScenarioData((prev) => ({
      ...prev,
      characters: [
        ...prev.characters,
        { name: "", role: "", description: "", image: null },
      ],
    }));
  };

  const updateTool = (index: number, field: keyof Tool, value: any) => {
    const updated = [...scenarioData.tools];

    if (field === "image" && value) {
      updated[index].image = value;
      updated[index].preview = URL.createObjectURL(value); // ✅ ADD
    } else {
      updated[index][field] = value;
    }

    setScenarioData(prev => ({
      ...prev,
      tools: updated,
    }));
  };

  const addTool = () => {
    if (scenarioData.tools.length === 0) {
      setScenarioData((prev) => ({
        ...prev,
        tools: [
          {
            name: "",
            type: "",
            description: "",
            dataFormat: "",
            image: null,
            preview: ""
          },
        ],
      }));
      return;
    }

    const isValid = validateTools();

    if (!isValid) return;

    setScenarioData((prev) => ({
      ...prev,
      tools: [
        ...prev.tools,
        {
          name: "",
          type: "",
          description: "",
          dataFormat: "",
          image: null,
        },
      ],
    }));
  };

  const validateRubric = () => {
    const rubricErrors: RubricError[] = [];

    scenarioData.rubric.forEach((item, index) => {
      const err: RubricError = {};

      if (!item.criterionName.trim()) {
        err.criterionName = "Criterion name is required";
      }

      if (!item.description.trim()) {
        err.description = "Description is required";
      }

      if (!item.weight.trim()) {
        err.weight = "Weight is required";
      } else if (isNaN(Number(item.weight))) {
        err.weight = "Weight must be a number";
      }

      rubricErrors[index] = err;
    });

    const hasError = rubricErrors.some(
      (e) => Object.keys(e).length > 0
    );

    setValidationErrors((prev) => ({
      ...prev,
      rubric: hasError ? rubricErrors : [],
    }));

    return !hasError;
  };

  const removeTool = (index: number) => {
    const updated = scenarioData.tools.filter((_, i) => i !== index);

    setScenarioData(prev => ({
      ...prev,
      tools: updated,
    }));

    setValidationErrors(prev => {
      if (!prev.tools) return prev;

      const updatedErrors = prev.tools.filter((_, i) => i !== index);

      return {
        ...prev,
        tools: updatedErrors.length ? updatedErrors : undefined,
      };
    });
  };

  const removeCharacter = (index: number) => {
    const updated = scenarioData.characters.filter((_, i) => i !== index);

    setScenarioData(prev => ({
      ...prev,
      characters: updated,
    }));

    setValidationErrors(prev => {
      if (!prev.characters) return prev;

      const updatedErrors = prev.characters.filter((_, i) => i !== index);

      return {
        ...prev,
        characters: updatedErrors.length ? updatedErrors : undefined,
      };
    });

  };

  const updateRubric = (index: number, field: keyof Rubric, value: any) => {
    const updated = [...scenarioData.rubric];
    updated[index][field] = value;

    setScenarioData(prev => ({
      ...prev,
      rubric: updated,
    }));
  };

  const addRubric = () => {
    if (scenarioData.rubric.length === 0) {
      setScenarioData((prev) => ({
        ...prev,
        rubric: [
          { criterionName: "", description: "", weight: "" },
        ],
      }));
      return;
    }

    const isValid = validateRubric();

    if (!isValid) return;

    setScenarioData((prev) => ({
      ...prev,
      rubric: [
        ...prev.rubric,
        { criterionName: "", description: "", weight: "" },
      ],
    }));
  };

  const removeRubric = (index: number) => {
    const updated = scenarioData.rubric.filter((_, i) => i !== index);

    setScenarioData(prev => ({
      ...prev,
      rubric: updated,
    }));

    setValidationErrors(prev => {
      if (!prev.rubric) return prev;

      const updatedErrors = prev.rubric.filter((_, i) => i !== index);

      return {
        ...prev,
        rubric: updatedErrors.length ? updatedErrors : undefined,
      };
    });
  };

  const validateScenario = () => {
    const errors: ScenarioValidationErrors = {};

    if (!scenarioData.scenarioName?.trim()) {
      errors.scenarioName = "Scenario name is required";
    }

    if (!scenarioData.description?.trim()) {
      errors.description = "Description is required";
    }

    if (!scenarioData.scenarioGoal?.trim()) {
      errors.scenarioGoal = "Scenario goal is required";
    }

    if (!scenarioData.scenarioContext?.trim()) {
      errors.scenarioContext = "Scenario context is required";
    }

    if (!scenarioData.requirements?.trim()) {
      errors.requirements = "Requirements are required";
    }

    setValidationErrors(errors);

    return Object.keys(errors).length === 0;

    return errors;
  };

  // const validateScenario = () => {
  //   const errors: ScenarioValidationErrors = {};

  //   if (!scenarioData.scenarioName.trim()) {
  //     errors.scenarioName = "Scenario name is required";
  //   }

  //   if (!scenarioData.description.trim()) {
  //     errors.description = "Description is required";
  //   }

  //   if (!scenarioData.greetingType) {
  //     errors.greetingType = "Please select greeting type";
  //   }

  //   if (!scenarioData.greetingMessage.trim()) {
  //     errors.greetingMessage = "Greeting message is required";
  //   }

  //   if (!scenarioData.scenarioContext.trim()) {
  //     errors.scenarioContext = "Scenario context is required";
  //   }

  //   if (!scenarioData.scenarioGoal.trim()) {
  //     errors.scenarioGoal = "Scenario goal is required";
  //   }

  //   if (!scenarioData.requirements.trim()) {
  //     errors.requirements = "Requirements are required";
  //   }

  //   setValidationErrors(errors);

  //   return Object.keys(errors).length === 0;
  // };

  const validateCharacters = () => {
    const characterErrors: CharacterError[] = [];

    scenarioData.characters.forEach((char, index) => {
      const err: CharacterError = {};

      if (!char.name.trim()) {
        err.name = "Character name is required";
      }

      if (!char.role.trim()) {
        err.role = "Character role is required";
      }

      if (!char.description.trim()) {
        err.description = "Character description is required";
      }

      characterErrors[index] = err;
    });

    const hasError = characterErrors.some(
      (e) => Object.keys(e).length > 0
    );

    setValidationErrors((prev) => ({
      ...prev,
      characters: hasError ? characterErrors : [],
    }));

    return !hasError;
  };

  const buildAiPayload = () => {
    return {
      scenario_topic: aiScenarioData.topic,

      difficulty_level: aiScenarioData.difficulty.toLowerCase(), // "Intermediate" → "intermediate"

      scenario_type: aiScenarioData.scenarioType.toLowerCase(),

      // 🔥 Convert textarea → array
      learning_objectives: aiScenarioData.learningObjectives
        .split("\n")              // split by new line
        .map(item => item.trim())
        .filter(item => item !== ""),

      additional_instructions: aiScenarioData.additionalInstructions,

      // 🔥 Map rubric → grading_criteria
      grading_criteria: aiScenarioData.rubric.map(item => ({
        criterion_name: item.criterionName,
        description: item.description,
        weight: Number(item.weight), // string → number
      })),
    };
  };

  const handleGenerateScenario = async () => {
    const isValid = validateAiScenario();

    console.log(isValid, "isvlaid")
    if (!isValid) return;

    const payload = buildAiPayload();

    try {
      console.log("FINAL PAYLOAD 👉", payload);

      // 🔥 API CALL
      await dispatch(CreateAIScenarioAPI(payload));

      // optionally open next modal
    } catch (err) {
      console.error(err);
    }
  };
  const validateTools = () => {
    const toolErrors: ToolError[] = [];

    scenarioData.tools.forEach((tool, index) => {
      const err: ToolError = {};

      if (!tool.name.trim()) {
        err.name = "Tool name is required";
      }

      if (!tool.type.trim()) {
        err.type = "Tool type is required";
      }

      if (!tool.description.trim()) {
        err.description = "Tool description is required";
      }

      if (!tool.dataFormat.trim()) {
        err.dataFormat = "Data format is required";
      }

      toolErrors[index] = err;
    });

    const hasError = toolErrors.some(
      (e) => Object.keys(e).length > 0
    );

    setValidationErrors((prev) => ({
      ...prev,
      tools: hasError ? toolErrors : [],
    }));

    return !hasError;
  };

  // const startListening = () => {
  //   const SpeechRecognition =
  //     window.SpeechRecognition || window.webkitSpeechRecognition;

  //   if (!SpeechRecognition) {
  //     alert("Speech Recognition not supported in this browser");
  //     return;
  //   }

  //   const recognition = new SpeechRecognition();

  //   recognition.lang = "en-US";
  //   recognition.interimResults = false;

  //   recognition.onstart = () => {
  //     setIsListening(true);
  //     setMessageInput("");
  //   };

  //   recognition.onresult = (event: any) => {
  //     let transcript = "";

  //     for (let i = 0; i < event.results.length; i++) {
  //       transcript += event.results[i][0].transcript;
  //     }

  //     setMessageInput(transcript);
  //   };

  //   recognition.onend = () => {
  //     setIsListening(false);

  //     if (messageInput.trim()) {
  //       handleSend();
  //     }
  //   };

  //   recognition.interimResults = true;
  //   recognition.continuous = false;

  //   recognition.onerror = (err: any) => {
  //     console.log("Speech Error:", err.error);

  //     if (err.error === "no-speech") {
  //       toast.info("Didn't catch that, try speaking again");
  //     } else if (err.error === "not-allowed") {
  //       toast.error("Microphone permission denied");

  //     } else if (err.error === "audio-capture") {
  //       toast.error("No microphone found");

  //     } else {
  //       console.error(err);
  //     }

  //     setIsListening(false);
  //   };
  //   recognition.start();
  // };

  const startListening = () => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert("Speech Recognition not supported in this browser");
      return;
    }

    const recognition = new SpeechRecognition();
    recognitionRef.current = recognition; // ✅ store instance

    recognition.lang = "en-US";
    recognition.interimResults = true;
    recognition.continuous = false;

    let finalTranscript = ""; // ✅ IMPORTANT

    recognition.onstart = () => {
      setIsListening(true);
      setMessageInput("");
    };

    recognition.onresult = (event: any) => {
      let transcript = "";

      for (let i = 0; i < event.results.length; i++) {
        transcript += event.results[i][0].transcript;
      }

      finalTranscript = transcript; // ✅ keep latest
      setMessageInput(transcript);
    };

    recognition.onend = () => {
      setIsListening(false);

      // ✅ USE FINAL VALUE (NOT STATE)
      if (finalTranscript.trim()) {
        handleSend(); // pass value directly
      }
    };

    recognition.onerror = (err: any) => {
      console.log("Speech Error:", err.error);

      if (err.error === "no-speech") {
        toast.info("Didn't catch that, try speaking again");
      } else if (err.error === "not-allowed") {
        toast.error("Microphone permission denied");
      } else if (err.error === "audio-capture") {
        toast.error("No microphone found");
      }

      setIsListening(false);
    };

    recognition.start();
  };

  // const handleSessionFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {

  //   const file = e.target.files?.[0];

  //   if (!file) return;

  //   handleSessionImage(file);
  // };

  // const handleSessionFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
  //   const file = e.target.files?.[0];
  //   if (!file) return;

  //   const fileType = file.type;

  //   // 🔍 Identify type
  //   if (fileType.startsWith("image/")) {
  //     setSessionImage(file);
  //     setSessionPreview(URL.createObjectURL(file));
  //   } else {
  //     // For PDF / DOC → no image preview
  //     setSessionImage(file);
  //     setSessionPreview(null);
  //   }
  // };

  const handleSessionFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const fileType = file.type;

    // 🎯 Reset first
    setSessionPreview(null);

    // 🖼️ Image
    if (fileType.startsWith("image/")) {
      setSessionImage(file);
      setSessionPreview(URL.createObjectURL(file));
    }

    // 📄 PDF
    else if (fileType === "application/pdf") {
      setSessionImage(file);
    }

    // 📝 Word
    else if (
      fileType === "application/msword" ||
      fileType ===
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    ) {
      setSessionImage(file);
    }

    // 📊 PPT / PPTX ✅
    else if (
      fileType === "application/vnd.ms-powerpoint" ||
      fileType ===
      "application/vnd.openxmlformats-officedocument.presentationml.presentation"
    ) {
      setSessionImage(file);
    }

    // ❌ Unsupported
    else {
      alert("Unsupported file type");
      return;
    }
  }


  const handleSessionImage = (file: File) => {

    if (!file.type.startsWith("image/")) {
      toast.error("Only images allowed");
      return;
    }

    setSessionImage(file);
    setSessionPreview(URL.createObjectURL(file));
  };


  const resetScenarioForm = () => {
    setScenarioData({
      scenarioName: "",
      description: "",
      greetingType: "",
      greetingMessage: "",
      isPublic: false,
      scenarioContext: "",
      characters: [],
      tools: [],
      scenarioGoal: "",
      requirements: "",
      requireFinalSubmission: false,
      responseFormat: "",
      rubric: []
    });
    setValidationErrors({});
  };

  // Fetch scenarios when modal opens or page changes
  const fetchScenarios = (isPublic: boolean = true, page: number = 1) => {
    // You'll need to modify GetScenariosListApi to accept pagination parameters
    // For now, it fetches all scenarios
    dispatch(GetScenariosListApi(isPublic));
  };

  const fetchMyScenarios = (page: number = 1) => {
    // Fetch private scenarios (is_public = false)
    dispatch(GetScenariosListApi(false));
  };

  // Handle scenario selection
  const handleScenarioSelect = (scenarioId: string) => {
    // Navigate to chat with selected scenario
    router.push(`/dashboard/tutor-ai/new-chat/${scenarioId}`);
  };

  // Format date to readable format
  const formatDate = (dateString: string) => {
    return dateString;
  };



  // Get paginated scenarios
  const getPaginatedScenarios = (scenarios: any[], page: number, limit: number) => {
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;
    return scenarios?.slice(startIndex, endIndex) || [];
  };

  // Calculate total pages
  const getTotalPages = (totalItems: number, limit: number) => {
    return Math.ceil(totalItems / limit);
  };

  useEffect(() => {
    dispatch(GetChatTemplatesApi())
    dispatch(GetChatHistoryApi());

    // Fetch official scenarios on mount
    fetchScenarios(true, scenarioPage);

    return () => {
      disconnect()
    }
  }, [])

  useEffect(() => {
    if (!sessionId) {
      connect(); // first time → no session
    } else {
      connect(sessionId); // reuse session
    }

    return () => disconnect();
  }, [sessionId]);

  useEffect(() => {

    const handlePaste = (e: ClipboardEvent) => {

      const items = e.clipboardData?.items;
      if (!items) return;

      for (let item of items) {

        if (item.type.startsWith("image")) {

          const file = item.getAsFile();
          if (file) handleSessionImage(file);
        }
      }
    };

    window.addEventListener("paste", handlePaste);

    return () => window.removeEventListener("paste", handlePaste);

  }, []);

  const closeModal = () => {
    const modalEl = scenarioLibraryModalRef.current;

    if (!modalEl) return;

    const modalInstance = window.bootstrap && window.bootstrap.Modal.getInstance(modalEl);

    modalInstance?.hide();

    // hard cleanup (important)
    document.querySelectorAll(".modal-backdrop").forEach(el => el.remove());
    document.body.classList.remove("modal-open");
  };

  useEffect(() => {
    if (aiScenarioResponse) {
      toast.success(aiScenarioResponse?.detail || 'Scenaro generated Successfully')
      dispatch(createAIScenarioStateReset())

      router.push(`/dashboard/tutor-ai/scenario-summary/${aiScenarioResponse?.data?.scenario_id}`)
    }
  }, [aiScenarioResponse]);

  useEffect(() => {
    if (aiScenarioError) {
      toast.error(aiScenarioError?.data || 'Something went wrong')
      dispatch(createAIScenarioStateReset())

    }
  }, [aiScenarioError]);

  // useEffect(() => {
  //   if (aiScenarioLoading) {
  //     const modalEl = scenarioLibraryModalRef.current;

  //     if (!modalEl) return;

  //     const modalInstance =
  //       window.bootstrap &&
  //       window.bootstrap.Modal.getOrCreateInstance(modalEl);

  //     const handleModalClose = () => {
  //       console.log("MODAL CLOSED");

  //       // ✅ reset your state
  //       setActiveScenarioTab('official');
  //       setMyScenarioPage(1);
  //       setScenarioPage(1);

  //     };

  //     modalEl.addEventListener("hidden.bs.modal", handleModalClose);
  //     const modal = document.getElementById("aiGenerate");

  //     if (modal && (window as any).bootstrap) {
  //       const bootstrapModal = new (window as any).bootstrap.Modal(modal);
  //       bootstrapModal.show();
  //     }
  //   }
  // }, [aiScenarioLoading])

  useEffect(() => {
    if (createScenarioResponse?.code === "SUCCESS") {
      toast.success("Scenario created successfully!");
      resetScenarioForm();

      dispatch(createScenarioStateReset())

      // Close modal
      const modal = document.getElementById('createScenario');
      if (modal) {
        // @ts-ignore
        const bsModal = bootstrap.Modal.getInstance(modal);
        bsModal?.hide();
      }

      // Refresh scenarios list
      fetchScenarios(true);
      router.push(`/dashboard/tutor-ai/scenario-summary/${createScenarioResponse?.data?.id}`)
    }


  }, [createScenarioResponse]);

  useEffect(() => {
    if (createScenarioError) {
      toast.error(createScenarioError.data || "Failed to create scenario");
    }
    dispatch(createScenarioStateReset())
  }, [createScenarioError]);

  // Get official scenarios data (public scenarios)
  const officialScenarios = scenariosResponse?.data || [];
  const totalOfficialScenarios = scenariosResponse?.count || 0;
  // const totalOfficialPages = getTotalPages(totalOfficialScenarios, scenarioLimit);


  // Get my scenarios data (private scenarios)
  const myScenarios = scenariosResponse?.data || [];

  // ✅ THEN filter
  const filteredOfficialScenarios = officialScenarios.filter((scenario: any) =>
    scenario.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    scenario.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredMyScenarios = myScenarios.filter((scenario: any) =>
    scenario.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    scenario.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalOfficialPages = getTotalPages(filteredOfficialScenarios.length, scenarioLimit);
  const totalMyPages = getTotalPages(filteredMyScenarios.length, scenarioLimit);
  const totalMyScenarios = scenariosResponse?.count || 0;
  // const totalMyPages = getTotalPages(totalMyScenarios, scenarioLimit);

  // Paginated data
  // const paginatedOfficialScenarios = getPaginatedScenarios(officialScenarios, scenarioPage, scenarioLimit);
  // const paginatedMyScenarios = getPaginatedScenarios(myScenarios, myScenarioPage, scenarioLimit);
  const paginatedOfficialScenarios = getPaginatedScenarios(
    filteredOfficialScenarios,
    scenarioPage,
    scenarioLimit
  );

  const paginatedMyScenarios = getPaginatedScenarios(
    filteredMyScenarios,
    myScenarioPage,
    scenarioLimit
  );

  console.log(response, "response")
  console.log(scenariosResponse, "scenariosResponse")

  console.log(scenarioData, "scenarioData")


  const handleCreateScenario = async () => {
    // Validate form first

    console.log(validateScenario, "validateScenario")
    if (!validateScenario()) {
      // toast.error("Please fill all required fields");
      return;
    }

    // Map your form data to API format

    const characters = await Promise.all(
      scenarioData.characters.map(async (char, index) => ({
        name: char.name,
        role: char.role,
        description: char.description,
        order: index + 1,
        avatar: char.image
          ? await convertToBase64(char.image)
          : null,
      }))
    );

    const tools = await Promise.all(
      scenarioData.tools.map(async (tool, index) => ({
        name: tool.name,
        tool_type: tool.type,
        description: tool.description,
        data_format: tool.dataFormat,
        avatar: tool.image
          ? await convertToBase64(tool.image)
          : null,
        order: index + 1
      }))
    );

    const rubric = await Promise.all(
      scenarioData.rubric.map((rubric, index) => ({
        name: rubric.criterionName,
        description: rubric.description,
        weight: parseInt(rubric.weight) || 0,
        order: index + 1
      }))
    )

    const createScenarioPayload = {
      name: scenarioData.scenarioName,
      description: scenarioData.description,
      is_public: scenarioData.isPublic,
      greeting_message_type: scenarioData.greetingType || "text",
      greeting_message_text: scenarioData.greetingMessage,
      context: scenarioData.scenarioContext,
      goal_objective: scenarioData.scenarioGoal,
      requirements_success_criteria: scenarioData.requirements,
      require_final_answer_submission: scenarioData.requireFinalSubmission,
      response_format: scenarioData.responseFormat || "text",
      characters: characters
      ,
      tools: tools,
      grading_criteria: rubric
    }

    dispatch(CreateScenarioAPI(createScenarioPayload));
  };


  useEffect(() => {
    const modalEl = scenarioLibraryModalRef.current;

    if (!modalEl) return;

    const modalInstance =
      window.bootstrap &&
      window.bootstrap.Modal.getOrCreateInstance(modalEl);

    const handleModalClose = () => {
      console.log("MODAL CLOSED");

      // ✅ reset your state
      setActiveScenarioTab('official');
      setMyScenarioPage(1);
      setScenarioPage(1);

    };

    modalEl.addEventListener("hidden.bs.modal", handleModalClose);

    return () => {
      modalEl.removeEventListener("hidden.bs.modal", handleModalClose);
    };
  }, []);

  // useEffect(() => {
  //   bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  // }, [messages]);

  useEffect(() => {
    setScenarioPage(1);
    setMyScenarioPage(1);
  }, [searchTerm]);

  useEffect(() => {
    return () => {
      // check if any modal is still open
      const anyModalOpen = document.querySelector(".modal.show");

      if (!anyModalOpen) {
        // ✅ only remove leftover backdrops if no modals are open
        document.querySelectorAll(".modal-backdrop").forEach((el) => el.remove());

        // ✅ reset body
        document.body.classList.remove("modal-open");
        document.body.style.overflow = "";
        document.body.style.paddingRight = "";
      }
    };
  }, []);

  console.log(sessionImage, "session_imagessss")

  useEffect(() => {
    return () => {
      scenarioData.characters.forEach(c => {
        if (c.preview) URL.revokeObjectURL(c.preview);
      });

      scenarioData.tools.forEach(t => {
        if (t.preview) URL.revokeObjectURL(t.preview);
      });
    };
  }, []);

  useEffect(() => {
    const chatBox = chatBoxRef.current;
    if (!chatBox) return;

    const handleScroll = () => {
      const { scrollTop, scrollHeight, clientHeight } = chatBox;

      console.log("SCROLL WORKING ✅");
      console.log(scrollHeight, "Scrollheight");

      const distanceFromBottom = scrollHeight - (scrollTop + clientHeight);
      shouldStickToBottomRef.current = distanceFromBottom < 100;
    };

    chatBox.addEventListener("scroll", handleScroll);

    return () => {
      chatBox.removeEventListener("scroll", handleScroll);
    };
  }, [messages.length]);

  useLayoutEffect(() => {
    const chatBox = chatBoxRef.current;
    if (!chatBox) return;

    if (shouldStickToBottomRef.current) {
      chatBox.scrollTop = chatBox.scrollHeight;
    }
  }, [messages]);

  return (
    <section className="main-section spacer-t-10 spacer-b">
      <div className="container">
        <div className="row gy-4">
          <div className="col-xl-12">
            <div className="common_main_heading_wrapper">
              <div className="vstack">
                <div className="top_nav">
                  <ul className="top_nav_ul list-unstyled hstack gap-3 mb-0">
                    <li className="top_nav_item"><Link href="/dashboard/tutor-ai">{selectedLibraryTitle}</Link></li>
                    <li className="top_nav_item">
                      <button className="for_btn_icon grey_text_btn fw-semibold" onClick={() => window.location.reload()}><img src="/assets/images/grey-chat-icon.svg" alt="chat" /> New Chat</button>
                    </li>
                    <li className="top_nav_item">
                      <div className="custom_dropdown">
                        <div className="dropdown">
                          <button type="button" className="for_btn_icon grey_text_btn fw-semibold history_chat" data-bs-toggle="dropdown" aria-expanded="false" data-bs-auto-close="outside" data-bs-offset="0,10"><img src="/assets/images/grey-history-icon.svg" alt="History" />History</button>
                          <div className="custom_drop_menu dropdown-menu dropdown-menu-start p-4">
                            <h3 className="fs-14 fw-medium text-clr mb-3">Chat History</h3>
                            <div className="drop_action_blk">
                              {/* <button className="drop_action_icon_btn"><img src="/assets/images/primary-chat-icon.svg" alt="chat" /> Chat 1</button> */}
                              {/* <button className="drop_action_icon_btn"><img src="/assets/images/primary-chat-icon.svg" alt="chat" /> Chat 2</button> */}
                              {chatHistoryLoading ? (
                                <p>Loading...</p>
                              ) : chatHistoryError ? (
                                <p>Something went wrong...</p>
                              ) : (chatHistoryResponse?.data ?? []).length > 0 ? (
                                (chatHistoryResponse?.data ?? []).map((chat: any) => (
                                  <button
                                    key={chat.id}
                                    className="drop_action_icon_btn"
                                    onClick={() => router.push(`/dashboard/tutor-ai/new-chat/${chat.id}`)}
                                  >
                                    <img src="/assets/images/primary-chat-icon.svg" alt="chat" />
                                    {chat.title || chat.query || "Untitled Chat"}
                                  </button>
                                ))
                              ) : (
                                <p>No chat history found</p>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
            <div className="chat_page_wrapper">
              <div className="ai_wrapper" style={{ maxWidth: 1190 }}>
                {
                  messages?.length > 0 &&
                  <div className="chat_box" ref={chatBoxRef}>
                    {messages?.length > 0 && messages.map((msg, idx) => {
                      { console.log(msg.timestamp, "timetat") }
                      return (
                        <div key={idx} className={
                          msg.type === "sent" ? "sent_msg_box" : msg.type === "receive" ? "receive_msg_box" : "receive_msg_box"
                        }>
                          <div
                            className={
                              msg.type === "sent"
                                ? "sent_msg_type"
                                : msg.type === "loading"
                                  ? "receive_msg_type loading"
                                  : "receive_msg_type"
                            }
                          >
                            {msg.type === "loading" ? (
                              // <div
                              //   style={{
                              //     minWidth: 80,
                              //     minHeight: 24,
                              //     display: "flex",
                              //     alignItems: "center",
                              //     justifyContent: "flex-start"
                              //   }}
                              // >
                              //   <PulseLoader size={10} color="#FF7427" />
                              // </div>
                              <>
                                {msg.text && (
                                  <p className="ai-loading-text">
                                    {msg.text}
                                    <span className="dots"></span>
                                  </p>
                                )}
                              </>
                            ) : (
                              <>
                                {/* ✅ Show text if exists */}
                                {/* {msg.text && <p>{msg.text}</p>} */}

                                {
                                  msg.text && (
                                    <div className="markdown-body">
                                      <ReactMarkdown remarkPlugins={[remarkGfm]}>
                                        {msg.text}
                                      </ReactMarkdown>
                                    </div>
                                  )
                                }

                                {/* ✅ Show image if exists */}
                                {msg.fileType === 'image' && msg.image && (
                                  <img
                                    src={msg.image}
                                    alt="chat"
                                    style={{
                                      width: 150,
                                      borderRadius: 8,
                                      marginTop: 5
                                    }}
                                  />
                                )}

                                {msg.fileType === "pdf" && msg.image && (
                                  <iframe
                                    src={msg.image}
                                    width="200"
                                    height="250"
                                    style={{
                                      width: 150,
                                      borderRadius: 8,
                                      marginTop: 5
                                    }}
                                  />
                                )}

                                {msg.fileType === "doc" && msg.image && (
                                  <div
                                    style={{
                                      width: 180,
                                      borderRadius: 10,
                                      marginTop: 6,
                                      padding: 10,
                                      background: "#fff",
                                      border: "1px solid #e5e5e5",
                                      display: "flex",
                                      alignItems: "center",
                                      gap: 10
                                    }}
                                  >
                                    <div style={{ fontSize: 24 }}>📄</div>

                                    <div style={{ flex: 1 }}>
                                      <div style={{ fontSize: 13, fontWeight: 500 }}>Document</div>
                                      <div style={{ fontSize: 11, color: "#888" }}>DOC/DOCX file</div>
                                    </div>

                                    <button
                                      onClick={() => {
                                        const link = document.createElement("a");
                                        link.href = msg.image!;
                                        link.download = "document.docx";
                                        link.click();
                                      }}
                                      style={{
                                        border: "none",
                                        background: "transparent",
                                        cursor: "pointer"
                                      }}
                                    >
                                      ⬇️
                                    </button>
                                  </div>
                                )}

                                {msg.fileType === "ppt" && msg.image && (
                                  <div
                                    style={{
                                      width: 180,
                                      borderRadius: 10,
                                      marginTop: 6,
                                      padding: 10,
                                      background: "#fff",
                                      border: "1px solid #e5e5e5",
                                      display: "flex",
                                      alignItems: "center",
                                      gap: 10
                                    }}
                                  >
                                    <div style={{ fontSize: 24 }}>📄</div>

                                    <div style={{ flex: 1 }}>
                                      <div style={{ fontSize: 13, fontWeight: 500 }}>PowerPoint</div>
                                      <div style={{ fontSize: 11, color: "#888" }}>PPT file</div>
                                    </div>

                                    {/* <button
                                      onClick={() => {
                                        const link = document.createElement("a");
                                        link.href = msg.image!;
                                        link.download = "document.docx";
                                        link.click();
                                      }}
                                      style={{
                                        border: "none",
                                        background: "transparent",
                                        cursor: "pointer"
                                      }}
                                    >
                                      ⬇️
                                    </button> */}
                                  </div>
                                )}

                                {/* {msg.fileType === "doc" && msg.image && (
                                  <iframe
                                    src={`https://docs.google.com/gview?url=${encodeURIComponent(msg.image)}&embedded=true`}
                                    width="200"
                                    height="250"
                                    style={{
                                      width: 150,
                                      borderRadius: 8,
                                      marginTop: 5
                                    }}
                                  />
                                )} */}
                              </>
                            )}
                          </div>
                          {msg.type !== "loading" && (
                            <span className="msg_time">

                              {new Date(msg.timestamp).toLocaleTimeString([], {
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </span>
                          )}
                        </div>
                      )
                    })}

                    {/* <div ref={bottomRef} /> */}
                  </div>

                }
                {messages?.length === 0 &&
                  <div className="ai_top_blk">
                    <div className="ai_bot">
                      <img src="/assets/images/cute-tiger.gif" alt="AI" />
                    </div>
                    <h2 className="ai_welcome_quote heading-clr fw-semibold text-center mb-0">Hello, I'm  AI Assistant</h2>
                    {/* <button className="for_btn_icon grey_text_btn fw-medium fs-14 mt-2 mx-auto"><i className="hgi hgi-stroke hgi-arrow-left-02" /> Back to suggestions</button> */}
                    <div className="ai_welcome_action_blk mt-4">
                      {templateLoading ? (
                        <p>Loading templates...</p>   // 🔥 until websocket is ready
                      ) : response?.data && response.data.length > 0 ? response?.data?.map((r: any) => {
                        return (
                          <button className="common_lgt_primary_card material_card mw-100" key={r?.id} type="button"
                            // onClick={() => {
                            //   console.log(selectedLibraryTitle, r?.id);
                            //   router.push(`/dashboard/chat/new-chat/${r?.id}`);
                            // }}
                            onClick={async () => {
                              const title = r?.title;

                              setSelectedTemplateId(r?.id);
                              setSelectedTemplateTitle(title);

                              let base64Image = null;

                              if (sessionImage) {
                                base64Image = await convertToBase64(sessionImage);
                              }


                              sendMessage({
                                query: title,
                                image_base64: base64Image,
                                web_search: webSearch
                              });

                              setMessageInput("");
                              setSessionImage(null);
                              setSessionPreview(null);
                            }
                            }

                          >
                            <span className="common_icon_box w-auto h-auto">
                              <i className="hgi hgi-stroke hgi-calendar-03 text-primary fs-4" />
                            </span>
                            <div>
                              <p className="fs-14 text-clr fw-medium mb-0">{r?.title}</p>
                            </div>
                          </button>
                        )
                      })
                        : <p>No Templates</p>
                      }


                    </div>

                    <div className="hstack justify-content-center gap-2 mt-3">
                      {response?.results?.length > 6 && <button className="grey_text_btn fs-14 fw-medium">View more</button>}
                    </div>


                    <div className="hstack justify-content-center gap-2 mt-3">
                      <button className="for_btn_icon bg_primary_outline_btn" data-bs-toggle="modal" data-bs-target="#scenarioLibrary"><i className="hgi hgi-stroke hgi-file-02 text-primary fs-4" /> Scenarios</button>
                    </div>
                  </div>


                }
                <div className="ai_chat_action_blk">
                  <div className="ai_chat_fields">
                    <div className="chat_img_input_fields">
                      <div className="chat_multi_img_preview">
                        <div className="chat_multi_img_preview">
                          {sessionImage && (
                            <div className={`chat_preview_card ${sessionImage.type.startsWith("image/") ? "image_preview_card" : ""}`}>

                              {/* IMAGE PREVIEW */}
                              {sessionImage.type.startsWith("image/") && sessionPreview && (
                                <img
                                  src={sessionPreview}
                                  alt="preview"
                                  className="preview_image"
                                />
                              )}

                              {/* FILE PREVIEW */}
                              {!sessionImage.type.startsWith("image/") && (
                                <div className="file_preview_content">
                                  <div className="file_icon">
                                    {getFileIcon(sessionImage)}
                                  </div>
                                  <div className="file_details">
                                    <p className="file_name">{sessionImage.name}</p>
                                    {/* <span className="file_type">
                                      {sessionImage.type.split("/")[1]?.toUpperCase()}
                                    </span> */}
                                    <span className="file_type">
                                      {getFileTypeLabel(sessionImage.type)}
                                    </span>
                                  </div>
                                </div>
                              )}

                              {/* DELETE BUTTON */}
                              <button
                                className="delete_btn"
                                onClick={() => {
                                  setSessionImage(null);
                                  setSessionPreview(null);

                                  if (fileInputRef.current) {
                                    fileInputRef.current.value = "";
                                  }
                                }}
                              >
                                ✕
                              </button>
                            </div>
                          )}
                        </div>

                        {/* {sessionImage && (
                          <div className="chat_preview_image position-relative">

                            {sessionImage.type.startsWith("image/") && sessionPreview && (
                              <img
                                src={sessionPreview}
                                alt="preview"
                                style={{
                                  width: 50,
                                  height: 50,
                                  objectFit: "cover",
                                  borderRadius: 8,
                                }}
                              />
                            )}

                            {!sessionImage.type.startsWith("image/") && (
                              <div className="file-preview">
                                {getFileIcon(sessionImage)} {sessionImage.name}
                              </div>
                            )}

                            <button
                              className="delete_btn"
                              onClick={() => {
                                setSessionImage(null);
                                setSessionPreview(null);

                                if (fileInputRef.current) {
                                  fileInputRef.current.value = "";
                                }
                              }}
                            >
                              ✕
                            </button>
                          </div>
                        )} */}
                      </div>
                      <div className="ai_chat_input">
                        {/* <input
                          type="text"
                          name="aiChat"
                          placeholder={isListening ? "Listening..." : "Ask your AI tutor anything..."}
                          value={isListening ? "Listening..." : messageInput}
                          readOnly={isListening} onChange={(e) => { setMessageInput(e.target.value) }} onKeyDown={(e) => e.key === "Enter" && handleSend()}
                          className={isListening && !messageInput ? "listening-input" : ""}
                        /> */}
                        <textarea
                          name="aiChat"
                          placeholder={isListening ? "Listening..." : "Ask your AI tutor anything..."}
                          readOnly={isListening} onChange={(e) => { setMessageInput(e.target.value) }} onKeyDown={(e) => {
                            if (e.key === "Enter" && !e.shiftKey) {
                              e.preventDefault(); // stop newline
                              handleSend();
                            }
                          }}
                          className={isListening && !messageInput ? "listening-input" : ""}
                          onInput={(e: React.ChangeEvent<HTMLTextAreaElement>) => {
                            e.target.style.height = "auto";
                            e.target.style.height = e.target.scrollHeight + "px";
                          }}
                          value={isListening ? "Listening..." : messageInput}
                        ></textarea>
                      </div>

                    </div>
                    <div className="chat_audio_send_blk">
                      {isListening && (
                        <div className="waveform">
                          <span></span>
                          <span></span>
                          <span></span>
                          <span></span>
                        </div>
                      )}
                      <button className="ai_chat_send_btn" onClick={handleSend}>
                        <svg width={28} height={22} viewBox="0 0 28 22" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <path d="M6.61816 4.47192C5.40917 1.75275 8.27438 -0.983604 10.9375 0.346924L25.9121 7.82935C28.2512 8.99822 28.251 12.3341 25.9121 13.5032L10.9375 20.9866C8.27432 22.317 5.40888 19.5798 6.61816 16.8606L8.7998 11.9543C8.84183 11.8598 8.8788 11.7635 8.91113 11.6663H14.333C14.8853 11.6663 15.333 11.2185 15.333 10.6663C15.3328 10.1141 14.8852 9.66626 14.333 9.66626H8.91113C8.87879 9.56904 8.84183 9.47267 8.7998 9.37817L6.61816 4.47192ZM3.66602 12.3333C4.21829 12.3333 4.666 12.781 4.66602 13.3333C4.66602 13.8855 4.2183 14.3333 3.66602 14.3333H1C0.447715 14.3333 0 13.8855 0 13.3333C1.44517e-05 12.781 0.447724 12.3333 1 12.3333H3.66602ZM3.66602 7.00024C4.2183 7.00024 4.66602 7.44796 4.66602 8.00024C4.66585 8.55239 4.2182 9.00024 3.66602 9.00024H1C0.447816 9.00024 0.00016261 8.55239 0 8.00024C0 7.44796 0.447715 7.00024 1 7.00024H3.66602Z" fill="#FF7427" />
                        </svg>
                      </button>
                    </div>
                  </div>
                  <div className="ai_chat_footer_action_blk hstack justify-content-start gap-2 mt-10">
                    <div className="attach_file_blk">
                      <input type="file" id="attachFileToAI" ref={fileInputRef} className="d-none" accept="image/*,.pdf,.doc,.docx,.ppt,.pptx" onChange={handleSessionFileInput} />
                      <label htmlFor="attachFileToAI" className="dots_element_btn" style={{ width: 46, height: 46 }}>
                        <i className="hgi hgi-stroke hgi-attachment fs-4" />
                      </label>
                    </div>
                    <button
                      className={`white-outline-btn dots_element_btn ${isListening ? "listening" : ""}`}
                      onClick={handleMicClick}
                    >
                      <i className="hgi hgi-stroke hgi-mic-01 heading-clr fs-4" />
                    </button>
                    <button
                      className={`white-outline-btn dots_element_btn ${webSearch ? "active-web-search" : ""}`}
                      onClick={() => setWebSearch(prev => !prev)}
                    >
                      <i className="hgi hgi-stroke hgi-internet heading-clr fs-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div>
        {/* Scenario Library Modal */}
        <div className="modal fade" ref={scenarioLibraryModalRef} id="scenarioLibrary" tabIndex={-1} aria-labelledby="scenarioLibraryLabel" aria-hidden="true" data-bs-backdrop="static">
          <div className="modal-dialog modal-dialog-centered modal-1418">
            <div className="modal-content secondary-bg p-4">
              <button type="button" className="close_modal" data-bs-dismiss="modal" aria-label="Close"><i className="hgi hgi-stroke hgi-cancel-01" /></button>
              <div className="modal-header p-0 border-0">
                <div className="hstack justify-content-between w-100">
                  <div>
                    <h2 className="modal-title fs-5 fw-semibold heading-clr" id="scenarioLibraryLabel">Scenario Library</h2>
                  </div>
                  <div className="hstack flex-wrap gap-14 pe-4">
                    <button
                      className={`for_btn_icon ${activeScenarioTab === 'my' ? 'bg_primary_outline_btn' : 'bg_primary_outline_btn'}`}
                      onClick={() => {
                        setActiveScenarioTab('my');
                        fetchMyScenarios(myScenarioPage);
                      }}
                    >
                      My Scenarios
                    </button>
                    <button className="for_btn_icon bg_primary_outline_btn ai_gen_btn" data-bs-target="#aiGenerate" data-bs-toggle="modal"><img src="/assets/images/ai-icon.svg" alt="AI" /> AI Generate</button>
                    <button className="for_btn_icon primary-btn" data-bs-target="#createScenario" data-bs-toggle="modal">Create Scenario</button>
                  </div>
                </div>
              </div>
              <div className="mt-3">
                <div className="header_search input_field">
                  <input type="search" className="form-control" placeholder="Search scenarios..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
                  <span className="search_icon"><i className="hgi hgi-stroke hgi-search-01" /></span>
                </div>
              </div>
              <div className="modal-body px-0 pt-0 mt-2">
                <div className="modal_content_wrapper for_stick_padding">
                  <div className="mt-4">
                    <h2 className="fs-6 heading-clr fw-semibold mb-12">
                      {activeScenarioTab === 'my' ? 'My Scenarios' : 'Official Scenarios'}
                    </h2>
                    {scenariosLoading ? (
                      <div className="text-center py-5">
                        <PulseLoader size={10} color="#FF7427" />
                      </div>
                    ) : scenariosError ? (
                      <div className="text-center py-5 text-danger">
                        Failed to load scenarios. Please try again.
                      </div>
                    ) : (
                      <div className="scenarios_card_wrapper">
                        <div className="row row-cols-1 row-cols-sm-2 row-cols-xl-3 g-3 g-sm-3 g-md-4">
                          {(activeScenarioTab === 'my' ? paginatedMyScenarios : paginatedOfficialScenarios).map((scenario: any) => (
                            <div className="col" key={scenario.id}>
                              <button
                                className="gen_patient_card scenarios_card common-outer-card d-block p-3 m-0 text-start w-100"
                                onClick={() => router.push(`/dashboard/tutor-ai/scenario-summary/${scenario.id}`)}
                              >
                                <div className="gen_patient_header hstack align-items-start gap-2 mb-12">
                                  <div className="gen_patient_info scenarios_card_info">
                                    <span className="crd_icon primary-lgt-bg">
                                      <i className="hgi hgi-stroke hgi-plus-sign text-primary fs-4" />
                                    </span>
                                    <h3 className="fs-6 fw-medium heading-clr mb-0">{scenario.name}</h3>
                                  </div>
                                </div>
                                <p className="fs-14 text-clr mb-0">
                                  {scenario.description.length > 100
                                    ? `${scenario.description.substring(0, 100)}...`
                                    : scenario.description}
                                </p>
                                <div className="hstack justify-content-between flex-wrap gap-14 mt-3">
                                  <div className="patient_health_symptom hstack flex-wrap gap-2">
                                    <span className="fs-14 custom_badge light_orange">
                                      {scenario.character_count} {scenario.character_count === 1 ? 'Character' : 'Characters'}
                                    </span>
                                    <span className="fs-14 custom_badge light_navy">
                                      {scenario.tool_count} {scenario.tool_count === 1 ? 'Tool' : 'Tools'}
                                    </span>
                                  </div>
                                  {/* <div className="hstack justify-content-between flex-wrap gap-2">
                                    <span className="fs-14 text-clr mb-0 hstack gap-1">
                                      <i className="hgi hgi-stroke hgi-favourite text-clr fs-6" />
                                      {scenario.like_count || 0}
                                    </span>
                                  </div> */}
                                </div>
                                <div className="mt-2">
                                  <small className="text-muted fs-12">
                                    Updated: {scenario.updated_at}
                                  </small>
                                </div>
                              </button>
                            </div>
                          ))}
                          {(activeScenarioTab === 'my' ? paginatedMyScenarios : paginatedOfficialScenarios).length === 0 && (
                            <div className="col-12 col-sm-12 col-md-12 col-lg-12 col-xl-12 d-flex justify-content-center text-center py-5">
                              <p className="text-clr">No scenarios found</p>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
              <div className="modal_position_footer modal-footer justify-content-center gap-2 border-0">
                <div className="table-pagination">
                  <ul className="pagination justify-content-center mb-0 gap-2">
                    <li className={`page-item prev-page ${(activeScenarioTab === 'my' ? myScenarioPage === 1 : scenarioPage === 1) ? 'disabled' : ''}`}>
                      <button
                        className="page-link"
                        onClick={() => {
                          if (activeScenarioTab === 'my') {
                            if (myScenarioPage > 1) {
                              setMyScenarioPage(myScenarioPage - 1);
                              fetchMyScenarios(myScenarioPage - 1);
                            }
                          } else {
                            if (scenarioPage > 1) {
                              setScenarioPage(scenarioPage - 1);
                              fetchScenarios(true, scenarioPage - 1);
                            }
                          }
                        }}
                      >
                        Previous
                      </button>
                    </li>
                    {Array.from({ length: activeScenarioTab === 'my' ? totalMyPages : totalOfficialPages }, (_, i) => i + 1).map(pageNum => (
                      <li key={pageNum} className={`page-item ${(activeScenarioTab === 'my' ? myScenarioPage : scenarioPage) === pageNum ? 'active' : ''}`}>
                        <button
                          className="page-link"
                          onClick={() => {
                            if (activeScenarioTab === 'my') {
                              setMyScenarioPage(pageNum);
                              fetchMyScenarios(pageNum);
                            } else {
                              setScenarioPage(pageNum);
                              fetchScenarios(true, pageNum);
                            }
                          }}
                        >
                          {pageNum}
                        </button>
                      </li>
                    ))}
                    <li className={`page-item next-page ${(activeScenarioTab === 'my' ? myScenarioPage === totalMyPages : scenarioPage === totalOfficialPages) ? 'disabled' : ''}`}>
                      <button
                        className="page-link"
                        onClick={() => {
                          if (activeScenarioTab === 'my') {
                            if (myScenarioPage < totalMyPages) {
                              setMyScenarioPage(myScenarioPage + 1);
                              fetchMyScenarios(myScenarioPage + 1);
                            }
                          } else {
                            if (scenarioPage < totalOfficialPages) {
                              setScenarioPage(scenarioPage + 1);
                              fetchScenarios(true, scenarioPage + 1);
                            }
                          }
                        }}
                      >
                        Next
                      </button>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* My Scenario Modal - Keep for backward compatibility but can be removed */}
        <div className="modal fade" id="myScenarios" tabIndex={-1} aria-labelledby="myScenariosLabel" aria-hidden="true" data-bs-backdrop="static">
          <div className="modal-dialog modal-dialog-centered modal-1418">
            <div className="modal-content secondary-bg p-4">
              <button type="button" className="close_modal" data-bs-dismiss="modal" aria-label="Close"><i className="hgi hgi-stroke hgi-cancel-01" /></button>
              <div className="modal-header p-0 border-0">
                <div className="hstack justify-content-between w-100">
                  <div>
                    <h2 className="modal-title fs-5 fw-semibold heading-clr" id="myScenariosLabel">My Scenario</h2>
                    <p className="fs-6 text-clr mb-0">Manage your personal scenario collection</p>
                  </div>
                  <div className="hstack flex-wrap gap-14 pe-4">
                    <button className="for_btn_icon bg_primary_outline_btn" data-bs-target="#scenarioLibrary" data-bs-toggle="modal">Back to Library</button>
                    <button className="for_btn_icon primary-btn" data-bs-target="#createScenario" data-bs-toggle="modal">Create Scenario</button>
                  </div>
                </div>
              </div>
              <div className="modal-body px-0 pt-0 mt-2">
                <div className="modal_content_wrapper for_stick_padding">
                  <div className="mt-4">
                    <div className="scenarios_card_wrapper">
                      <div className="row row-cols-1 row-cols-sm-2 row-cols-xl-3 g-3 g-sm-3 g-md-4">
                        {paginatedMyScenarios.map((scenario: any) => (
                          <div className="col" key={scenario.id}>
                            <button
                              className="gen_patient_card scenarios_card common-outer-card d-block p-3 m-0 text-start w-100"
                              onClick={() => router.push(`/dashboard/tutor-ai/scenario-summary/${scenario.id}`)}
                            >
                              <div className="gen_patient_header hstack align-items-start gap-2 mb-12">
                                <div className="gen_patient_info scenarios_card_info">
                                  <span className="crd_icon primary-lgt-bg">
                                    <i className="hgi hgi-stroke hgi-plus-sign text-primary fs-4" />
                                  </span>
                                  <h3 className="fs-6 fw-medium heading-clr mb-0">{scenario.name}</h3>
                                </div>
                              </div>
                              <p className="fs-14 text-clr mb-0">
                                {scenario.description.length > 100
                                  ? `${scenario.description.substring(0, 100)}...`
                                  : scenario.description}
                              </p>
                              <div className="hstack justify-content-between flex-wrap gap-14 mt-3">
                                <div className="patient_health_symptom hstack flex-wrap gap-2">
                                  <span className="fs-14 custom_badge light_orange">
                                    {scenario.character_count} {scenario.character_count === 1 ? 'Character' : 'Characters'}
                                  </span>
                                  <span className="fs-14 custom_badge light_navy">
                                    {scenario.tool_count} {scenario.tool_count === 1 ? 'Tool' : 'Tools'}
                                  </span>
                                </div>
                                {/* <div className="hstack justify-content-between flex-wrap gap-2">
                                  <span className="fs-14 text-clr mb-0 hstack gap-1">
                                    <i className="hgi hgi-stroke hgi-favourite text-clr fs-6" />
                                    {scenario.like_count || 0}
                                  </span>
                                </div> */}
                              </div>
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="modal_position_footer modal-footer justify-content-center gap-2 border-0">
                <div className="table-pagination">
                  <ul className="pagination justify-content-center mb-0 gap-2">
                    <li className={`page-item prev-page ${myScenarioPage === 1 ? 'disabled' : ''}`}>
                      <button
                        className="page-link"
                        onClick={() => {
                          if (myScenarioPage > 1) {
                            setMyScenarioPage(myScenarioPage - 1);
                            fetchMyScenarios(myScenarioPage - 1);
                          }
                        }}
                      >
                        Previous
                      </button>
                    </li>
                    {Array.from({ length: totalMyPages }, (_, i) => i + 1).map(pageNum => (
                      <li key={pageNum} className={`page-item ${myScenarioPage === pageNum ? 'active' : ''}`}>
                        <button
                          className="page-link"
                          onClick={() => {
                            setMyScenarioPage(pageNum);
                            fetchMyScenarios(pageNum);
                          }}
                        >
                          {pageNum}
                        </button>
                      </li>
                    ))}
                    <li className={`page-item next-page ${myScenarioPage === totalMyPages ? 'disabled' : ''}`}>
                      <button
                        className="page-link"
                        onClick={() => {
                          if (myScenarioPage < totalMyPages) {
                            setMyScenarioPage(myScenarioPage + 1);
                            fetchMyScenarios(myScenarioPage + 1);
                          }
                        }}
                      >
                        Next
                      </button>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Generate AI Scenario Modal */}
        <div className="modal fade" id="aiGenerate" tabIndex={-1} aria-labelledby="aiGenerateLabel" aria-hidden="true" data-bs-backdrop="static">
          <div className="modal-dialog modal-dialog-centered modal-1418">
            <div className="modal-content secondary-bg p-4">
              <button type="button" className="close_modal" onClick={resetAiModal} data-bs-dismiss="modal" aria-label="Close"><i className="hgi hgi-stroke hgi-cancel-01" /></button>
              <div className="modal-header p-0 border-0">
                <div className="hstack justify-content-between w-100">
                  <div>
                    <h2 className="modal-title fs-5 fw-semibold heading-clr" id="aiGenerateLabel">Generate AI Scenario</h2>
                  </div>
                </div>
              </div>
              <div className="modal-body px-0 pt-0 mt-0">
                <div className="modal_content_wrapper for_stick_padding">
                  <div className="modal_flex_divider_wrapper hstack flex-wrap mt-4">
                    <div className="modal_flex_fields_blk">
                      <div className="mb-3">
                        <div className="hstack justify-content-between gap-2">
                          <h3 className="fs-5 heading-clr fw-semibold mb-0">Basic Information</h3>
                        </div>
                      </div>
                      <div className="form_field">
                        <label htmlFor="name">Scenario Topic</label>
                        <div className="input_field">
                          <input type="text" className="form-control" name="Scenario Topic" placeholder="Enter your scenario topic" value={aiScenarioData.topic}
                            onChange={(e) => handleAiChange("topic", e.target.value)} />
                        </div>
                        <span className={`error ${aiValidationErrors.topic ? "d-block" : "d-none"}`}>
                          {aiValidationErrors.topic}
                        </span>
                      </div>
                      <div className="form_field hstack gap-3">
                        <div className="flex-grow-1">
                          <label htmlFor="name">Difficulty Level</label>
                          <div className="input_field">
                            <select className="form-select" value={aiScenarioData.difficulty}
                              onChange={(e) => handleAiChange("difficulty", e.target.value)}>
                              <option value="Select">Select</option>
                              <option value="beginner">Beginners</option>
                              <option value="intermediate">Intermediate</option>
                              <option value="advanced">Advanced</option>
                              <option value="expert">Expert</option>
                            </select>
                          </div>
                          <span className={`error ${aiValidationErrors.difficulty ? "d-block" : "d-none"}`}>
                            {aiValidationErrors.difficulty}
                          </span>
                        </div>
                        <div className="flex-grow-1">
                          <label htmlFor="name">Scenario Type</label>
                          <div className="input_field">
                            <select className="form-select" value={aiScenarioData.scenarioType}
                              onChange={(e) => handleAiChange("scenarioType", e.target.value)}>
                              <option value="Select">Select</option>
                              <option value="problem_solving">Problem Solving</option>
                              <option value="case_study">Case Study</option>
                              <option value="role_play">Role Play</option>
                              <option value="simulation">Simulation</option>
                              <option value="analysis">Analysis</option>
                            </select>
                          </div>
                          <span className={`error ${aiValidationErrors.scenarioType ? "d-block" : "d-none"}`}>
                            {aiValidationErrors.scenarioType}
                          </span>
                        </div>
                      </div>
                      <div className="form_field">
                        <label htmlFor="Learning">Learning Objectives</label>
                        <div className="input_field">
                          <textarea className="form-control" rows={4} placeholder="Write your learning objectives" value={aiScenarioData.learningObjectives}
                            onChange={(e) => handleAiChange("learningObjectives", e.target.value)} />
                        </div>
                        <span className={`error ${aiValidationErrors.learningObjectives ? "d-block" : "d-none"}`}>
                          {aiValidationErrors.learningObjectives}
                        </span>
                      </div>
                      <div className="form_field">
                        <label htmlFor="Additional">Additional Instructions(optional)</label>
                        <div className="input_field">
                          <textarea className="form-control" rows={4} placeholder="Any specific requirements or context for the scenario..." value={aiScenarioData.additionalInstructions}
                            onChange={(e) => handleAiChange("additionalInstructions", e.target.value)} />
                        </div>
                      </div>
                    </div>
                    <div className="vr" />
                    <div className="modal_flex_fields_blk">
                      <div className="mb-3">
                        <div className="hstack justify-content-between gap-2">
                          <h3 className="fs-5 heading-clr fw-semibold mb-0">Evaluation Settings</h3>
                        </div>
                      </div>
                      <div className="mb-12">
                        <h4 className="fs-6 heading-clr fw-medium">Custom Grading Rubric <span className="text-clr">(optional)</span></h4>
                      </div>
                      {aiScenarioData.rubric.map((item, index) => (
                        <div className="common-inner-card position-relative p-3" key={index}>

                          <button
                            className="remove_card_btn"
                            onClick={() => removeAiRubric(index)}
                          >
                            <i className="hgi hgi-stroke hgi-delete-03" />
                          </button>

                          {/* Criterion Name */}
                          <div className="form_field">
                            <label>Criterion Name</label>
                            <div className="input_field">
                              <input
                                type="text"
                                className="form-control"
                                value={item.criterionName}
                                onChange={(e) =>
                                  updateAiRubric(index, "criterionName", e.target.value)
                                }
                              />
                            </div>
                            <span className={`error ${aiValidationErrors.rubric?.[index]?.criterionName ? "d-block" : "d-none"}`}>
                              {aiValidationErrors.rubric?.[index]?.criterionName}
                            </span>
                          </div>

                          {/* Description */}
                          <div className="form_field">
                            <label>Describe</label>
                            <div className="input_field">
                              <textarea
                                className="form-control"
                                rows={4}
                                value={item.description}
                                onChange={(e) =>
                                  updateAiRubric(index, "description", e.target.value)
                                }
                              />
                            </div>
                            <span className={`error ${aiValidationErrors.rubric?.[index]?.description ? "d-block" : "d-none"}`}>
                              {aiValidationErrors.rubric?.[index]?.description}
                            </span>
                          </div>

                          {/* Weight */}
                          <div className="form_field">
                            <label>Weight</label>
                            <div className="input_field">
                              <input
                                type="text"
                                className="form-control"
                                value={item.weight}
                                onChange={(e) => {
                                  const value = e.target.value;
                                  if (!/^\d*$/.test(value)) return;

                                  updateAiRubric(index, "weight", value);
                                }}
                              />
                            </div>
                            <span className={`error ${aiValidationErrors.rubric?.[index]?.weight ? "d-block" : "d-none"}`}>
                              {aiValidationErrors.rubric?.[index]?.weight}
                            </span>
                          </div>

                        </div>
                      ))}
                      <div className="main_action_blk hstack justify-content-start mt-4">
                        <button className="for_btn_icon primary-btn fw-medium" onClick={addAiRubric}><i className="hgi hgi-stroke hgi-plus-sign" /> Add Evaluation Criterion</button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="modal_position_footer modal-footer justify-content-center gap-2 border-0">
                <div className="w-100 hstack justify-content-end flex-wrap gap-14">
                  <button className="for_btn_icon bg_primary_outline_btn" data-bs-dismiss="modal" onClick={resetAiModal}>Cancel</button>
                  <button className="for_btn_icon primary-btn" onClick={handleGenerateScenario}>{aiScenarioLoading ? <PulseLoader color="#ffffff" size={15} /> : 'Generate Scenario'}</button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Create New Scenario Modal */}
        <div className="modal fade" id="createScenario" tabIndex={-1} aria-labelledby="createScenarioLabel" aria-hidden="true" data-bs-backdrop="static">
          <div className="modal-dialog modal-dialog-centered modal-1418">
            <div className="modal-content secondary-bg p-4">
              <button type="button" className="close_modal" data-bs-dismiss="modal" aria-label="Close"><i className="hgi hgi-stroke hgi-cancel-01" /></button>
              <div className="modal-header p-0 border-0">
                <div className="hstack justify-content-between w-100">
                  <div>
                    <h2 className="modal-title fs-5 fw-semibold heading-clr" id="createScenarioLabel">Create New Scenario</h2>
                  </div>
                  <div className="hstack flex-wrap gap-14 pe-4">
                    <button className="for_btn_icon bg_primary_outline_btn" data-bs-dismiss="modal">Cancel</button>
                    {/* <button className="for_btn_icon primary-btn">Create Scenario</button> */}
                    <button
                      className="for_btn_icon primary-btn"
                      onClick={handleCreateScenario}
                      disabled={createScenarioLoading}
                    >
                      {createScenarioLoading ? "Creating..." : "Create Scenario"}
                    </button>
                  </div>
                </div>
              </div>
              <div className="modal-body px-0 pt-0 mt-0">
                <div className="modal_content_wrapper">
                  <div className="outline_tab_card mt-3">
                    <nav>
                      <div className="nav nav-tabs border-0 gap-4" id="nav-tab" role="tablist">
                        <button className="nav-link text-clr fw-medium px-0 active" id="nav-1-tab" data-bs-toggle="tab" data-bs-target="#nav-1" type="button" role="tab" aria-controls="nav-1" aria-selected="true">Basic Settings</button>
                        <button className="nav-link text-clr fw-medium px-0" id="nav-2-tab" data-bs-toggle="tab" data-bs-target="#nav-2" type="button" role="tab" aria-controls="nav-2" aria-selected="false">Advanced Settings</button>
                      </div>
                    </nav>
                  </div>
                  <div className="tab_blk">
                    <div className="tab-content" id="nav-tabContent">
                      <div className="tab-pane fade show active" id="nav-1" role="tabpanel" aria-labelledby="nav-1-tab" tabIndex={0}>
                        <div className="modal_flex_divider_wrapper hstack flex-wrap mt-4">
                          <div className="modal_flex_fields_blk">
                            <div className="mb-3">
                              <div className="hstack justify-content-between gap-2">
                                <h3 className="fs-5 heading-clr fw-semibold mb-0">Basic Information</h3>
                              </div>
                            </div>
                            <div className="form_field">
                              <label htmlFor="Scenario">Scenario Name <span style={{ color: '#F44336' }}>*</span></label>
                              <div className="input_field">
                                <input type="text" className="form-control" name="Scenario Name" placeholder="e.g Patient consultation" value={scenarioData.scenarioName}
                                  onChange={(e) => {
                                    const value = e.target.value;
                                    if (value.length === 1 && value === " ") return;

                                    handleChange("scenarioName", value);

                                    if (validationErrors.scenarioName) {
                                      setValidationErrors((prev) => ({
                                        ...prev,
                                        scenarioName: undefined,
                                      }));
                                    }
                                  }} />
                              </div>
                              <span className={`error ${validationErrors.scenarioName ? "d-block" : "d-none"}`}>
                                {validationErrors.scenarioName}
                              </span>
                            </div>
                            <div className="form_field">
                              <label htmlFor="Description">Description <span style={{ color: '#F44336' }}>*</span></label>
                              <div className="input_field">
                                <textarea className="form-control" rows={4} placeholder="Describe what this scenario is about......." value={scenarioData.description}
                                  onChange={(e) => {
                                    const value = e.target.value;
                                    if (value.length === 1 && value === " ") return;

                                    handleChange("description", value);

                                    if (validationErrors.description) {
                                      setValidationErrors((prev) => ({
                                        ...prev,
                                        description: undefined,
                                      }));
                                    }
                                  }} />
                              </div>
                              <span className={`error ${validationErrors.description ? "d-block" : "d-none"}`}>
                                {validationErrors.description}
                              </span>
                            </div>
                            <div className="form_field">
                              <div className="flex-grow-1">
                                <label htmlFor="name">Greeting message <span style={{ color: '#F44336' }}>*</span></label>
                              </div>
                              <div className="input_field mt-3">
                                <textarea className="form-control" rows={4} placeholder="e.g., Hello, I'm your virtual assistant. How can I help you today?" value={scenarioData.greetingMessage}
                                  onChange={(e) => {
                                    const value = e.target.value;
                                    if (value.length === 1 && value === " ") return;

                                    handleChange("greetingMessage", value);

                                    if (validationErrors.greetingMessage) {
                                      setValidationErrors((prev) => ({
                                        ...prev,
                                        greetingMessage: undefined,
                                      }));
                                    }
                                  }} />
                              </div>
                              <span className={`error ${validationErrors.greetingMessage ? "d-block" : "d-none"}`}>
                                {validationErrors.greetingMessage}
                              </span>
                            </div>
                            <div className="hstack justify-content-between gap-2 mt-3">
                              <h3 className="fs-6 fw-semibold heading-clr mb-0">Public Scenario</h3>
                              <div className="common_toggle_box">
                                <input type="checkbox" className="d-none" id="repeatSession" checked={scenarioData.isPublic}
                                  onChange={(e) => handleChange("isPublic", e.target.checked)} />
                                <label htmlFor="repeatSession" />
                              </div>
                            </div>
                          </div>
                          <div className="vr" />
                          <div className="modal_flex_fields_blk">
                            <div className="mb-3">
                              <div className="hstack justify-content-between gap-2">
                                <h3 className="fs-5 heading-clr fw-semibold mb-0">Scenario Configuration</h3>
                              </div>
                            </div>
                            <div className="form_field">
                              <label htmlFor="ScenarioContext">Scenario Context <span style={{ color: '#F44336' }}>*</span></label>
                              <div className="input_field">
                                <textarea className="form-control" rows={4} placeholder="Set the scene and context for this scenario" value={scenarioData.scenarioContext}
                                  onChange={(e) => {
                                    const value = e.target.value;
                                    if (value.length === 1 && value === " ") return;

                                    handleChange("scenarioContext", value);

                                    if (validationErrors.scenarioContext) {
                                      setValidationErrors((prev) => ({
                                        ...prev,
                                        scenarioContext: undefined,
                                      }));
                                    }
                                  }} />
                              </div>
                              <span className={`error ${validationErrors.scenarioContext ? "d-block" : "d-none"}`}>
                                {validationErrors.scenarioContext}
                              </span>
                            </div>
                            <div className="form_field">
                              <div className="mb-12">
                                <h4 className="fs-6 heading-clr fw-medium hstack">Scenario Characters <span className="info_tool_icon"><img src="/assets/images/info.svg" alt="info" /></span></h4>
                              </div>
                              {scenarioData.characters.length === 0 ? (
                                <button
                                  className="for_btn_icon bg_primary_outline_btn w-100"
                                  onClick={addCharacter}
                                >
                                  <i className="hgi hgi-stroke hgi-plus-sign fs-5" />
                                  Add Character
                                </button>
                              ) : (
                                <>
                                  {scenarioData.characters?.length > 0 && scenarioData.characters.map((char: any, index) => (
                                    <div className="common-inner-card position-relative p-3 mb-3" key={index}>

                                      <button
                                        className="remove_card_btn"
                                        onClick={() => removeCharacter(index)}
                                      >
                                        <i className="hgi hgi-stroke hgi-delete-03" />
                                      </button>

                                      <div className="character_field_wrapper">

                                        <div className="character_img_blk">
                                          <input
                                            type="file"
                                            className="d-none"
                                            id={`characterImg-${index}`}
                                            onChange={(e) =>
                                              updateCharacter(index, "image", e.target.files?.[0])
                                            }
                                          />
                                          <label htmlFor={`characterImg-${index}`}>
                                            <img
                                              src={char.preview || "/assets/images/dashed-user-icon.png"}
                                              alt="Character"
                                            />
                                          </label>
                                        </div>

                                        <div className="character_field_blk">

                                          <div className="form_field">
                                            <label>Character Name</label>
                                            <div className="input_field">
                                              <input
                                                type="text"
                                                className="form-control"
                                                value={char.name}
                                                onChange={(e) =>
                                                  updateCharacter(index, "name", e.target.value)
                                                }
                                              />
                                            </div>
                                            <span className={`error ${validationErrors.characters?.[index]?.name ? "d-block" : "d-none"}`}>
                                              {validationErrors.characters?.[index]?.name}
                                            </span>
                                          </div>

                                          <div className="form_field">
                                            <label>Character Role</label>
                                            <div className="input_field">
                                              <input
                                                type="text"
                                                className="form-control"
                                                value={char.role}
                                                onChange={(e) =>
                                                  updateCharacter(index, "role", e.target.value)
                                                }
                                              />
                                            </div>
                                            <span className={`error ${validationErrors.characters?.[index]?.role ? "d-block" : "d-none"}`}>
                                              {validationErrors.characters?.[index]?.role}
                                            </span>
                                          </div>

                                          <div className="form_field">
                                            <label>Description</label>
                                            <div className="input_field">
                                              <textarea
                                                className="form-control"
                                                rows={4}
                                                value={char.description}
                                                onChange={(e) =>
                                                  updateCharacter(index, "description", e.target.value)
                                                }
                                              />
                                            </div>
                                            <span className={`error ${validationErrors.characters?.[index]?.description ? "d-block" : "d-none"}`}>
                                              {validationErrors.characters?.[index]?.description}
                                            </span>

                                          </div>

                                        </div>
                                      </div>
                                    </div>

                                  ))}

                                  <button className="for_btn_icon bg_primary_outline_btn w-100" onClick={addCharacter}><i className="hgi hgi-stroke hgi-plus-sign fs-5" /> Add Character</button>
                                </>)}</div>

                            <div className="form_field">
                              <div className="mb-12">
                                <h4 className="fs-6 heading-clr fw-medium hstack">Scenario Tools <span className="info_tool_icon"><img src="/assets/images/info.svg" alt="info" /></span></h4>
                              </div>

                              {scenarioData.tools.length === 0 ? (
                                <button className="for_btn_icon bg_primary_outline_btn w-100" onClick={addTool}><i className="hgi hgi-stroke hgi-plus-sign fs-5" /> Add Tool</button>
                              ) : (
                                <>
                                  {scenarioData.tools?.length > 0 && scenarioData.tools.map((tool: any, index) => (
                                    <div className="common-inner-card position-relative p-3 mb-3" key={index}>

                                      <button
                                        className="remove_card_btn"
                                        onClick={() => removeTool(index)}
                                      >
                                        <i className="hgi hgi-stroke hgi-delete-03" />
                                      </button>

                                      <div className="character_field_wrapper">

                                        <div className="character_img_blk">
                                          <input
                                            type="file"
                                            className="d-none"
                                            id={`toolImg-${index}`}
                                            onChange={(e) =>
                                              updateTool(index, "image", e.target.files?.[0])
                                            }
                                          />
                                          <label htmlFor={`toolImg-${index}`}>
                                            <img
                                              src={tool.preview || "/assets/images/dashed-user-icon.png"}
                                              alt="Tool"
                                            />
                                          </label>
                                        </div>

                                        <div className="character_field_blk">

                                          <div className="form_field">
                                            <label>Tool Name</label>
                                            <div className="input_field">
                                              <input
                                                type="text"
                                                className="form-control"
                                                value={tool.name}
                                                onChange={(e) =>
                                                  updateTool(index, "name", e.target.value)
                                                }
                                              />
                                            </div>
                                            <span className={`error ${validationErrors.tools?.[index]?.name ? "d-block" : "d-none"}`}>
                                              {validationErrors.tools?.[index]?.name}
                                            </span>
                                          </div>

                                          <div className="form_field">
                                            <label>Tool Type</label>
                                            <div className="input_field">
                                              <input
                                                type="text"
                                                className="form-control"
                                                value={tool.type}
                                                onChange={(e) =>
                                                  updateTool(index, "type", e.target.value)
                                                }
                                              />
                                            </div>
                                          </div>

                                          <div className="form_field">
                                            <label>Description</label>
                                            <div className="input_field">
                                              <textarea
                                                className="form-control"
                                                rows={4}
                                                value={tool.description}
                                                onChange={(e) =>
                                                  updateTool(index, "description", e.target.value)
                                                }
                                              />
                                            </div>
                                            <span className={`error ${validationErrors.tools?.[index]?.description ? "d-block" : "d-none"}`}>
                                              {validationErrors.tools?.[index]?.description}
                                            </span>
                                          </div>

                                          <div className="form_field">
                                            <label>Data Format</label>
                                            <div className="input_field">
                                              <input
                                                type="text"
                                                className="form-control"
                                                value={tool.dataFormat}
                                                onChange={(e) =>
                                                  updateTool(index, "dataFormat", e.target.value)
                                                }
                                              />
                                            </div>
                                          </div>

                                        </div>
                                      </div>
                                    </div>
                                  ))}

                                  <button className="for_btn_icon bg_primary_outline_btn w-100" onClick={addTool}><i className="hgi hgi-stroke hgi-plus-sign fs-5" /> Add Tool</button>
                                </>)}</div>
                            <div className="form_field">
                              <label htmlFor="Scenario Goal" className="hstack">Scenario Goal/ Objective <span style={{ color: '#F44336' }}>*</span><span className="info_tool_icon"><img src="/assets/images/info.svg" alt="info" /></span></label>
                              <div className="input_field">
                                <textarea className="form-control" value={scenarioData.scenarioGoal}
                                  onChange={(e) => {
                                    const value = e.target.value;
                                    if (value.length === 1 && value === " ") return;

                                    handleChange("scenarioGoal", value);

                                    if (validationErrors.scenarioGoal) {
                                      setValidationErrors((prev) => ({
                                        ...prev,
                                        scenarioGoal: undefined,
                                      }));
                                    }
                                  }} rows={4} placeholder="e.g., Successfully negotiate a contract with a difficult client while maintaining professional relationships" />
                              </div>
                              <span className={`error ${validationErrors.scenarioGoal ? "d-block" : "d-none"}`}>
                                {validationErrors.scenarioGoal}
                              </span>
                            </div>
                            <div className="form_field">
                              <label htmlFor="Requirements" className="hstack">Requirements/Success Criteria <span style={{ color: '#F44336' }}>*</span><span className="info_tool_icon"><img src="/assets/images/info.svg" alt="info" /></span></label>
                              <div className="input_field">
                                <textarea className="form-control" value={scenarioData.requirements}
                                  onChange={(e) => {
                                    const value = e.target.value;
                                    if (value.length === 1 && value === " ") return;

                                    handleChange("requirements", value);

                                    if (validationErrors.requirements) {
                                      setValidationErrors((prev) => ({
                                        ...prev,
                                        requirements: undefined,
                                      }));
                                    }
                                  }} rows={4} placeholder="List specific requirements or success criteria that students must meet to successfully complete this scenario. Be clear and measurable (e.g., 'Student must correctly diagnose the patient', 'Student must follow proper safety protocols')" />
                              </div>
                              <span className={`error ${validationErrors.requirements ? "d-block" : "d-none"}`}>
                                {validationErrors.requirements}
                              </span>
                            </div>
                            <div className="hstack justify-content-between gap-2 mt-3">
                              <h3 className="fs-6 fw-semibold heading-clr mb-0">Require Final Answer Submission</h3>
                              <div className="common_toggle_box">
                                <input type="checkbox" className="d-none" id="requireSubmission" checked={scenarioData.requireFinalSubmission}
                                  onChange={(e) => handleChange("requireFinalSubmission", e.target.checked)} />
                                <label htmlFor="requireSubmission" />
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="tab-pane fade" id="nav-2" role="tabpanel" aria-labelledby="nav-2-tab" tabIndex={0}>
                        <div className="mt-4">
                          <div className="form_field">
                            <label htmlFor="Response">Response Format</label>
                            <div className="input_field">
                              <textarea className="form-control" rows={4} placeholder="Additional instructions for the AI..." value={scenarioData.responseFormat}
                                onChange={(e) => {
                                  const value = e.target.value;
                                  if (value.length === 1 && value === " ") return;

                                  handleChange("responseFormat", value);

                                }} />
                            </div>
                          </div>
                          <div className="mb-12">
                            <h4 className="fs-6 heading-clr fw-medium hstack">Custom Grading Rubric <span className="info_tool_icon"><img src="/assets/images/info.svg" alt="info" /></span></h4>
                          </div>

                          {scenarioData.rubric.length === 0 ? (
                            <button className="for_btn_icon bg_primary_outline_btn fw-medium" onClick={addRubric}><i className="hgi hgi-stroke hgi-plus-sign" /> Add Evaluation Criterion</button>
                          ) : (
                            <>
                              {scenarioData.rubric?.length > 0 && scenarioData.rubric.map((item: any, index) => (
                                <div className="common-inner-card position-relative p-3 mb-3" key={index}>

                                  <button
                                    className="remove_card_btn"
                                    onClick={() => removeRubric(index)}
                                  >
                                    <i className="hgi hgi-stroke hgi-delete-03" />
                                  </button>

                                  <div className="form_field">
                                    <label>Criterion Name</label>
                                    <div className="input_field">
                                      <input
                                        type="text"
                                        className="form-control"
                                        value={item.criterionName}
                                        onChange={(e) => {
                                          updateRubric(index, "criterionName", e.target.value);

                                          if (validationErrors.rubric?.[index]?.criterionName) {
                                            const updatedErrors = [...(validationErrors.rubric || [])];
                                            updatedErrors[index].criterionName = undefined;

                                            setValidationErrors(prev => ({
                                              ...prev,
                                              rubric: updatedErrors,
                                            }));
                                          }
                                        }}
                                      />
                                    </div>
                                    <span className={`error ${validationErrors.rubric?.[index]?.criterionName ? "d-block" : "d-none"}`}>
                                      {validationErrors.rubric?.[index]?.criterionName}
                                    </span>
                                  </div>

                                  <div className="form_field">
                                    <label>Description</label>
                                    <div className="input_field">
                                      <textarea
                                        className="form-control"
                                        rows={4}
                                        value={item.description}
                                        onChange={(e) => {
                                          updateRubric(index, "description", e.target.value);

                                          if (validationErrors.rubric?.[index]?.description) {
                                            const updatedErrors = [...(validationErrors.rubric || [])];
                                            updatedErrors[index].description = undefined;

                                            setValidationErrors(prev => ({
                                              ...prev,
                                              rubric: updatedErrors,
                                            }));
                                          }
                                        }}
                                      />
                                    </div>
                                    <span className={`error ${validationErrors.rubric?.[index]?.description ? "d-block" : "d-none"}`}>
                                      {validationErrors.rubric?.[index]?.description}
                                    </span>
                                  </div>

                                  <div className="form_field">
                                    <label>Weight</label>
                                    <div className="input_field">
                                      <input
                                        type="text"
                                        className="form-control"
                                        value={item.weight}
                                        onChange={(e) => {
                                          const value = e.target.value;

                                          if (!/^\d*$/.test(value)) return;

                                          updateRubric(index, "weight", value);

                                          if (validationErrors.rubric?.[index]?.weight) {
                                            const updatedErrors = [...(validationErrors.rubric || [])];
                                            updatedErrors[index].weight = undefined;

                                            setValidationErrors(prev => ({
                                              ...prev,
                                              rubric: updatedErrors,
                                            }));
                                          }
                                        }}
                                      />
                                    </div>
                                    <span className={`error ${validationErrors.rubric?.[index]?.weight ? "d-block" : "d-none"}`}>
                                      {validationErrors.rubric?.[index]?.weight}
                                    </span>
                                  </div>

                                </div>
                              ))}

                              <div className="main_action_blk hstack justify-content-start mt-4">
                                <button className="for_btn_icon bg_primary_outline_btn fw-medium" onClick={addRubric}><i className="hgi hgi-stroke hgi-plus-sign" /> Add Evaluation Criterion</button>
                              </div>
                            </>)}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

    </section >

  );
}