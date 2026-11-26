import React, {
  useEffect,
  useRef,
  useState,
} from "react";

import axios from "axios";

import {
  Sparkles,
  Loader2,
  ImageIcon,
  FileText,
  Upload,
  Check,
  CalendarDays,
  Instagram,
  Facebook,
  X,
  Wand2,
  ImagePlus,
  RefreshCw,
  Copy,
  Plus,
  Layers3,
  Save,
  Trash2,
  Settings2,
  CheckCircle2,
  Camera,
  Building2,
  Eye,
  EyeOff,
  Pencil,
  Download,
  Ban,
  Bot,
} from "lucide-react";

import { GrUpdate } from "react-icons/gr";

import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";

import { useNavigate } from "react-router-dom";

import toast from "react-hot-toast";

// ============================================================
// API
// ============================================================

const API_URL = "https://realtorparth.ca";

// ============================================================
// TYPES
// ============================================================

type Mode =
  | "topic"
  | "mls"
  | "ai-design";

type BrandingMode =
  | "none"
  | "default"
  | "custom"
  | "ai";

interface ResultData {
  topic: string;
  caption: string;
  imageURL: string;
  property?: any;
  prompt?: string;
  aspectRatio?: string;
  model?: string;
  sourcePropertyImage?: string;
  brandingMode?: BrandingMode;
  layerId?: string;
  showMLS?: boolean;
  layerName?: string;
  aiGeneratedLayer?: boolean;
}

interface DesignReferenceFile {
  file: File;
  preview: string;
}

interface LayerProfile {
  agentName?: string;
  agentPhone?: string;
  phone?: string;
  realtor?: string;
  agentRole?: string;
  realtorText?: string;
  brokerage?: string;
}

interface SocialDesignLayerElement {
  _id?: string;
  type: string;
  enabled?: boolean;
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  text?: string;
  textKey?: string;
  textTemplate?: string;
  fontSize?: number;
  fontWeight?: number | string;
  fontFamily?: string;
  color?: string;
  background?: string;
  opacity?: number;
  borderRadius?: number;
  borderWidth?: number;
  borderColor?: string;
  assetUrl?: string;
  assetKey?: string;
  fit?: string;
  objectPosition?: string;
  textAlign?: string;
  lineHeight?: number;
  letterSpacing?: number;
  rotation?: number;
  zIndex?: number;
  config?: Record<string, any>;
}

interface SocialDesignLayer {
  _id: string;
  name: string;
  description?: string;
  type?: string;
  isDefault?: boolean;
  showMLS?: boolean;
  elements?: SocialDesignLayerElement[];
  profile?: LayerProfile;
  createdAt?: string;
  updatedAt?: string;
}

interface DesignPreferences {
  defaultLayerId?: string | null;
  defaultShowMLS?: boolean;
}

interface CustomLayerForm {
  name: string;
  footerEnabled: boolean;
  footerBackground: string;
  showTopPropertyCard: boolean;
  showAgentPhoto: boolean;
  showBrokerageLogo: boolean;
  showPrice: boolean;
  showBeds: boolean;
  showBaths: boolean;
  showSqft: boolean;
  showPropertyType: boolean;
  showMLS: boolean;
  showAgentName: boolean;
  showPhone: boolean;
  showRealtorText: boolean;
  agentName: string;
  phone: string;
  realtorText: string;
}

// ============================================================
// DEFAULT FORM
// ============================================================

const DEFAULT_CUSTOM_LAYER_FORM: CustomLayerForm = {
  name: "",
  footerEnabled: true,
  footerBackground: "#4B2B2B",
  showTopPropertyCard: true,
  showAgentPhoto: true,
  showBrokerageLogo: true,
  showPrice: true,
  showBeds: true,
  showBaths: true,
  showSqft: true,
  showPropertyType: true,
  showMLS: false,
  showAgentName: true,
  showPhone: true,
  showRealtorText: true,
  agentName: "PARTH BRAHMBHATT",
  phone: "403-439-1555",
  realtorText: "REALTOR",
};

// ============================================================
// TOGGLE
// ============================================================

interface ToggleProps {
  checked: boolean;
  onChange: () => void;
  disabled?: boolean;
}

const Toggle: React.FC<ToggleProps> = ({
  checked,
  onChange,
  disabled = false,
}) => {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();

        if (!disabled) {
          onChange();
        }
      }}
      className={`relative flex-shrink-0 w-12 h-7 rounded-full transition-all ${
        disabled
          ? "opacity-50 cursor-not-allowed"
          : "cursor-pointer"
      }`}
      style={{
        backgroundColor: checked
          ? "#B8860B"
          : "#D1D5DB",
      }}
    >
      <span
        className="absolute top-1 left-1 w-5 h-5 rounded-full bg-white shadow-md transition-transform duration-200"
        style={{
          transform: checked
            ? "translateX(20px)"
            : "translateX(0)",
        }}
      />
    </button>
  );
};

// ============================================================
// COMPONENT
// ============================================================

const SocialPostCreator: React.FC = () => {
  const navigate = useNavigate();

  // ==========================================================
  // BASIC
  // ==========================================================

  const [topic, setTopic] = useState("");
  const [mls, setMls] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] =
    useState<ResultData | null>(null);

  const [selectedDate, setSelectedDate] =
    useState<Date | null>(new Date());

  const [platforms, setPlatforms] =
    useState<string[]>([]);

  const [scheduledCount, setScheduledCount] =
    useState(0);

  const [mode, setMode] = useState<Mode>("topic");
  const [images, setImages] = useState<string[]>([]);

  // ==========================================================
  // AI DESIGN
  // ==========================================================

  const [referenceImage, setReferenceImage] =
    useState<DesignReferenceFile | null>(null);

  const [designPrompt, setDesignPrompt] = useState("");
  const [analyzingDesign, setAnalyzingDesign] =
    useState(false);

  const [generatingDesign, setGeneratingDesign] =
    useState(false);

  const [isDraggingReference, setIsDraggingReference] =
    useState(false);

  const [designStep, setDesignStep] = useState(1);

  const referenceInputRef =
    useRef<HTMLInputElement | null>(null);

  // ==========================================================
  // DESIGN LAYERS
  // ==========================================================

  const [savedLayers, setSavedLayers] =
    useState<SocialDesignLayer[]>([]);

  const [layersLoading, setLayersLoading] =
    useState(false);

  const [brandingMode, setBrandingMode] =
    useState<BrandingMode>("ai");

  const [selectedLayerId, setSelectedLayerId] =
    useState("");

  const [showMLS, setShowMLS] = useState(false);

  const [savingLayerPreference, setSavingLayerPreference] =
    useState(false);

  // ==========================================================
  // CREATE / EDIT LAYER MODAL
  // ==========================================================

  const [showLayerModal, setShowLayerModal] =
    useState(false);

  const [editingLayerId, setEditingLayerId] =
    useState<string | null>(null);

  const [savingLayer, setSavingLayer] = useState(false);

  const [customLayerForm, setCustomLayerForm] =
    useState<CustomLayerForm>(
      DEFAULT_CUSTOM_LAYER_FORM
    );

  // ==========================================================
  // ASSETS
  // ==========================================================

  const [agentPhotoUrl, setAgentPhotoUrl] = useState("");
  const [brokerageLogoUrl, setBrokerageLogoUrl] =
    useState("");

  const [uploadingAgentPhoto, setUploadingAgentPhoto] =
    useState(false);

  const [
    uploadingBrokerageLogo,
    setUploadingBrokerageLogo,
  ] = useState(false);

  const agentPhotoInputRef =
    useRef<HTMLInputElement | null>(null);

  const brokerageLogoInputRef =
    useRef<HTMLInputElement | null>(null);

  // ==========================================================
  // LOAD DESIGN LAYERS
  // ==========================================================

  const loadDesignLayers = async (): Promise<void> => {
    try {
      setLayersLoading(true);

      const response = await axios.get(
        `${API_URL}/api/socialpost/design-layers`,
        { timeout: 30000 }
      );

      const layers =
        response.data?.layers ||
        response.data?.data ||
        [];

      if (Array.isArray(layers)) {
        setSavedLayers(layers);

        // FIX: clear a selected ID that no longer exists.
        setSelectedLayerId((currentId) => {
          if (
            currentId &&
            !layers.some(
              (layer: SocialDesignLayer) =>
                layer._id === currentId
            )
          ) {
            return "";
          }

          return currentId;
        });
      }
    } catch (err: any) {
      console.error("LOAD DESIGN LAYERS ERROR:", err);

      toast.error(
        err?.response?.data?.message ||
          "Failed to load design layers"
      );
    } finally {
      setLayersLoading(false);
    }
  };

  // ==========================================================
  // LOAD PREFERENCES
  // ==========================================================

  const loadDesignPreferences =
    async (): Promise<void> => {
      try {
        const response = await axios.get(
          `${API_URL}/api/socialpost/design-layers/preferences`,
          { timeout: 30000 }
        );

        const preferences: DesignPreferences =
          response.data?.preferences ||
          response.data?.data ||
          {};

        if (
          typeof preferences.defaultShowMLS ===
          "boolean"
        ) {
          setShowMLS(preferences.defaultShowMLS);
        }

        if (preferences.defaultLayerId) {
          setSelectedLayerId(preferences.defaultLayerId);
        }
      } catch (err) {
        console.error(
          "LOAD DESIGN PREFERENCES ERROR:",
          err
        );
      }
    };

  useEffect(() => {
    loadDesignLayers();
    loadDesignPreferences();
  }, []);

  // ==========================================================
  // SAVE DESIGN PREFERENCES
  // ==========================================================

  const saveDesignPreferences = async (
    nextLayerId: string | null,
    nextShowMLS: boolean
  ): Promise<void> => {
    try {
      setSavingLayerPreference(true);

      await axios.post(
        `${API_URL}/api/socialpost/design-layers/preferences`,
        {
          defaultLayerId: nextLayerId || null,
          defaultShowMLS: nextShowMLS,
        },
        { timeout: 30000 }
      );
    } catch (err) {
      console.error(
        "SAVE DESIGN PREFERENCES ERROR:",
        err
      );

      toast.error("Could not save design preference");
    } finally {
      setSavingLayerPreference(false);
    }
  };

  // ==========================================================
  // CHANGE BRANDING MODE
  // ==========================================================

  const changeBrandingMode = async (
    nextMode: BrandingMode
  ): Promise<void> => {
    // FIX: validate custom selection before changing mode.
    if (nextMode === "custom") {
      const validSelectedLayer = savedLayers.some(
        (layer) => layer._id === selectedLayerId
      );

      if (!validSelectedLayer) {
        const defaultLayer = savedLayers.find(
          (layer) => layer.isDefault
        );

        if (!defaultLayer) {
          toast.error(
            "Please create or select a custom layer"
          );
          return;
        }

        setSelectedLayerId(defaultLayer._id);

        await saveDesignPreferences(
          defaultLayer._id,
          showMLS
        );
      }
    }

    setBrandingMode(nextMode);

    if (nextMode !== "custom") {
      return;
    }

    const validLayer = savedLayers.find(
      (layer) => layer._id === selectedLayerId
    );

    if (validLayer) {
      await saveDesignPreferences(
        validLayer._id,
        showMLS
      );
    }
  };

  // ==========================================================
  // CHANGE CUSTOM LAYER
  // ==========================================================

  const changeSavedLayer = async (
    layerId: string
  ): Promise<void> => {
    const exists = savedLayers.some(
      (layer) => layer._id === layerId
    );

    if (!exists) {
      toast.error("Please select a valid custom layer");
      return;
    }

    setSelectedLayerId(layerId);
    setBrandingMode("custom");

    await saveDesignPreferences(layerId, showMLS);
  };

  // ==========================================================
  // MLS TOGGLE
  // ==========================================================

  const handleShowMLSChange = async (
    value: boolean
  ): Promise<void> => {
    setShowMLS(value);

    await saveDesignPreferences(
      brandingMode === "custom"
        ? selectedLayerId || null
        : null,
      value
    );
  };

    // ==========================================================
  // UPLOAD LAYER ASSET
  // ==========================================================

  const uploadLayerAsset = async (
    file: File,
    assetType: "agent" | "brokerage"
  ): Promise<void> => {
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image");
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      toast.error("Image must be 10MB or smaller");
      return;
    }

    try {
      if (assetType === "agent") {
        setUploadingAgentPhoto(true);
      } else {
        setUploadingBrokerageLogo(true);
      }

      const formData = new FormData();
      formData.append("images", file);

      const response = await axios.post(
        `${API_URL}/api/socialpost/upload-social-images`,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
          timeout: 120000,
        }
      );

      const urls =
        response.data?.imageURLs ||
        response.data?.urls ||
        [];

      const uploadedUrl = urls[0];

      if (!uploadedUrl) {
        throw new Error("No image URL returned by server");
      }

      if (assetType === "agent") {
        setAgentPhotoUrl(uploadedUrl);
      } else {
        setBrokerageLogoUrl(uploadedUrl);
      }

      toast.success(
        assetType === "agent"
          ? "Agent photo uploaded"
          : "Brokerage logo uploaded"
      );
    } catch (err: any) {
      console.error("UPLOAD LAYER ASSET ERROR:", err);

      toast.error(
        err?.response?.data?.message ||
          err?.message ||
          "Failed to upload image"
      );
    } finally {
      if (assetType === "agent") {
        setUploadingAgentPhoto(false);
      } else {
        setUploadingBrokerageLogo(false);
      }
    }
  };

  // ==========================================================
  // AGENT PHOTO UPLOAD
  // ==========================================================

  const handleAgentPhotoUpload = (
    e: React.ChangeEvent<HTMLInputElement>
  ): void => {
    const file = e.target.files?.[0];

    if (file) {
      void uploadLayerAsset(file, "agent");
    }

    e.target.value = "";
  };

  // ==========================================================
  // BROKERAGE LOGO UPLOAD
  // ==========================================================

  const handleBrokerageLogoUpload = (
    e: React.ChangeEvent<HTMLInputElement>
  ): void => {
    const file = e.target.files?.[0];

    if (file) {
      void uploadLayerAsset(file, "brokerage");
    }

    e.target.value = "";
  };

  // ==========================================================
  // BUILD CUSTOM LAYER ELEMENTS
  // ==========================================================

  const buildCustomLayerElements =
    (): SocialDesignLayerElement[] => {
      const elements: SocialDesignLayerElement[] = [];

      // ------------------------------------------------------
      // TOP PROPERTY CARD
      // ------------------------------------------------------

      if (customLayerForm.showTopPropertyCard) {
        elements.push({
          type: "rect",
          enabled: true,
          x: 285,
          y: 32,
          width: 647,
          height: 205,
          background: "rgba(20,20,20,0.72)",
          opacity: 1,
          borderRadius: 0,
          zIndex: 1,
        });

        elements.push({
          type: "rect",
          enabled: true,
          x: 285,
          y: 32,
          width: 647,
          height: 3,
          background: "#FFFFFF",
          opacity: 1,
          zIndex: 2,
        });

        elements.push({
          type: "text",
          enabled: true,
          x: 310,
          y: 48,
          width: 590,
          height: 42,
          textKey: "address",
          textTemplate: "{{address}}",
          fontSize: 28,
          fontWeight: 700,
          fontFamily: "Arial",
          color: "#FFFFFF",
          opacity: 1,
          textAlign: "left",
          zIndex: 10,
        });

        if (customLayerForm.showMLS) {
          elements.push({
            type: "text",
            enabled: true,
            x: 310,
            y: 88,
            width: 400,
            height: 28,
            textKey: "mls",
            textTemplate: "MLS® {{mls}}",
            fontSize: 18,
            fontWeight: 500,
            fontFamily: "Arial",
            color: "#FFFFFF",
            opacity: 0.9,
            textAlign: "left",
            zIndex: 11,
          });
        }

        elements.push({
          type: "text",
          enabled: true,
          x: 310,
          y: 145,
          width: 300,
          height: 32,
          textKey: "city",
          textTemplate: "{{city}}",
          fontSize: 20,
          fontWeight: 600,
          fontFamily: "Arial",
          color: "#FFFFFF",
          opacity: 0.95,
          textAlign: "left",
          zIndex: 12,
        });

        if (customLayerForm.showBeds) {
          elements.push({
            type: "text",
            enabled: true,
            x: 610,
            y: 145,
            width: 130,
            height: 32,
            textKey: "beds",
            textTemplate: "{{beds}} Beds",
            fontSize: 20,
            fontWeight: 600,
            fontFamily: "Arial",
            color: "#FFFFFF",
            opacity: 0.95,
            textAlign: "left",
            zIndex: 13,
          });
        }

        if (customLayerForm.showBaths) {
          elements.push({
            type: "text",
            enabled: true,
            x: 760,
            y: 145,
            width: 130,
            height: 32,
            textKey: "baths",
            textTemplate: "{{baths}} Baths",
            fontSize: 20,
            fontWeight: 600,
            fontFamily: "Arial",
            color: "#FFFFFF",
            opacity: 0.95,
            textAlign: "left",
            zIndex: 14,
          });
        }

        if (customLayerForm.showSqft) {
          elements.push({
            type: "text",
            enabled: true,
            x: 310,
            y: 185,
            width: 300,
            height: 30,
            textKey: "sqft",
            textTemplate: "{{sqft}} Sq Ft",
            fontSize: 19,
            fontWeight: 600,
            fontFamily: "Arial",
            color: "#FFFFFF",
            opacity: 0.9,
            textAlign: "left",
            zIndex: 15,
          });
        }

        if (customLayerForm.showPropertyType) {
          elements.push({
            type: "text",
            enabled: true,
            x: 610,
            y: 185,
            width: 280,
            height: 30,
            textKey: "propertyType",
            textTemplate: "{{propertyType}}",
            fontSize: 18,
            fontWeight: 500,
            fontFamily: "Arial",
            color: "#FFFFFF",
            opacity: 0.85,
            textAlign: "left",
            zIndex: 16,
          });
        }
      }

      // ------------------------------------------------------
      // FOOTER BACKGROUNDS
      // ------------------------------------------------------

      if (customLayerForm.footerEnabled) {
        elements.push({
          type: "rect",
          enabled: true,
          x: 0,
          y: 1160,
          width: 280,
          height: 190,
          background: "#FFFFFF",
          opacity: 1,
          zIndex: 30,
        });

        elements.push({
          type: "rect",
          enabled: true,
          x: 280,
          y: 1160,
          width: 800,
          height: 190,
          background:
            customLayerForm.footerBackground || "#4B2B2B",
          opacity: 1,
          zIndex: 31,
        });

        // ----------------------------------------------------
        // PRICE
        // ----------------------------------------------------

        if (customLayerForm.showPrice) {
          elements.push({
            type: "text",
            enabled: true,
            x: 25,
            y: 1180,
            width: 235,
            height: 40,
            textKey: "price",
            textTemplate: "{{price}}",
            fontSize: 30,
            fontWeight: 700,
            fontFamily: "Arial",
            color: "#111111",
            opacity: 1,
            textAlign: "left",
            zIndex: 32,
          });
        }

        // ----------------------------------------------------
        // AGENT NAME
        // ----------------------------------------------------

        if (customLayerForm.showAgentName) {
          elements.push({
            type: "text",
            enabled: true,
            x: 315,
            y: 1180,
            width: 470,
            height: 45,
            text: customLayerForm.agentName.trim(),
            textKey: "agentName",
            fontSize: 30,
            fontWeight: 700,
            fontFamily: "Arial",
            color: "#FFFFFF",
            opacity: 1,
            textAlign: "left",
            zIndex: 50,
          });
        }

        // ----------------------------------------------------
        // PHONE
        // ----------------------------------------------------

        if (customLayerForm.showPhone) {
          elements.push({
            type: "text",
            enabled: true,
            x: 315,
            y: 1230,
            width: 400,
            height: 35,
            text: customLayerForm.phone.trim(),
            textKey: "agentPhone",
            fontSize: 23,
            fontWeight: 500,
            fontFamily: "Arial",
            color: "#FFFFFF",
            opacity: 1,
            textAlign: "left",
            zIndex: 51,
          });
        }

        // ----------------------------------------------------
        // REALTOR TEXT
        // ----------------------------------------------------

        if (customLayerForm.showRealtorText) {
          elements.push({
            type: "text",
            enabled: true,
            x: 315,
            y: 1270,
            width: 400,
            height: 30,
            text: customLayerForm.realtorText.trim(),
            textKey: "realtorText",
            fontSize: 19,
            fontWeight: 500,
            fontFamily: "Arial",
            color: "#FFFFFF",
            opacity: 0.9,
            textAlign: "left",
            zIndex: 52,
          });
        }

        // ----------------------------------------------------
        // AGENT PHOTO
        // ----------------------------------------------------

        if (
          customLayerForm.showAgentPhoto &&
          agentPhotoUrl
        ) {
          elements.push({
            type: "agent",
            enabled: true,
            // Match getDefaultLayerElements() in social_post_api.js.
            // The backend now respects these saved coordinates.
            x: 690,
            y: 870,
            width: 390,
            height: 480,
            assetKey: "agent",
            assetUrl: agentPhotoUrl,
            fit: "contain",
            objectPosition: "center bottom",
            opacity: 1,
            zIndex: 60,
          });
        }

        // ----------------------------------------------------
        // BROKERAGE LOGO
        // ----------------------------------------------------

        if (
          customLayerForm.showBrokerageLogo &&
          brokerageLogoUrl
        ) {
          elements.push({
            type: "image",
            enabled: true,
            // Match the backend's Default layer brokerage logo placement.
            x: 12,
            y: 1168,
            width: 255,
            height: 175,
            assetKey: "brokerage",
            assetUrl: brokerageLogoUrl,
            fit: "contain",
            objectPosition: "center",
            opacity: 1,
            zIndex: 61,
          });
        }
      }

      return elements;
    };

  // ==========================================================
  // PART 2 ENDS HERE
  // ==========================================================

  
  // ==========================================================
  // APPLY PROFILE TO ELEMENTS
  // ==========================================================

  const applyProfileToElements = (
    elements: SocialDesignLayerElement[]
  ): SocialDesignLayerElement[] => {
    return elements.map((element) => {
      const next = { ...element };

      const key = String(next.textKey || "")
        .trim()
        .toLowerCase();

      if (key === "agentname" || key === "name") {
        next.text = customLayerForm.agentName.trim();
      }

      if (key === "phone" || key === "agentphone") {
        next.text = customLayerForm.phone.trim();
      }

      if (
        key === "agentrole" ||
        key === "realtor" ||
        key === "realtortext"
      ) {
        next.text = customLayerForm.realtorText.trim();
      }

      return next;
    });
  };

  // ==========================================================
  // APPLY ASSET URLS
  // ==========================================================

  const applyAssetsToElements = (
    elements: SocialDesignLayerElement[]
  ): SocialDesignLayerElement[] => {
    return elements.map((element) => {
      const next = { ...element };

      const key = String(next.assetKey || "")
        .trim()
        .toLowerCase();

      // Agent photo
      if (
        key === "agent" ||
        key === "agentphoto" ||
        key === "agent12"
      ) {
        if (agentPhotoUrl) {
          next.assetKey = "agent12";
          next.assetUrl = agentPhotoUrl;
          next.fit = "contain";
          next.objectPosition = "center bottom";

          next.config = {
            ...(next.config || {}),
            transparent: true,
            preserveAspectRatio: true,
          };
        }
      }

      // Brokerage logo
      if (
        key === "brokerage" ||
        key === "diamondrealty" ||
        key === "diamondrealtylogo"
      ) {
        if (brokerageLogoUrl) {
          next.assetKey = "diamondRealtyLogo";
          next.assetUrl = brokerageLogoUrl;
          next.fit = "contain";
          next.objectPosition = "center";
        }
      }

      return next;
    });
  };

  // ==========================================================
  // OPEN CREATE MODAL
  // ==========================================================

  const openCreateLayerModal = () => {
    setEditingLayerId(null);

    setCustomLayerForm({
      ...DEFAULT_CUSTOM_LAYER_FORM,
    });

    setAgentPhotoUrl("");
    setBrokerageLogoUrl("");

    setShowLayerModal(true);
  };

  // ==========================================================
  // OPEN EDIT MODAL
  // ==========================================================

  const openEditLayerModal = (
    layer: SocialDesignLayer
  ) => {
    const profile = layer.profile || {};
    const elements = layer.elements || [];

    const findText = (
      keys: string[],
      fallback: string
    ): string => {
      const element = elements.find((item) =>
        keys.includes(
          String(item.textKey || "").toLowerCase()
        )
      );

      return element?.text || fallback;
    };

    const agentName =
      profile.agentName ||
      findText(
        ["agentname", "name"],
        "PARTH BRAHMBHATT"
      );

    const phone =
      profile.agentPhone ||
      profile.phone ||
      findText(
        ["phone", "agentphone"],
        "403-439-1555"
      );

    const realtorText =
      profile.agentRole ||
      profile.realtorText ||
      findText(
        ["agentrole", "realtor", "realtortext"],
        "REALTOR®"
      );

    // Read the current layer elements so that editing a saved
    // layer starts with its existing configuration.
    const findImage = (keys: string[]): string => {
      const image = elements.find((item) =>
        keys.includes(
          String(item.assetKey || "").toLowerCase()
        )
      );

      return image?.assetUrl || "";
    };

    const agentPhoto =
      findImage(["agent", "agentphoto", "agent12"]);

    const brokerageLogo =
      findImage([
        "brokerage",
        "diamondrealty",
        "diamondrealtylogo",
      ]);

    // Restore the layer's profile and asset information.
    setEditingLayerId(layer._id);

    const hasText = (keys: string[]) =>
      elements.some((item) =>
        keys.includes(String(item.textKey || "").toLowerCase()) &&
        item.enabled !== false
      );

    const hasAsset = (keys: string[]) =>
      elements.some((item) =>
        keys.includes(String(item.assetKey || "").toLowerCase()) &&
        item.enabled !== false
      );

    const topCardExists = elements.some((item) =>
      ["address", "city", "beds", "baths", "sqft", "propertytype"].includes(
        String(item.textKey || "").toLowerCase()
      ) && item.enabled !== false
    );

    const footerRect = elements.find((item) =>
      ["rect", "shape", "background"].includes(String(item.type || "").toLowerCase()) &&
      Number(item.y || 0) >= 1100 && Number(item.x || 0) >= 250
    );

    setCustomLayerForm({
      ...DEFAULT_CUSTOM_LAYER_FORM,
      name: layer.name || "",
      agentName,
      phone,
      realtorText,
      showTopPropertyCard: topCardExists,
      footerEnabled: elements.some((item) =>
        ["rect", "shape", "background"].includes(String(item.type || "").toLowerCase()) &&
        Number(item.y || 0) >= 1100
      ),
      footerBackground: footerRect?.background || DEFAULT_CUSTOM_LAYER_FORM.footerBackground,
      showAgentPhoto: hasAsset(["agent", "agentphoto", "agent12"]) || Boolean(agentPhoto),
      showBrokerageLogo: hasAsset(["brokerage", "diamondrealty", "diamondrealtylogo"]) || Boolean(brokerageLogo),
      showPrice: hasText(["price"]),
      showBeds: hasText(["beds"]),
      showBaths: hasText(["baths"]),
      showSqft: hasText(["sqft"]),
      showPropertyType: hasText(["propertytype"]),
      showMLS: Boolean(layer.showMLS) || hasText(["mls"]),
      showAgentName: hasText(["agentname", "name"]) || Boolean(agentName),
      showPhone: hasText(["phone", "agentphone"]) || Boolean(phone),
      showRealtorText: hasText(["agentrole", "realtor", "realtortext"]) || Boolean(realtorText),
    });

    setAgentPhotoUrl(agentPhoto);
    setBrokerageLogoUrl(brokerageLogo);

    setShowLayerModal(true);
  };

  
  // ==========================================================
  // SAVE LAYER
  // ==========================================================

  const saveLayer = async (): Promise<void> => {
    const name = customLayerForm.name.trim();

    if (!name) {
      toast.error("Please enter a layer name");
      return;
    }

    if (!customLayerForm.agentName.trim()) {
      toast.error("Please enter agent name");
      return;
    }

    if (!customLayerForm.phone.trim()) {
      toast.error("Please enter phone number");
      return;
    }

    if (!customLayerForm.realtorText.trim()) {
      toast.error("Please enter REALTOR text");
      return;
    }

    if (
      customLayerForm.showAgentPhoto &&
      !agentPhotoUrl &&
      !editingLayerId
    ) {
      toast.error(
        "Please upload an agent photo or turn Agent Photo off"
      );
      return;
    }

    if (
      customLayerForm.showBrokerageLogo &&
      !brokerageLogoUrl &&
      !editingLayerId
    ) {
      toast.error(
        "Please upload a brokerage logo or turn Brokerage Logo off"
      );
      return;
    }

    try {
      setSavingLayer(true);

      // Always rebuild from the current form.
      // This preserves the latest toggles, positions,
      // text, and selected assets when editing.
      let elements = buildCustomLayerElements();

      elements = applyProfileToElements(elements);
      elements = applyAssetsToElements(elements);

      const payload = {
        name,
        type: "custom",
        description: "RealtorParth custom social design layer",
        showMLS: customLayerForm.showMLS,

        profile: {
          agentName: customLayerForm.agentName.trim(),
          agentPhone: customLayerForm.phone.trim(),
          phone: customLayerForm.phone.trim(),
          agentRole: customLayerForm.realtorText.trim(),
          realtor: customLayerForm.realtorText.trim(),
          realtorText: customLayerForm.realtorText.trim(),
        },

        agentName: customLayerForm.agentName.trim(),
        agentPhone: customLayerForm.phone.trim(),
        phone: customLayerForm.phone.trim(),
        agentRole: customLayerForm.realtorText.trim(),
        realtor: customLayerForm.realtorText.trim(),
        realtorText: customLayerForm.realtorText.trim(),

        elements,
      };

      const response = editingLayerId
        ? await axios.put(
            `${API_URL}/api/socialpost/design-layers/${editingLayerId}`,
            payload,
            { timeout: 30000 }
          )
        : await axios.post(
            `${API_URL}/api/socialpost/design-layers`,
            payload,
            { timeout: 30000 }
          );

      const savedLayer =
        response.data?.layer ||
        response.data?.data;

      if (!savedLayer?._id) {
        throw new Error(
          "Server did not return the saved layer"
        );
      }

      setSavedLayers((previous) => {
        const alreadyExists = previous.some(
          (item) => item._id === savedLayer._id
        );

        if (alreadyExists) {
          return previous.map((item) =>
            item._id === savedLayer._id
              ? savedLayer
              : item
          );
        }

        return [...previous, savedLayer];
      });

      setSelectedLayerId(savedLayer._id);
      setBrandingMode("custom");

      setShowMLS(Boolean(savedLayer.showMLS));

      await saveDesignPreferences(
        savedLayer._id,
        Boolean(savedLayer.showMLS)
      );

      setShowLayerModal(false);

      toast.success(
        editingLayerId
          ? "Layer updated successfully"
          : "Layer created successfully"
      );
    } catch (err: any) {
      console.error("SAVE LAYER ERROR:", err);

      toast.error(
        err?.response?.data?.message ||
          err?.message ||
          "Failed to save layer"
      );
    } finally {
      setSavingLayer(false);
    }
  };

  // ==========================================================
  // DELETE LAYER
  // ==========================================================

  const deleteCustomLayer = async (
    layer: SocialDesignLayer
  ): Promise<void> => {
    if (layer.isDefault) {
      toast.error("The default layer cannot be deleted");
      return;
    }

    const confirmed = window.confirm(
      `Delete "${layer.name}"?`
    );

    if (!confirmed) {
      return;
    }

    try {
      await axios.delete(
        `${API_URL}/api/socialpost/design-layers/${layer._id}`,
        { timeout: 30000 }
      );

      setSavedLayers((previous) =>
        previous.filter(
          (item) => item._id !== layer._id
        )
      );

      if (selectedLayerId === layer._id) {
        setSelectedLayerId("");

        if (brandingMode === "custom") {
          setBrandingMode("ai");
        }

        await saveDesignPreferences(null, showMLS);
      }

      toast.success("Design layer deleted");
    } catch (err: any) {
      console.error("DELETE DESIGN LAYER ERROR:", err);

      toast.error(
        err?.response?.data?.message ||
          "Failed to delete layer"
      );
    }
  };

  // ==========================================================
  // PLATFORM SELECTION
  // ==========================================================

  const togglePlatform = (platform: string) => {
    setPlatforms((previous) =>
      previous.includes(platform)
        ? previous.filter((item) => item !== platform)
        : [...previous, platform]
    );
  };

  // ==========================================================
  // CLEAR REFERENCE IMAGE
  // ==========================================================

  const clearReferenceImage = () => {
    if (referenceImage?.preview) {
      URL.revokeObjectURL(referenceImage.preview);
    }

    setReferenceImage(null);
    setDesignPrompt("");
    setDesignStep(1);
  };

  // ==========================================================
  // PROCESS REFERENCE IMAGE
  // ==========================================================

  const processReferenceImage = (file: File) => {
    if (!file) {
      return;
    }

    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image");
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      toast.error(
        "Reference image must be 10MB or smaller"
      );
      return;
    }

    if (referenceImage?.preview) {
      URL.revokeObjectURL(referenceImage.preview);
    }

    const preview = URL.createObjectURL(file);

    setReferenceImage({
      file,
      preview,
    });

    setDesignPrompt("");
    setDesignStep(1);

    toast.success("Reference design added");
  };

  // ==========================================================
  // REFERENCE IMAGE UPLOAD
  // ==========================================================

  const handleReferenceUpload = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];

    if (file) {
      processReferenceImage(file);
    }

    // Allow selecting the same file again.
    e.target.value = "";
  };

  // ==========================================================
  // REFERENCE IMAGE DRAG & DROP
  // ==========================================================

  const handleReferenceDragEnter = (
    e: React.DragEvent<HTMLDivElement>
  ) => {
    e.preventDefault();
    e.stopPropagation();

    setIsDraggingReference(true);
  };

  const handleReferenceDragOver = (
    e: React.DragEvent<HTMLDivElement>
  ) => {
    e.preventDefault();
    e.stopPropagation();

    e.dataTransfer.dropEffect = "copy";

    setIsDraggingReference(true);
  };

  const handleReferenceDragLeave = (
    e: React.DragEvent<HTMLDivElement>
  ) => {
    e.preventDefault();
    e.stopPropagation();

    setIsDraggingReference(false);
  };

  const handleReferenceDrop = (
    e: React.DragEvent<HTMLDivElement>
  ) => {
    e.preventDefault();
    e.stopPropagation();

    setIsDraggingReference(false);

    const file = e.dataTransfer.files?.[0];

    if (file) {
      processReferenceImage(file);
    }
  };

  
  // ==========================================================
  // ANALYZE REFERENCE DESIGN
  // ==========================================================

  const analyzeDesign = async (): Promise<void> => {
    if (!referenceImage?.file) {
      toast.error("Please upload a reference image first");
      return;
    }

    try {
      setAnalyzingDesign(true);

      const formData = new FormData();
      formData.append("referenceImage", referenceImage.file);

      const response = await axios.post(
        `${API_URL}/api/socialpost/analyze-design`,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
          timeout: 120000,
        }
      );

      const data = response.data;

      if (!data?.success || !data?.prompt) {
        throw new Error(
          data?.message || "AI could not analyze the design"
        );
      }

      setDesignPrompt(data.prompt);
      setDesignStep(2);

      toast.success("Design analyzed successfully");
    } catch (err: any) {
      console.error("DESIGN ANALYSIS ERROR:", err);

      toast.error(
        err?.response?.data?.message ||
          err?.message ||
          "Failed to analyze design"
      );
    } finally {
      setAnalyzingDesign(false);
    }
  };

  // ==========================================================
  // GENERATE AI DESIGN
  // ==========================================================

  const generateAIDesign = async (): Promise<void> => {
    if (!referenceImage?.file) {
      toast.error("Please upload a reference image");
      return;
    }

    if (!designPrompt.trim()) {
      toast.error("Please generate or enter a design prompt");
      return;
    }

    // MLS is optional for AI reference designs.
    // An empty MLS should not block generation.
    if (brandingMode === "custom" && !selectedLayerId) {
      toast.error("Please select a custom layer");
      return;
    }

    try {
      setGeneratingDesign(true);
      setLoading(true);

      setResult(null);
      setImages([]);

      const selected = savedLayers.find(
        (layer) => layer._id === selectedLayerId
      );

      const formData = new FormData();

      // Reference image
      formData.append("referenceImage", referenceImage.file);

      // Optional MLS number
      formData.append(
        "mls",
        mls.trim().toUpperCase()
      );

      // AI design prompt
      formData.append("prompt", designPrompt.trim());

      // Selected branding mode
      formData.append("brandingMode", brandingMode);

      if (brandingMode === "custom" && selectedLayerId) {
        formData.append("layerId", selectedLayerId);
      }

      // These are the fields consumed by the current backend route.
      // MLS visibility is only enabled when an MLS number exists.
      formData.append(
        "showMLS",
        String(showMLS && Boolean(mls.trim()))
      );

      // The backend currently reads userPrompt as an optional design
      // instruction as well as prompt for the analyzed design description.
      formData.append("userPrompt", designPrompt.trim());

      // Generate design
      const response = await axios.post(
        `${API_URL}/api/socialpost/generate-design`,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
          timeout: 600000,
        }
      );

      const data = response.data;

      if (!data?.success || !data?.imageURL) {
        throw new Error(
          data?.message || "AI design generation failed"
        );
      }

      const generatedResult: ResultData = {
        topic:
          data.topic ||
          data.property?.address ||
          data.property?.propertyAddress ||
          (mls.trim()
            ? mls.trim().toUpperCase()
            : "AI Property Design"),

        caption: data.caption || "",
        imageURL: data.imageURL,
        property: data.property,
        prompt: data.prompt || designPrompt,
        aspectRatio: data.aspectRatio || "4:5",
        model: data.model,
        sourcePropertyImage: data.sourcePropertyImage,

        brandingMode,

        layerId:
          data.layer?.id ||
          data.layerId ||
          (brandingMode === "custom"
            ? selectedLayerId
            : undefined),

        layerName:
          data.layer?.name ||
          data.layerName ||
          (brandingMode === "custom"
            ? selected?.name
            : brandingMode === "default"
              ? "Default Layer"
              : brandingMode === "ai"
                ? "AI Generated Layer"
                : "No Layer"),

        aiGeneratedLayer: Boolean(
          data.aiGeneratedLayer || brandingMode === "ai"
        ),

        showMLS:
          data.layer?.showMLS ??
          (showMLS && Boolean(mls.trim())),
      };

      setResult(generatedResult);
      setImages([data.imageURL]);
      setDesignStep(3);

      toast.success(
        "AI property design generated successfully"
      );
    } catch (err: any) {
      console.error("AI DESIGN GENERATION ERROR:", err);

      const status = err?.response?.status;
      const message = status === 504
        ? "The server timed out while generating the design. Apply the Nginx timeout settings provided with this update, then try again."
        : err?.response?.data?.message || err?.message || "Failed to generate AI design";
      toast.error(message, { duration: 8000 });
    } finally {
      setGeneratingDesign(false);
      setLoading(false);
    }
  };

  // ==========================================================
  // GENERATE POST
  // ==========================================================

  const generatePost = async (): Promise<void> => {
    // AI reference design flow
    if (mode === "ai-design") {
      if (!referenceImage) {
        toast.error("Please upload a reference image first");
        return;
      }

      if (!designPrompt.trim()) {
        await analyzeDesign();
        return;
      }

      await generateAIDesign();
      return;
    }

    // Topic validation
    if (mode === "topic" && !topic.trim()) {
      toast.error("Please enter a topic");
      return;
    }

    // MLS validation for regular property posts
    if (mode === "mls" && !mls.trim()) {
      toast.error("Please enter an MLS® number");
      return;
    }

    try {
      setLoading(true);
      setResult(null);
      setImages([]);

      let response;

      if (mode === "topic") {
        response = await axios.post(
          `${API_URL}/api/socialpost/generate`,
          {
            topic: topic.trim(),
          },
          {
            timeout: 120000,
          }
        );
      } else {
        response = await axios.post(
          `${API_URL}/api/socialpost/generate-property`,
          {
            mls: mls.trim().toUpperCase(),
          },
          {
            timeout: 180000,
          }
        );
      }

      const data = response.data;

      if (!data?.success) {
        throw new Error(
          data?.message || "Generation failed"
        );
      }

      setResult({
        topic: data.topic || "",
        caption: data.caption || "",
        imageURL: data.imageURL || "",
        property: data.property,
        sourcePropertyImage: data.sourcePropertyImage,
      });

      if (data.imageURL) {
        setImages([data.imageURL]);
      }

      toast.success("Post generated successfully");
    } catch (err: any) {
      console.error("GENERATE POST ERROR:", err);

      toast.error(
        err?.response?.data?.message ||
          err?.message ||
          "Failed to generate post"
      );
    } finally {
      setLoading(false);
    }
  };

  
  // ==========================================================
  // COPY CAPTION
  // ==========================================================

  const copyCaption = (): void => {
    if (!result?.caption) {
      toast.error("No caption available to copy");
      return;
    }

    navigator.clipboard
      .writeText(result.caption)
      .then(() => toast.success("Caption copied"))
      .catch(() => toast.error("Unable to copy caption"));
  };

  // ==========================================================
  // DOWNLOAD GENERATED IMAGE
  // ==========================================================

  const downloadImage = async (
    imageUrl?: string
  ): Promise<void> => {
    const url = imageUrl || result?.imageURL || images[0];

    if (!url) {
      toast.error("No image available to download");
      return;
    }

    try {
      const response = await fetch(url);

      if (!response.ok) {
        throw new Error("Unable to download image");
      }

      const blob = await response.blob();
      const blobUrl = URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = blobUrl;
      link.download = `realtorparth-social-design-${Date.now()}.png`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      URL.revokeObjectURL(blobUrl);

      toast.success("Image downloaded");
    } catch (err) {
      console.error("DOWNLOAD IMAGE ERROR:", err);

      // Fallback for remote hosts that block browser fetch.
      try {
        const link = document.createElement("a");
        link.href = url;
        link.download = `realtorparth-social-design-${Date.now()}.png`;
        link.target = "_blank";
        link.rel = "noopener noreferrer";

        document.body.appendChild(link);
        link.click();
        link.remove();

        toast.success("Opening image for download");
      } catch {
        toast.error("Unable to download image");
      }
    }
  };

  // ==========================================================
  // UPLOAD CAROUSEL IMAGES
  // ==========================================================

  const handleImageUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ): Promise<void> => {
    try {
      const files = Array.from(e.target.files || []);

      if (!files.length) {
        return;
      }

      if (images.length + files.length > 10) {
        toast.error("Maximum 10 images allowed");
        return;
      }

      for (const file of files) {
        if (!file.type.startsWith("image/")) {
          toast.error(`${file.name} is not an image`);
          return;
        }

        if (file.size > 10 * 1024 * 1024) {
          toast.error(`${file.name} exceeds 10MB`);
          return;
        }
      }

      const formData = new FormData();

      files.forEach((file) => {
        formData.append("images", file);
      });

      setLoading(true);

      const response = await axios.post(
        `${API_URL}/api/socialpost/upload-social-images`,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
          timeout: 120000,
        }
      );

      const urls =
        response.data?.imageURLs ||
        response.data?.urls ||
        [];

      if (!urls.length) {
        throw new Error("No uploaded image URLs returned");
      }

      setImages((previous) => [...previous, ...urls]);

      toast.success(
        `${urls.length} image${urls.length === 1 ? "" : "s"} uploaded`
      );
    } catch (err: any) {
      console.error("UPLOAD IMAGES ERROR:", err);

      toast.error(
        err?.response?.data?.message ||
          err?.message ||
          "Failed to upload images"
      );
    } finally {
      setLoading(false);
      e.target.value = "";
    }
  };

  // ==========================================================
  // REMOVE IMAGE
  // ==========================================================

  const removeImage = (index: number): void => {
    setImages((previous) =>
      previous.filter((_, currentIndex) => currentIndex !== index)
    );
  };

  // ==========================================================
  // SCHEDULE POST
  // ==========================================================

  const uploadPost = async (): Promise<void> => {
    if (!result) {
      toast.error("Please generate a post first");
      return;
    }

    if (!selectedDate) {
      toast.error("Please select publish date and time");
      return;
    }

    if (!platforms.length) {
      toast.error("Please select at least one platform");
      return;
    }

    if (!images.length) {
      toast.error("Please add at least one image");
      return;
    }

    try {
      setLoading(true);

      const response = await axios.post(
        `${API_URL}/api/socialpost/schedule`,
        {
          topic: result.topic,
          caption: result.caption,
          images,
          platforms,
          publishDate: selectedDate,
          property: result.property,
          prompt: result.prompt || "",
          aspectRatio: result.aspectRatio || "",
          model: result.model || "",
          sourcePropertyImage: result.sourcePropertyImage || "",

          brandingMode: result.brandingMode || brandingMode,

          layerId:
            result.layerId ||
            (result.brandingMode === "custom"
              ? selectedLayerId
              : null),

          layerName: result.layerName || "",
          showMLS: result.showMLS ?? false,
          aiGeneratedLayer: Boolean(result.aiGeneratedLayer),
        },
        {
          timeout: 60000,
        }
      );

      if (!response.data?.success) {
        throw new Error(
          response.data?.message || "Failed to schedule post"
        );
      }

      setScheduledCount((previous) => previous + 1);

      setResult(null);
      setTopic("");
      setMls("");
      setMode("topic");
      setPlatforms([]);
      setImages([]);
      setSelectedDate(new Date());

      clearReferenceImage();

      toast.success("Post scheduled successfully");
    } catch (err: any) {
      console.error("SCHEDULE ERROR:", err);

      toast.error(
        err?.response?.data?.message ||
          err?.message ||
          "Failed to schedule post"
      );
    } finally {
      setLoading(false);
    }
  };

  // ==========================================================
  // CHANGE GENERATION MODE
  // ==========================================================

  const changeMode = (nextMode: Mode): void => {
    setMode(nextMode);

    if (nextMode !== "ai-design") {
      setDesignStep(1);
    }
  };

  // ==========================================================
  // AI DESIGN BUTTON LABEL
  // ==========================================================

  const getDesignStepLabel = (): string => {
    if (generatingDesign) {
      return "Generating Design...";
    }

    if (analyzingDesign) {
      return "Analyzing Reference...";
    }

    if (!referenceImage) {
      return "Upload Reference";
    }

    if (!designPrompt.trim()) {
      return "Analyze Design";
    }

    return "Generate Property Design";
  };

  // ==========================================================
  // SELECTED LAYER
  // ==========================================================

  const selectedLayer = savedLayers.find(
    (layer) => layer._id === selectedLayerId
  );

  // ==========================================================
  // BRANDING DESCRIPTION
  // ==========================================================

  const getBrandingDescription = (): string => {
    switch (brandingMode) {
      case "none":
        return "AI image only — no branding layer";

      case "default":
        return "RealtorParth default branding";

      case "custom":
        return selectedLayer
          ? `Using ${selectedLayer.name}`
          : "Select a saved layer";

      case "ai":
      default:
        return "AI will automatically create the best layer";
    }
  };

  
  // ==========================================================
  // RENDER
  // ==========================================================

  return (
    <div className="space-y-6">

      {/* HEADER */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-charcoal-dark">
            AI Social Post Creator
          </h1>

          <p className="text-gray-500 mt-1">
            Create professional real-estate social media content in a few clicks.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate("/admin/scheduledpost")}
            className="relative flex items-center justify-center gap-2 px-5 py-3 border border-gray-300 text-charcoal-dark rounded-xl hover:border-[#B8860B] hover:text-[#B8860B] transition-colors"
          >
            <CalendarDays className="w-5 h-5" />
            Scheduled Posts

            {scheduledCount > 0 && (
              <span className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-[#B8860B] text-white text-xs font-bold flex items-center justify-center shadow-lg">
                {scheduledCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={generatePost}
            disabled={loading || analyzingDesign || generatingDesign}
            className="flex items-center justify-center gap-2 px-5 py-3 bg-[#B8860B] text-white rounded-xl hover:bg-[#996515] transition-colors shadow-sm disabled:opacity-50"
          >
            {loading || analyzingDesign || generatingDesign ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                {mode === "ai-design"
                  ? getDesignStepLabel()
                  : "Generating..."}
              </>
            ) : (
              <>
                {mode === "ai-design" ? (
                  <Wand2 className="w-5 h-5" />
                ) : (
                  <Sparkles className="w-5 h-5" />
                )}

                {mode === "ai-design"
                  ? getDesignStepLabel()
                  : "Generate Post"}
              </>
            )}
          </button>
        </div>
      </div>

      {/* INPUT CARD */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6">

        {/* MODE SELECTOR */}
        <div className="flex flex-wrap items-center gap-2 mb-6">
          <button
            type="button"
            onClick={() => changeMode("topic")}
            className={`px-5 py-2.5 rounded-xl font-semibold transition-all ${
              mode === "topic"
                ? "bg-[#B8860B] text-white shadow"
                : "bg-gray-100 text-gray-700 hover:bg-gray-200"
            }`}
          >
            Topic
          </button>

          <button
            type="button"
            onClick={() => changeMode("mls")}
            className={`px-5 py-2.5 rounded-xl font-semibold transition-all ${
              mode === "mls"
                ? "bg-[#B8860B] text-white shadow"
                : "bg-gray-100 text-gray-700 hover:bg-gray-200"
            }`}
          >
            MLS® Number
          </button>

          <button
            type="button"
            onClick={() => changeMode("ai-design")}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold transition-all ${
              mode === "ai-design"
                ? "bg-[#B8860B] text-white shadow"
                : "bg-gray-100 text-gray-700 hover:bg-gray-200"
            }`}
          >
            <Wand2 className="w-4 h-4" />
            AI Design
          </button>
        </div>

        {/* TOPIC MODE */}
        {mode === "topic" && (
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-3">
              Post Topic
            </label>

            <textarea
              rows={4}
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="Example: Calgary luxury condos market update"
              className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:border-[#B8860B] focus:ring-2 focus:ring-[#B8860B]/20 outline-none resize-none"
            />
          </div>
        )}

        {/* MLS MODE */}
        {mode === "mls" && (
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-3">
              MLS® Number
            </label>

            <input
              type="text"
              value={mls}
              onChange={(e) => setMls(e.target.value.toUpperCase())}
              placeholder="Example: A2234567"
              className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:border-[#B8860B] focus:ring-2 focus:ring-[#B8860B]/20 outline-none"
            />

            <p className="mt-2 text-sm text-gray-500">
              Enter the MLS® number to generate the property creative.
            </p>
          </div>
        )}

        {/* AI DESIGN MODE */}
        {mode === "ai-design" && (
          <div className="space-y-6">

            {/* STEP INDICATOR */}
            <div className="flex items-center gap-3">
              {[
                { number: 1, title: "Reference" },
                { number: 2, title: "Design" },
                { number: 3, title: "Generate" },
              ].map((step, index) => {
                const active = designStep >= step.number;

                return (
                  <React.Fragment key={step.number}>
                    <div
                      className={`flex items-center gap-2 ${
                        active ? "text-[#B8860B]" : "text-gray-400"
                      }`}
                    >
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                          active
                            ? "bg-[#B8860B] text-white"
                            : "bg-gray-100 text-gray-400"
                        }`}
                      >
                        {active && designStep > step.number ? (
                          <Check className="w-4 h-4" />
                        ) : (
                          step.number
                        )}
                      </div>

                      <span className="text-sm font-semibold hidden sm:block">
                        {step.title}
                      </span>
                    </div>

                    {index < 2 && (
                      <div className="flex-1 h-px bg-gray-200" />
                    )}
                  </React.Fragment>
                );
              })}
            </div>

            {/* REFERENCE IMAGE */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-3">
                Reference Design
              </label>

              {!referenceImage ? (
                <div
                  onDragEnter={handleReferenceDragEnter}
                  onDragOver={handleReferenceDragOver}
                  onDragLeave={handleReferenceDragLeave}
                  onDrop={handleReferenceDrop}
                  onClick={() => referenceInputRef.current?.click()}
                  className={`cursor-pointer rounded-2xl border-2 border-dashed transition-all p-10 ${
                    isDraggingReference
                      ? "border-[#B8860B] bg-[#B8860B]/10"
                      : "border-gray-300 bg-gray-50 hover:border-[#B8860B] hover:bg-[#B8860B]/5"
                  }`}
                >
                  <input
                    ref={referenceInputRef}
                    type="file"
                    accept="image/*"
                    hidden
                    onChange={handleReferenceUpload}
                  />

                  <div className="flex flex-col items-center text-center">
                    <div className="w-16 h-16 rounded-2xl bg-[#B8860B]/10 flex items-center justify-center mb-4">
                      {isDraggingReference ? (
                        <ImagePlus className="w-8 h-8 text-[#B8860B]" />
                      ) : (
                        <Upload className="w-8 h-8 text-[#B8860B]" />
                      )}
                    </div>

                    <h3 className="font-semibold text-gray-800 text-lg">
                      Upload Reference Design
                    </h3>

                    <p className="text-sm text-gray-500 mt-2">
                      Drag &amp; drop or click to browse
                    </p>

                    <p className="text-xs text-gray-400 mt-2">
                      PNG, JPG, JPEG • Maximum 10MB
                    </p>
                  </div>
                </div>
              ) : (
                <div className="rounded-2xl border border-gray-200 bg-gray-50 overflow-hidden">
                  <div className="relative">
                    <img
                      src={referenceImage.preview}
                      alt="Reference"
                      className="w-full max-h-[600px] object-contain bg-gray-100"
                    />

                    <button
                      type="button"
                      onClick={clearReferenceImage}
                      className="absolute top-4 right-4 w-10 h-10 rounded-full bg-black/70 text-white flex items-center justify-center hover:bg-black"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <div className="p-4 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="font-semibold text-gray-800">
                        {referenceImage.file.name}
                      </p>

                      <p className="text-xs text-gray-500 mt-1">
                        {(referenceImage.file.size / (1024 * 1024)).toFixed(2)} MB
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={analyzeDesign}
                      disabled={analyzingDesign}
                      className="flex items-center gap-2 px-5 py-3 bg-[#B8860B] text-white rounded-xl hover:bg-[#996515] disabled:opacity-50"
                    >
                      {analyzingDesign ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          Analyzing...
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-4 h-4" />
                          Analyze Design
                        </>
                      )}
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* AI PROMPT */}
            {designPrompt && (
              <div className="rounded-2xl border border-[#B8860B]/20 bg-[#B8860B]/5 p-5">
                <div className="flex items-center justify-between gap-3 mb-3">
                  <div>
                    <h3 className="font-semibold text-gray-800 flex items-center gap-2">
                      <Sparkles className="w-5 h-5 text-[#B8860B]" />
                      AI Design Instructions
                    </h3>

                    <p className="text-sm text-gray-500 mt-1">
                      Review or edit before generating.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={analyzeDesign}
                    disabled={analyzingDesign}
                    className="flex items-center gap-2 px-3 py-2 rounded-lg border border-gray-200 bg-white text-gray-700 hover:border-[#B8860B] hover:text-[#B8860B]"
                  >
                    <RefreshCw className="w-4 h-4" />
                    Regenerate
                  </button>
                </div>

                <textarea
                  value={designPrompt}
                  onChange={(e) => {
                    setDesignPrompt(e.target.value);
                    setDesignStep(2);
                  }}
                  rows={10}
                  className="w-full px-4 py-3 rounded-xl border border-gray-300 bg-white focus:border-[#B8860B] focus:ring-2 focus:ring-[#B8860B]/20 outline-none resize-y text-sm leading-6"
                />

                <div className="flex items-center justify-between mt-4">
                  <span className="text-xs text-gray-400">
                    {designPrompt.length} characters
                  </span>

                  <button
                    type="button"
                    onClick={() =>
                      navigator.clipboard
                        .writeText(designPrompt)
                        .then(() => toast.success("Prompt copied"))
                    }
                    className="flex items-center gap-2 text-sm text-gray-600 hover:text-[#B8860B]"
                  >
                    <Copy className="w-4 h-4" />
                    Copy Prompt
                  </button>
                </div>
              </div>
            )}

            {/* BRANDING OPTIONS */}
            {designPrompt && (
              <div className="rounded-2xl border border-gray-200 bg-white overflow-hidden">
                <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-[#B8860B]/10 flex items-center justify-center">
                      <Layers3 className="w-5 h-5 text-[#B8860B]" />
                    </div>

                    <div>
                      <h3 className="font-semibold text-gray-800">
                        Property Branding
                      </h3>

                      <p className="text-sm text-gray-500">
                        Choose how the property image should be branded.
                      </p>
                    </div>
                  </div>

                  {savingLayerPreference && (
                    <Loader2 className="w-4 h-4 animate-spin text-gray-400" />
                  )}
                </div>

                <div className="p-5 space-y-5">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">

                    {/* NO LAYER */}
                    <button
                      type="button"
                      onClick={() => changeBrandingMode("none")}
                      className={`text-left rounded-2xl border-2 p-4 transition-all ${
                        brandingMode === "none"
                          ? "border-[#B8860B] bg-[#B8860B]/5"
                          : "border-gray-200 hover:border-gray-300"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center">
                            <Ban className="w-5 h-5 text-gray-500" />
                          </div>

                          <div>
                            <p className="font-semibold text-gray-800">
                              No Layer
                            </p>
                            <p className="text-xs text-gray-500">
                              Pure AI image
                            </p>
                          </div>
                        </div>

                        {brandingMode === "none" && (
                          <Check className="w-5 h-5 text-[#B8860B]" />
                        )}
                      </div>
                    </button>

                    {/* DEFAULT LAYER */}
                    <button
                      type="button"
                      onClick={() => changeBrandingMode("default")}
                      className={`text-left rounded-2xl border-2 p-4 transition-all ${
                        brandingMode === "default"
                          ? "border-[#B8860B] bg-[#B8860B]/5"
                          : "border-gray-200 hover:border-gray-300"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center">
                            <ImageIcon className="w-5 h-5 text-gray-500" />
                          </div>

                          <div>
                            <p className="font-semibold text-gray-800">
                              Default Layer
                            </p>
                            <p className="text-xs text-gray-500">
                              RealtorParth default
                            </p>
                          </div>
                        </div>

                        {brandingMode === "default" && (
                          <Check className="w-5 h-5 text-[#B8860B]" />
                        )}
                      </div>
                    </button>

                    {/* CUSTOM LAYER */}
                    <button
                      type="button"
                      onClick={() => changeBrandingMode("custom")}
                      className={`text-left rounded-2xl border-2 p-4 transition-all ${
                        brandingMode === "custom"
                          ? "border-[#B8860B] bg-[#B8860B]/5"
                          : "border-gray-200 hover:border-gray-300"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center">
                            <Layers3 className="w-5 h-5 text-gray-500" />
                          </div>

                          <div>
                            <p className="font-semibold text-gray-800">
                              Customize Layer
                            </p>
                            <p className="text-xs text-gray-500">
                              Use your saved design
                            </p>
                          </div>
                        </div>

                        {brandingMode === "custom" && (
                          <Check className="w-5 h-5 text-[#B8860B]" />
                        )}
                      </div>
                    </button>

                    {/* AI-GENERATED LAYER */}
                    <button
                      type="button"
                      onClick={() => changeBrandingMode("ai")}
                      className={`text-left rounded-2xl border-2 p-4 transition-all ${
                        brandingMode === "ai"
                          ? "border-[#B8860B] bg-[#B8860B]/5"
                          : "border-gray-200 hover:border-gray-300"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-[#B8860B]/10 flex items-center justify-center">
                            <Bot className="w-5 h-5 text-[#B8860B]" />
                          </div>

                          <div>
                            <p className="font-semibold text-gray-800">
                              AI Generated Layer
                            </p>
                            <p className="text-xs text-gray-500">
                              Let AI design the layer
                            </p>
                          </div>
                        </div>

                        {brandingMode === "ai" && (
                          <Check className="w-5 h-5 text-[#B8860B]" />
                        )}
                      </div>
                    </button>
                  </div>

                  {/* CURRENT SELECTION */}
                  <div className="rounded-2xl bg-gray-50 border border-gray-200 p-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-white border border-gray-200 flex items-center justify-center">
                        {brandingMode === "none" ? (
                          <Ban className="w-4 h-4 text-gray-500" />
                        ) : brandingMode === "default" ? (
                          <ImageIcon className="w-4 h-4 text-gray-500" />
                        ) : brandingMode === "custom" ? (
                          <Layers3 className="w-4 h-4 text-[#B8860B]" />
                        ) : (
                          <Bot className="w-4 h-4 text-[#B8860B]" />
                        )}
                      </div>

                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                          Selected
                        </p>

                        <p className="text-sm font-semibold text-gray-800 mt-0.5">
                          {brandingMode === "none" && "No Layer"}
                          {brandingMode === "default" && "Default Layer"}
                          {brandingMode === "custom" &&
                            (selectedLayer?.name || "Choose a custom layer")}
                          {brandingMode === "ai" && "AI Generated Layer"}
                        </p>
                      </div>
                    </div>

                    <p className="text-xs text-gray-500 mt-3">
                      {getBrandingDescription()}
                    </p>
                  </div>

                  {/* SAVED CUSTOM LAYERS */}
                  {brandingMode === "custom" && (
                    <div className="rounded-2xl border border-gray-200 bg-gray-50 p-4">
                      <div className="flex items-center justify-between gap-3 mb-4">
                        <div>
                          <p className="font-semibold text-gray-800">
                            Saved Layers
                          </p>

                          <p className="text-xs text-gray-500 mt-1">
                            Select a layer or create one.
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={openCreateLayerModal}
                          className="flex items-center gap-2 px-3 py-2 rounded-lg bg-[#B8860B] text-white text-sm font-semibold hover:bg-[#996515]"
                        >
                          <Plus className="w-4 h-4" />
                          Create
                        </button>
                      </div>

                      {layersLoading ? (
                        <div className="py-8 flex justify-center text-gray-500">
                          <Loader2 className="w-5 h-5 animate-spin mr-2" />
                          Loading layers...
                        </div>
                      ) : savedLayers.length === 0 ? (
                        <div className="py-8 text-center">
                          <Layers3 className="w-8 h-8 text-gray-300 mx-auto mb-2" />

                          <p className="text-sm font-semibold text-gray-600">
                            No saved layers yet
                          </p>

                          <button
                            type="button"
                            onClick={openCreateLayerModal}
                            className="mt-4 px-4 py-2 rounded-lg border border-[#B8860B] text-[#B8860B]"
                          >
                            Create First Layer
                          </button>
                        </div>
                      ) : (
                        <div className="space-y-2">
                          {savedLayers.map((layer) => (
                            <div
                              key={layer._id}
                              className={`flex items-center gap-2 p-3 rounded-xl border ${
                                selectedLayerId === layer._id
                                  ? "border-[#B8860B] bg-white"
                                  : "border-gray-200 bg-white"
                              }`}
                            >
                              <button
                                type="button"
                                onClick={() => changeSavedLayer(layer._id)}
                                className="flex-1 text-left"
                              >
                                <div className="flex items-center gap-3">
                                  <div
                                    className={`w-9 h-9 rounded-lg flex items-center justify-center ${
                                      selectedLayerId === layer._id
                                        ? "bg-[#B8860B] text-white"
                                        : "bg-gray-100 text-gray-500"
                                    }`}
                                  >
                                    <Layers3 className="w-4 h-4" />
                                  </div>

                                  <div className="min-w-0">
                                    <div className="flex items-center gap-2">
                                      <p className="font-semibold text-sm text-gray-800 truncate">
                                        {layer.name}
                                      </p>

                                      {layer.isDefault && (
                                        <span className="px-2 py-0.5 rounded-full bg-[#B8860B]/10 text-[#B8860B] text-[10px] font-bold">
                                          DEFAULT
                                        </span>
                                      )}
                                    </div>

                                    <p className="text-xs text-gray-400 mt-1">
                                      {layer.elements?.length || 0} elements
                                    </p>
                                  </div>
                                </div>
                              </button>

                              {selectedLayerId === layer._id && (
                                <CheckCircle2 className="w-5 h-5 text-[#B8860B]" />
                              )}

                              <button
                                type="button"
                                onClick={() => openEditLayerModal(layer)}
                                className="w-9 h-9 rounded-lg flex items-center justify-center text-gray-400 hover:text-[#B8860B] hover:bg-[#B8860B]/10"
                                title="Edit layer"
                              >
                                <Pencil className="w-4 h-4" />
                              </button>

                              {!layer.isDefault && (
                                <button
                                  type="button"
                                  onClick={() => deleteCustomLayer(layer)}
                                  className="w-9 h-9 rounded-lg flex items-center justify-center text-gray-400 hover:text-red-600 hover:bg-red-50"
                                  title="Delete layer"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {/* SHOW MLS TOGGLE */}
                  <div className="flex items-center justify-between gap-4 rounded-2xl border border-gray-200 p-4 bg-white">
                    <div className="flex items-start gap-3">
                      <div className="w-9 h-9 rounded-xl bg-gray-100 flex items-center justify-center">
                        {showMLS ? (
                          <Eye className="w-4 h-4 text-gray-600" />
                        ) : (
                          <EyeOff className="w-4 h-4 text-gray-400" />
                        )}
                      </div>

                      <div>
                        <p className="text-sm font-semibold text-gray-800">
                          Show MLS® Number
                        </p>

                        <p className="text-xs text-gray-500 mt-1">
                          {mls.trim()
                            ? showMLS
                              ? "MLS® number will be shown."
                              : "MLS® number will remain hidden."
                            : "MLS® is optional. Enter one above if you want it shown."}
                        </p>
                      </div>
                    </div>

                    <Toggle
                      checked={showMLS && Boolean(mls.trim())}
                      disabled={!mls.trim()}
                      onChange={() => handleShowMLSChange(!showMLS)}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* PROPERTY INFORMATION */}
            {designPrompt && (
              <div className="rounded-2xl border border-gray-200 bg-white p-5">
                <div className="flex items-start gap-3 mb-4">
                  <div className="w-10 h-10 rounded-xl bg-[#B8860B]/10 flex items-center justify-center">
                    <ImageIcon className="w-5 h-5 text-[#B8860B]" />
                  </div>

                  <div>
                    <h3 className="font-semibold text-gray-800">
                      Property Information
                    </h3>

                    <p className="text-sm text-gray-500 mt-1">
                      MLS® is optional. Leave it empty to generate directly from your AI prompt and reference.
                    </p>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-3">
                  <input
                    type="text"
                    value={mls}
                    onChange={(e) => setMls(e.target.value.toUpperCase())}
                    placeholder="MLS® Number (Optional)"
                    className="flex-1 px-4 py-3 rounded-xl border border-gray-300 focus:border-[#B8860B] focus:ring-2 focus:ring-[#B8860B]/20 outline-none"
                  />

                  <button
                    type="button"
                    onClick={generateAIDesign}
                    disabled={
                      generatingDesign ||
                      !designPrompt.trim() ||
                      (brandingMode === "custom" && !selectedLayerId)
                    }
                    className="flex items-center justify-center gap-2 px-6 py-3 bg-[#B8860B] text-white rounded-xl hover:bg-[#996515] disabled:opacity-50"
                  >
                    {generatingDesign ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        Generating...
                      </>
                    ) : (
                      <>
                        <Wand2 className="w-5 h-5" />
                        Generate Design
                      </>
                    )}
                  </button>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <span className="px-3 py-1.5 rounded-full bg-gray-100 text-xs font-semibold text-gray-600">
                    {brandingMode === "none"
                      ? "No Layer"
                      : brandingMode === "default"
                        ? "Default Layer"
                        : brandingMode === "custom"
                          ? `Custom: ${selectedLayer?.name || "Not Selected"}`
                          : "AI Generated Layer"}
                  </span>

                  {mls.trim() && (
                    <span className="px-3 py-1.5 rounded-full bg-gray-100 text-xs font-semibold text-gray-600">
                      MLS: {showMLS ? "Shown" : "Hidden"}
                    </span>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* RESULT SECTION STARTS HERE — CONTINUES IN PART 8 */}
      {result && (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          {/* GENERATED IMAGE */}
          <div className="bg-white rounded-3xl border border-gray-200 shadow-sm overflow-hidden">
            <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-[#B8860B]/10 flex items-center justify-center">
                  <ImageIcon className="w-5 h-5 text-[#B8860B]" />
                </div>

                <div>
                  <h2 className="font-semibold text-charcoal-dark text-lg">
                    Generated Creative
                  </h2>

                  <p className="text-sm text-gray-500">
                    Click the image to download
                  </p>
                </div>
              </div>

              <div className="px-3 py-1 rounded-full bg-gray-100 text-sm font-semibold text-gray-600">
                {images.length}/10
              </div>
            </div>

            <div className="p-6">
              {images[0] && (
                <div className="relative rounded-3xl overflow-hidden border border-gray-200 bg-gray-100 shadow-sm group">
                  <button
                    type="button"
                    onClick={() => downloadImage(images[0])}
                    className="block w-full cursor-pointer"
                    title="Click to download image"
                  >
                    <img
                      src={images[0]}
                      alt="Generated"
                      loading="lazy"
                      className="w-full h-auto object-contain transition-transform duration-300 group-hover:scale-[1.01]"
                    />
                  </button>

                  <button
                    type="button"
                    onClick={() => downloadImage(images[0])}
                    className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-2 px-5 py-3 rounded-xl bg-black/80 hover:bg-black text-white shadow-xl opacity-0 group-hover:opacity-100 transition-all"
                  >
                    <Download className="w-4 h-4" />
                    Download Image
                  </button>

                  {mode === "ai-design" && (
                    <div className="absolute top-4 left-4 bg-[#B8860B] text-white px-4 py-2 rounded-full text-xs font-bold shadow-lg">
                      AI GENERATED
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={generatePost}
                    disabled={loading || mode === "ai-design"}
                    className="absolute top-4 right-4 flex items-center gap-2 px-4 py-2 rounded-xl bg-black/70 hover:bg-black text-white disabled:opacity-50"
                  >
                    {loading ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <GrUpdate className="w-4 h-4" />
                    )}
                    Change Image
                  </button>
                </div>
              )}

              {images[0] && (
                <button
                  type="button"
                  onClick={() => downloadImage(images[0])}
                  className="w-full mt-4 flex items-center justify-center gap-2 px-5 py-3 rounded-2xl border-2 border-[#B8860B] text-[#B8860B] hover:bg-[#B8860B] hover:text-white font-semibold transition-all"
                >
                  <Download className="w-5 h-5" />
                  Download Generated Image
                </button>
              )}

              {mode === "ai-design" && (
                <div className="mt-4 flex flex-wrap gap-2">
                  <span className="px-3 py-1.5 rounded-full bg-gray-100 text-xs font-semibold text-gray-600">
                    Ratio: {result.aspectRatio || "4:5"}
                  </span>

                  <span className="px-3 py-1.5 rounded-full bg-gray-100 text-xs font-semibold text-gray-600">
                    AI Design
                  </span>

                  <span className="px-3 py-1.5 rounded-full bg-gray-100 text-xs font-semibold text-gray-600">
                    {result.brandingMode === "none"
                      ? "No Layer"
                      : result.brandingMode === "default"
                        ? "Default Layer"
                        : result.brandingMode === "custom"
                          ? result.layerName || selectedLayer?.name || "Custom Layer"
                          : "AI Generated Layer"}
                  </span>

                  {result.showMLS && mls.trim() && (
                    <span className="px-3 py-1.5 rounded-full bg-gray-100 text-xs font-semibold text-gray-600">
                      MLS: Shown
                    </span>
                  )}
                </div>
              )}

              {/* Part 8 continues here with carousel images,
                  caption, platforms, scheduling, modal, and closing JSX. */}

  {/* ======================================================
      CAROUSEL IMAGES
  ====================================================== */}

  {images.length > 1 && (
    <div className="mt-6">
      <h3 className="font-semibold text-charcoal-dark">
        Carousel Images
      </h3>

      <p className="text-sm text-gray-500 mt-1">
        Add additional property or marketing images.
      </p>

      <div className="flex gap-4 overflow-x-auto mt-4 pb-2">
        {images.slice(1).map((img, index) => (
          <div
            key={`${img}-${index}`}
            className="relative group flex-shrink-0"
          >
            <button
              type="button"
              onClick={() => downloadImage(img)}
              className="relative overflow-hidden rounded-2xl border border-gray-200 bg-gray-100 cursor-pointer"
              title="Click to download"
            >
              <img
                src={img}
                alt={`Carousel ${index + 1}`}
                className="w-36 h-36 object-cover"
              />

              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-all flex items-center justify-center">
                <Download className="w-6 h-6 text-white opacity-0 group-hover:opacity-100" />
              </div>
            </button>

            <button
              type="button"
              onClick={() => removeImage(index + 1)}
              className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 bg-black/70 text-white w-8 h-8 rounded-full flex items-center justify-center"
              title="Remove image"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  )}

  {/* ADD / REMOVE IMAGES */}

  <div className="flex flex-wrap gap-3 mt-8">
    <label className="flex items-center gap-2 px-5 py-3 border border-gray-200 rounded-2xl hover:bg-gray-50 hover:border-[#B8860B] cursor-pointer font-medium">
      <Upload className="w-4 h-4" />
      Add Images

      <input
        type="file"
        accept="image/*"
        multiple
        hidden
        onChange={handleImageUpload}
      />
    </label>

    {images.length > 1 && (
      <button
        type="button"
        onClick={() => setImages((previous) => previous.slice(0, 1))}
        className="px-5 py-3 rounded-2xl border border-red-200 text-red-600 hover:bg-red-50"
      >
        Remove Uploaded
      </button>
    )}
  </div>
</div>
</div>

{/* ======================================================
    RIGHT SIDE
====================================================== */}

<div className="space-y-6">

  {/* CAPTION */}

  <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
    <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-2">
      <FileText className="w-5 h-5 text-[#B8860B]" />

      <h2 className="font-semibold text-charcoal-dark">
        Caption
      </h2>
    </div>

    <div className="p-6">
      {result.caption ? (
        <div className="whitespace-pre-wrap text-gray-700 leading-8">
          {result.caption}
        </div>
      ) : (
        <p className="text-gray-400">
          No caption generated for this creative.
        </p>
      )}
    </div>

    {result.caption && (
      <div className="px-6 py-4 border-t border-gray-100">
        <button
          type="button"
          onClick={copyCaption}
          className="flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg"
        >
          <Copy className="w-4 h-4" />
          Copy Caption
        </button>
      </div>
    )}
  </div>

  {/* SCHEDULE */}

  <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
    <div className="flex items-center gap-2 mb-6">
      <CalendarDays className="w-5 h-5 text-[#B8860B]" />

      <h2 className="font-semibold text-charcoal-dark">
        Schedule &amp; Platforms
      </h2>
    </div>

    <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">

      {/* DATE AND TIME */}

      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-3">
          Publish Date &amp; Time
        </label>

        <div className="border border-gray-200 rounded-2xl overflow-hidden bg-white">
          <DatePicker
            selected={selectedDate}
            onChange={(date: Date | null) => setSelectedDate(date)}
            inline
            minDate={new Date()}
            showTimeSelect
            timeIntervals={15}
            dateFormat="MMMM d, yyyy h:mm aa"
          />
        </div>
      </div>

      {/* PLATFORMS */}

      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-3">
          Social Platforms
        </label>

        <div className="border border-gray-200 rounded-2xl p-4 bg-white space-y-3">

          <button
            type="button"
            onClick={() => togglePlatform("Instagram")}
            className={`w-full flex items-center justify-between px-4 py-4 rounded-xl border ${
              platforms.includes("Instagram")
                ? "border-[#B8860B] bg-[#B8860B]/10"
                : "border-gray-200"
            }`}
          >
            <div className="flex items-center gap-3">
              <Instagram className="w-5 h-5" />

              <span className="font-medium">
                Instagram
              </span>
            </div>

            {platforms.includes("Instagram") && (
              <Check className="w-5 h-5 text-[#B8860B]" />
            )}
          </button>

          <button
            type="button"
            onClick={() => togglePlatform("Facebook")}
            className={`w-full flex items-center justify-between px-4 py-4 rounded-xl border ${
              platforms.includes("Facebook")
                ? "border-[#B8860B] bg-[#B8860B]/10"
                : "border-gray-200"
            }`}
          >
            <div className="flex items-center gap-3">
              <Facebook className="w-5 h-5" />

              <span className="font-medium">
                Facebook
              </span>
            </div>

            {platforms.includes("Facebook") && (
              <Check className="w-5 h-5 text-[#B8860B]" />
            )}
          </button>

        </div>
      </div>
    </div>

    <button
      type="button"
      onClick={uploadPost}
      disabled={loading}
      className="w-full mt-8 flex items-center justify-center gap-2 px-5 py-3 bg-[#B8860B] text-white rounded-xl hover:bg-[#996515] disabled:opacity-50"
    >
      {loading ? (
        <>
          <Loader2 className="w-5 h-5 animate-spin" />
          Scheduling...
        </>
      ) : (
        <>
          <Upload className="w-5 h-5" />
          Schedule Post
        </>
      )}
    </button>
  </div>
</div>
</div>
)}

{/* ======================================================
    CREATE / EDIT LAYER MODAL
====================================================== */}

{showLayerModal && (
  <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">

    <div
      className="absolute inset-0 bg-black/60 backdrop-blur-sm"
      onClick={() => {
        if (!savingLayer) {
          setShowLayerModal(false);
        }
      }}
    />

    <div className="relative w-full max-w-4xl max-h-[94vh] overflow-y-auto bg-white rounded-3xl shadow-2xl">

      {/* MODAL HEADER */}

      <div className="sticky top-0 z-20 bg-white px-6 py-5 border-b border-gray-100 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-[#B8860B]/10 flex items-center justify-center">
            {editingLayerId ? (
              <Pencil className="w-5 h-5 text-[#B8860B]" />
            ) : (
              <Layers3 className="w-5 h-5 text-[#B8860B]" />
            )}
          </div>

          <div>
            <h2 className="text-xl font-bold text-gray-800">
              {editingLayerId
                ? "Edit Design Layer"
                : "Create Design Layer"}
            </h2>

            <p className="text-sm text-gray-500 mt-1">
              Customize your saved property branding.
            </p>
          </div>
        </div>

        <button
          type="button"
          disabled={savingLayer}
          onClick={() => setShowLayerModal(false)}
          className="w-10 h-10 rounded-xl flex items-center justify-center text-gray-400 hover:text-gray-700 hover:bg-gray-100"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* MODAL BODY */}

      <div className="p-6 space-y-6">

        {/* LAYER NAME */}

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Layer Name
          </label>

          <input
            type="text"
            value={customLayerForm.name}
            onChange={(e) =>
              setCustomLayerForm((previous) => ({
                ...previous,
                name: e.target.value,
              }))
            }
            placeholder="Example: Premium Listing"
            className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:border-[#B8860B] focus:ring-2 focus:ring-[#B8860B]/20 outline-none"
          />
        </div>

        {/* AGENT PROFILE */}

        <div className="rounded-2xl border border-[#B8860B]/20 bg-[#B8860B]/5 p-5">
          <div className="flex items-start gap-3 mb-5">
            <div className="w-10 h-10 rounded-xl bg-[#B8860B]/10 flex items-center justify-center">
              <Pencil className="w-5 h-5 text-[#B8860B]" />
            </div>

            <div>
              <h3 className="font-semibold text-gray-800">
                Agent Information
              </h3>

              <p className="text-xs text-gray-500 mt-1">
                These values are saved with the layer and can be changed later.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-2">
                Agent Name
              </label>

              <input
                type="text"
                value={customLayerForm.agentName}
                onChange={(e) =>
                  setCustomLayerForm((previous) => ({
                    ...previous,
                    agentName: e.target.value,
                  }))
                }
                className="w-full px-3 py-2.5 rounded-xl border border-gray-300 focus:border-[#B8860B] outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-2">
                Phone
              </label>

              <input
                type="text"
                value={customLayerForm.phone}
                onChange={(e) =>
                  setCustomLayerForm((previous) => ({
                    ...previous,
                    phone: e.target.value,
                  }))
                }
                className="w-full px-3 py-2.5 rounded-xl border border-gray-300 focus:border-[#B8860B] outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-2">
                REALTOR Text
              </label>

              <input
                type="text"
                value={customLayerForm.realtorText}
                onChange={(e) =>
                  setCustomLayerForm((previous) => ({
                    ...previous,
                    realtorText: e.target.value,
                  }))
                }
                className="w-full px-3 py-2.5 rounded-xl border border-gray-300 focus:border-[#B8860B] outline-none"
              />
            </div>

          </div>
        </div>

        {/* MLS SETTING */}

        <div className="flex items-center justify-between rounded-2xl border border-gray-200 p-4">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-xl bg-gray-100 flex items-center justify-center">
              {customLayerForm.showMLS ? (
                <Eye className="w-4 h-4 text-gray-600" />
              ) : (
                <EyeOff className="w-4 h-4 text-gray-400" />
              )}
            </div>

            <div>
              <p className="text-sm font-semibold text-gray-800">
                Show MLS® Number
              </p>

              <p className="text-xs text-gray-500 mt-1">
                Add the MLS® number to this layer when available.
              </p>
            </div>
          </div>

          <Toggle
            checked={customLayerForm.showMLS}
            onChange={() =>
              setCustomLayerForm((previous) => ({
                ...previous,
                showMLS: !previous.showMLS,
              }))
            }
          />
        </div>

        {/* LAYER ASSETS */}

        <div className="rounded-2xl border border-gray-200 p-5">
          <div className="flex items-start gap-3 mb-5">
            <ImagePlus className="w-5 h-5 text-[#B8860B]" />

            <div>
              <h3 className="font-semibold text-gray-800">
                Layer Images
              </h3>

              <p className="text-xs text-gray-500 mt-1">
                Agent photo and brokerage logo are independent.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

            {/* AGENT PHOTO */}

            <div className="rounded-2xl border border-gray-200 p-4">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Camera className="w-4 h-4 text-[#B8860B]" />

                  <p className="text-sm font-semibold text-gray-800">
                    Agent Photo
                  </p>
                </div>

                <Toggle
                  checked={customLayerForm.showAgentPhoto}
                  onChange={() =>
                    setCustomLayerForm((previous) => ({
                      ...previous,
                      showAgentPhoto: !previous.showAgentPhoto,
                    }))
                  }
                />
              </div>

              {agentPhotoUrl ? (
                <div className="relative rounded-xl overflow-hidden border border-gray-200 bg-gray-50">
                  <img
                    src={agentPhotoUrl}
                    alt="Agent"
                    className="w-full h-48 object-contain"
                  />

                  <button
                    type="button"
                    onClick={() => setAgentPhotoUrl("")}
                    className="absolute top-2 right-2 w-8 h-8 rounded-full bg-black/70 text-white flex items-center justify-center"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => agentPhotoInputRef.current?.click()}
                  className="w-full h-48 rounded-xl border-2 border-dashed border-gray-300 hover:border-[#B8860B] bg-gray-50 flex flex-col items-center justify-center"
                >
                  {uploadingAgentPhoto ? (
                    <>
                      <Loader2 className="w-7 h-7 text-[#B8860B] animate-spin mb-2" />

                      <span className="text-sm text-gray-500">
                        Uploading...
                      </span>
                    </>
                  ) : (
                    <>
                      <Camera className="w-8 h-8 text-gray-400 mb-2" />

                      <span className="text-sm font-semibold text-gray-600">
                        Upload Agent Photo
                      </span>
                    </>
                  )}
                </button>
              )}

              <input
                ref={agentPhotoInputRef}
                type="file"
                accept="image/*"
                hidden
                onChange={handleAgentPhotoUpload}
              />
            </div>

            {/* BROKERAGE LOGO */}

            <div className="rounded-2xl border border-gray-200 p-4">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-[#B8860B]" />

                  <p className="text-sm font-semibold text-gray-800">
                    Brokerage Logo
                  </p>
                </div>

                <Toggle
                  checked={customLayerForm.showBrokerageLogo}
                  onChange={() =>
                    setCustomLayerForm((previous) => ({
                      ...previous,
                      showBrokerageLogo: !previous.showBrokerageLogo,
                    }))
                  }
                />
              </div>

              {brokerageLogoUrl ? (
                <div className="relative rounded-xl overflow-hidden border border-gray-200 bg-gray-50">
                  <img
                    src={brokerageLogoUrl}
                    alt="Brokerage"
                    className="w-full h-48 object-contain p-4"
                  />

                  <button
                    type="button"
                    onClick={() => setBrokerageLogoUrl("")}
                    className="absolute top-2 right-2 w-8 h-8 rounded-full bg-black/70 text-white flex items-center justify-center"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => brokerageLogoInputRef.current?.click()}
                  className="w-full h-48 rounded-xl border-2 border-dashed border-gray-300 hover:border-[#B8860B] bg-gray-50 flex flex-col items-center justify-center"
                >
                  {uploadingBrokerageLogo ? (
                    <>
                      <Loader2 className="w-7 h-7 text-[#B8860B] animate-spin mb-2" />

                      <span className="text-sm text-gray-500">
                        Uploading...
                      </span>
                    </>
                  ) : (
                    <>
                      <Building2 className="w-8 h-8 text-gray-400 mb-2" />

                      <span className="text-sm font-semibold text-gray-600">
                        Upload Brokerage Logo
                      </span>
                    </>
                  )}
                </button>
              )}

              <input
                ref={brokerageLogoInputRef}
                type="file"
                accept="image/*"
                hidden
                onChange={handleBrokerageLogoUpload}
              />
            </div>

          </div>
        </div>

        {/* FOOTER OPTIONS */}

        <div className="rounded-2xl border border-gray-200 p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold text-gray-800">
                Footer
              </p>

              <p className="text-xs text-gray-500 mt-1">
                Keep the RealtorParth footer structure.
              </p>
            </div>

            <Toggle
              checked={customLayerForm.footerEnabled}
              onChange={() =>
                setCustomLayerForm((previous) => ({
                  ...previous,
                  footerEnabled: !previous.footerEnabled,
                }))
              }
            />
          </div>

          {customLayerForm.footerEnabled && (
            <div className="mt-4">
              <label className="block text-xs font-semibold text-gray-600 mb-2">
                Right Footer Background
              </label>

              <div className="flex items-center gap-3">
                <input
                  type="color"
                  value={customLayerForm.footerBackground}
                  onChange={(e) =>
                    setCustomLayerForm((previous) => ({
                      ...previous,
                      footerBackground: e.target.value,
                    }))
                  }
                  className="w-12 h-10 rounded-lg border border-gray-200 cursor-pointer"
                />

                <input
                  type="text"
                  value={customLayerForm.footerBackground}
                  onChange={(e) =>
                    setCustomLayerForm((previous) => ({
                      ...previous,
                      footerBackground: e.target.value,
                    }))
                  }
                  className="flex-1 px-3 py-2 rounded-lg border border-gray-200 text-sm font-mono"
                />
              </div>
            </div>
          )}
        </div>

        {/* PROPERTY OPTIONS */}

        <div>
          <h3 className="text-sm font-semibold text-gray-800 mb-3">
            Property Information
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[
              { key: "showPrice", label: "Price" },
              { key: "showBeds", label: "Bedrooms" },
              { key: "showBaths", label: "Bathrooms" },
              { key: "showSqft", label: "Square Feet" },
              { key: "showPropertyType", label: "Property Type" },
            ].map((item) => {
              const key = item.key as keyof CustomLayerForm;

              return (
                <div
                  key={item.key}
                  className="flex items-center justify-between px-4 py-3 rounded-xl border border-gray-200"
                >
                  <span className="text-sm font-medium text-gray-700">
                    {item.label}
                  </span>

                  <Toggle
                    checked={Boolean(customLayerForm[key])}
                    onChange={() =>
                      setCustomLayerForm((previous) => ({
                        ...previous,
                        [key]: !previous[key],
                      }))
                    }
                  />
                </div>
              );
            })}
          </div>
        </div>

        {/* INFORMATION */}

        <div className="rounded-2xl border border-blue-100 bg-blue-50 p-4">
          <div className="flex items-start gap-3">
            <Settings2 className="w-5 h-5 text-blue-500 mt-0.5" />

            <div>
              <p className="text-sm font-semibold text-gray-700">
                How this works
              </p>

              <p className="text-xs text-gray-500 mt-1 leading-5">
                This layer is saved as an editable configuration.
                Agent name, phone number, REALTOR text, MLS visibility,
                and assets can be changed later.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* MODAL FOOTER */}

      <div className="sticky bottom-0 bg-white border-t border-gray-100 px-6 py-4 flex items-center justify-end gap-3">
        <button
          type="button"
          disabled={savingLayer}
          onClick={() => setShowLayerModal(false)}
          className="px-5 py-3 rounded-xl border border-gray-200 text-gray-700 font-medium hover:bg-gray-50 disabled:opacity-50"
        >
          Cancel
        </button>

        <button
          type="button"
          onClick={saveLayer}
          disabled={
            savingLayer ||
            uploadingAgentPhoto ||
            uploadingBrokerageLogo
          }
          className="flex items-center gap-2 px-5 py-3 rounded-xl bg-[#B8860B] text-white font-semibold hover:bg-[#996515] disabled:opacity-50"
        >
          {savingLayer ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              Saving...
            </>
          ) : (
            <>
              <Save className="w-5 h-5" />
              {editingLayerId ? "Update Layer" : "Save Layer"}
            </>
          )}
        </button>
      </div>
    </div>
  </div>
)}

</div>
);
};

export default SocialPostCreator;








































// import React, {
//   useEffect,
//   useRef,
//   useState,
// } from "react";

// import axios from "axios";

// import {
//   Sparkles,
//   Loader2,
//   ImageIcon,
//   FileText,
//   Upload,
//   Check,
//   CalendarDays,
//   Instagram,
//   Facebook,
//   X,
//   Wand2,
//   ImagePlus,
//   RefreshCw,
//   Copy,
//   Plus,
//   Layers3,
//   Save,
//   Trash2,
//   Settings2,
//   CheckCircle2,
//   Camera,
//   Building2,
//   Eye,
//   EyeOff,
//   Pencil,
//   Download,
//   Ban,
//   Bot,
// } from "lucide-react";

// import { GrUpdate } from "react-icons/gr";

// import DatePicker from "react-datepicker";
// import "react-datepicker/dist/react-datepicker.css";

// import { useNavigate } from "react-router-dom";
// import toast from "react-hot-toast";

// const API_URL = "https://realtorparth.ca";

// type Mode = "topic" | "mls" | "ai-design";

// type BrandingMode = "none" | "default" | "custom" | "ai";

// interface ResultData {
//   topic: string;
//   caption: string;
//   imageURL: string;
//   property?: any;
//   prompt?: string;
//   aspectRatio?: string;
//   model?: string;
//   sourcePropertyImage?: string;
//   brandingMode?: BrandingMode;
//   layerId?: string;
//   showMLS?: boolean;
//   layerName?: string;
//   aiGeneratedLayer?: boolean;
// }

// interface DesignReferenceFile {
//   file: File;
//   preview: string;
// }

// interface LayerProfile {
//   agentName?: string;
//   agentPhone?: string;
//   phone?: string;
//   realtor?: string;
//   agentRole?: string;
//   realtorText?: string;
//   brokerage?: string;
// }

// interface SocialDesignLayerElement {
//   _id?: string;
//   type: string;
//   enabled?: boolean;
//   x?: number;
//   y?: number;
//   width?: number;
//   height?: number;
//   text?: string;
//   textKey?: string;
//   textTemplate?: string;
//   fontSize?: number;
//   fontWeight?: number | string;
//   fontFamily?: string;
//   color?: string;
//   background?: string;
//   opacity?: number;
//   borderRadius?: number;
//   borderWidth?: number;
//   borderColor?: string;
//   assetUrl?: string;
//   assetKey?: string;
//   fit?: string;
//   objectPosition?: string;
//   textAlign?: string;
//   lineHeight?: number;
//   letterSpacing?: number;
//   rotation?: number;
//   zIndex?: number;
//   config?: Record<string, any>;
// }

// interface SocialDesignLayer {
//   _id: string;
//   name: string;
//   description?: string;
//   type?: string;
//   isDefault?: boolean;
//   showMLS?: boolean;
//   elements?: SocialDesignLayerElement[];
//   profile?: LayerProfile;
//   createdAt?: string;
//   updatedAt?: string;
// }

// interface DesignPreferences {
//   defaultLayerId?: string | null;
//   defaultShowMLS?: boolean;
// }

// interface CustomLayerForm {
//   name: string;
//   footerEnabled: boolean;
//   footerBackground: string;
//   showTopPropertyCard: boolean;
//   showAgentPhoto: boolean;
//   showBrokerageLogo: boolean;
//   showPrice: boolean;
//   showBeds: boolean;
//   showBaths: boolean;
//   showSqft: boolean;
//   showPropertyType: boolean;
//   showMLS: boolean;
//   showAgentName: boolean;
//   showPhone: boolean;
//   showRealtorText: boolean;
//   agentName: string;
//   phone: string;
//   realtorText: string;
// }

// const DEFAULT_CUSTOM_LAYER_FORM: CustomLayerForm = {
//   name: "",
//   footerEnabled: true,
//   footerBackground: "#4B2B2B",
//   showTopPropertyCard: true,
//   showAgentPhoto: true,
//   showBrokerageLogo: true,
//   showPrice: true,
//   showBeds: true,
//   showBaths: true,
//   showSqft: true,
//   showPropertyType: true,
//   showMLS: false,
//   showAgentName: true,
//   showPhone: true,
//   showRealtorText: true,
//   agentName: "PARTH BRAHMBHATT",
//   phone: "403-439-1555",
//   realtorText: "REALTOR",
// };

// interface ToggleProps {
//   checked: boolean;
//   onChange: () => void;
//   disabled?: boolean;
// }

// const Toggle: React.FC<ToggleProps> = ({
//   checked,
//   onChange,
//   disabled = false,
// }) => {
//   return (
//     <button
//       type="button"
//       role="switch"
//       aria-checked={checked}
//       disabled={disabled}
//       onClick={(e) => {
//         e.preventDefault();
//         e.stopPropagation();

//         if (!disabled) {
//           onChange();
//         }
//       }}
//       className={`relative flex-shrink-0 w-12 h-7 rounded-full transition-all ${
//         disabled
//           ? "opacity-50 cursor-not-allowed"
//           : "cursor-pointer"
//       }`}
//       style={{
//         backgroundColor: checked ? "#B8860B" : "#D1D5DB",
//       }}
//     >
//       <span
//         className="absolute top-1 left-1 w-5 h-5 rounded-full bg-white shadow-md transition-transform duration-200"
//         style={{
//           transform: checked
//             ? "translateX(20px)"
//             : "translateX(0)",
//         }}
//       />
//     </button>
//   );
// };

// const SocialPostCreator: React.FC = () => {
//   const navigate = useNavigate();

//   const [topic, setTopic] = useState("");
//   const [mls, setMls] = useState("");
//   const [loading, setLoading] = useState(false);
//   const [result, setResult] = useState<ResultData | null>(null);

//   const [selectedDate, setSelectedDate] =
//     useState<Date | null>(new Date());

//   const [platforms, setPlatforms] = useState<string[]>([]);
//   const [scheduledCount, setScheduledCount] = useState(0);

//   const [mode, setMode] = useState<Mode>("topic");
//   const [images, setImages] = useState<string[]>([]);

//   // AI design reference
//   const [referenceImage, setReferenceImage] =
//     useState<DesignReferenceFile | null>(null);

//   const [designPrompt, setDesignPrompt] = useState("");
//   const [analyzingDesign, setAnalyzingDesign] = useState(false);
//   const [generatingDesign, setGeneratingDesign] = useState(false);
//   const [isDraggingReference, setIsDraggingReference] =
//     useState(false);

//   const [designStep, setDesignStep] = useState(1);

//   const referenceInputRef =
//     useRef<HTMLInputElement | null>(null);

//   // Saved design layers
//   const [savedLayers, setSavedLayers] =
//     useState<SocialDesignLayer[]>([]);

//   const [layersLoading, setLayersLoading] = useState(false);

//   const [brandingMode, setBrandingMode] =
//     useState<BrandingMode>("ai");

//   const [selectedLayerId, setSelectedLayerId] = useState("");
//   const [showMLS, setShowMLS] = useState(false);

//   const [savingLayerPreference, setSavingLayerPreference] =
//     useState(false);

//   // Create/edit layer modal
//   const [showLayerModal, setShowLayerModal] = useState(false);
//   const [editingLayerId, setEditingLayerId] =
//     useState<string | null>(null);

//   const [savingLayer, setSavingLayer] = useState(false);

//   const [customLayerForm, setCustomLayerForm] =
//     useState<CustomLayerForm>(DEFAULT_CUSTOM_LAYER_FORM);

//   // Assets
//   const [agentPhotoUrl, setAgentPhotoUrl] = useState("");
//   const [brokerageLogoUrl, setBrokerageLogoUrl] = useState("");

//   const [uploadingAgentPhoto, setUploadingAgentPhoto] =
//     useState(false);

//   const [uploadingBrokerageLogo, setUploadingBrokerageLogo] =
//     useState(false);

//   const agentPhotoInputRef =
//     useRef<HTMLInputElement | null>(null);

//   const brokerageLogoInputRef =
//     useRef<HTMLInputElement | null>(null);

//       // ==========================================================
//   // LOAD DESIGN LAYERS
//   // ==========================================================

//   const loadDesignLayers = async (): Promise<void> => {
//     try {
//       setLayersLoading(true);

//       const response = await axios.get(
//         `${API_URL}/api/socialpost/design-layers`,
//         { timeout: 30000 }
//       );

//       const layers =
//         response.data?.layers ??
//         response.data?.data ??
//         [];

//       if (Array.isArray(layers)) {
//         setSavedLayers(layers);

//         // Clear the selected ID if that layer no longer exists.
//         setSelectedLayerId((currentId) => {
//           if (
//             currentId &&
//             !layers.some(
//               (layer: SocialDesignLayer) =>
//                 String(layer._id) === String(currentId)
//             )
//           ) {
//             return "";
//           }

//           return currentId;
//         });
//       }
//     } catch (error: any) {
//       console.error("LOAD DESIGN LAYERS ERROR:", error);

//       toast.error(
//         error?.response?.data?.message ||
//           "Failed to load design layers"
//       );
//     } finally {
//       setLayersLoading(false);
//     }
//   };

//   // ==========================================================
//   // LOAD DESIGN PREFERENCES
//   // ==========================================================

//   const loadDesignPreferences =
//     async (): Promise<void> => {
//       try {
//         const response = await axios.get(
//           `${API_URL}/api/socialpost/design-layers/preferences`,
//           { timeout: 30000 }
//         );

//         const preferences: DesignPreferences =
//           response.data?.preferences ??
//           response.data?.data ??
//           {};

//         if (
//           typeof preferences.defaultShowMLS === "boolean"
//         ) {
//           setShowMLS(preferences.defaultShowMLS);
//         }

//         if (preferences.defaultLayerId) {
//           setSelectedLayerId(
//             String(preferences.defaultLayerId)
//           );
//         }
//       } catch (error) {
//         console.error(
//           "LOAD DESIGN PREFERENCES ERROR:",
//           error
//         );
//       }
//     };

//   // ==========================================================
//   // INITIAL LOAD
//   // ==========================================================

//   useEffect(() => {
//     void loadDesignLayers();
//     void loadDesignPreferences();
//   }, []);

//   // ==========================================================
//   // SAVE DESIGN PREFERENCES
//   // ==========================================================

//   const saveDesignPreferences = async (
//     nextLayerId: string | null,
//     nextShowMLS: boolean
//   ): Promise<void> => {
//     try {
//       setSavingLayerPreference(true);

//       await axios.post(
//         `${API_URL}/api/socialpost/design-layers/preferences`,
//         {
//           defaultLayerId: nextLayerId || null,
//           defaultShowMLS: nextShowMLS,
//         },
//         { timeout: 30000 }
//       );
//     } catch (error: any) {
//       console.error(
//         "SAVE DESIGN PREFERENCES ERROR:",
//         error
//       );

//       toast.error(
//         error?.response?.data?.message ||
//           "Could not save design preferences"
//       );
//     } finally {
//       setSavingLayerPreference(false);
//     }
//   };

//   // ==========================================================
//   // CHANGE BRANDING MODE
//   // ==========================================================

//   const changeBrandingMode = async (
//     nextMode: BrandingMode
//   ): Promise<void> => {
//     if (nextMode === "custom") {
//       let layerToUse = savedLayers.find(
//         (layer) =>
//           String(layer._id) === String(selectedLayerId)
//       );

//       if (!layerToUse) {
//         layerToUse = savedLayers.find(
//           (layer) => layer.isDefault
//         );
//       }

//       if (!layerToUse) {
//         toast.error(
//           "Please create or select a custom layer first."
//         );
//         return;
//       }

//       setSelectedLayerId(String(layerToUse._id));

//       await saveDesignPreferences(
//         String(layerToUse._id),
//         showMLS
//       );
//     }

//     setBrandingMode(nextMode);

//     if (nextMode !== "custom") {
//       return;
//     }
//   };

//   // ==========================================================
//   // CHANGE SELECTED CUSTOM LAYER
//   // ==========================================================

//   const changeSavedLayer = async (
//     layerId: string
//   ): Promise<void> => {
//     const selectedLayer = savedLayers.find(
//       (layer) => String(layer._id) === String(layerId)
//     );

//     if (!selectedLayer) {
//       toast.error("Please select a valid custom layer.");
//       return;
//     }

//     setSelectedLayerId(String(selectedLayer._id));
//     setBrandingMode("custom");

//     await saveDesignPreferences(
//       String(selectedLayer._id),
//       showMLS
//     );
//   };

//   // ==========================================================
//   // MLS TOGGLE
//   // ==========================================================

//   const handleShowMLSChange = async (
//     value: boolean
//   ): Promise<void> => {
//     setShowMLS(value);

//     await saveDesignPreferences(
//       brandingMode === "custom"
//         ? selectedLayerId || null
//         : null,
//       value
//     );
//   };

//   // ==========================================================
//   // UPLOAD AGENT PHOTO / BROKERAGE LOGO
//   // ==========================================================

//   const uploadLayerAsset = async (
//     file: File,
//     assetType: "agent" | "brokerage"
//   ): Promise<void> => {
//     if (!file) {
//       return;
//     }

//     if (!file.type.startsWith("image/")) {
//       toast.error("Please select an image file.");
//       return;
//     }

//     if (file.size > 10 * 1024 * 1024) {
//       toast.error("Image must be 10 MB or smaller.");
//       return;
//     }

//     try {
//       if (assetType === "agent") {
//         setUploadingAgentPhoto(true);
//       } else {
//         setUploadingBrokerageLogo(true);
//       }

//       const formData = new FormData();
//       formData.append("images", file);

//       const response = await axios.post(
//         `${API_URL}/api/socialpost/upload-social-images`,
//         formData,
//         {
//           headers: {
//             "Content-Type": "multipart/form-data",
//           },
//           timeout: 120000,
//         }
//       );

//       const urls: string[] =
//         response.data?.imageURLs ??
//         response.data?.urls ??
//         [];

//       const uploadedUrl = urls[0];

//       if (!uploadedUrl || typeof uploadedUrl !== "string") {
//         throw new Error(
//           "The server did not return an uploaded image URL."
//         );
//       }

//       if (assetType === "agent") {
//         setAgentPhotoUrl(uploadedUrl);
//       } else {
//         setBrokerageLogoUrl(uploadedUrl);
//       }

//       toast.success(
//         assetType === "agent"
//           ? "Agent photo uploaded successfully."
//           : "Brokerage logo uploaded successfully."
//       );
//     } catch (error: any) {
//       console.error("UPLOAD LAYER ASSET ERROR:", error);

//       toast.error(
//         error?.response?.data?.message ||
//           error?.message ||
//           "Failed to upload image."
//       );
//     } finally {
//       if (assetType === "agent") {
//         setUploadingAgentPhoto(false);
//       } else {
//         setUploadingBrokerageLogo(false);
//       }
//     }
//   };

//   // ==========================================================
//   // AGENT PHOTO INPUT HANDLER
//   // ==========================================================

//   const handleAgentPhotoUpload = (
//     event: React.ChangeEvent<HTMLInputElement>
//   ): void => {
//     const file = event.target.files?.[0];

//     if (file) {
//       void uploadLayerAsset(file, "agent");
//     }

//     // Allows the same file to be selected again.
//     event.target.value = "";
//   };

//   // ==========================================================
//   // BROKERAGE LOGO INPUT HANDLER
//   // ==========================================================

//   const handleBrokerageLogoUpload = (
//     event: React.ChangeEvent<HTMLInputElement>
//   ): void => {
//     const file = event.target.files?.[0];

//     if (file) {
//       void uploadLayerAsset(file, "brokerage");
//     }

//     event.target.value = "";
//   };

//     // ==========================================================
//   // BUILD CUSTOM LAYER ELEMENTS
//   // ==========================================================

//   const buildCustomLayerElements =
//     (): SocialDesignLayerElement[] => {
//       const elements: SocialDesignLayerElement[] = [];

//       // ======================================================
//       // TOP PROPERTY CARD
//       // ======================================================

//       if (customLayerForm.showTopPropertyCard) {
//         elements.push({
//           type: "rect",
//           enabled: true,
//           x: 285,
//           y: 32,
//           width: 647,
//           height: 205,
//           background: "rgba(20,20,20,0.72)",
//           opacity: 1,
//           borderRadius: 0,
//           zIndex: 1,
//         });

//         elements.push({
//           type: "rect",
//           enabled: true,
//           x: 285,
//           y: 32,
//           width: 647,
//           height: 3,
//           background: "#FFFFFF",
//           opacity: 1,
//           zIndex: 2,
//         });

//         // PROPERTY ADDRESS
//         elements.push({
//           type: "text",
//           enabled: true,
//           x: 310,
//           y: 48,
//           width: 590,
//           height: 42,
//           textKey: "address",
//           textTemplate: "{{address}}",
//           fontSize: 28,
//           fontWeight: 700,
//           fontFamily: "Arial",
//           color: "#FFFFFF",
//           opacity: 1,
//           textAlign: "left",
//           zIndex: 10,
//         });

//         // MLS NUMBER
//         if (customLayerForm.showMLS) {
//           elements.push({
//             type: "text",
//             enabled: true,
//             x: 310,
//             y: 88,
//             width: 400,
//             height: 28,
//             textKey: "mls",
//             textTemplate: "MLS® {{mls}}",
//             fontSize: 18,
//             fontWeight: 500,
//             fontFamily: "Arial",
//             color: "#FFFFFF",
//             opacity: 0.9,
//             textAlign: "left",
//             zIndex: 11,
//           });
//         }

//         // CITY
//         elements.push({
//           type: "text",
//           enabled: true,
//           x: 310,
//           y: 145,
//           width: 300,
//           height: 32,
//           textKey: "city",
//           textTemplate: "{{city}}",
//           fontSize: 20,
//           fontWeight: 600,
//           fontFamily: "Arial",
//           color: "#FFFFFF",
//           opacity: 0.95,
//           textAlign: "left",
//           zIndex: 12,
//         });

//         // BEDROOMS
//         if (customLayerForm.showBeds) {
//           elements.push({
//             type: "text",
//             enabled: true,
//             x: 610,
//             y: 145,
//             width: 130,
//             height: 32,
//             textKey: "beds",
//             textTemplate: "{{beds}} Beds",
//             fontSize: 20,
//             fontWeight: 600,
//             fontFamily: "Arial",
//             color: "#FFFFFF",
//             opacity: 0.95,
//             textAlign: "left",
//             zIndex: 13,
//           });
//         }

//         // BATHROOMS
//         if (customLayerForm.showBaths) {
//           elements.push({
//             type: "text",
//             enabled: true,
//             x: 760,
//             y: 145,
//             width: 130,
//             height: 32,
//             textKey: "baths",
//             textTemplate: "{{baths}} Baths",
//             fontSize: 20,
//             fontWeight: 600,
//             fontFamily: "Arial",
//             color: "#FFFFFF",
//             opacity: 0.95,
//             textAlign: "left",
//             zIndex: 14,
//           });
//         }

//         // SQUARE FOOTAGE
//         if (customLayerForm.showSqft) {
//           elements.push({
//             type: "text",
//             enabled: true,
//             x: 310,
//             y: 185,
//             width: 300,
//             height: 30,
//             textKey: "sqft",
//             textTemplate: "{{sqft}} Sq Ft",
//             fontSize: 19,
//             fontWeight: 600,
//             fontFamily: "Arial",
//             color: "#FFFFFF",
//             opacity: 0.9,
//             textAlign: "left",
//             zIndex: 15,
//           });
//         }

//         // PROPERTY TYPE
//         if (customLayerForm.showPropertyType) {
//           elements.push({
//             type: "text",
//             enabled: true,
//             x: 610,
//             y: 185,
//             width: 280,
//             height: 30,
//             textKey: "propertyType",
//             textTemplate: "{{propertyType}}",
//             fontSize: 18,
//             fontWeight: 500,
//             fontFamily: "Arial",
//             color: "#FFFFFF",
//             opacity: 0.85,
//             textAlign: "left",
//             zIndex: 16,
//           });
//         }
//       }

//       // ======================================================
//       // FOOTER BACKGROUNDS
//       // ======================================================

//       if (customLayerForm.footerEnabled) {
//         // LEFT FOOTER — PRICE
//         elements.push({
//           type: "rect",
//           enabled: true,
//           x: 0,
//           y: 1160,
//           width: 280,
//           height: 190,
//           background: "#FFFFFF",
//           opacity: 1,
//           zIndex: 30,
//         });

//         // RIGHT FOOTER — AGENT INFORMATION
//         elements.push({
//           type: "rect",
//           enabled: true,
//           x: 280,
//           y: 1160,
//           width: 800,
//           height: 190,
//           background:
//             customLayerForm.footerBackground || "#4B2B2B",
//           opacity: 1,
//           zIndex: 31,
//         });

//         // ====================================================
//         // PRICE
//         // ====================================================

//         if (customLayerForm.showPrice) {
//           elements.push({
//             type: "text",
//             enabled: true,
//             x: 25,
//             y: 1180,
//             width: 235,
//             height: 40,
//             textKey: "price",
//             textTemplate: "{{price}}",
//             fontSize: 30,
//             fontWeight: 700,
//             fontFamily: "Arial",
//             color: "#111111",
//             opacity: 1,
//             textAlign: "left",
//             zIndex: 32,
//           });
//         }

//         // ====================================================
//         // AGENT NAME
//         // ====================================================

//         if (customLayerForm.showAgentName) {
//           elements.push({
//             type: "text",
//             enabled: true,
//             x: 315,
//             y: 1180,
//             width: 470,
//             height: 45,
//             text: customLayerForm.agentName.trim(),
//             textKey: "agentName",
//             fontSize: 30,
//             fontWeight: 700,
//             fontFamily: "Arial",
//             color: "#FFFFFF",
//             opacity: 1,
//             textAlign: "left",
//             zIndex: 50,
//           });
//         }

//         // ====================================================
//         // PHONE
//         // ====================================================

//         if (customLayerForm.showPhone) {
//           elements.push({
//             type: "text",
//             enabled: true,
//             x: 315,
//             y: 1230,
//             width: 400,
//             height: 35,
//             text: customLayerForm.phone.trim(),
//             textKey: "agentPhone",
//             fontSize: 23,
//             fontWeight: 500,
//             fontFamily: "Arial",
//             color: "#FFFFFF",
//             opacity: 1,
//             textAlign: "left",
//             zIndex: 51,
//           });
//         }

//         // ====================================================
//         // REALTOR TEXT
//         // ====================================================

//         if (customLayerForm.showRealtorText) {
//           elements.push({
//             type: "text",
//             enabled: true,
//             x: 315,
//             y: 1270,
//             width: 400,
//             height: 30,
//             text: customLayerForm.realtorText.trim(),
//             textKey: "realtorText",
//             fontSize: 19,
//             fontWeight: 500,
//             fontFamily: "Arial",
//             color: "#FFFFFF",
//             opacity: 0.9,
//             textAlign: "left",
//             zIndex: 52,
//           });
//         }

//         // ====================================================
//         // AGENT PHOTO
//         // ====================================================

//         if (
//           customLayerForm.showAgentPhoto &&
//           agentPhotoUrl
//         ) {
//           elements.push({
//             type: "image",
//             enabled: true,
//             x: 25,
//             y: 1225,
//             width: 90,
//             height: 100,
//             assetKey: "agentPhoto",
//             assetUrl: agentPhotoUrl,
//             fit: "cover",
//             objectPosition: "center",
//             opacity: 1,
//             borderRadius: 8,
//             zIndex: 60,
//           });
//         }

//         // ====================================================
//         // BROKERAGE LOGO
//         // ====================================================

//         if (
//           customLayerForm.showBrokerageLogo &&
//           brokerageLogoUrl
//         ) {
//           elements.push({
//             type: "image",
//             enabled: true,
//             x: 130,
//             y: 1230,
//             width: 125,
//             height: 75,
//             assetKey: "diamondRealtyLogo",
//             assetUrl: brokerageLogoUrl,
//             fit: "contain",
//             objectPosition: "center",
//             opacity: 1,
//             zIndex: 61,
//           });
//         }
//       }

//       return elements;
//     };

    
//   // ==========================================================
//   // APPLY AGENT PROFILE TO LAYER ELEMENTS
//   // ==========================================================

//   const applyProfileToElements = (
//     elements: SocialDesignLayerElement[]
//   ): SocialDesignLayerElement[] => {
//     return elements.map((element) => {
//       const next = { ...element };

//       const key = String(next.textKey || "")
//         .trim()
//         .toLowerCase();

//       if (key === "agentname" || key === "name") {
//         next.text = customLayerForm.agentName.trim();
//       }

//       if (key === "phone" || key === "agentphone") {
//         next.text = customLayerForm.phone.trim();
//       }

//       if (
//         key === "agentrole" ||
//         key === "realtor" ||
//         key === "realtortext"
//       ) {
//         next.text = customLayerForm.realtorText.trim();
//       }

//       return next;
//     });
//   };

//   // ==========================================================
//   // APPLY UPLOADED ASSET URLS
//   // ==========================================================

//   const applyAssetsToElements = (
//     elements: SocialDesignLayerElement[]
//   ): SocialDesignLayerElement[] => {
//     return elements.map((element) => {
//       const next = { ...element };

//       const key = String(next.assetKey || "")
//         .trim()
//         .toLowerCase();

//       // Agent photo
//       if (
//         key === "agent" ||
//         key === "agentphoto" ||
//         key === "agent12"
//       ) {
//         if (agentPhotoUrl) {
//           next.assetKey = "agent12";
//           next.assetUrl = agentPhotoUrl;
//           next.fit = "contain";
//           next.objectPosition = "center bottom";

//           next.config = {
//             ...(next.config || {}),
//             transparent: true,
//             preserveAspectRatio: true,
//           };
//         }
//       }

//       // Brokerage logo
//       if (
//         key === "brokerage" ||
//         key === "diamondrealty" ||
//         key === "diamondrealtylogo"
//       ) {
//         if (brokerageLogoUrl) {
//           next.assetKey = "diamondRealtyLogo";
//           next.assetUrl = brokerageLogoUrl;
//           next.fit = "contain";
//           next.objectPosition = "center";
//         }
//       }

//       return next;
//     });
//   };

//   // ==========================================================
//   // OPEN CREATE LAYER MODAL
//   // ==========================================================

//   const openCreateLayerModal = (): void => {
//     setEditingLayerId(null);

//     setCustomLayerForm({
//       ...DEFAULT_CUSTOM_LAYER_FORM,
//     });

//     setAgentPhotoUrl("");
//     setBrokerageLogoUrl("");

//     setShowLayerModal(true);
//   };

//   // ==========================================================
//   // OPEN EDIT LAYER MODAL
//   // ==========================================================

//   const openEditLayerModal = (
//     layer: SocialDesignLayer
//   ): void => {
//     const profile = layer.profile || {};
//     const elements = layer.elements || [];

//     const findText = (
//       keys: string[],
//       fallback: string
//     ): string => {
//       const element = elements.find((item) =>
//         keys.includes(
//           String(item.textKey || "").toLowerCase()
//         )
//       );

//       return element?.text || fallback;
//     };

//     const agentName =
//       profile.agentName ||
//       findText(
//         ["agentname", "name"],
//         "PARTH BRAHMBHATT"
//       );

//     const phone =
//       profile.agentPhone ||
//       profile.phone ||
//       findText(
//         ["phone", "agentphone"],
//         "403-439-1555"
//       );

//     const realtorText =
//       profile.agentRole ||
//       profile.realtorText ||
//       findText(
//         ["agentrole", "realtor", "realtortext"],
//         "REALTOR®"
//       );

//     const findImage = (keys: string[]): string => {
//       const image = elements.find((item) =>
//         keys.includes(
//           String(item.assetKey || "").toLowerCase()
//         )
//       );

//       return image?.assetUrl || "";
//     };

//     const agentPhoto = findImage([
//       "agent",
//       "agentphoto",
//       "agent12",
//     ]);

//     const brokerageLogo = findImage([
//       "brokerage",
//       "diamondrealty",
//       "diamondrealtylogo",
//     ]);

//     setEditingLayerId(String(layer._id));

//     setCustomLayerForm((previous) => ({
//       ...DEFAULT_CUSTOM_LAYER_FORM,
//       ...previous,

//       name: layer.name || previous.name,
//       agentName,
//       phone,
//       realtorText,

//       showAgentName:
//         elements.some(
//           (item) =>
//             ["agentname", "name"].includes(
//               String(item.textKey || "").toLowerCase()
//             ) &&
//             item.enabled !== false
//         ) || Boolean(agentName),

//       showPhone:
//         elements.some(
//           (item) =>
//             ["phone", "agentphone"].includes(
//               String(item.textKey || "").toLowerCase()
//             ) &&
//             item.enabled !== false
//         ) || Boolean(phone),

//       showRealtorText:
//         elements.some(
//           (item) =>
//             [
//               "agentrole",
//               "realtor",
//               "realtortext",
//             ].includes(
//               String(item.textKey || "").toLowerCase()
//             ) &&
//             item.enabled !== false
//         ) || Boolean(realtorText),
//     }));

//     setAgentPhotoUrl(agentPhoto);
//     setBrokerageLogoUrl(brokerageLogo);

//     setShowLayerModal(true);
//   };

//   // ==========================================================
//   // SAVE CREATE / EDIT LAYER
//   // ==========================================================

//   const saveLayer = async (): Promise<void> => {
//     const name = customLayerForm.name.trim();

//     if (!name) {
//       toast.error("Please enter a layer name.");
//       return;
//     }

//     if (!customLayerForm.agentName.trim()) {
//       toast.error("Please enter agent name.");
//       return;
//     }

//     if (!customLayerForm.phone.trim()) {
//       toast.error("Please enter phone number.");
//       return;
//     }

//     if (!customLayerForm.realtorText.trim()) {
//       toast.error("Please enter REALTOR text.");
//       return;
//     }

//     if (
//       customLayerForm.showAgentPhoto &&
//       !agentPhotoUrl &&
//       !editingLayerId
//     ) {
//       toast.error(
//         "Please upload an agent photo or turn Agent Photo off."
//       );
//       return;
//     }

//     if (
//       customLayerForm.showBrokerageLogo &&
//       !brokerageLogoUrl &&
//       !editingLayerId
//     ) {
//       toast.error(
//         "Please upload a brokerage logo or turn Brokerage Logo off."
//       );
//       return;
//     }

//     try {
//       setSavingLayer(true);

//       let elements = buildCustomLayerElements();

//       elements = applyProfileToElements(elements);
//       elements = applyAssetsToElements(elements);

//       const payload = {
//         name,
//         type: "custom",
//         description: "RealtorParth custom social design layer",
//         showMLS: customLayerForm.showMLS,

//         profile: {
//           agentName: customLayerForm.agentName.trim(),
//           agentPhone: customLayerForm.phone.trim(),
//           phone: customLayerForm.phone.trim(),
//           agentRole: customLayerForm.realtorText.trim(),
//           realtor: customLayerForm.realtorText.trim(),
//           realtorText: customLayerForm.realtorText.trim(),
//         },

//         agentName: customLayerForm.agentName.trim(),
//         agentPhone: customLayerForm.phone.trim(),
//         phone: customLayerForm.phone.trim(),
//         agentRole: customLayerForm.realtorText.trim(),
//         realtor: customLayerForm.realtorText.trim(),
//         realtorText: customLayerForm.realtorText.trim(),

//         elements,
//       };

//       const response = editingLayerId
//         ? await axios.put(
//             `${API_URL}/api/socialpost/design-layers/${editingLayerId}`,
//             payload,
//             { timeout: 30000 }
//           )
//         : await axios.post(
//             `${API_URL}/api/socialpost/design-layers`,
//             payload,
//             { timeout: 30000 }
//           );

//       const savedLayer =
//         response.data?.layer ??
//         response.data?.data;

//       if (!savedLayer?._id) {
//         throw new Error(
//           "Server did not return the saved design layer."
//         );
//       }

//       setSavedLayers((previous) => {
//         const exists = previous.some(
//           (item) =>
//             String(item._id) === String(savedLayer._id)
//         );

//         return exists
//           ? previous.map((item) =>
//               String(item._id) === String(savedLayer._id)
//                 ? savedLayer
//                 : item
//             )
//           : [...previous, savedLayer];
//       });

//       setSelectedLayerId(String(savedLayer._id));
//       setBrandingMode("custom");

//       setShowMLS(Boolean(savedLayer.showMLS));

//       await saveDesignPreferences(
//         String(savedLayer._id),
//         Boolean(savedLayer.showMLS)
//       );

//       setShowLayerModal(false);

//       toast.success(
//         editingLayerId
//           ? "Layer updated successfully."
//           : "Layer created successfully."
//       );
//     } catch (error: any) {
//       console.error("SAVE LAYER ERROR:", error);

//       toast.error(
//         error?.response?.data?.message ||
//           error?.message ||
//           "Failed to save layer."
//       );
//     } finally {
//       setSavingLayer(false);
//     }
//   };

//   // ==========================================================
//   // DELETE CUSTOM LAYER
//   // ==========================================================

//   const deleteCustomLayer = async (
//     layer: SocialDesignLayer
//   ): Promise<void> => {
//     if (layer.isDefault) {
//       toast.error("The default layer cannot be deleted.");
//       return;
//     }

//     const confirmed = window.confirm(
//       `Delete "${layer.name}"?`
//     );

//     if (!confirmed) {
//       return;
//     }

//     try {
//       await axios.delete(
//         `${API_URL}/api/socialpost/design-layers/${layer._id}`,
//         { timeout: 30000 }
//       );

//       setSavedLayers((previous) =>
//         previous.filter(
//           (item) =>
//             String(item._id) !== String(layer._id)
//         )
//       );

//       if (
//         String(selectedLayerId) === String(layer._id)
//       ) {
//         setSelectedLayerId("");

//         if (brandingMode === "custom") {
//           setBrandingMode("ai");
//         }

//         await saveDesignPreferences(null, showMLS);
//       }

//       toast.success("Design layer deleted.");
//     } catch (error: any) {
//       console.error("DELETE DESIGN LAYER ERROR:", error);

//       toast.error(
//         error?.response?.data?.message ||
//           "Failed to delete layer."
//       );
//     }
//   };

  
//   // ==========================================================
//   // PLATFORM SELECTION
//   // ==========================================================

//   const togglePlatform = (platform: string): void => {
//     setPlatforms((previous) =>
//       previous.includes(platform)
//         ? previous.filter((item) => item !== platform)
//         : [...previous, platform]
//     );
//   };

//   // ==========================================================
//   // CLEAR REFERENCE IMAGE
//   // ==========================================================

//   const clearReferenceImage = (): void => {
//     if (referenceImage?.preview) {
//       URL.revokeObjectURL(referenceImage.preview);
//     }

//     setReferenceImage(null);
//     setDesignPrompt("");
//     setDesignStep(1);
//   };

//   // ==========================================================
//   // PROCESS REFERENCE IMAGE
//   // ==========================================================

//   const processReferenceImage = (file: File): void => {
//     if (!file) return;

//     if (!file.type.startsWith("image/")) {
//       toast.error("Please select an image file.");
//       return;
//     }

//     if (file.size > 10 * 1024 * 1024) {
//       toast.error(
//         "Reference image must be 10 MB or smaller."
//       );
//       return;
//     }

//     if (referenceImage?.preview) {
//       URL.revokeObjectURL(referenceImage.preview);
//     }

//     const preview = URL.createObjectURL(file);

//     setReferenceImage({
//       file,
//       preview,
//     });

//     setDesignPrompt("");
//     setDesignStep(1);

//     toast.success("Reference design added.");
//   };

//   // ==========================================================
//   // REFERENCE IMAGE INPUT
//   // ==========================================================

//   const handleReferenceUpload = (
//     event: React.ChangeEvent<HTMLInputElement>
//   ): void => {
//     const file = event.target.files?.[0];

//     if (file) {
//       processReferenceImage(file);
//     }

//     // Allow selecting the same file again.
//     event.target.value = "";
//   };

//   // ==========================================================
//   // REFERENCE IMAGE DRAG ENTER
//   // ==========================================================

//   const handleReferenceDragEnter = (
//     event: React.DragEvent<HTMLDivElement>
//   ): void => {
//     event.preventDefault();
//     event.stopPropagation();

//     setIsDraggingReference(true);
//   };

//   // ==========================================================
//   // REFERENCE IMAGE DRAG OVER
//   // ==========================================================

//   const handleReferenceDragOver = (
//     event: React.DragEvent<HTMLDivElement>
//   ): void => {
//     event.preventDefault();
//     event.stopPropagation();

//     event.dataTransfer.dropEffect = "copy";

//     setIsDraggingReference(true);
//   };

//   // ==========================================================
//   // REFERENCE IMAGE DRAG LEAVE
//   // ==========================================================

//   const handleReferenceDragLeave = (
//     event: React.DragEvent<HTMLDivElement>
//   ): void => {
//     event.preventDefault();
//     event.stopPropagation();

//     setIsDraggingReference(false);
//   };

//   // ==========================================================
//   // REFERENCE IMAGE DROP
//   // ==========================================================

//   const handleReferenceDrop = (
//     event: React.DragEvent<HTMLDivElement>
//   ): void => {
//     event.preventDefault();
//     event.stopPropagation();

//     setIsDraggingReference(false);

//     const file = event.dataTransfer.files?.[0];

//     if (file) {
//       processReferenceImage(file);
//     }
//   };

//   // ==========================================================
//   // ANALYZE REFERENCE DESIGN
//   // ==========================================================

//   const analyzeDesign = async (): Promise<void> => {
//     if (!referenceImage?.file) {
//       toast.error(
//         "Please upload a reference image first."
//       );
//       return;
//     }

//     try {
//       setAnalyzingDesign(true);

//       const formData = new FormData();

//       formData.append(
//         "referenceImage",
//         referenceImage.file
//       );

//       const response = await axios.post(
//         `${API_URL}/api/socialpost/analyze-design`,
//         formData,
//         {
//           headers: {
//             "Content-Type": "multipart/form-data",
//           },
//           timeout: 120000,
//         }
//       );

//       const data = response.data;

//       if (!data?.success || !data?.prompt) {
//         throw new Error(
//           data?.message ||
//             "AI could not analyze the design."
//         );
//       }

//       setDesignPrompt(data.prompt);
//       setDesignStep(2);

//       toast.success("Design analyzed successfully.");
//     } catch (error: any) {
//       console.error("DESIGN ANALYSIS ERROR:", error);

//       toast.error(
//         error?.response?.data?.message ||
//           error?.message ||
//           "Failed to analyze design."
//       );
//     } finally {
//       setAnalyzingDesign(false);
//     }
//   };

//   // ==========================================================
//   // GENERATE AI DESIGN
//   // ==========================================================

//   const generateAIDesign = async (): Promise<void> => {
//     if (!referenceImage?.file) {
//       toast.error("Please upload a reference image.");
//       return;
//     }

//     if (!designPrompt.trim()) {
//       toast.error(
//         "Please generate or enter a design prompt."
//       );
//       return;
//     }

//     if (
//       brandingMode === "custom" &&
//       !selectedLayerId
//     ) {
//       toast.error("Please select a custom layer.");
//       return;
//     }

//     try {
//       setGeneratingDesign(true);
//       setLoading(true);

//       setResult(null);
//       setImages([]);

//       const selected = savedLayers.find(
//         (layer) =>
//           String(layer._id) === String(selectedLayerId)
//       );

//       const profile = selected?.profile || {};
//       const formData = new FormData();

//       // Reference image
//       formData.append(
//         "referenceImage",
//         referenceImage.file
//       );

//       // Optional MLS number
//       formData.append(
//         "mls",
//         mls.trim().toUpperCase()
//       );

//       // Design prompt
//       formData.append(
//         "prompt",
//         designPrompt.trim()
//       );

//       // Branding mode: none, default, custom, or ai
//       formData.append(
//         "brandingMode",
//         brandingMode
//       );

//       if (
//         brandingMode === "custom" &&
//         selectedLayerId
//       ) {
//         formData.append(
//           "layerId",
//           selectedLayerId
//         );
//       }

//       formData.append(
//         "useDefaultLayer",
//         String(brandingMode === "default")
//       );

//       formData.append(
//         "noLayer",
//         String(brandingMode === "none")
//       );

//       formData.append(
//         "aiGeneratedLayer",
//         String(brandingMode === "ai")
//       );

//       formData.append(
//         "showMLS",
//         String(showMLS && Boolean(mls.trim()))
//       );

//       // Agent information
//       const agentName =
//         profile.agentName ||
//         "PARTH BRAHMBHATT";

//       const agentPhone =
//         profile.agentPhone ||
//         profile.phone ||
//         "403-439-1555";

//       const agentRole =
//         profile.agentRole ||
//         profile.realtor ||
//         profile.realtorText ||
//         "REALTOR";

//       formData.append("agentName", agentName);
//       formData.append("agentPhone", agentPhone);
//       formData.append("phone", agentPhone);
//       formData.append("agentRole", agentRole);
//       formData.append("realtor", agentRole);
//       formData.append("realtorText", agentRole);

//       // IMPORTANT:
//       // The backend must implement this route and return
//       // { success: true, imageURL: "..." }.
//       const response = await axios.post(
//         `${API_URL}/api/socialpost/generate-design`,
//         formData,
//         {
//           headers: {
//             "Content-Type": "multipart/form-data",
//           },
//           timeout: 300000,
//         }
//       );

//       const data = response.data;

//       if (!data?.success || !data?.imageURL) {
//         throw new Error(
//           data?.message ||
//             "AI design generation failed."
//         );
//       }

//       const generatedResult: ResultData = {
//         topic:
//           data.topic ||
//           data.property?.address ||
//           data.property?.propertyAddress ||
//           (mls.trim()
//             ? mls.trim().toUpperCase()
//             : "AI Property Design"),

//         caption: data.caption || "",
//         imageURL: data.imageURL,
//         property: data.property,
//         prompt: data.prompt || designPrompt,
//         aspectRatio: data.aspectRatio || "4:5",
//         model: data.model,
//         sourcePropertyImage: data.sourcePropertyImage,

//         brandingMode,

//         layerId:
//           data.layer?.id ||
//           data.layerId ||
//           (brandingMode === "custom"
//             ? selectedLayerId
//             : undefined),

//         layerName:
//           data.layer?.name ||
//           data.layerName ||
//           (brandingMode === "custom"
//             ? selected?.name
//             : brandingMode === "default"
//               ? "Default Layer"
//               : brandingMode === "ai"
//                 ? "AI Generated Layer"
//                 : "No Layer"),

//         aiGeneratedLayer: Boolean(
//           data.aiGeneratedLayer ||
//             brandingMode === "ai"
//         ),

//         showMLS:
//           data.layer?.showMLS ??
//           (showMLS && Boolean(mls.trim())),
//       };

//       setResult(generatedResult);
//       setImages([data.imageURL]);
//       setDesignStep(3);

//       toast.success(
//         "AI property design generated successfully."
//       );
//     } catch (error: any) {
//       console.error(
//         "AI DESIGN GENERATION ERROR:",
//         error
//       );

//       toast.error(
//         error?.response?.data?.message ||
//           error?.message ||
//           "Failed to generate AI design."
//       );
//     } finally {
//       setGeneratingDesign(false);
//       setLoading(false);
//     }
//   };

  
//   // ==========================================================
//   // GENERATE POST
//   // ==========================================================

//   const generatePost = async (): Promise<void> => {
//     // AI reference-design workflow
//     if (mode === "ai-design") {
//       if (!referenceImage) {
//         toast.error("Please upload a reference image first.");
//         return;
//       }

//       if (!designPrompt.trim()) {
//         await analyzeDesign();
//         return;
//       }

//       await generateAIDesign();
//       return;
//     }

//     if (mode === "topic" && !topic.trim()) {
//       toast.error("Please enter a topic.");
//       return;
//     }

//     if (mode === "mls" && !mls.trim()) {
//       toast.error("Please enter an MLS® number.");
//       return;
//     }

//     try {
//       setLoading(true);
//       setResult(null);
//       setImages([]);

//       let response;

//       if (mode === "topic") {
//         response = await axios.post(
//           `${API_URL}/api/socialpost/generate`,
//           { topic: topic.trim() },
//           { timeout: 120000 }
//         );
//       } else {
//         response = await axios.post(
//           `${API_URL}/api/socialpost/generate-property`,
//           { mls: mls.trim().toUpperCase() },
//           { timeout: 180000 }
//         );
//       }

//       const data = response.data;

//       if (!data?.success) {
//         throw new Error(
//           data?.message || "Post generation failed."
//         );
//       }

//       setResult({
//         topic: data.topic || "",
//         caption: data.caption || "",
//         imageURL: data.imageURL || "",
//         property: data.property,
//         sourcePropertyImage: data.sourcePropertyImage,
//       });

//       if (data.imageURL) {
//         setImages([data.imageURL]);
//       }

//       toast.success("Post generated successfully.");
//     } catch (error: any) {
//       console.error("GENERATE POST ERROR:", error);

//       toast.error(
//         error?.response?.data?.message ||
//           error?.message ||
//           "Failed to generate post."
//       );
//     } finally {
//       setLoading(false);
//     }
//   };

//   // ==========================================================
//   // COPY CAPTION
//   // ==========================================================

//   const copyCaption = (): void => {
//     if (!result?.caption) {
//       toast.error("No caption available to copy.");
//       return;
//     }

//     navigator.clipboard
//       .writeText(result.caption)
//       .then(() => toast.success("Caption copied."))
//       .catch(() => toast.error("Unable to copy caption."));
//   };

//   // ==========================================================
//   // DOWNLOAD GENERATED IMAGE
//   // ==========================================================

//   const downloadImage = async (
//     imageUrl?: string
//   ): Promise<void> => {
//     const url =
//       imageUrl ||
//       result?.imageURL ||
//       images[0];

//     if (!url) {
//       toast.error("No image available to download.");
//       return;
//     }

//     let blobUrl: string | null = null;

//     try {
//       const response = await fetch(url);

//       if (!response.ok) {
//         throw new Error("Unable to download image.");
//       }

//       const blob = await response.blob();
//       blobUrl = URL.createObjectURL(blob);

//       const link = document.createElement("a");
//       link.href = blobUrl;
//       link.download =
//         `realtorparth-social-design-${Date.now()}.png`;

//       document.body.appendChild(link);
//       link.click();
//       link.remove();

//       toast.success("Image downloaded.");
//     } catch (error) {
//       console.error("DOWNLOAD IMAGE ERROR:", error);

//       // Fallback for remote hosts that block browser fetch.
//       try {
//         const link = document.createElement("a");
//         link.href = url;
//         link.download =
//           `realtorparth-social-design-${Date.now()}.png`;
//         link.target = "_blank";
//         link.rel = "noopener noreferrer";

//         document.body.appendChild(link);
//         link.click();
//         link.remove();

//         toast.success("Opening image for download.");
//       } catch {
//         toast.error("Unable to download image.");
//       }
//     } finally {
//       if (blobUrl) {
//         URL.revokeObjectURL(blobUrl);
//       }
//     }
//   };

//   // ==========================================================
//   // UPLOAD ADDITIONAL POST IMAGES
//   // ==========================================================

//   const handleImageUpload = async (
//     event: React.ChangeEvent<HTMLInputElement>
//   ): Promise<void> => {
//     try {
//       const files = Array.from(
//         event.target.files || []
//       );

//       if (!files.length) {
//         return;
//       }

//       if (images.length + files.length > 10) {
//         toast.error("Maximum 10 images allowed.");
//         return;
//       }

//       for (const file of files) {
//         if (!file.type.startsWith("image/")) {
//           toast.error(`${file.name} is not an image.`);
//           return;
//         }

//         if (file.size > 10 * 1024 * 1024) {
//           toast.error(`${file.name} exceeds 10 MB.`);
//           return;
//         }
//       }

//       const formData = new FormData();

//       files.forEach((file) => {
//         formData.append("images", file);
//       });

//       setLoading(true);

//       const response = await axios.post(
//         `${API_URL}/api/socialpost/upload-social-images`,
//         formData,
//         {
//           headers: {
//             "Content-Type": "multipart/form-data",
//           },
//           timeout: 120000,
//         }
//       );

//       const urls: string[] =
//         response.data?.imageURLs ??
//         response.data?.urls ??
//         [];

//       if (!Array.isArray(urls) || urls.length === 0) {
//         throw new Error(
//           "No uploaded image URLs returned."
//         );
//       }

//       setImages((previous) => [
//         ...previous,
//         ...urls,
//       ]);

//       toast.success(
//         `${urls.length} image${urls.length === 1 ? "" : "s"} uploaded.`
//       );
//     } catch (error: any) {
//       console.error("UPLOAD IMAGES ERROR:", error);

//       toast.error(
//         error?.response?.data?.message ||
//           error?.message ||
//           "Failed to upload images."
//       );
//     } finally {
//       setLoading(false);
//       event.target.value = "";
//     }
//   };

//   // ==========================================================
//   // REMOVE IMAGE
//   // ==========================================================

//   const removeImage = (index: number): void => {
//     setImages((previous) =>
//       previous.filter(
//         (_, currentIndex) => currentIndex !== index
//       )
//     );
//   };

//   // ==========================================================
//   // SCHEDULE POST
//   // ==========================================================

//   const uploadPost = async (): Promise<void> => {
//     if (!result) {
//       toast.error("Please generate a post first.");
//       return;
//     }

//     if (!selectedDate) {
//       toast.error("Please select a publish date and time.");
//       return;
//     }

//     if (selectedDate.getTime() <= Date.now()) {
//       toast.error(
//         "Please select a future publish date and time."
//       );
//       return;
//     }

//     if (platforms.length === 0) {
//       toast.error("Please select at least one platform.");
//       return;
//     }

//     if (images.length === 0) {
//       toast.error("Please add at least one image.");
//       return;
//     }

//     try {
//       setLoading(true);

//       const response = await axios.post(
//         `${API_URL}/api/socialpost/schedule`,
//         {
//           topic: result.topic,
//           caption: result.caption,
//           images,
//           platforms,
//           publishDate: selectedDate,
//           property: result.property,
//           prompt: result.prompt || "",
//           aspectRatio: result.aspectRatio || "",
//           model: result.model || "",
//           sourcePropertyImage:
//             result.sourcePropertyImage || "",

//           brandingMode:
//             result.brandingMode || brandingMode,

//           layerId:
//             result.layerId ||
//             (result.brandingMode === "custom"
//               ? selectedLayerId
//               : null),

//           layerName: result.layerName || "",
//           showMLS: result.showMLS ?? false,
//           aiGeneratedLayer: Boolean(
//             result.aiGeneratedLayer
//           ),
//         },
//         { timeout: 60000 }
//       );

//       if (!response.data?.success) {
//         throw new Error(
//           response.data?.message ||
//             "Failed to schedule post."
//         );
//       }

//       setScheduledCount((previous) => previous + 1);

//       setResult(null);
//       setTopic("");
//       setMls("");
//       setMode("topic");
//       setPlatforms([]);
//       setImages([]);
//       setSelectedDate(new Date());

//       clearReferenceImage();

//       toast.success("Post scheduled successfully.");
//     } catch (error: any) {
//       console.error("SCHEDULE ERROR:", error);

//       toast.error(
//         error?.response?.data?.message ||
//           error?.message ||
//           "Failed to schedule post."
//       );
//     } finally {
//       setLoading(false);
//     }
//   };

//   // ==========================================================
//   // CHANGE GENERATION MODE
//   // ==========================================================

//   const changeMode = (nextMode: Mode): void => {
//     setMode(nextMode);

//     if (nextMode !== "ai-design") {
//       setDesignStep(1);
//     }
//   };

//   // ==========================================================
//   // AI DESIGN BUTTON LABEL
//   // ==========================================================

//   const getDesignStepLabel = (): string => {
//     if (generatingDesign) {
//       return "Generating Design...";
//     }

//     if (analyzingDesign) {
//       return "Analyzing Reference...";
//     }

//     if (!referenceImage) {
//       return "Upload Reference";
//     }

//     if (!designPrompt.trim()) {
//       return "Analyze Design";
//     }

//     return "Generate Property Design";
//   };

//   // ==========================================================
//   // SELECTED LAYER
//   // ==========================================================

//   const selectedLayer = savedLayers.find(
//     (layer) =>
//       String(layer._id) === String(selectedLayerId)
//   );

//   // ==========================================================
//   // BRANDING DESCRIPTION
//   // ==========================================================

//   const getBrandingDescription = (): string => {
//     switch (brandingMode) {
//       case "none":
//         return "AI image only — no branding layer";

//       case "default":
//         return "RealtorParth default branding";

//       case "custom":
//         return selectedLayer
//           ? `Using ${selectedLayer.name}`
//           : "Select a saved layer";

//       case "ai":
//       default:
//         return "AI will automatically create the best layer";
//     }
//   };

  
//   // ==========================================================
//   // RENDER — PART 1
//   // ==========================================================

//   return (
//     <div className="space-y-6">
//       {/* HEADER */}
//       <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
//         <div>
//           <h1 className="text-3xl font-bold text-charcoal-dark">
//             AI Social Post Creator
//           </h1>

//           <p className="text-gray-500 mt-1">
//             Create professional real-estate social media content in a few clicks.
//           </p>
//         </div>

//         <div className="flex items-center gap-3">
//           <button
//             type="button"
//             onClick={() => navigate("/scheduledpost")}
//             className="relative flex items-center justify-center gap-2 px-5 py-3 border border-gray-300 text-charcoal-dark rounded-xl hover:border-[#B8860B] hover:text-[#B8860B] transition-colors"
//           >
//             <CalendarDays className="w-5 h-5" />
//             Scheduled Posts

//             {scheduledCount > 0 && (
//               <span className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-[#B8860B] text-white text-xs font-bold flex items-center justify-center shadow-lg">
//                 {scheduledCount}
//               </span>
//             )}
//           </button>

//           <button
//             type="button"
//             onClick={generatePost}
//             disabled={
//               loading ||
//               analyzingDesign ||
//               generatingDesign
//             }
//             className="flex items-center justify-center gap-2 px-5 py-3 bg-[#B8860B] text-white rounded-xl hover:bg-[#996515] transition-colors shadow-sm disabled:opacity-50"
//           >
//             {loading ||
//             analyzingDesign ||
//             generatingDesign ? (
//               <>
//                 <Loader2 className="w-5 h-5 animate-spin" />
//                 {mode === "ai-design"
//                   ? getDesignStepLabel()
//                   : "Generating..."}
//               </>
//             ) : (
//               <>
//                 {mode === "ai-design" ? (
//                   <Wand2 className="w-5 h-5" />
//                 ) : (
//                   <Sparkles className="w-5 h-5" />
//                 )}

//                 {mode === "ai-design"
//                   ? getDesignStepLabel()
//                   : "Generate Post"}
//               </>
//             )}
//           </button>
//         </div>
//       </div>

//       {/* INPUT CARD */}
//       <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6">
//         {/* MODE SELECTOR */}
//         <div className="flex flex-wrap items-center gap-2 mb-6">
//           <button
//             type="button"
//             onClick={() => changeMode("topic")}
//             className={`px-5 py-2.5 rounded-xl font-semibold transition-all ${
//               mode === "topic"
//                 ? "bg-[#B8860B] text-white shadow"
//                 : "bg-gray-100 text-gray-700 hover:bg-gray-200"
//             }`}
//           >
//             Topic
//           </button>

//           <button
//             type="button"
//             onClick={() => changeMode("mls")}
//             className={`px-5 py-2.5 rounded-xl font-semibold transition-all ${
//               mode === "mls"
//                 ? "bg-[#B8860B] text-white shadow"
//                 : "bg-gray-100 text-gray-700 hover:bg-gray-200"
//             }`}
//           >
//             MLS® Number
//           </button>

//           <button
//             type="button"
//             onClick={() => changeMode("ai-design")}
//             className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold transition-all ${
//               mode === "ai-design"
//                 ? "bg-[#B8860B] text-white shadow"
//                 : "bg-gray-100 text-gray-700 hover:bg-gray-200"
//             }`}
//           >
//             <Wand2 className="w-4 h-4" />
//             AI Design
//           </button>
//         </div>

//         {/* TOPIC MODE */}
//         {mode === "topic" && (
//           <div>
//             <label className="block text-sm font-semibold text-gray-700 mb-3">
//               Post Topic
//             </label>

//             <textarea
//               rows={4}
//               value={topic}
//               onChange={(event) =>
//                 setTopic(event.target.value)
//               }
//               placeholder="Example: Calgary luxury condos market update"
//               className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:border-[#B8860B] focus:ring-2 focus:ring-[#B8860B]/20 outline-none resize-none"
//             />
//           </div>
//         )}

//         {/* MLS MODE */}
//         {mode === "mls" && (
//           <div>
//             <label className="block text-sm font-semibold text-gray-700 mb-3">
//               MLS® Number
//             </label>

//             <input
//               type="text"
//               value={mls}
//               onChange={(event) =>
//                 setMls(event.target.value.toUpperCase())
//               }
//               placeholder="Example: A2234567"
//               className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:border-[#B8860B] focus:ring-2 focus:ring-[#B8860B]/20 outline-none"
//             />

//             <p className="mt-2 text-sm text-gray-500">
//               Enter the MLS® number to generate the property creative.
//             </p>
//           </div>
//         )}

//         {/* AI DESIGN MODE */}
//         {mode === "ai-design" && (
//           <div className="space-y-6">
//             {/* STEP INDICATOR */}
//             <div className="flex items-center gap-3">
//               {[
//                 { number: 1, title: "Reference" },
//                 { number: 2, title: "Design" },
//                 { number: 3, title: "Generate" },
//               ].map((step, index) => {
//                 const active = designStep >= step.number;

//                 return (
//                   <React.Fragment key={step.number}>
//                     <div
//                       className={`flex items-center gap-2 ${
//                         active
//                           ? "text-[#B8860B]"
//                           : "text-gray-400"
//                       }`}
//                     >
//                       <div
//                         className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
//                           active
//                             ? "bg-[#B8860B] text-white"
//                             : "bg-gray-100 text-gray-400"
//                         }`}
//                       >
//                         {active &&
//                         designStep > step.number ? (
//                           <Check className="w-4 h-4" />
//                         ) : (
//                           step.number
//                         )}
//                       </div>

//                       <span className="text-sm font-semibold hidden sm:block">
//                         {step.title}
//                       </span>
//                     </div>

//                     {index < 2 && (
//                       <div className="flex-1 h-px bg-gray-200" />
//                     )}
//                   </React.Fragment>
//                 );
//               })}
//             </div>

//             {/* REFERENCE IMAGE */}
//             <div>
//               <label className="block text-sm font-semibold text-gray-700 mb-3">
//                 Reference Design
//               </label>

//               {!referenceImage ? (
//                 <div
//                   onDragEnter={handleReferenceDragEnter}
//                   onDragOver={handleReferenceDragOver}
//                   onDragLeave={handleReferenceDragLeave}
//                   onDrop={handleReferenceDrop}
//                   onClick={() =>
//                     referenceInputRef.current?.click()
//                   }
//                   className={`cursor-pointer rounded-2xl border-2 border-dashed transition-all p-10 ${
//                     isDraggingReference
//                       ? "border-[#B8860B] bg-[#B8860B]/10"
//                       : "border-gray-300 bg-gray-50 hover:border-[#B8860B] hover:bg-[#B8860B]/5"
//                   }`}
//                 >
//                   <input
//                     ref={referenceInputRef}
//                     type="file"
//                     accept="image/*"
//                     hidden
//                     onChange={handleReferenceUpload}
//                   />

//                   <div className="flex flex-col items-center text-center">
//                     <div className="w-16 h-16 rounded-2xl bg-[#B8860B]/10 flex items-center justify-center mb-4">
//                       {isDraggingReference ? (
//                         <ImagePlus className="w-8 h-8 text-[#B8860B]" />
//                       ) : (
//                         <Upload className="w-8 h-8 text-[#B8860B]" />
//                       )}
//                     </div>

//                     <h3 className="font-semibold text-gray-800 text-lg">
//                       Upload Reference Design
//                     </h3>

//                     <p className="text-sm text-gray-500 mt-2">
//                       Drag &amp; drop or click to browse
//                     </p>

//                     <p className="text-xs text-gray-400 mt-2">
//                       PNG, JPG, JPEG • Maximum 10MB
//                     </p>
//                   </div>
//                 </div>
//               ) : (
//                 <div className="rounded-2xl border border-gray-200 bg-gray-50 overflow-hidden">
//                   <div className="relative">
//                     <img
//                       src={referenceImage.preview}
//                       alt="Reference design preview"
//                       className="w-full max-h-[600px] object-contain bg-gray-100"
//                     />

//                     <button
//                       type="button"
//                       onClick={clearReferenceImage}
//                       className="absolute top-4 right-4 w-10 h-10 rounded-full bg-black/70 text-white flex items-center justify-center hover:bg-black"
//                     >
//                       <X className="w-5 h-5" />
//                     </button>
//                   </div>

//                   <div className="p-4 flex flex-wrap items-center justify-between gap-3">
//                     <div>
//                       <p className="font-semibold text-gray-800">
//                         {referenceImage.file.name}
//                       </p>

//                       <p className="text-xs text-gray-500 mt-1">
//                         {(
//                           referenceImage.file.size /
//                           (1024 * 1024)
//                         ).toFixed(2)}{" "}
//                         MB
//                       </p>
//                     </div>

//                     <button
//                       type="button"
//                       onClick={analyzeDesign}
//                       disabled={analyzingDesign}
//                       className="flex items-center gap-2 px-5 py-3 bg-[#B8860B] text-white rounded-xl hover:bg-[#996515] disabled:opacity-50"
//                     >
//                       {analyzingDesign ? (
//                         <>
//                           <Loader2 className="w-4 h-4 animate-spin" />
//                           Analyzing...
//                         </>
//                       ) : (
//                         <>
//                           <Sparkles className="w-4 h-4" />
//                           Analyze Design
//                         </>
//                       )}
//                     </button>
//                   </div>
//                 </div>
//               )}
//             </div>

//             {/* AI PROMPT */}
//             {designPrompt && (
//               <div className="rounded-2xl border border-[#B8860B]/20 bg-[#B8860B]/5 p-5">
//                 <div className="flex items-center justify-between gap-3 mb-3">
//                   <div>
//                     <h3 className="font-semibold text-gray-800 flex items-center gap-2">
//                       <Sparkles className="w-5 h-5 text-[#B8860B]" />
//                       AI Design Instructions
//                     </h3>

//                     <p className="text-sm text-gray-500 mt-1">
//                       Review or edit before generating.
//                     </p>
//                   </div>

//                   <button
//                     type="button"
//                     onClick={analyzeDesign}
//                     disabled={analyzingDesign}
//                     className="flex items-center gap-2 px-3 py-2 rounded-lg border border-gray-200 bg-white text-gray-700 hover:border-[#B8860B] hover:text-[#B8860B]"
//                   >
//                     <RefreshCw className="w-4 h-4" />
//                     Regenerate
//                   </button>
//                 </div>

//                 <textarea
//                   value={designPrompt}
//                   onChange={(event) => {
//                     setDesignPrompt(event.target.value);
//                     setDesignStep(2);
//                   }}
//                   rows={10}
//                   className="w-full px-4 py-3 rounded-xl border border-gray-300 bg-white focus:border-[#B8860B] focus:ring-2 focus:ring-[#B8860B]/20 outline-none resize-y text-sm leading-6"
//                 />

//                 <div className="flex items-center justify-between mt-4">
//                   <span className="text-xs text-gray-400">
//                     {designPrompt.length} characters
//                   </span>

//                   <button
//                     type="button"
//                     onClick={() =>
//                       navigator.clipboard
//                         .writeText(designPrompt)
//                         .then(() =>
//                           toast.success("Prompt copied")
//                         )
//                     }
//                     className="flex items-center gap-2 text-sm text-gray-600 hover:text-[#B8860B]"
//                   >
//                     <Copy className="w-4 h-4" />
//                     Copy Prompt
//                   </button>
//                 </div>
//               </div>
//             )}
//           </div>
//         )}
//       </div>

//       {/* ======================================================
//           BRANDING OPTIONS — AI DESIGN MODE
//       ====================================================== */}

//       {mode === "ai-design" && designPrompt && (
//         <div className="rounded-2xl border border-gray-200 bg-white p-5 space-y-5">
//           <div>
//             <h3 className="font-semibold text-gray-800">
//               Branding & Design Layer
//             </h3>
//             <p className="text-sm text-gray-500 mt-1">
//               Choose how your RealtorParth branding should appear.
//             </p>
//           </div>

//           <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
//             {[
//               {
//                 value: "none" as BrandingMode,
//                 title: "No Layer",
//                 description: "Generate without a branding layer.",
//                 icon: Ban,
//               },
//               {
//                 value: "default" as BrandingMode,
//                 title: "Default Layer",
//                 description: "Use the default branding.",
//                 icon: ImageIcon,
//               },
//               {
//                 value: "custom" as BrandingMode,
//                 title: "Customize Layer",
//                 description: "Use a saved design layer.",
//                 icon: Layers3,
//               },
//               {
//                 value: "ai" as BrandingMode,
//                 title: "AI Generated Layer",
//                 description: "Let AI create the branding design.",
//                 icon: Bot,
//               },
//             ].map((option) => {
//               const OptionIcon = option.icon;
//               const selected = brandingMode === option.value;

//               return (
//                 <button
//                   key={option.value}
//                   type="button"
//                   onClick={() => changeBrandingMode(option.value)}
//                   className={`text-left rounded-2xl border-2 p-4 transition-all ${
//                     selected
//                       ? "border-[#B8860B] bg-[#B8860B]/5"
//                       : "border-gray-200 hover:border-gray-300"
//                   }`}
//                 >
//                   <div className="flex items-start gap-3">
//                     <div className="w-10 h-10 shrink-0 rounded-xl bg-gray-100 flex items-center justify-center">
//                       <OptionIcon className="w-5 h-5 text-[#B8860B]" />
//                     </div>

//                     <div className="flex-1 min-w-0">
//                       <p className="font-semibold text-gray-800">
//                         {option.title}
//                       </p>
//                       <p className="text-xs text-gray-500 mt-1">
//                         {option.description}
//                       </p>
//                     </div>

//                     {selected && (
//                       <Check className="w-5 h-5 text-[#B8860B] shrink-0" />
//                     )}
//                   </div>
//                 </button>
//               );
//             })}
//           </div>

//           <div className="rounded-2xl bg-gray-50 border border-gray-200 p-4">
//             <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
//               Current Selection
//             </p>
//             <p className="text-sm font-semibold text-gray-800 mt-1">
//               {brandingMode === "none"
//                 ? "No Layer"
//                 : brandingMode === "default"
//                   ? "Default Layer"
//                   : brandingMode === "custom"
//                     ? selectedLayer?.name || "Choose a custom layer"
//                     : "AI Generated Layer"}
//             </p>
//             <p className="text-xs text-gray-500 mt-2">
//               {getBrandingDescription()}
//             </p>
//           </div>

//           {brandingMode === "custom" && (
//             <div className="rounded-2xl border border-gray-200 bg-gray-50 p-4">
//               <div className="flex items-center justify-between gap-3 mb-4">
//                 <div>
//                   <h4 className="font-semibold text-gray-800">
//                     Saved Layers
//                   </h4>
//                   <p className="text-xs text-gray-500 mt-1">
//                     Select, edit, or create a layer.
//                   </p>
//                 </div>

//                 <button
//                   type="button"
//                   onClick={openCreateLayerModal}
//                   className="flex items-center gap-2 px-3 py-2 rounded-lg bg-[#B8860B] text-white text-sm font-semibold hover:bg-[#996515]"
//                 >
//                   <Plus className="w-4 h-4" />
//                   Create
//                 </button>
//               </div>

//               {layersLoading ? (
//                 <div className="py-6 flex items-center justify-center text-gray-500">
//                   <Loader2 className="w-5 h-5 animate-spin mr-2" />
//                   Loading layers...
//                 </div>
//               ) : savedLayers.length === 0 ? (
//                 <div className="py-6 text-center">
//                   <Layers3 className="w-8 h-8 text-gray-300 mx-auto mb-2" />
//                   <p className="text-sm text-gray-600">
//                     No saved layers yet.
//                   </p>
//                   <button
//                     type="button"
//                     onClick={openCreateLayerModal}
//                     className="mt-3 px-4 py-2 rounded-lg border border-[#B8860B] text-[#B8860B]"
//                   >
//                     Create First Layer
//                   </button>
//                 </div>
//               ) : (
//                 <div className="space-y-2">
//                   {savedLayers.map((layer) => (
//                     <div
//                       key={layer._id}
//                       className={`flex items-center gap-2 p-3 rounded-xl border bg-white ${
//                         selectedLayerId === layer._id
//                           ? "border-[#B8860B]"
//                           : "border-gray-200"
//                       }`}
//                     >
//                       <button
//                         type="button"
//                         onClick={() => changeSavedLayer(layer._id)}
//                         className="flex-1 min-w-0 text-left"
//                       >
//                         <div className="flex items-center gap-3">
//                           <div className="w-9 h-9 rounded-lg bg-gray-100 flex items-center justify-center shrink-0">
//                             <Layers3 className="w-4 h-4 text-[#B8860B]" />
//                           </div>

//                           <div className="min-w-0">
//                             <p className="font-semibold text-sm text-gray-800 truncate">
//                               {layer.name}
//                             </p>
//                             <p className="text-xs text-gray-400 mt-1">
//                               {layer.elements?.length || 0} elements
//                             </p>
//                           </div>
//                         </div>
//                       </button>

//                       {selectedLayerId === layer._id && (
//                         <CheckCircle2 className="w-5 h-5 text-[#B8860B] shrink-0" />
//                       )}

//                       <button
//                         type="button"
//                         onClick={() => openEditLayerModal(layer)}
//                         title="Edit layer"
//                         className="w-9 h-9 rounded-lg flex items-center justify-center text-gray-500 hover:text-[#B8860B] hover:bg-gray-100"
//                       >
//                         <Pencil className="w-4 h-4" />
//                       </button>

//                       {!layer.isDefault && (
//                         <button
//                           type="button"
//                           onClick={() => deleteCustomLayer(layer)}
//                           title="Delete layer"
//                           className="w-9 h-9 rounded-lg flex items-center justify-center text-gray-500 hover:text-red-600 hover:bg-red-50"
//                         >
//                           <Trash2 className="w-4 h-4" />
//                         </button>
//                       )}
//                     </div>
//                   ))}
//                 </div>
//               )}
//             </div>
//           )}

//           <div className="flex items-center justify-between gap-4 rounded-2xl border border-gray-200 p-4">
//             <div className="flex items-start gap-3">
//               {showMLS ? (
//                 <Eye className="w-5 h-5 text-gray-600" />
//               ) : (
//                 <EyeOff className="w-5 h-5 text-gray-400" />
//               )}

//               <div>
//                 <p className="text-sm font-semibold text-gray-800">
//                   Show MLS® Number
//                 </p>
//                 <p className="text-xs text-gray-500 mt-1">
//                   {mls.trim()
//                     ? showMLS
//                       ? "MLS® number will be shown."
//                       : "MLS® number will remain hidden."
//                     : "Enter an MLS® number above to enable this option."}
//                 </p>
//               </div>
//             </div>

//             <Toggle
//               checked={showMLS && Boolean(mls.trim())}
//               disabled={!mls.trim()}
//               onChange={() => handleShowMLSChange(!showMLS)}
//             />
//           </div>

//           <div className="flex flex-col sm:flex-row gap-3">
//             <input
//               type="text"
//               value={mls}
//               onChange={(event) =>
//                 setMls(event.target.value.toUpperCase())
//               }
//               placeholder="MLS® Number (Optional)"
//               className="flex-1 px-4 py-3 rounded-xl border border-gray-300 focus:border-[#B8860B] focus:ring-2 focus:ring-[#B8860B]/20 outline-none"
//             />

//             <button
//               type="button"
//               onClick={generateAIDesign}
//               disabled={
//                 generatingDesign ||
//                 !designPrompt.trim() ||
//                 (brandingMode === "custom" && !selectedLayerId)
//               }
//               className="flex items-center justify-center gap-2 px-6 py-3 bg-[#B8860B] text-white rounded-xl hover:bg-[#996515] disabled:opacity-50"
//             >
//               {generatingDesign ? (
//                 <>
//                   <Loader2 className="w-5 h-5 animate-spin" />
//                   Generating...
//                 </>
//               ) : (
//                 <>
//                   <Wand2 className="w-5 h-5" />
//                   Generate Design
//                 </>
//               )}
//             </button>
//           </div>
//         </div>
//       )}

//       {/* ======================================================
//           GENERATED RESULT
//       ====================================================== */}

//       {result && (
//         <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
//           {/* LEFT SIDE: IMAGE */}

//           <div className="bg-white rounded-3xl border border-gray-200 shadow-sm overflow-hidden">
//             <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between">
//               <div className="flex items-center gap-3">
//                 <div className="w-10 h-10 rounded-2xl bg-[#B8860B]/10 flex items-center justify-center">
//                   <ImageIcon className="w-5 h-5 text-[#B8860B]" />
//                 </div>

//                 <div>
//                   <h2 className="font-semibold text-gray-800 text-lg">
//                     Generated Creative
//                   </h2>
//                   <p className="text-sm text-gray-500">
//                     Click the image to download.
//                   </p>
//                 </div>
//               </div>

//               <span className="px-3 py-1 rounded-full bg-gray-100 text-sm font-semibold text-gray-600">
//                 {images.length}/10
//               </span>
//             </div>

//             <div className="p-6">
//               {images[0] && (
//                 <div className="relative rounded-3xl overflow-hidden border border-gray-200 bg-gray-100 group">
//                   <button
//                     type="button"
//                     onClick={() => downloadImage(images[0])}
//                     className="block w-full"
//                     title="Download generated image"
//                   >
//                     <img
//                       src={images[0]}
//                       alt="Generated social media creative"
//                       className="w-full h-auto object-contain"
//                     />
//                   </button>

//                   {mode === "ai-design" && (
//                     <span className="absolute top-4 left-4 bg-[#B8860B] text-white px-4 py-2 rounded-full text-xs font-bold shadow-lg">
//                       AI GENERATED
//                     </span>
//                   )}
//                 </div>
//               )}

//               {images[0] && (
//                 <button
//                   type="button"
//                   onClick={() => downloadImage(images[0])}
//                   className="w-full mt-4 flex items-center justify-center gap-2 px-5 py-3 rounded-2xl border-2 border-[#B8860B] text-[#B8860B] hover:bg-[#B8860B] hover:text-white font-semibold"
//                 >
//                   <Download className="w-5 h-5" />
//                   Download Generated Image
//                 </button>
//               )}

//               {images.length > 1 && (
//                 <div className="mt-6">
//                   <h3 className="font-semibold text-gray-800">
//                     Carousel Images
//                   </h3>

//                   <div className="flex gap-4 overflow-x-auto mt-4 pb-2">
//                     {images.slice(1).map((imageUrl, index) => (
//                       <div
//                         key={`${imageUrl}-${index}`}
//                         className="relative flex-shrink-0"
//                       >
//                         <button
//                           type="button"
//                           onClick={() => downloadImage(imageUrl)}
//                           className="overflow-hidden rounded-2xl border border-gray-200"
//                           title="Download image"
//                         >
//                           <img
//                             src={imageUrl}
//                             alt={`Carousel image ${index + 2}`}
//                             className="w-36 h-36 object-cover"
//                           />
//                         </button>

//                         <button
//                           type="button"
//                           onClick={() => removeImage(index + 1)}
//                           className="absolute top-2 right-2 bg-black/70 text-white w-8 h-8 rounded-full flex items-center justify-center"
//                           title="Remove image"
//                         >
//                           <X className="w-4 h-4" />
//                         </button>
//                       </div>
//                     ))}
//                   </div>
//                 </div>
//               )}

//               <div className="flex flex-wrap gap-3 mt-8">
//                 <label className="flex items-center gap-2 px-5 py-3 border border-gray-200 rounded-2xl hover:bg-gray-50 hover:border-[#B8860B] cursor-pointer font-medium">
//                   <Upload className="w-4 h-4" />
//                   Add Images

//                   <input
//                     type="file"
//                     accept="image/*"
//                     multiple
//                     hidden
//                     onChange={handleImageUpload}
//                   />
//                 </label>

//                 {images.length > 1 && (
//                   <button
//                     type="button"
//                     onClick={() =>
//                       setImages((previous) => previous.slice(0, 1))
//                     }
//                     className="px-5 py-3 rounded-2xl border border-red-200 text-red-600 hover:bg-red-50"
//                   >
//                     Remove Uploaded
//                   </button>
//                 )}
//               </div>

//               {mode === "ai-design" && (
//                 <div className="mt-4 flex flex-wrap gap-2">
//                   <span className="px-3 py-1.5 rounded-full bg-gray-100 text-xs font-semibold text-gray-600">
//                     Ratio: {result.aspectRatio || "4:5"}
//                   </span>
//                   <span className="px-3 py-1.5 rounded-full bg-gray-100 text-xs font-semibold text-gray-600">
//                     {result.brandingMode === "none"
//                       ? "No Layer"
//                       : result.brandingMode === "default"
//                         ? "Default Layer"
//                         : result.brandingMode === "custom"
//                           ? result.layerName || selectedLayer?.name || "Custom Layer"
//                           : "AI Generated Layer"}
//                   </span>
//                 </div>
//               )}
//             </div>
//           </div>

//           {/* RIGHT SIDE: CAPTION AND SCHEDULING */}

//           <div className="space-y-6">
//             <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
//               <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-2">
//                 <FileText className="w-5 h-5 text-[#B8860B]" />
//                 <h2 className="font-semibold text-gray-800">
//                   Caption
//                 </h2>
//               </div>

//               <div className="p-6">
//                 {result.caption ? (
//                   <div className="whitespace-pre-wrap text-gray-700 leading-8">
//                     {result.caption}
//                   </div>
//                 ) : (
//                   <p className="text-gray-400">
//                     No caption generated for this creative.
//                   </p>
//                 )}
//               </div>

//               {result.caption && (
//                 <div className="px-6 py-4 border-t border-gray-100">
//                   <button
//                     type="button"
//                     onClick={copyCaption}
//                     className="flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg"
//                   >
//                     <Copy className="w-4 h-4" />
//                     Copy Caption
//                   </button>
//                 </div>
//               )}
//             </div>

//             <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
//               <div className="flex items-center gap-2 mb-6">
//                 <CalendarDays className="w-5 h-5 text-[#B8860B]" />
//                 <h2 className="font-semibold text-gray-800">
//                   Schedule &amp; Platforms
//                 </h2>
//               </div>

//               <div className="mb-6">
//                 <label className="block text-sm font-semibold text-gray-700 mb-3">
//                   Publish Date &amp; Time
//                 </label>

//                 <div className="border border-gray-200 rounded-2xl overflow-hidden bg-white">
//                   <DatePicker
//                     selected={selectedDate}
//                     onChange={(date: Date | null) => setSelectedDate(date)}
//                     inline
//                     minDate={new Date()}
//                     showTimeSelect
//                     timeIntervals={15}
//                     dateFormat="MMMM d, yyyy h:mm aa"
//                   />
//                 </div>
//               </div>

//               <div>
//                 <label className="block text-sm font-semibold text-gray-700 mb-3">
//                   Social Platforms
//                 </label>

//                 <div className="border border-gray-200 rounded-2xl p-4 bg-white space-y-3">
//                   <button
//                     type="button"
//                     onClick={() => togglePlatform("instagram")}
//                     className={`w-full flex items-center justify-between px-4 py-4 rounded-xl border ${
//                       platforms.includes("instagram")
//                         ? "border-[#B8860B] bg-[#B8860B]/10"
//                         : "border-gray-200"
//                     }`}
//                   >
//                     <span className="flex items-center gap-3">
//                       <Instagram className="w-5 h-5" />
//                       Instagram
//                     </span>

//                     {platforms.includes("instagram") && (
//                       <Check className="w-5 h-5 text-[#B8860B]" />
//                     )}
//                   </button>

//                   <button
//                     type="button"
//                     onClick={() => togglePlatform("facebook")}
//                     className={`w-full flex items-center justify-between px-4 py-4 rounded-xl border ${
//                       platforms.includes("facebook")
//                         ? "border-[#B8860B] bg-[#B8860B]/10"
//                         : "border-gray-200"
//                     }`}
//                   >
//                     <span className="flex items-center gap-3">
//                       <Facebook className="w-5 h-5" />
//                       Facebook
//                     </span>

//                     {platforms.includes("facebook") && (
//                       <Check className="w-5 h-5 text-[#B8860B]" />
//                     )}
//                   </button>
//                 </div>
//               </div>

//               <button
//                 type="button"
//                 onClick={uploadPost}
//                 disabled={loading}
//                 className="w-full mt-8 flex items-center justify-center gap-2 px-5 py-3 bg-[#B8860B] text-white rounded-xl hover:bg-[#996515] disabled:opacity-50"
//               >
//                 {loading ? (
//                   <>
//                     <Loader2 className="w-5 h-5 animate-spin" />
//                     Scheduling...
//                   </>
//                 ) : (
//                   <>
//                     <Upload className="w-5 h-5" />
//                     Schedule Post
//                   </>
//                 )}
//               </button>
//             </div>
//           </div>
//         </div>
//       )}

//       {/* ======================================================
//           CREATE / EDIT LAYER MODAL
//       ====================================================== */}

//       {showLayerModal && (
//         <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
//           <button
//             type="button"
//             aria-label="Close layer modal backdrop"
//             className="absolute inset-0 bg-black/60 backdrop-blur-sm cursor-default"
//             onClick={() => {
//               if (!savingLayer) setShowLayerModal(false);
//             }}
//           />

//           <div className="relative w-full max-w-4xl max-h-[94vh] overflow-y-auto bg-white rounded-3xl shadow-2xl">
//             <div className="sticky top-0 z-20 bg-white px-6 py-5 border-b border-gray-100 flex items-center justify-between">
//               <div className="flex items-center gap-3">
//                 <div className="w-11 h-11 rounded-2xl bg-[#B8860B]/10 flex items-center justify-center">
//                   {editingLayerId ? (
//                     <Pencil className="w-5 h-5 text-[#B8860B]" />
//                   ) : (
//                     <Layers3 className="w-5 h-5 text-[#B8860B]" />
//                   )}
//                 </div>

//                 <div>
//                   <h2 className="text-xl font-bold text-gray-800">
//                     {editingLayerId
//                       ? "Edit Design Layer"
//                       : "Create Design Layer"}
//                   </h2>
//                   <p className="text-sm text-gray-500 mt-1">
//                     Customize your saved property branding.
//                   </p>
//                 </div>
//               </div>

//               <button
//                 type="button"
//                 disabled={savingLayer}
//                 onClick={() => setShowLayerModal(false)}
//                 className="w-10 h-10 rounded-xl flex items-center justify-center text-gray-400 hover:text-gray-700 hover:bg-gray-100 disabled:opacity-50"
//               >
//                 <X className="w-5 h-5" />
//               </button>
//             </div>

//             <div className="p-6 space-y-6">
//               <div>
//                 <label className="block text-sm font-semibold text-gray-700 mb-2">
//                   Layer Name
//                 </label>
//                 <input
//                   type="text"
//                   value={customLayerForm.name}
//                   onChange={(event) =>
//                     setCustomLayerForm((previous) => ({
//                       ...previous,
//                       name: event.target.value,
//                     }))
//                   }
//                   placeholder="Example: Premium Listing"
//                   className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:border-[#B8860B] outline-none"
//                 />
//               </div>

//               <div className="rounded-2xl border border-[#B8860B]/20 bg-[#B8860B]/5 p-5">
//                 <h3 className="font-semibold text-gray-800 mb-4">
//                   Agent Information
//                 </h3>

//                 <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
//                   {(
//                     [
//                       ["agentName", "Agent Name"],
//                       ["phone", "Phone"],
//                       ["realtorText", "REALTOR Text"],
//                     ] as const
//                   ).map(([key, labelText]) => (
//                     <div key={key}>
//                       <label className="block text-xs font-semibold text-gray-600 mb-2">
//                         {labelText}
//                       </label>
//                       <input
//                         type="text"
//                         value={customLayerForm[key]}
//                         onChange={(event) =>
//                           setCustomLayerForm((previous) => ({
//                             ...previous,
//                             [key]: event.target.value,
//                           }))
//                         }
//                         className="w-full px-3 py-2.5 rounded-xl border border-gray-300 focus:border-[#B8860B] outline-none"
//                       />
//                     </div>
//                   ))}
//                 </div>
//               </div>

//               <div className="flex items-center justify-between rounded-2xl border border-gray-200 p-4">
//                 <div>
//                   <p className="text-sm font-semibold text-gray-800">
//                     Show MLS® Number
//                   </p>
//                   <p className="text-xs text-gray-500 mt-1">
//                     Include MLS® when available.
//                   </p>
//                 </div>

//                 <Toggle
//                   checked={customLayerForm.showMLS}
//                   onChange={() =>
//                     setCustomLayerForm((previous) => ({
//                       ...previous,
//                       showMLS: !previous.showMLS,
//                     }))
//                   }
//                 />
//               </div>

//               <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
//                 <div className="rounded-2xl border border-gray-200 p-4">
//                   <div className="flex items-center justify-between mb-3">
//                     <span className="text-sm font-semibold text-gray-800">
//                       Agent Photo
//                     </span>
//                     <Toggle
//                       checked={customLayerForm.showAgentPhoto}
//                       onChange={() =>
//                         setCustomLayerForm((previous) => ({
//                           ...previous,
//                           showAgentPhoto: !previous.showAgentPhoto,
//                         }))
//                       }
//                     />
//                   </div>

//                   {agentPhotoUrl ? (
//                     <div className="relative">
//                       <img
//                         src={agentPhotoUrl}
//                         alt="Agent"
//                         className="w-full h-40 object-contain rounded-xl bg-gray-50"
//                       />
//                       <button
//                         type="button"
//                         onClick={() => setAgentPhotoUrl("")}
//                         className="absolute top-2 right-2 w-8 h-8 rounded-full bg-black/70 text-white flex items-center justify-center"
//                       >
//                         <X className="w-4 h-4" />
//                       </button>
//                     </div>
//                   ) : (
//                     <button
//                       type="button"
//                       onClick={() => agentPhotoInputRef.current?.click()}
//                       className="w-full h-40 rounded-xl border-2 border-dashed border-gray-300 hover:border-[#B8860B] bg-gray-50 flex flex-col items-center justify-center"
//                     >
//                       {uploadingAgentPhoto ? (
//                         <Loader2 className="w-7 h-7 text-[#B8860B] animate-spin" />
//                       ) : (
//                         <Camera className="w-7 h-7 text-gray-400" />
//                       )}
//                       <span className="text-sm text-gray-600 mt-2">
//                         Upload Agent Photo
//                       </span>
//                     </button>
//                   )}

//                   <input
//                     ref={agentPhotoInputRef}
//                     type="file"
//                     accept="image/*"
//                     hidden
//                     onChange={handleAgentPhotoUpload}
//                   />
//                 </div>

//                 <div className="rounded-2xl border border-gray-200 p-4">
//                   <div className="flex items-center justify-between mb-3">
//                     <span className="text-sm font-semibold text-gray-800">
//                       Brokerage Logo
//                     </span>
//                     <Toggle
//                       checked={customLayerForm.showBrokerageLogo}
//                       onChange={() =>
//                         setCustomLayerForm((previous) => ({
//                           ...previous,
//                           showBrokerageLogo: !previous.showBrokerageLogo,
//                         }))
//                       }
//                     />
//                   </div>

//                   {brokerageLogoUrl ? (
//                     <div className="relative">
//                       <img
//                         src={brokerageLogoUrl}
//                         alt="Brokerage logo"
//                         className="w-full h-40 object-contain rounded-xl bg-gray-50 p-3"
//                       />
//                       <button
//                         type="button"
//                         onClick={() => setBrokerageLogoUrl("")}
//                         className="absolute top-2 right-2 w-8 h-8 rounded-full bg-black/70 text-white flex items-center justify-center"
//                       >
//                         <X className="w-4 h-4" />
//                       </button>
//                     </div>
//                   ) : (
//                     <button
//                       type="button"
//                       onClick={() => brokerageLogoInputRef.current?.click()}
//                       className="w-full h-40 rounded-xl border-2 border-dashed border-gray-300 hover:border-[#B8860B] bg-gray-50 flex flex-col items-center justify-center"
//                     >
//                       {uploadingBrokerageLogo ? (
//                         <Loader2 className="w-7 h-7 text-[#B8860B] animate-spin" />
//                       ) : (
//                         <Building2 className="w-7 h-7 text-gray-400" />
//                       )}
//                       <span className="text-sm text-gray-600 mt-2">
//                         Upload Brokerage Logo
//                       </span>
//                     </button>
//                   )}

//                   <input
//                     ref={brokerageLogoInputRef}
//                     type="file"
//                     accept="image/*"
//                     hidden
//                     onChange={handleBrokerageLogoUpload}
//                   />
//                 </div>
//               </div>

//               <div className="rounded-2xl border border-gray-200 p-5">
//                 <div className="flex items-center justify-between gap-4">
//                   <div>
//                     <p className="text-sm font-semibold text-gray-800">
//                       Footer
//                     </p>
//                     <p className="text-xs text-gray-500 mt-1">
//                       Enable or disable the footer.
//                     </p>
//                   </div>

//                   <Toggle
//                     checked={customLayerForm.footerEnabled}
//                     onChange={() =>
//                       setCustomLayerForm((previous) => ({
//                         ...previous,
//                         footerEnabled: !previous.footerEnabled,
//                       }))
//                     }
//                   />
//                 </div>

//                 {customLayerForm.footerEnabled && (
//                   <div className="mt-4">
//                     <label className="block text-xs font-semibold text-gray-600 mb-2">
//                       Footer Background
//                     </label>
//                     <div className="flex items-center gap-3">
//                       <input
//                         type="color"
//                         value={customLayerForm.footerBackground}
//                         onChange={(event) =>
//                           setCustomLayerForm((previous) => ({
//                             ...previous,
//                             footerBackground: event.target.value,
//                           }))
//                         }
//                         className="w-12 h-10 rounded-lg border border-gray-200 cursor-pointer"
//                       />
//                       <input
//                         type="text"
//                         value={customLayerForm.footerBackground}
//                         onChange={(event) =>
//                           setCustomLayerForm((previous) => ({
//                             ...previous,
//                             footerBackground: event.target.value,
//                           }))
//                         }
//                         className="flex-1 px-3 py-2 rounded-lg border border-gray-200 text-sm font-mono"
//                       />
//                     </div>
//                   </div>
//                 )}
//               </div>

//               <div>
//                 <h3 className="text-sm font-semibold text-gray-800 mb-3">
//                   Property Information
//                 </h3>

//                 <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
//                   {[
//                     { key: "showPrice", label: "Price" },
//                     { key: "showBeds", label: "Bedrooms" },
//                     { key: "showBaths", label: "Bathrooms" },
//                     { key: "showSqft", label: "Square Feet" },
//                     { key: "showPropertyType", label: "Property Type" },
//                   ].map((item) => {
//                     const key = item.key as keyof CustomLayerForm;

//                     return (
//                       <div
//                         key={item.key}
//                         className="flex items-center justify-between px-4 py-3 rounded-xl border border-gray-200"
//                       >
//                         <span className="text-sm font-medium text-gray-700">
//                           {item.label}
//                         </span>
//                         <Toggle
//                           checked={Boolean(customLayerForm[key])}
//                           onChange={() =>
//                             setCustomLayerForm((previous) => ({
//                               ...previous,
//                               [key]: !previous[key],
//                             }))
//                           }
//                         />
//                       </div>
//                     );
//                   })}
//                 </div>
//               </div>
//             </div>

//             <div className="sticky bottom-0 bg-white border-t border-gray-100 px-6 py-4 flex items-center justify-end gap-3">
//               <button
//                 type="button"
//                 disabled={savingLayer}
//                 onClick={() => setShowLayerModal(false)}
//                 className="px-5 py-3 rounded-xl border border-gray-200 text-gray-700 font-medium hover:bg-gray-50 disabled:opacity-50"
//               >
//                 Cancel
//               </button>

//               <button
//                 type="button"
//                 onClick={saveLayer}
//                 disabled={
//                   savingLayer ||
//                   uploadingAgentPhoto ||
//                   uploadingBrokerageLogo
//                 }
//                 className="flex items-center gap-2 px-5 py-3 rounded-xl bg-[#B8860B] text-white font-semibold hover:bg-[#996515] disabled:opacity-50"
//               >
//                 {savingLayer ? (
//                   <>
//                     <Loader2 className="w-5 h-5 animate-spin" />
//                     Saving...
//                   </>
//                 ) : (
//                   <>
//                     <Save className="w-5 h-5" />
//                     {editingLayerId ? "Update Layer" : "Save Layer"}
//                   </>
//                 )}
//               </button>
//             </div>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// };

// export default SocialPostCreator;






































// import React, {
//   useEffect,
//   useRef,
//   useState,
// } from "react";

// import axios from "axios";

// import {
//   Sparkles,
//   Loader2,
//   ImageIcon,
//   FileText,
//   Upload,
//   Check,
//   CalendarDays,
//   Instagram,
//   Facebook,
//   X,
//   Wand2,
//   ImagePlus,
//   RefreshCw,
//   Copy,
//   Plus,
//   Layers3,
//   Save,
//   Trash2,
//   Settings2,
//   CheckCircle2,
//   Camera,
//   Building2,
//   Eye,
//   EyeOff,
//   Pencil,
//   Download,
//   Ban,
//   Bot,
// } from "lucide-react";

// import { GrUpdate } from "react-icons/gr";

// import DatePicker from "react-datepicker";
// import "react-datepicker/dist/react-datepicker.css";

// import { useNavigate } from "react-router-dom";

// import toast from "react-hot-toast";

// // ============================================================
// // API
// // ============================================================

// const API_URL = "https://realtorparth.ca";

// // ============================================================
// // TYPES
// // ============================================================

// type Mode =
//   | "topic"
//   | "mls"
//   | "ai-design";

// type BrandingMode =
//   | "none"
//   | "default"
//   | "custom"
//   | "ai";

// interface ResultData {
//   topic: string;
//   caption: string;
//   imageURL: string;
//   property?: any;
//   prompt?: string;
//   aspectRatio?: string;
//   model?: string;
//   sourcePropertyImage?: string;
//   brandingMode?: BrandingMode;
//   layerId?: string;
//   showMLS?: boolean;
//   layerName?: string;
//   aiGeneratedLayer?: boolean;
// }

// interface DesignReferenceFile {
//   file: File;
//   preview: string;
// }

// interface LayerProfile {
//   agentName?: string;
//   agentPhone?: string;
//   phone?: string;
//   realtor?: string;
//   agentRole?: string;
//   realtorText?: string;
//   brokerage?: string;
// }

// interface SocialDesignLayerElement {
//   _id?: string;
//   type: string;
//   enabled?: boolean;
//   x?: number;
//   y?: number;
//   width?: number;
//   height?: number;
//   text?: string;
//   textKey?: string;
//   textTemplate?: string;
//   fontSize?: number;
//   fontWeight?: number | string;
//   fontFamily?: string;
//   color?: string;
//   background?: string;
//   opacity?: number;
//   borderRadius?: number;
//   borderWidth?: number;
//   borderColor?: string;
//   assetUrl?: string;
//   assetKey?: string;
//   fit?: string;
//   objectPosition?: string;
//   textAlign?: string;
//   lineHeight?: number;
//   letterSpacing?: number;
//   rotation?: number;
//   zIndex?: number;
//   config?: Record<string, any>;
// }

// interface SocialDesignLayer {
//   _id: string;
//   name: string;
//   description?: string;
//   type?: string;
//   isDefault?: boolean;
//   showMLS?: boolean;
//   elements?: SocialDesignLayerElement[];
//   profile?: LayerProfile;
//   createdAt?: string;
//   updatedAt?: string;
// }

// interface DesignPreferences {
//   defaultLayerId?: string | null;
//   defaultShowMLS?: boolean;
// }

// interface CustomLayerForm {
//   name: string;
//   footerEnabled: boolean;
//   footerBackground: string;
//   showTopPropertyCard: boolean;
//   showAgentPhoto: boolean;
//   showBrokerageLogo: boolean;
//   showPrice: boolean;
//   showBeds: boolean;
//   showBaths: boolean;
//   showSqft: boolean;
//   showPropertyType: boolean;
//   showMLS: boolean;
//   showAgentName: boolean;
//   showPhone: boolean;
//   showRealtorText: boolean;
//   agentName: string;
//   phone: string;
//   realtorText: string;
// }

// // ============================================================
// // DEFAULT FORM
// // ============================================================

// const DEFAULT_CUSTOM_LAYER_FORM: CustomLayerForm = {
//   name: "",
//   footerEnabled: true,
//   footerBackground: "#4B2B2B",
//   showTopPropertyCard: true,
//   showAgentPhoto: true,
//   showBrokerageLogo: true,
//   showPrice: true,
//   showBeds: true,
//   showBaths: true,
//   showSqft: true,
//   showPropertyType: true,
//   showMLS: false,
//   showAgentName: true,
//   showPhone: true,
//   showRealtorText: true,
//   agentName: "PARTH BRAHMBHATT",
//   phone: "403-439-1555",
//   realtorText: "REALTOR",
// };

// // ============================================================
// // TOGGLE
// // ============================================================

// interface ToggleProps {
//   checked: boolean;
//   onChange: () => void;
//   disabled?: boolean;
// }

// const Toggle: React.FC<ToggleProps> = ({
//   checked,
//   onChange,
//   disabled = false,
// }) => {
//   return (
//     <button
//       type="button"
//       role="switch"
//       aria-checked={checked}
//       disabled={disabled}
//       onClick={(e) => {
//         e.preventDefault();
//         e.stopPropagation();

//         if (!disabled) {
//           onChange();
//         }
//       }}
//       className={`relative flex-shrink-0 w-12 h-7 rounded-full transition-all ${
//         disabled
//           ? "opacity-50 cursor-not-allowed"
//           : "cursor-pointer"
//       }`}
//       style={{
//         backgroundColor: checked
//           ? "#B8860B"
//           : "#D1D5DB",
//       }}
//     >
//       <span
//         className="absolute top-1 left-1 w-5 h-5 rounded-full bg-white shadow-md transition-transform duration-200"
//         style={{
//           transform: checked
//             ? "translateX(20px)"
//             : "translateX(0)",
//         }}
//       />
//     </button>
//   );
// };

// // ============================================================
// // COMPONENT
// // ============================================================

// const SocialPostCreator: React.FC = () => {
//   const navigate = useNavigate();

//   // ==========================================================
//   // BASIC
//   // ==========================================================

//   const [topic, setTopic] = useState("");
//   const [mls, setMls] = useState("");
//   const [loading, setLoading] = useState(false);
//   const [result, setResult] =
//     useState<ResultData | null>(null);

//   const [selectedDate, setSelectedDate] =
//     useState<Date | null>(new Date());

//   const [platforms, setPlatforms] =
//     useState<string[]>([]);

//   const [scheduledCount, setScheduledCount] =
//     useState(0);

//   const [mode, setMode] = useState<Mode>("topic");
//   const [images, setImages] = useState<string[]>([]);

//   // ==========================================================
//   // AI DESIGN
//   // ==========================================================

//   const [referenceImage, setReferenceImage] =
//     useState<DesignReferenceFile | null>(null);

//   const [designPrompt, setDesignPrompt] = useState("");
//   const [analyzingDesign, setAnalyzingDesign] =
//     useState(false);

//   const [generatingDesign, setGeneratingDesign] =
//     useState(false);

//   const [isDraggingReference, setIsDraggingReference] =
//     useState(false);

//   const [designStep, setDesignStep] = useState(1);

//   const referenceInputRef =
//     useRef<HTMLInputElement | null>(null);

//   // ==========================================================
//   // DESIGN LAYERS
//   // ==========================================================

//   const [savedLayers, setSavedLayers] =
//     useState<SocialDesignLayer[]>([]);

//   const [layersLoading, setLayersLoading] =
//     useState(false);

//   const [brandingMode, setBrandingMode] =
//     useState<BrandingMode>("ai");

//   const [selectedLayerId, setSelectedLayerId] =
//     useState("");

//   const [showMLS, setShowMLS] = useState(false);

//   const [savingLayerPreference, setSavingLayerPreference] =
//     useState(false);

//   // ==========================================================
//   // CREATE / EDIT LAYER MODAL
//   // ==========================================================

//   const [showLayerModal, setShowLayerModal] =
//     useState(false);

//   const [editingLayerId, setEditingLayerId] =
//     useState<string | null>(null);

//   const [savingLayer, setSavingLayer] = useState(false);

//   const [customLayerForm, setCustomLayerForm] =
//     useState<CustomLayerForm>(
//       DEFAULT_CUSTOM_LAYER_FORM
//     );

//   // ==========================================================
//   // ASSETS
//   // ==========================================================

//   const [agentPhotoUrl, setAgentPhotoUrl] = useState("");
//   const [brokerageLogoUrl, setBrokerageLogoUrl] =
//     useState("");

//   const [uploadingAgentPhoto, setUploadingAgentPhoto] =
//     useState(false);

//   const [
//     uploadingBrokerageLogo,
//     setUploadingBrokerageLogo,
//   ] = useState(false);

//   const agentPhotoInputRef =
//     useRef<HTMLInputElement | null>(null);

//   const brokerageLogoInputRef =
//     useRef<HTMLInputElement | null>(null);

//   // ==========================================================
//   // LOAD DESIGN LAYERS
//   // ==========================================================

//   const loadDesignLayers = async (): Promise<void> => {
//     try {
//       setLayersLoading(true);

//       const response = await axios.get(
//         `${API_URL}/api/socialpost/design-layers`,
//         { timeout: 30000 }
//       );

//       const layers =
//         response.data?.layers ||
//         response.data?.data ||
//         [];

//       if (Array.isArray(layers)) {
//         setSavedLayers(layers);

//         // FIX: clear a selected ID that no longer exists.
//         setSelectedLayerId((currentId) => {
//           if (
//             currentId &&
//             !layers.some(
//               (layer: SocialDesignLayer) =>
//                 layer._id === currentId
//             )
//           ) {
//             return "";
//           }

//           return currentId;
//         });
//       }
//     } catch (err: any) {
//       console.error("LOAD DESIGN LAYERS ERROR:", err);

//       toast.error(
//         err?.response?.data?.message ||
//           "Failed to load design layers"
//       );
//     } finally {
//       setLayersLoading(false);
//     }
//   };

//   // ==========================================================
//   // LOAD PREFERENCES
//   // ==========================================================

//   const loadDesignPreferences =
//     async (): Promise<void> => {
//       try {
//         const response = await axios.get(
//           `${API_URL}/api/socialpost/design-layers/preferences`,
//           { timeout: 30000 }
//         );

//         const preferences: DesignPreferences =
//           response.data?.preferences ||
//           response.data?.data ||
//           {};

//         if (
//           typeof preferences.defaultShowMLS ===
//           "boolean"
//         ) {
//           setShowMLS(preferences.defaultShowMLS);
//         }

//         if (preferences.defaultLayerId) {
//           setSelectedLayerId(preferences.defaultLayerId);
//         }
//       } catch (err) {
//         console.error(
//           "LOAD DESIGN PREFERENCES ERROR:",
//           err
//         );
//       }
//     };

//   useEffect(() => {
//     loadDesignLayers();
//     loadDesignPreferences();
//   }, []);

//   // ==========================================================
//   // SAVE DESIGN PREFERENCES
//   // ==========================================================

//   const saveDesignPreferences = async (
//     nextLayerId: string | null,
//     nextShowMLS: boolean
//   ): Promise<void> => {
//     try {
//       setSavingLayerPreference(true);

//       await axios.post(
//         `${API_URL}/api/socialpost/design-layers/preferences`,
//         {
//           defaultLayerId: nextLayerId || null,
//           defaultShowMLS: nextShowMLS,
//         },
//         { timeout: 30000 }
//       );
//     } catch (err) {
//       console.error(
//         "SAVE DESIGN PREFERENCES ERROR:",
//         err
//       );

//       toast.error("Could not save design preference");
//     } finally {
//       setSavingLayerPreference(false);
//     }
//   };

//   // ==========================================================
//   // CHANGE BRANDING MODE
//   // ==========================================================

//   const changeBrandingMode = async (
//     nextMode: BrandingMode
//   ): Promise<void> => {
//     // FIX: validate custom selection before changing mode.
//     if (nextMode === "custom") {
//       const validSelectedLayer = savedLayers.some(
//         (layer) => layer._id === selectedLayerId
//       );

//       if (!validSelectedLayer) {
//         const defaultLayer = savedLayers.find(
//           (layer) => layer.isDefault
//         );

//         if (!defaultLayer) {
//           toast.error(
//             "Please create or select a custom layer"
//           );
//           return;
//         }

//         setSelectedLayerId(defaultLayer._id);

//         await saveDesignPreferences(
//           defaultLayer._id,
//           showMLS
//         );
//       }
//     }

//     setBrandingMode(nextMode);

//     if (nextMode !== "custom") {
//       return;
//     }

//     const validLayer = savedLayers.find(
//       (layer) => layer._id === selectedLayerId
//     );

//     if (validLayer) {
//       await saveDesignPreferences(
//         validLayer._id,
//         showMLS
//       );
//     }
//   };

//   // ==========================================================
//   // CHANGE CUSTOM LAYER
//   // ==========================================================

//   const changeSavedLayer = async (
//     layerId: string
//   ): Promise<void> => {
//     const exists = savedLayers.some(
//       (layer) => layer._id === layerId
//     );

//     if (!exists) {
//       toast.error("Please select a valid custom layer");
//       return;
//     }

//     setSelectedLayerId(layerId);
//     setBrandingMode("custom");

//     await saveDesignPreferences(layerId, showMLS);
//   };

//   // ==========================================================
//   // MLS TOGGLE
//   // ==========================================================

//   const handleShowMLSChange = async (
//     value: boolean
//   ): Promise<void> => {
//     setShowMLS(value);

//     await saveDesignPreferences(
//       brandingMode === "custom"
//         ? selectedLayerId || null
//         : null,
//       value
//     );
//   };

//     // ==========================================================
//   // UPLOAD LAYER ASSET
//   // ==========================================================

//   const uploadLayerAsset = async (
//     file: File,
//     assetType: "agent" | "brokerage"
//   ): Promise<void> => {
//     if (!file) return;

//     if (!file.type.startsWith("image/")) {
//       toast.error("Please select an image");
//       return;
//     }

//     if (file.size > 10 * 1024 * 1024) {
//       toast.error("Image must be 10MB or smaller");
//       return;
//     }

//     try {
//       if (assetType === "agent") {
//         setUploadingAgentPhoto(true);
//       } else {
//         setUploadingBrokerageLogo(true);
//       }

//       const formData = new FormData();
//       formData.append("images", file);

//       const response = await axios.post(
//         `${API_URL}/api/socialpost/upload-social-images`,
//         formData,
//         {
//           headers: {
//             "Content-Type": "multipart/form-data",
//           },
//           timeout: 120000,
//         }
//       );

//       const urls =
//         response.data?.imageURLs ||
//         response.data?.urls ||
//         [];

//       const uploadedUrl = urls[0];

//       if (!uploadedUrl) {
//         throw new Error("No image URL returned by server");
//       }

//       if (assetType === "agent") {
//         setAgentPhotoUrl(uploadedUrl);
//       } else {
//         setBrokerageLogoUrl(uploadedUrl);
//       }

//       toast.success(
//         assetType === "agent"
//           ? "Agent photo uploaded"
//           : "Brokerage logo uploaded"
//       );
//     } catch (err: any) {
//       console.error("UPLOAD LAYER ASSET ERROR:", err);

//       toast.error(
//         err?.response?.data?.message ||
//           err?.message ||
//           "Failed to upload image"
//       );
//     } finally {
//       if (assetType === "agent") {
//         setUploadingAgentPhoto(false);
//       } else {
//         setUploadingBrokerageLogo(false);
//       }
//     }
//   };

//   // ==========================================================
//   // AGENT PHOTO UPLOAD
//   // ==========================================================

//   const handleAgentPhotoUpload = (
//     e: React.ChangeEvent<HTMLInputElement>
//   ): void => {
//     const file = e.target.files?.[0];

//     if (file) {
//       void uploadLayerAsset(file, "agent");
//     }

//     e.target.value = "";
//   };

//   // ==========================================================
//   // BROKERAGE LOGO UPLOAD
//   // ==========================================================

//   const handleBrokerageLogoUpload = (
//     e: React.ChangeEvent<HTMLInputElement>
//   ): void => {
//     const file = e.target.files?.[0];

//     if (file) {
//       void uploadLayerAsset(file, "brokerage");
//     }

//     e.target.value = "";
//   };

//   // ==========================================================
//   // BUILD CUSTOM LAYER ELEMENTS
//   // ==========================================================

//   const buildCustomLayerElements =
//     (): SocialDesignLayerElement[] => {
//       const elements: SocialDesignLayerElement[] = [];

//       // ------------------------------------------------------
//       // TOP PROPERTY CARD
//       // ------------------------------------------------------

//       if (customLayerForm.showTopPropertyCard) {
//         elements.push({
//           type: "rect",
//           enabled: true,
//           x: 285,
//           y: 32,
//           width: 647,
//           height: 205,
//           background: "rgba(20,20,20,0.72)",
//           opacity: 1,
//           borderRadius: 0,
//           zIndex: 1,
//         });

//         elements.push({
//           type: "rect",
//           enabled: true,
//           x: 285,
//           y: 32,
//           width: 647,
//           height: 3,
//           background: "#FFFFFF",
//           opacity: 1,
//           zIndex: 2,
//         });

//         elements.push({
//           type: "text",
//           enabled: true,
//           x: 310,
//           y: 48,
//           width: 590,
//           height: 42,
//           textKey: "address",
//           textTemplate: "{{address}}",
//           fontSize: 28,
//           fontWeight: 700,
//           fontFamily: "Arial",
//           color: "#FFFFFF",
//           opacity: 1,
//           textAlign: "left",
//           zIndex: 10,
//         });

//         if (customLayerForm.showMLS) {
//           elements.push({
//             type: "text",
//             enabled: true,
//             x: 310,
//             y: 88,
//             width: 400,
//             height: 28,
//             textKey: "mls",
//             textTemplate: "MLS® {{mls}}",
//             fontSize: 18,
//             fontWeight: 500,
//             fontFamily: "Arial",
//             color: "#FFFFFF",
//             opacity: 0.9,
//             textAlign: "left",
//             zIndex: 11,
//           });
//         }

//         elements.push({
//           type: "text",
//           enabled: true,
//           x: 310,
//           y: 145,
//           width: 300,
//           height: 32,
//           textKey: "city",
//           textTemplate: "{{city}}",
//           fontSize: 20,
//           fontWeight: 600,
//           fontFamily: "Arial",
//           color: "#FFFFFF",
//           opacity: 0.95,
//           textAlign: "left",
//           zIndex: 12,
//         });

//         if (customLayerForm.showBeds) {
//           elements.push({
//             type: "text",
//             enabled: true,
//             x: 610,
//             y: 145,
//             width: 130,
//             height: 32,
//             textKey: "beds",
//             textTemplate: "{{beds}} Beds",
//             fontSize: 20,
//             fontWeight: 600,
//             fontFamily: "Arial",
//             color: "#FFFFFF",
//             opacity: 0.95,
//             textAlign: "left",
//             zIndex: 13,
//           });
//         }

//         if (customLayerForm.showBaths) {
//           elements.push({
//             type: "text",
//             enabled: true,
//             x: 760,
//             y: 145,
//             width: 130,
//             height: 32,
//             textKey: "baths",
//             textTemplate: "{{baths}} Baths",
//             fontSize: 20,
//             fontWeight: 600,
//             fontFamily: "Arial",
//             color: "#FFFFFF",
//             opacity: 0.95,
//             textAlign: "left",
//             zIndex: 14,
//           });
//         }

//         if (customLayerForm.showSqft) {
//           elements.push({
//             type: "text",
//             enabled: true,
//             x: 310,
//             y: 185,
//             width: 300,
//             height: 30,
//             textKey: "sqft",
//             textTemplate: "{{sqft}} Sq Ft",
//             fontSize: 19,
//             fontWeight: 600,
//             fontFamily: "Arial",
//             color: "#FFFFFF",
//             opacity: 0.9,
//             textAlign: "left",
//             zIndex: 15,
//           });
//         }

//         if (customLayerForm.showPropertyType) {
//           elements.push({
//             type: "text",
//             enabled: true,
//             x: 610,
//             y: 185,
//             width: 280,
//             height: 30,
//             textKey: "propertyType",
//             textTemplate: "{{propertyType}}",
//             fontSize: 18,
//             fontWeight: 500,
//             fontFamily: "Arial",
//             color: "#FFFFFF",
//             opacity: 0.85,
//             textAlign: "left",
//             zIndex: 16,
//           });
//         }
//       }

//       // ------------------------------------------------------
//       // FOOTER BACKGROUNDS
//       // ------------------------------------------------------

//       if (customLayerForm.footerEnabled) {
//         elements.push({
//           type: "rect",
//           enabled: true,
//           x: 0,
//           y: 1160,
//           width: 280,
//           height: 190,
//           background: "#FFFFFF",
//           opacity: 1,
//           zIndex: 30,
//         });

//         elements.push({
//           type: "rect",
//           enabled: true,
//           x: 280,
//           y: 1160,
//           width: 800,
//           height: 190,
//           background:
//             customLayerForm.footerBackground || "#4B2B2B",
//           opacity: 1,
//           zIndex: 31,
//         });

//         // ----------------------------------------------------
//         // PRICE
//         // ----------------------------------------------------

//         if (customLayerForm.showPrice) {
//           elements.push({
//             type: "text",
//             enabled: true,
//             x: 25,
//             y: 1180,
//             width: 235,
//             height: 40,
//             textKey: "price",
//             textTemplate: "{{price}}",
//             fontSize: 30,
//             fontWeight: 700,
//             fontFamily: "Arial",
//             color: "#111111",
//             opacity: 1,
//             textAlign: "left",
//             zIndex: 32,
//           });
//         }

//         // ----------------------------------------------------
//         // AGENT NAME
//         // ----------------------------------------------------

//         if (customLayerForm.showAgentName) {
//           elements.push({
//             type: "text",
//             enabled: true,
//             x: 315,
//             y: 1180,
//             width: 470,
//             height: 45,
//             text: customLayerForm.agentName.trim(),
//             textKey: "agentName",
//             fontSize: 30,
//             fontWeight: 700,
//             fontFamily: "Arial",
//             color: "#FFFFFF",
//             opacity: 1,
//             textAlign: "left",
//             zIndex: 50,
//           });
//         }

//         // ----------------------------------------------------
//         // PHONE
//         // ----------------------------------------------------

//         if (customLayerForm.showPhone) {
//           elements.push({
//             type: "text",
//             enabled: true,
//             x: 315,
//             y: 1230,
//             width: 400,
//             height: 35,
//             text: customLayerForm.phone.trim(),
//             textKey: "agentPhone",
//             fontSize: 23,
//             fontWeight: 500,
//             fontFamily: "Arial",
//             color: "#FFFFFF",
//             opacity: 1,
//             textAlign: "left",
//             zIndex: 51,
//           });
//         }

//         // ----------------------------------------------------
//         // REALTOR TEXT
//         // ----------------------------------------------------

//         if (customLayerForm.showRealtorText) {
//           elements.push({
//             type: "text",
//             enabled: true,
//             x: 315,
//             y: 1270,
//             width: 400,
//             height: 30,
//             text: customLayerForm.realtorText.trim(),
//             textKey: "realtorText",
//             fontSize: 19,
//             fontWeight: 500,
//             fontFamily: "Arial",
//             color: "#FFFFFF",
//             opacity: 0.9,
//             textAlign: "left",
//             zIndex: 52,
//           });
//         }

//         // ----------------------------------------------------
//         // AGENT PHOTO
//         // ----------------------------------------------------

//         if (
//           customLayerForm.showAgentPhoto &&
//           agentPhotoUrl
//         ) {
//           elements.push({
//             type: "image",
//             enabled: true,
//             x: 25,
//             y: 1225,
//             width: 90,
//             height: 100,
//             assetKey: "agentPhoto",
//             assetUrl: agentPhotoUrl,
//             fit: "cover",
//             objectPosition: "center",
//             opacity: 1,
//             borderRadius: 8,
//             zIndex: 60,
//           });
//         }

//         // ----------------------------------------------------
//         // BROKERAGE LOGO
//         // ----------------------------------------------------

//         if (
//           customLayerForm.showBrokerageLogo &&
//           brokerageLogoUrl
//         ) {
//           elements.push({
//             type: "image",
//             enabled: true,
//             x: 130,
//             y: 1230,
//             width: 125,
//             height: 75,
//             assetKey: "diamondRealtyLogo",
//             assetUrl: brokerageLogoUrl,
//             fit: "contain",
//             objectPosition: "center",
//             opacity: 1,
//             zIndex: 61,
//           });
//         }
//       }

//       return elements;
//     };

//   // ==========================================================
//   // PART 2 ENDS HERE
//   // ==========================================================

  
//   // ==========================================================
//   // APPLY PROFILE TO ELEMENTS
//   // ==========================================================

//   const applyProfileToElements = (
//     elements: SocialDesignLayerElement[]
//   ): SocialDesignLayerElement[] => {
//     return elements.map((element) => {
//       const next = { ...element };

//       const key = String(next.textKey || "")
//         .trim()
//         .toLowerCase();

//       if (key === "agentname" || key === "name") {
//         next.text = customLayerForm.agentName.trim();
//       }

//       if (key === "phone" || key === "agentphone") {
//         next.text = customLayerForm.phone.trim();
//       }

//       if (
//         key === "agentrole" ||
//         key === "realtor" ||
//         key === "realtortext"
//       ) {
//         next.text = customLayerForm.realtorText.trim();
//       }

//       return next;
//     });
//   };

//   // ==========================================================
//   // APPLY ASSET URLS
//   // ==========================================================

//   const applyAssetsToElements = (
//     elements: SocialDesignLayerElement[]
//   ): SocialDesignLayerElement[] => {
//     return elements.map((element) => {
//       const next = { ...element };

//       const key = String(next.assetKey || "")
//         .trim()
//         .toLowerCase();

//       // Agent photo
//       if (
//         key === "agent" ||
//         key === "agentphoto" ||
//         key === "agent12"
//       ) {
//         if (agentPhotoUrl) {
//           next.assetKey = "agent12";
//           next.assetUrl = agentPhotoUrl;
//           next.fit = "contain";
//           next.objectPosition = "center bottom";

//           next.config = {
//             ...(next.config || {}),
//             transparent: true,
//             preserveAspectRatio: true,
//           };
//         }
//       }

//       // Brokerage logo
//       if (
//         key === "brokerage" ||
//         key === "diamondrealty" ||
//         key === "diamondrealtylogo"
//       ) {
//         if (brokerageLogoUrl) {
//           next.assetKey = "diamondRealtyLogo";
//           next.assetUrl = brokerageLogoUrl;
//           next.fit = "contain";
//           next.objectPosition = "center";
//         }
//       }

//       return next;
//     });
//   };

//   // ==========================================================
//   // OPEN CREATE MODAL
//   // ==========================================================

//   const openCreateLayerModal = () => {
//     setEditingLayerId(null);

//     setCustomLayerForm({
//       ...DEFAULT_CUSTOM_LAYER_FORM,
//     });

//     setAgentPhotoUrl("");
//     setBrokerageLogoUrl("");

//     setShowLayerModal(true);
//   };

//   // ==========================================================
//   // OPEN EDIT MODAL
//   // ==========================================================

//   const openEditLayerModal = (
//     layer: SocialDesignLayer
//   ) => {
//     const profile = layer.profile || {};
//     const elements = layer.elements || [];

//     const findText = (
//       keys: string[],
//       fallback: string
//     ): string => {
//       const element = elements.find((item) =>
//         keys.includes(
//           String(item.textKey || "").toLowerCase()
//         )
//       );

//       return element?.text || fallback;
//     };

//     const agentName =
//       profile.agentName ||
//       findText(
//         ["agentname", "name"],
//         "PARTH BRAHMBHATT"
//       );

//     const phone =
//       profile.agentPhone ||
//       profile.phone ||
//       findText(
//         ["phone", "agentphone"],
//         "403-439-1555"
//       );

//     const realtorText =
//       profile.agentRole ||
//       profile.realtorText ||
//       findText(
//         ["agentrole", "realtor", "realtortext"],
//         "REALTOR®"
//       );

//     // Read the current layer elements so that editing a saved
//     // layer starts with its existing configuration.
//     const findImage = (keys: string[]): string => {
//       const image = elements.find((item) =>
//         keys.includes(
//           String(item.assetKey || "").toLowerCase()
//         )
//       );

//       return image?.assetUrl || "";
//     };

//     const agentPhoto =
//       findImage(["agent", "agentphoto", "agent12"]);

//     const brokerageLogo =
//       findImage([
//         "brokerage",
//         "diamondrealty",
//         "diamondrealtylogo",
//       ]);

//     // Restore the layer's profile and asset information.
//     setEditingLayerId(layer._id);

//     setCustomLayerForm((previous) => ({
//       ...DEFAULT_CUSTOM_LAYER_FORM,
//       ...previous,

//       agentName,
//       phone,
//       realtorText,

//       // Preserve saved display settings when available.
//       showAgentName:
//         elements.some(
//           (item) =>
//             ["agentname", "name"].includes(
//               String(item.textKey || "").toLowerCase()
//             ) &&
//             item.enabled !== false
//         ) || Boolean(agentName),

//       showPhone:
//         elements.some(
//           (item) =>
//             ["phone", "agentphone"].includes(
//               String(item.textKey || "").toLowerCase()
//             ) &&
//             item.enabled !== false
//         ) || Boolean(phone),

//       showRealtorText:
//         elements.some(
//           (item) =>
//             [
//               "agentrole",
//               "realtor",
//               "realtortext",
//             ].includes(
//               String(item.textKey || "").toLowerCase()
//             ) &&
//             item.enabled !== false
//         ) || Boolean(realtorText),
//     }));

//     setAgentPhotoUrl(agentPhoto);
//     setBrokerageLogoUrl(brokerageLogo);

//     setShowLayerModal(true);
//   };

  
//   // ==========================================================
//   // SAVE LAYER
//   // ==========================================================

//   const saveLayer = async (): Promise<void> => {
//     const name = customLayerForm.name.trim();

//     if (!name) {
//       toast.error("Please enter a layer name");
//       return;
//     }

//     if (!customLayerForm.agentName.trim()) {
//       toast.error("Please enter agent name");
//       return;
//     }

//     if (!customLayerForm.phone.trim()) {
//       toast.error("Please enter phone number");
//       return;
//     }

//     if (!customLayerForm.realtorText.trim()) {
//       toast.error("Please enter REALTOR text");
//       return;
//     }

//     if (
//       customLayerForm.showAgentPhoto &&
//       !agentPhotoUrl &&
//       !editingLayerId
//     ) {
//       toast.error(
//         "Please upload an agent photo or turn Agent Photo off"
//       );
//       return;
//     }

//     if (
//       customLayerForm.showBrokerageLogo &&
//       !brokerageLogoUrl &&
//       !editingLayerId
//     ) {
//       toast.error(
//         "Please upload a brokerage logo or turn Brokerage Logo off"
//       );
//       return;
//     }

//     try {
//       setSavingLayer(true);

//       // Always rebuild from the current form.
//       // This preserves the latest toggles, positions,
//       // text, and selected assets when editing.
//       let elements = buildCustomLayerElements();

//       elements = applyProfileToElements(elements);
//       elements = applyAssetsToElements(elements);

//       const payload = {
//         name,
//         type: "custom",
//         description: "RealtorParth custom social design layer",
//         showMLS: customLayerForm.showMLS,

//         profile: {
//           agentName: customLayerForm.agentName.trim(),
//           agentPhone: customLayerForm.phone.trim(),
//           phone: customLayerForm.phone.trim(),
//           agentRole: customLayerForm.realtorText.trim(),
//           realtor: customLayerForm.realtorText.trim(),
//           realtorText: customLayerForm.realtorText.trim(),
//         },

//         agentName: customLayerForm.agentName.trim(),
//         agentPhone: customLayerForm.phone.trim(),
//         phone: customLayerForm.phone.trim(),
//         agentRole: customLayerForm.realtorText.trim(),
//         realtor: customLayerForm.realtorText.trim(),
//         realtorText: customLayerForm.realtorText.trim(),

//         elements,
//       };

//       const response = editingLayerId
//         ? await axios.put(
//             `${API_URL}/api/socialpost/design-layers/${editingLayerId}`,
//             payload,
//             { timeout: 30000 }
//           )
//         : await axios.post(
//             `${API_URL}/api/socialpost/design-layers`,
//             payload,
//             { timeout: 30000 }
//           );

//       const savedLayer =
//         response.data?.layer ||
//         response.data?.data;

//       if (!savedLayer?._id) {
//         throw new Error(
//           "Server did not return the saved layer"
//         );
//       }

//       setSavedLayers((previous) => {
//         const alreadyExists = previous.some(
//           (item) => item._id === savedLayer._id
//         );

//         if (alreadyExists) {
//           return previous.map((item) =>
//             item._id === savedLayer._id
//               ? savedLayer
//               : item
//           );
//         }

//         return [...previous, savedLayer];
//       });

//       setSelectedLayerId(savedLayer._id);
//       setBrandingMode("custom");

//       setShowMLS(Boolean(savedLayer.showMLS));

//       await saveDesignPreferences(
//         savedLayer._id,
//         Boolean(savedLayer.showMLS)
//       );

//       setShowLayerModal(false);

//       toast.success(
//         editingLayerId
//           ? "Layer updated successfully"
//           : "Layer created successfully"
//       );
//     } catch (err: any) {
//       console.error("SAVE LAYER ERROR:", err);

//       toast.error(
//         err?.response?.data?.message ||
//           err?.message ||
//           "Failed to save layer"
//       );
//     } finally {
//       setSavingLayer(false);
//     }
//   };

//   // ==========================================================
//   // DELETE LAYER
//   // ==========================================================

//   const deleteCustomLayer = async (
//     layer: SocialDesignLayer
//   ): Promise<void> => {
//     if (layer.isDefault) {
//       toast.error("The default layer cannot be deleted");
//       return;
//     }

//     const confirmed = window.confirm(
//       `Delete "${layer.name}"?`
//     );

//     if (!confirmed) {
//       return;
//     }

//     try {
//       await axios.delete(
//         `${API_URL}/api/socialpost/design-layers/${layer._id}`,
//         { timeout: 30000 }
//       );

//       setSavedLayers((previous) =>
//         previous.filter(
//           (item) => item._id !== layer._id
//         )
//       );

//       if (selectedLayerId === layer._id) {
//         setSelectedLayerId("");

//         if (brandingMode === "custom") {
//           setBrandingMode("ai");
//         }

//         await saveDesignPreferences(null, showMLS);
//       }

//       toast.success("Design layer deleted");
//     } catch (err: any) {
//       console.error("DELETE DESIGN LAYER ERROR:", err);

//       toast.error(
//         err?.response?.data?.message ||
//           "Failed to delete layer"
//       );
//     }
//   };

//   // ==========================================================
//   // PLATFORM SELECTION
//   // ==========================================================

//   const togglePlatform = (platform: string) => {
//     setPlatforms((previous) =>
//       previous.includes(platform)
//         ? previous.filter((item) => item !== platform)
//         : [...previous, platform]
//     );
//   };

//   // ==========================================================
//   // CLEAR REFERENCE IMAGE
//   // ==========================================================

//   const clearReferenceImage = () => {
//     if (referenceImage?.preview) {
//       URL.revokeObjectURL(referenceImage.preview);
//     }

//     setReferenceImage(null);
//     setDesignPrompt("");
//     setDesignStep(1);
//   };

//   // ==========================================================
//   // PROCESS REFERENCE IMAGE
//   // ==========================================================

//   const processReferenceImage = (file: File) => {
//     if (!file) {
//       return;
//     }

//     if (!file.type.startsWith("image/")) {
//       toast.error("Please select an image");
//       return;
//     }

//     if (file.size > 10 * 1024 * 1024) {
//       toast.error(
//         "Reference image must be 10MB or smaller"
//       );
//       return;
//     }

//     if (referenceImage?.preview) {
//       URL.revokeObjectURL(referenceImage.preview);
//     }

//     const preview = URL.createObjectURL(file);

//     setReferenceImage({
//       file,
//       preview,
//     });

//     setDesignPrompt("");
//     setDesignStep(1);

//     toast.success("Reference design added");
//   };

//   // ==========================================================
//   // REFERENCE IMAGE UPLOAD
//   // ==========================================================

//   const handleReferenceUpload = (
//     e: React.ChangeEvent<HTMLInputElement>
//   ) => {
//     const file = e.target.files?.[0];

//     if (file) {
//       processReferenceImage(file);
//     }

//     // Allow selecting the same file again.
//     e.target.value = "";
//   };

//   // ==========================================================
//   // REFERENCE IMAGE DRAG & DROP
//   // ==========================================================

//   const handleReferenceDragEnter = (
//     e: React.DragEvent<HTMLDivElement>
//   ) => {
//     e.preventDefault();
//     e.stopPropagation();

//     setIsDraggingReference(true);
//   };

//   const handleReferenceDragOver = (
//     e: React.DragEvent<HTMLDivElement>
//   ) => {
//     e.preventDefault();
//     e.stopPropagation();

//     e.dataTransfer.dropEffect = "copy";

//     setIsDraggingReference(true);
//   };

//   const handleReferenceDragLeave = (
//     e: React.DragEvent<HTMLDivElement>
//   ) => {
//     e.preventDefault();
//     e.stopPropagation();

//     setIsDraggingReference(false);
//   };

//   const handleReferenceDrop = (
//     e: React.DragEvent<HTMLDivElement>
//   ) => {
//     e.preventDefault();
//     e.stopPropagation();

//     setIsDraggingReference(false);

//     const file = e.dataTransfer.files?.[0];

//     if (file) {
//       processReferenceImage(file);
//     }
//   };

  
//   // ==========================================================
//   // ANALYZE REFERENCE DESIGN
//   // ==========================================================

//   const analyzeDesign = async (): Promise<void> => {
//     if (!referenceImage?.file) {
//       toast.error("Please upload a reference image first");
//       return;
//     }

//     try {
//       setAnalyzingDesign(true);

//       const formData = new FormData();
//       formData.append("referenceImage", referenceImage.file);

//       const response = await axios.post(
//         `${API_URL}/api/socialpost/analyze-design`,
//         formData,
//         {
//           headers: {
//             "Content-Type": "multipart/form-data",
//           },
//           timeout: 120000,
//         }
//       );

//       const data = response.data;

//       if (!data?.success || !data?.prompt) {
//         throw new Error(
//           data?.message || "AI could not analyze the design"
//         );
//       }

//       setDesignPrompt(data.prompt);
//       setDesignStep(2);

//       toast.success("Design analyzed successfully");
//     } catch (err: any) {
//       console.error("DESIGN ANALYSIS ERROR:", err);

//       toast.error(
//         err?.response?.data?.message ||
//           err?.message ||
//           "Failed to analyze design"
//       );
//     } finally {
//       setAnalyzingDesign(false);
//     }
//   };

//   // ==========================================================
//   // GENERATE AI DESIGN
//   // ==========================================================

//   const generateAIDesign = async (): Promise<void> => {
//     if (!referenceImage?.file) {
//       toast.error("Please upload a reference image");
//       return;
//     }

//     if (!designPrompt.trim()) {
//       toast.error("Please generate or enter a design prompt");
//       return;
//     }

//     // MLS is optional for AI reference designs.
//     // An empty MLS should not block generation.
//     if (brandingMode === "custom" && !selectedLayerId) {
//       toast.error("Please select a custom layer");
//       return;
//     }

//     try {
//       setGeneratingDesign(true);
//       setLoading(true);

//       setResult(null);
//       setImages([]);

//       const selected = savedLayers.find(
//         (layer) => layer._id === selectedLayerId
//       );

//       const profile = selected?.profile || {};

//       const formData = new FormData();

//       // Reference image
//       formData.append("referenceImage", referenceImage.file);

//       // Optional MLS number
//       formData.append(
//         "mls",
//         mls.trim().toUpperCase()
//       );

//       // AI design prompt
//       formData.append("prompt", designPrompt.trim());

//       // Selected branding mode
//       formData.append("brandingMode", brandingMode);

//       if (brandingMode === "custom" && selectedLayerId) {
//         formData.append("layerId", selectedLayerId);
//       }

//       // Default branding
//       formData.append(
//         "useDefaultLayer",
//         String(brandingMode === "default")
//       );

//       // No branding layer
//       formData.append(
//         "noLayer",
//         String(brandingMode === "none")
//       );

//       // AI-generated branding layer
//       formData.append(
//         "aiGeneratedLayer",
//         String(brandingMode === "ai")
//       );

//       // Display MLS only when supplied.
//       formData.append(
//         "showMLS",
//         String(showMLS && Boolean(mls.trim()))
//       );

//       // Agent profile
//       const agentName =
//         profile.agentName || "PARTH BRAHMBHATT";

//       const agentPhone =
//         profile.agentPhone ||
//         profile.phone ||
//         "403-439-1555";

//       const agentRole =
//         profile.agentRole ||
//         profile.realtor ||
//         profile.realtorText ||
//         "REALTOR";

//       formData.append("agentName", agentName);
//       formData.append("agentPhone", agentPhone);
//       formData.append("phone", agentPhone);
//       formData.append("agentRole", agentRole);
//       formData.append("realtor", agentRole);
//       formData.append("realtorText", agentRole);

//       // Generate design
//       const response = await axios.post(
//         `${API_URL}/api/socialpost/generate-design`,
//         formData,
//         {
//           headers: {
//             "Content-Type": "multipart/form-data",
//           },
//           timeout: 300000,
//         }
//       );

//       const data = response.data;

//       if (!data?.success || !data?.imageURL) {
//         throw new Error(
//           data?.message || "AI design generation failed"
//         );
//       }

//       const generatedResult: ResultData = {
//         topic:
//           data.topic ||
//           data.property?.address ||
//           data.property?.propertyAddress ||
//           (mls.trim()
//             ? mls.trim().toUpperCase()
//             : "AI Property Design"),

//         caption: data.caption || "",
//         imageURL: data.imageURL,
//         property: data.property,
//         prompt: data.prompt || designPrompt,
//         aspectRatio: data.aspectRatio || "4:5",
//         model: data.model,
//         sourcePropertyImage: data.sourcePropertyImage,

//         brandingMode,

//         layerId:
//           data.layer?.id ||
//           data.layerId ||
//           (brandingMode === "custom"
//             ? selectedLayerId
//             : undefined),

//         layerName:
//           data.layer?.name ||
//           data.layerName ||
//           (brandingMode === "custom"
//             ? selected?.name
//             : brandingMode === "default"
//               ? "Default Layer"
//               : brandingMode === "ai"
//                 ? "AI Generated Layer"
//                 : "No Layer"),

//         aiGeneratedLayer: Boolean(
//           data.aiGeneratedLayer || brandingMode === "ai"
//         ),

//         showMLS:
//           data.layer?.showMLS ??
//           (showMLS && Boolean(mls.trim())),
//       };

//       setResult(generatedResult);
//       setImages([data.imageURL]);
//       setDesignStep(3);

//       toast.success(
//         "AI property design generated successfully"
//       );
//     } catch (err: any) {
//       console.error("AI DESIGN GENERATION ERROR:", err);

//       toast.error(
//         err?.response?.data?.message ||
//           err?.message ||
//           "Failed to generate AI design"
//       );
//     } finally {
//       setGeneratingDesign(false);
//       setLoading(false);
//     }
//   };

//   // ==========================================================
//   // GENERATE POST
//   // ==========================================================

//   const generatePost = async (): Promise<void> => {
//     // AI reference design flow
//     if (mode === "ai-design") {
//       if (!referenceImage) {
//         toast.error("Please upload a reference image first");
//         return;
//       }

//       if (!designPrompt.trim()) {
//         await analyzeDesign();
//         return;
//       }

//       await generateAIDesign();
//       return;
//     }

//     // Topic validation
//     if (mode === "topic" && !topic.trim()) {
//       toast.error("Please enter a topic");
//       return;
//     }

//     // MLS validation for regular property posts
//     if (mode === "mls" && !mls.trim()) {
//       toast.error("Please enter an MLS® number");
//       return;
//     }

//     try {
//       setLoading(true);
//       setResult(null);
//       setImages([]);

//       let response;

//       if (mode === "topic") {
//         response = await axios.post(
//           `${API_URL}/api/socialpost/generate`,
//           {
//             topic: topic.trim(),
//           },
//           {
//             timeout: 120000,
//           }
//         );
//       } else {
//         response = await axios.post(
//           `${API_URL}/api/socialpost/generate-property`,
//           {
//             mls: mls.trim().toUpperCase(),
//           },
//           {
//             timeout: 180000,
//           }
//         );
//       }

//       const data = response.data;

//       if (!data?.success) {
//         throw new Error(
//           data?.message || "Generation failed"
//         );
//       }

//       setResult({
//         topic: data.topic || "",
//         caption: data.caption || "",
//         imageURL: data.imageURL || "",
//         property: data.property,
//         sourcePropertyImage: data.sourcePropertyImage,
//       });

//       if (data.imageURL) {
//         setImages([data.imageURL]);
//       }

//       toast.success("Post generated successfully");
//     } catch (err: any) {
//       console.error("GENERATE POST ERROR:", err);

//       toast.error(
//         err?.response?.data?.message ||
//           err?.message ||
//           "Failed to generate post"
//       );
//     } finally {
//       setLoading(false);
//     }
//   };

  
//   // ==========================================================
//   // COPY CAPTION
//   // ==========================================================

//   const copyCaption = (): void => {
//     if (!result?.caption) {
//       toast.error("No caption available to copy");
//       return;
//     }

//     navigator.clipboard
//       .writeText(result.caption)
//       .then(() => toast.success("Caption copied"))
//       .catch(() => toast.error("Unable to copy caption"));
//   };

//   // ==========================================================
//   // DOWNLOAD GENERATED IMAGE
//   // ==========================================================

//   const downloadImage = async (
//     imageUrl?: string
//   ): Promise<void> => {
//     const url = imageUrl || result?.imageURL || images[0];

//     if (!url) {
//       toast.error("No image available to download");
//       return;
//     }

//     try {
//       const response = await fetch(url);

//       if (!response.ok) {
//         throw new Error("Unable to download image");
//       }

//       const blob = await response.blob();
//       const blobUrl = URL.createObjectURL(blob);

//       const link = document.createElement("a");
//       link.href = blobUrl;
//       link.download = `realtorparth-social-design-${Date.now()}.png`;

//       document.body.appendChild(link);
//       link.click();
//       link.remove();

//       URL.revokeObjectURL(blobUrl);

//       toast.success("Image downloaded");
//     } catch (err) {
//       console.error("DOWNLOAD IMAGE ERROR:", err);

//       // Fallback for remote hosts that block browser fetch.
//       try {
//         const link = document.createElement("a");
//         link.href = url;
//         link.download = `realtorparth-social-design-${Date.now()}.png`;
//         link.target = "_blank";
//         link.rel = "noopener noreferrer";

//         document.body.appendChild(link);
//         link.click();
//         link.remove();

//         toast.success("Opening image for download");
//       } catch {
//         toast.error("Unable to download image");
//       }
//     }
//   };

//   // ==========================================================
//   // UPLOAD CAROUSEL IMAGES
//   // ==========================================================

//   const handleImageUpload = async (
//     e: React.ChangeEvent<HTMLInputElement>
//   ): Promise<void> => {
//     try {
//       const files = Array.from(e.target.files || []);

//       if (!files.length) {
//         return;
//       }

//       if (images.length + files.length > 10) {
//         toast.error("Maximum 10 images allowed");
//         return;
//       }

//       for (const file of files) {
//         if (!file.type.startsWith("image/")) {
//           toast.error(`${file.name} is not an image`);
//           return;
//         }

//         if (file.size > 10 * 1024 * 1024) {
//           toast.error(`${file.name} exceeds 10MB`);
//           return;
//         }
//       }

//       const formData = new FormData();

//       files.forEach((file) => {
//         formData.append("images", file);
//       });

//       setLoading(true);

//       const response = await axios.post(
//         `${API_URL}/api/socialpost/upload-social-images`,
//         formData,
//         {
//           headers: {
//             "Content-Type": "multipart/form-data",
//           },
//           timeout: 120000,
//         }
//       );

//       const urls =
//         response.data?.imageURLs ||
//         response.data?.urls ||
//         [];

//       if (!urls.length) {
//         throw new Error("No uploaded image URLs returned");
//       }

//       setImages((previous) => [...previous, ...urls]);

//       toast.success(
//         `${urls.length} image${urls.length === 1 ? "" : "s"} uploaded`
//       );
//     } catch (err: any) {
//       console.error("UPLOAD IMAGES ERROR:", err);

//       toast.error(
//         err?.response?.data?.message ||
//           err?.message ||
//           "Failed to upload images"
//       );
//     } finally {
//       setLoading(false);
//       e.target.value = "";
//     }
//   };

//   // ==========================================================
//   // REMOVE IMAGE
//   // ==========================================================

//   const removeImage = (index: number): void => {
//     setImages((previous) =>
//       previous.filter((_, currentIndex) => currentIndex !== index)
//     );
//   };

//   // ==========================================================
//   // SCHEDULE POST
//   // ==========================================================

//   const uploadPost = async (): Promise<void> => {
//     if (!result) {
//       toast.error("Please generate a post first");
//       return;
//     }

//     if (!selectedDate) {
//       toast.error("Please select publish date and time");
//       return;
//     }

//     if (!platforms.length) {
//       toast.error("Please select at least one platform");
//       return;
//     }

//     if (!images.length) {
//       toast.error("Please add at least one image");
//       return;
//     }

//     try {
//       setLoading(true);

//       const response = await axios.post(
//         `${API_URL}/api/socialpost/schedule`,
//         {
//           topic: result.topic,
//           caption: result.caption,
//           images,
//           platforms,
//           publishDate: selectedDate,
//           property: result.property,
//           prompt: result.prompt || "",
//           aspectRatio: result.aspectRatio || "",
//           model: result.model || "",
//           sourcePropertyImage: result.sourcePropertyImage || "",

//           brandingMode: result.brandingMode || brandingMode,

//           layerId:
//             result.layerId ||
//             (result.brandingMode === "custom"
//               ? selectedLayerId
//               : null),

//           layerName: result.layerName || "",
//           showMLS: result.showMLS ?? false,
//           aiGeneratedLayer: Boolean(result.aiGeneratedLayer),
//         },
//         {
//           timeout: 60000,
//         }
//       );

//       if (!response.data?.success) {
//         throw new Error(
//           response.data?.message || "Failed to schedule post"
//         );
//       }

//       setScheduledCount((previous) => previous + 1);

//       setResult(null);
//       setTopic("");
//       setMls("");
//       setMode("topic");
//       setPlatforms([]);
//       setImages([]);
//       setSelectedDate(new Date());

//       clearReferenceImage();

//       toast.success("Post scheduled successfully");
//     } catch (err: any) {
//       console.error("SCHEDULE ERROR:", err);

//       toast.error(
//         err?.response?.data?.message ||
//           err?.message ||
//           "Failed to schedule post"
//       );
//     } finally {
//       setLoading(false);
//     }
//   };

//   // ==========================================================
//   // CHANGE GENERATION MODE
//   // ==========================================================

//   const changeMode = (nextMode: Mode): void => {
//     setMode(nextMode);

//     if (nextMode !== "ai-design") {
//       setDesignStep(1);
//     }
//   };

//   // ==========================================================
//   // AI DESIGN BUTTON LABEL
//   // ==========================================================

//   const getDesignStepLabel = (): string => {
//     if (generatingDesign) {
//       return "Generating Design...";
//     }

//     if (analyzingDesign) {
//       return "Analyzing Reference...";
//     }

//     if (!referenceImage) {
//       return "Upload Reference";
//     }

//     if (!designPrompt.trim()) {
//       return "Analyze Design";
//     }

//     return "Generate Property Design";
//   };

//   // ==========================================================
//   // SELECTED LAYER
//   // ==========================================================

//   const selectedLayer = savedLayers.find(
//     (layer) => layer._id === selectedLayerId
//   );

//   // ==========================================================
//   // BRANDING DESCRIPTION
//   // ==========================================================

//   const getBrandingDescription = (): string => {
//     switch (brandingMode) {
//       case "none":
//         return "AI image only — no branding layer";

//       case "default":
//         return "RealtorParth default branding";

//       case "custom":
//         return selectedLayer
//           ? `Using ${selectedLayer.name}`
//           : "Select a saved layer";

//       case "ai":
//       default:
//         return "AI will automatically create the best layer";
//     }
//   };

  
//   // ==========================================================
//   // RENDER
//   // ==========================================================

//   return (
//     <div className="space-y-6">

//       {/* HEADER */}
//       <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
//         <div>
//           <h1 className="text-3xl font-bold text-charcoal-dark">
//             AI Social Post Creator
//           </h1>

//           <p className="text-gray-500 mt-1">
//             Create professional real-estate social media content in a few clicks.
//           </p>
//         </div>

//         <div className="flex items-center gap-3">
//           <button
//             type="button"
//             onClick={() => navigate("/admin/scheduledpost")}
//             className="relative flex items-center justify-center gap-2 px-5 py-3 border border-gray-300 text-charcoal-dark rounded-xl hover:border-[#B8860B] hover:text-[#B8860B] transition-colors"
//           >
//             <CalendarDays className="w-5 h-5" />
//             Scheduled Posts

//             {scheduledCount > 0 && (
//               <span className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-[#B8860B] text-white text-xs font-bold flex items-center justify-center shadow-lg">
//                 {scheduledCount}
//               </span>
//             )}
//           </button>

//           <button
//             type="button"
//             onClick={generatePost}
//             disabled={loading || analyzingDesign || generatingDesign}
//             className="flex items-center justify-center gap-2 px-5 py-3 bg-[#B8860B] text-white rounded-xl hover:bg-[#996515] transition-colors shadow-sm disabled:opacity-50"
//           >
//             {loading || analyzingDesign || generatingDesign ? (
//               <>
//                 <Loader2 className="w-5 h-5 animate-spin" />
//                 {mode === "ai-design"
//                   ? getDesignStepLabel()
//                   : "Generating..."}
//               </>
//             ) : (
//               <>
//                 {mode === "ai-design" ? (
//                   <Wand2 className="w-5 h-5" />
//                 ) : (
//                   <Sparkles className="w-5 h-5" />
//                 )}

//                 {mode === "ai-design"
//                   ? getDesignStepLabel()
//                   : "Generate Post"}
//               </>
//             )}
//           </button>
//         </div>
//       </div>

//       {/* INPUT CARD */}
//       <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6">

//         {/* MODE SELECTOR */}
//         <div className="flex flex-wrap items-center gap-2 mb-6">
//           <button
//             type="button"
//             onClick={() => changeMode("topic")}
//             className={`px-5 py-2.5 rounded-xl font-semibold transition-all ${
//               mode === "topic"
//                 ? "bg-[#B8860B] text-white shadow"
//                 : "bg-gray-100 text-gray-700 hover:bg-gray-200"
//             }`}
//           >
//             Topic
//           </button>

//           <button
//             type="button"
//             onClick={() => changeMode("mls")}
//             className={`px-5 py-2.5 rounded-xl font-semibold transition-all ${
//               mode === "mls"
//                 ? "bg-[#B8860B] text-white shadow"
//                 : "bg-gray-100 text-gray-700 hover:bg-gray-200"
//             }`}
//           >
//             MLS® Number
//           </button>

//           <button
//             type="button"
//             onClick={() => changeMode("ai-design")}
//             className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold transition-all ${
//               mode === "ai-design"
//                 ? "bg-[#B8860B] text-white shadow"
//                 : "bg-gray-100 text-gray-700 hover:bg-gray-200"
//             }`}
//           >
//             <Wand2 className="w-4 h-4" />
//             AI Design
//           </button>
//         </div>

//         {/* TOPIC MODE */}
//         {mode === "topic" && (
//           <div>
//             <label className="block text-sm font-semibold text-gray-700 mb-3">
//               Post Topic
//             </label>

//             <textarea
//               rows={4}
//               value={topic}
//               onChange={(e) => setTopic(e.target.value)}
//               placeholder="Example: Calgary luxury condos market update"
//               className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:border-[#B8860B] focus:ring-2 focus:ring-[#B8860B]/20 outline-none resize-none"
//             />
//           </div>
//         )}

//         {/* MLS MODE */}
//         {mode === "mls" && (
//           <div>
//             <label className="block text-sm font-semibold text-gray-700 mb-3">
//               MLS® Number
//             </label>

//             <input
//               type="text"
//               value={mls}
//               onChange={(e) => setMls(e.target.value.toUpperCase())}
//               placeholder="Example: A2234567"
//               className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:border-[#B8860B] focus:ring-2 focus:ring-[#B8860B]/20 outline-none"
//             />

//             <p className="mt-2 text-sm text-gray-500">
//               Enter the MLS® number to generate the property creative.
//             </p>
//           </div>
//         )}

//         {/* AI DESIGN MODE */}
//         {mode === "ai-design" && (
//           <div className="space-y-6">

//             {/* STEP INDICATOR */}
//             <div className="flex items-center gap-3">
//               {[
//                 { number: 1, title: "Reference" },
//                 { number: 2, title: "Design" },
//                 { number: 3, title: "Generate" },
//               ].map((step, index) => {
//                 const active = designStep >= step.number;

//                 return (
//                   <React.Fragment key={step.number}>
//                     <div
//                       className={`flex items-center gap-2 ${
//                         active ? "text-[#B8860B]" : "text-gray-400"
//                       }`}
//                     >
//                       <div
//                         className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
//                           active
//                             ? "bg-[#B8860B] text-white"
//                             : "bg-gray-100 text-gray-400"
//                         }`}
//                       >
//                         {active && designStep > step.number ? (
//                           <Check className="w-4 h-4" />
//                         ) : (
//                           step.number
//                         )}
//                       </div>

//                       <span className="text-sm font-semibold hidden sm:block">
//                         {step.title}
//                       </span>
//                     </div>

//                     {index < 2 && (
//                       <div className="flex-1 h-px bg-gray-200" />
//                     )}
//                   </React.Fragment>
//                 );
//               })}
//             </div>

//             {/* REFERENCE IMAGE */}
//             <div>
//               <label className="block text-sm font-semibold text-gray-700 mb-3">
//                 Reference Design
//               </label>

//               {!referenceImage ? (
//                 <div
//                   onDragEnter={handleReferenceDragEnter}
//                   onDragOver={handleReferenceDragOver}
//                   onDragLeave={handleReferenceDragLeave}
//                   onDrop={handleReferenceDrop}
//                   onClick={() => referenceInputRef.current?.click()}
//                   className={`cursor-pointer rounded-2xl border-2 border-dashed transition-all p-10 ${
//                     isDraggingReference
//                       ? "border-[#B8860B] bg-[#B8860B]/10"
//                       : "border-gray-300 bg-gray-50 hover:border-[#B8860B] hover:bg-[#B8860B]/5"
//                   }`}
//                 >
//                   <input
//                     ref={referenceInputRef}
//                     type="file"
//                     accept="image/*"
//                     hidden
//                     onChange={handleReferenceUpload}
//                   />

//                   <div className="flex flex-col items-center text-center">
//                     <div className="w-16 h-16 rounded-2xl bg-[#B8860B]/10 flex items-center justify-center mb-4">
//                       {isDraggingReference ? (
//                         <ImagePlus className="w-8 h-8 text-[#B8860B]" />
//                       ) : (
//                         <Upload className="w-8 h-8 text-[#B8860B]" />
//                       )}
//                     </div>

//                     <h3 className="font-semibold text-gray-800 text-lg">
//                       Upload Reference Design
//                     </h3>

//                     <p className="text-sm text-gray-500 mt-2">
//                       Drag &amp; drop or click to browse
//                     </p>

//                     <p className="text-xs text-gray-400 mt-2">
//                       PNG, JPG, JPEG • Maximum 10MB
//                     </p>
//                   </div>
//                 </div>
//               ) : (
//                 <div className="rounded-2xl border border-gray-200 bg-gray-50 overflow-hidden">
//                   <div className="relative">
//                     <img
//                       src={referenceImage.preview}
//                       alt="Reference"
//                       className="w-full max-h-[600px] object-contain bg-gray-100"
//                     />

//                     <button
//                       type="button"
//                       onClick={clearReferenceImage}
//                       className="absolute top-4 right-4 w-10 h-10 rounded-full bg-black/70 text-white flex items-center justify-center hover:bg-black"
//                     >
//                       <X className="w-5 h-5" />
//                     </button>
//                   </div>

//                   <div className="p-4 flex flex-wrap items-center justify-between gap-3">
//                     <div>
//                       <p className="font-semibold text-gray-800">
//                         {referenceImage.file.name}
//                       </p>

//                       <p className="text-xs text-gray-500 mt-1">
//                         {(referenceImage.file.size / (1024 * 1024)).toFixed(2)} MB
//                       </p>
//                     </div>

//                     <button
//                       type="button"
//                       onClick={analyzeDesign}
//                       disabled={analyzingDesign}
//                       className="flex items-center gap-2 px-5 py-3 bg-[#B8860B] text-white rounded-xl hover:bg-[#996515] disabled:opacity-50"
//                     >
//                       {analyzingDesign ? (
//                         <>
//                           <Loader2 className="w-4 h-4 animate-spin" />
//                           Analyzing...
//                         </>
//                       ) : (
//                         <>
//                           <Sparkles className="w-4 h-4" />
//                           Analyze Design
//                         </>
//                       )}
//                     </button>
//                   </div>
//                 </div>
//               )}
//             </div>

//             {/* AI PROMPT */}
//             {designPrompt && (
//               <div className="rounded-2xl border border-[#B8860B]/20 bg-[#B8860B]/5 p-5">
//                 <div className="flex items-center justify-between gap-3 mb-3">
//                   <div>
//                     <h3 className="font-semibold text-gray-800 flex items-center gap-2">
//                       <Sparkles className="w-5 h-5 text-[#B8860B]" />
//                       AI Design Instructions
//                     </h3>

//                     <p className="text-sm text-gray-500 mt-1">
//                       Review or edit before generating.
//                     </p>
//                   </div>

//                   <button
//                     type="button"
//                     onClick={analyzeDesign}
//                     disabled={analyzingDesign}
//                     className="flex items-center gap-2 px-3 py-2 rounded-lg border border-gray-200 bg-white text-gray-700 hover:border-[#B8860B] hover:text-[#B8860B]"
//                   >
//                     <RefreshCw className="w-4 h-4" />
//                     Regenerate
//                   </button>
//                 </div>

//                 <textarea
//                   value={designPrompt}
//                   onChange={(e) => {
//                     setDesignPrompt(e.target.value);
//                     setDesignStep(2);
//                   }}
//                   rows={10}
//                   className="w-full px-4 py-3 rounded-xl border border-gray-300 bg-white focus:border-[#B8860B] focus:ring-2 focus:ring-[#B8860B]/20 outline-none resize-y text-sm leading-6"
//                 />

//                 <div className="flex items-center justify-between mt-4">
//                   <span className="text-xs text-gray-400">
//                     {designPrompt.length} characters
//                   </span>

//                   <button
//                     type="button"
//                     onClick={() =>
//                       navigator.clipboard
//                         .writeText(designPrompt)
//                         .then(() => toast.success("Prompt copied"))
//                     }
//                     className="flex items-center gap-2 text-sm text-gray-600 hover:text-[#B8860B]"
//                   >
//                     <Copy className="w-4 h-4" />
//                     Copy Prompt
//                   </button>
//                 </div>
//               </div>
//             )}

//             {/* BRANDING OPTIONS */}
//             {designPrompt && (
//               <div className="rounded-2xl border border-gray-200 bg-white overflow-hidden">
//                 <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
//                   <div className="flex items-center gap-3">
//                     <div className="w-10 h-10 rounded-xl bg-[#B8860B]/10 flex items-center justify-center">
//                       <Layers3 className="w-5 h-5 text-[#B8860B]" />
//                     </div>

//                     <div>
//                       <h3 className="font-semibold text-gray-800">
//                         Property Branding
//                       </h3>

//                       <p className="text-sm text-gray-500">
//                         Choose how the property image should be branded.
//                       </p>
//                     </div>
//                   </div>

//                   {savingLayerPreference && (
//                     <Loader2 className="w-4 h-4 animate-spin text-gray-400" />
//                   )}
//                 </div>

//                 <div className="p-5 space-y-5">
//                   <div className="grid grid-cols-1 md:grid-cols-2 gap-3">

//                     {/* NO LAYER */}
//                     <button
//                       type="button"
//                       onClick={() => changeBrandingMode("none")}
//                       className={`text-left rounded-2xl border-2 p-4 transition-all ${
//                         brandingMode === "none"
//                           ? "border-[#B8860B] bg-[#B8860B]/5"
//                           : "border-gray-200 hover:border-gray-300"
//                       }`}
//                     >
//                       <div className="flex items-center justify-between">
//                         <div className="flex items-center gap-3">
//                           <div className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center">
//                             <Ban className="w-5 h-5 text-gray-500" />
//                           </div>

//                           <div>
//                             <p className="font-semibold text-gray-800">
//                               No Layer
//                             </p>
//                             <p className="text-xs text-gray-500">
//                               Pure AI image
//                             </p>
//                           </div>
//                         </div>

//                         {brandingMode === "none" && (
//                           <Check className="w-5 h-5 text-[#B8860B]" />
//                         )}
//                       </div>
//                     </button>

//                     {/* DEFAULT LAYER */}
//                     <button
//                       type="button"
//                       onClick={() => changeBrandingMode("default")}
//                       className={`text-left rounded-2xl border-2 p-4 transition-all ${
//                         brandingMode === "default"
//                           ? "border-[#B8860B] bg-[#B8860B]/5"
//                           : "border-gray-200 hover:border-gray-300"
//                       }`}
//                     >
//                       <div className="flex items-center justify-between">
//                         <div className="flex items-center gap-3">
//                           <div className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center">
//                             <ImageIcon className="w-5 h-5 text-gray-500" />
//                           </div>

//                           <div>
//                             <p className="font-semibold text-gray-800">
//                               Default Layer
//                             </p>
//                             <p className="text-xs text-gray-500">
//                               RealtorParth default
//                             </p>
//                           </div>
//                         </div>

//                         {brandingMode === "default" && (
//                           <Check className="w-5 h-5 text-[#B8860B]" />
//                         )}
//                       </div>
//                     </button>

//                     {/* CUSTOM LAYER */}
//                     <button
//                       type="button"
//                       onClick={() => changeBrandingMode("custom")}
//                       className={`text-left rounded-2xl border-2 p-4 transition-all ${
//                         brandingMode === "custom"
//                           ? "border-[#B8860B] bg-[#B8860B]/5"
//                           : "border-gray-200 hover:border-gray-300"
//                       }`}
//                     >
//                       <div className="flex items-center justify-between">
//                         <div className="flex items-center gap-3">
//                           <div className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center">
//                             <Layers3 className="w-5 h-5 text-gray-500" />
//                           </div>

//                           <div>
//                             <p className="font-semibold text-gray-800">
//                               Customize Layer
//                             </p>
//                             <p className="text-xs text-gray-500">
//                               Use your saved design
//                             </p>
//                           </div>
//                         </div>

//                         {brandingMode === "custom" && (
//                           <Check className="w-5 h-5 text-[#B8860B]" />
//                         )}
//                       </div>
//                     </button>

//                     {/* AI-GENERATED LAYER */}
//                     <button
//                       type="button"
//                       onClick={() => changeBrandingMode("ai")}
//                       className={`text-left rounded-2xl border-2 p-4 transition-all ${
//                         brandingMode === "ai"
//                           ? "border-[#B8860B] bg-[#B8860B]/5"
//                           : "border-gray-200 hover:border-gray-300"
//                       }`}
//                     >
//                       <div className="flex items-center justify-between">
//                         <div className="flex items-center gap-3">
//                           <div className="w-10 h-10 rounded-xl bg-[#B8860B]/10 flex items-center justify-center">
//                             <Bot className="w-5 h-5 text-[#B8860B]" />
//                           </div>

//                           <div>
//                             <p className="font-semibold text-gray-800">
//                               AI Generated Layer
//                             </p>
//                             <p className="text-xs text-gray-500">
//                               Let AI design the layer
//                             </p>
//                           </div>
//                         </div>

//                         {brandingMode === "ai" && (
//                           <Check className="w-5 h-5 text-[#B8860B]" />
//                         )}
//                       </div>
//                     </button>
//                   </div>

//                   {/* CURRENT SELECTION */}
//                   <div className="rounded-2xl bg-gray-50 border border-gray-200 p-4">
//                     <div className="flex items-center gap-3">
//                       <div className="w-9 h-9 rounded-xl bg-white border border-gray-200 flex items-center justify-center">
//                         {brandingMode === "none" ? (
//                           <Ban className="w-4 h-4 text-gray-500" />
//                         ) : brandingMode === "default" ? (
//                           <ImageIcon className="w-4 h-4 text-gray-500" />
//                         ) : brandingMode === "custom" ? (
//                           <Layers3 className="w-4 h-4 text-[#B8860B]" />
//                         ) : (
//                           <Bot className="w-4 h-4 text-[#B8860B]" />
//                         )}
//                       </div>

//                       <div>
//                         <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
//                           Selected
//                         </p>

//                         <p className="text-sm font-semibold text-gray-800 mt-0.5">
//                           {brandingMode === "none" && "No Layer"}
//                           {brandingMode === "default" && "Default Layer"}
//                           {brandingMode === "custom" &&
//                             (selectedLayer?.name || "Choose a custom layer")}
//                           {brandingMode === "ai" && "AI Generated Layer"}
//                         </p>
//                       </div>
//                     </div>

//                     <p className="text-xs text-gray-500 mt-3">
//                       {getBrandingDescription()}
//                     </p>
//                   </div>

//                   {/* SAVED CUSTOM LAYERS */}
//                   {brandingMode === "custom" && (
//                     <div className="rounded-2xl border border-gray-200 bg-gray-50 p-4">
//                       <div className="flex items-center justify-between gap-3 mb-4">
//                         <div>
//                           <p className="font-semibold text-gray-800">
//                             Saved Layers
//                           </p>

//                           <p className="text-xs text-gray-500 mt-1">
//                             Select a layer or create one.
//                           </p>
//                         </div>

//                         <button
//                           type="button"
//                           onClick={openCreateLayerModal}
//                           className="flex items-center gap-2 px-3 py-2 rounded-lg bg-[#B8860B] text-white text-sm font-semibold hover:bg-[#996515]"
//                         >
//                           <Plus className="w-4 h-4" />
//                           Create
//                         </button>
//                       </div>

//                       {layersLoading ? (
//                         <div className="py-8 flex justify-center text-gray-500">
//                           <Loader2 className="w-5 h-5 animate-spin mr-2" />
//                           Loading layers...
//                         </div>
//                       ) : savedLayers.length === 0 ? (
//                         <div className="py-8 text-center">
//                           <Layers3 className="w-8 h-8 text-gray-300 mx-auto mb-2" />

//                           <p className="text-sm font-semibold text-gray-600">
//                             No saved layers yet
//                           </p>

//                           <button
//                             type="button"
//                             onClick={openCreateLayerModal}
//                             className="mt-4 px-4 py-2 rounded-lg border border-[#B8860B] text-[#B8860B]"
//                           >
//                             Create First Layer
//                           </button>
//                         </div>
//                       ) : (
//                         <div className="space-y-2">
//                           {savedLayers.map((layer) => (
//                             <div
//                               key={layer._id}
//                               className={`flex items-center gap-2 p-3 rounded-xl border ${
//                                 selectedLayerId === layer._id
//                                   ? "border-[#B8860B] bg-white"
//                                   : "border-gray-200 bg-white"
//                               }`}
//                             >
//                               <button
//                                 type="button"
//                                 onClick={() => changeSavedLayer(layer._id)}
//                                 className="flex-1 text-left"
//                               >
//                                 <div className="flex items-center gap-3">
//                                   <div
//                                     className={`w-9 h-9 rounded-lg flex items-center justify-center ${
//                                       selectedLayerId === layer._id
//                                         ? "bg-[#B8860B] text-white"
//                                         : "bg-gray-100 text-gray-500"
//                                     }`}
//                                   >
//                                     <Layers3 className="w-4 h-4" />
//                                   </div>

//                                   <div className="min-w-0">
//                                     <div className="flex items-center gap-2">
//                                       <p className="font-semibold text-sm text-gray-800 truncate">
//                                         {layer.name}
//                                       </p>

//                                       {layer.isDefault && (
//                                         <span className="px-2 py-0.5 rounded-full bg-[#B8860B]/10 text-[#B8860B] text-[10px] font-bold">
//                                           DEFAULT
//                                         </span>
//                                       )}
//                                     </div>

//                                     <p className="text-xs text-gray-400 mt-1">
//                                       {layer.elements?.length || 0} elements
//                                     </p>
//                                   </div>
//                                 </div>
//                               </button>

//                               {selectedLayerId === layer._id && (
//                                 <CheckCircle2 className="w-5 h-5 text-[#B8860B]" />
//                               )}

//                               <button
//                                 type="button"
//                                 onClick={() => openEditLayerModal(layer)}
//                                 className="w-9 h-9 rounded-lg flex items-center justify-center text-gray-400 hover:text-[#B8860B] hover:bg-[#B8860B]/10"
//                                 title="Edit layer"
//                               >
//                                 <Pencil className="w-4 h-4" />
//                               </button>

//                               {!layer.isDefault && (
//                                 <button
//                                   type="button"
//                                   onClick={() => deleteCustomLayer(layer)}
//                                   className="w-9 h-9 rounded-lg flex items-center justify-center text-gray-400 hover:text-red-600 hover:bg-red-50"
//                                   title="Delete layer"
//                                 >
//                                   <Trash2 className="w-4 h-4" />
//                                 </button>
//                               )}
//                             </div>
//                           ))}
//                         </div>
//                       )}
//                     </div>
//                   )}

//                   {/* SHOW MLS TOGGLE */}
//                   <div className="flex items-center justify-between gap-4 rounded-2xl border border-gray-200 p-4 bg-white">
//                     <div className="flex items-start gap-3">
//                       <div className="w-9 h-9 rounded-xl bg-gray-100 flex items-center justify-center">
//                         {showMLS ? (
//                           <Eye className="w-4 h-4 text-gray-600" />
//                         ) : (
//                           <EyeOff className="w-4 h-4 text-gray-400" />
//                         )}
//                       </div>

//                       <div>
//                         <p className="text-sm font-semibold text-gray-800">
//                           Show MLS® Number
//                         </p>

//                         <p className="text-xs text-gray-500 mt-1">
//                           {mls.trim()
//                             ? showMLS
//                               ? "MLS® number will be shown."
//                               : "MLS® number will remain hidden."
//                             : "MLS® is optional. Enter one above if you want it shown."}
//                         </p>
//                       </div>
//                     </div>

//                     <Toggle
//                       checked={showMLS && Boolean(mls.trim())}
//                       disabled={!mls.trim()}
//                       onChange={() => handleShowMLSChange(!showMLS)}
//                     />
//                   </div>
//                 </div>
//               </div>
//             )}

//             {/* PROPERTY INFORMATION */}
//             {designPrompt && (
//               <div className="rounded-2xl border border-gray-200 bg-white p-5">
//                 <div className="flex items-start gap-3 mb-4">
//                   <div className="w-10 h-10 rounded-xl bg-[#B8860B]/10 flex items-center justify-center">
//                     <ImageIcon className="w-5 h-5 text-[#B8860B]" />
//                   </div>

//                   <div>
//                     <h3 className="font-semibold text-gray-800">
//                       Property Information
//                     </h3>

//                     <p className="text-sm text-gray-500 mt-1">
//                       MLS® is optional. Leave it empty to generate directly from your AI prompt and reference.
//                     </p>
//                   </div>
//                 </div>

//                 <div className="flex flex-col sm:flex-row gap-3">
//                   <input
//                     type="text"
//                     value={mls}
//                     onChange={(e) => setMls(e.target.value.toUpperCase())}
//                     placeholder="MLS® Number (Optional)"
//                     className="flex-1 px-4 py-3 rounded-xl border border-gray-300 focus:border-[#B8860B] focus:ring-2 focus:ring-[#B8860B]/20 outline-none"
//                   />

//                   <button
//                     type="button"
//                     onClick={generateAIDesign}
//                     disabled={
//                       generatingDesign ||
//                       !designPrompt.trim() ||
//                       (brandingMode === "custom" && !selectedLayerId)
//                     }
//                     className="flex items-center justify-center gap-2 px-6 py-3 bg-[#B8860B] text-white rounded-xl hover:bg-[#996515] disabled:opacity-50"
//                   >
//                     {generatingDesign ? (
//                       <>
//                         <Loader2 className="w-5 h-5 animate-spin" />
//                         Generating...
//                       </>
//                     ) : (
//                       <>
//                         <Wand2 className="w-5 h-5" />
//                         Generate Design
//                       </>
//                     )}
//                   </button>
//                 </div>

//                 <div className="mt-4 flex flex-wrap items-center gap-2">
//                   <span className="px-3 py-1.5 rounded-full bg-gray-100 text-xs font-semibold text-gray-600">
//                     {brandingMode === "none"
//                       ? "No Layer"
//                       : brandingMode === "default"
//                         ? "Default Layer"
//                         : brandingMode === "custom"
//                           ? `Custom: ${selectedLayer?.name || "Not Selected"}`
//                           : "AI Generated Layer"}
//                   </span>

//                   {mls.trim() && (
//                     <span className="px-3 py-1.5 rounded-full bg-gray-100 text-xs font-semibold text-gray-600">
//                       MLS: {showMLS ? "Shown" : "Hidden"}
//                     </span>
//                   )}
//                 </div>
//               </div>
//             )}
//           </div>
//         )}
//       </div>

//       {/* RESULT SECTION STARTS HERE — CONTINUES IN PART 8 */}
//       {result && (
//         <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
//           {/* GENERATED IMAGE */}
//           <div className="bg-white rounded-3xl border border-gray-200 shadow-sm overflow-hidden">
//             <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between">
//               <div className="flex items-center gap-3">
//                 <div className="w-10 h-10 rounded-2xl bg-[#B8860B]/10 flex items-center justify-center">
//                   <ImageIcon className="w-5 h-5 text-[#B8860B]" />
//                 </div>

//                 <div>
//                   <h2 className="font-semibold text-charcoal-dark text-lg">
//                     Generated Creative
//                   </h2>

//                   <p className="text-sm text-gray-500">
//                     Click the image to download
//                   </p>
//                 </div>
//               </div>

//               <div className="px-3 py-1 rounded-full bg-gray-100 text-sm font-semibold text-gray-600">
//                 {images.length}/10
//               </div>
//             </div>

//             <div className="p-6">
//               {images[0] && (
//                 <div className="relative rounded-3xl overflow-hidden border border-gray-200 bg-gray-100 shadow-sm group">
//                   <button
//                     type="button"
//                     onClick={() => downloadImage(images[0])}
//                     className="block w-full cursor-pointer"
//                     title="Click to download image"
//                   >
//                     <img
//                       src={images[0]}
//                       alt="Generated"
//                       loading="lazy"
//                       className="w-full h-auto object-contain transition-transform duration-300 group-hover:scale-[1.01]"
//                     />
//                   </button>

//                   <button
//                     type="button"
//                     onClick={() => downloadImage(images[0])}
//                     className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-2 px-5 py-3 rounded-xl bg-black/80 hover:bg-black text-white shadow-xl opacity-0 group-hover:opacity-100 transition-all"
//                   >
//                     <Download className="w-4 h-4" />
//                     Download Image
//                   </button>

//                   {mode === "ai-design" && (
//                     <div className="absolute top-4 left-4 bg-[#B8860B] text-white px-4 py-2 rounded-full text-xs font-bold shadow-lg">
//                       AI GENERATED
//                     </div>
//                   )}

//                   <button
//                     type="button"
//                     onClick={generatePost}
//                     disabled={loading || mode === "ai-design"}
//                     className="absolute top-4 right-4 flex items-center gap-2 px-4 py-2 rounded-xl bg-black/70 hover:bg-black text-white disabled:opacity-50"
//                   >
//                     {loading ? (
//                       <Loader2 className="w-4 h-4 animate-spin" />
//                     ) : (
//                       <GrUpdate className="w-4 h-4" />
//                     )}
//                     Change Image
//                   </button>
//                 </div>
//               )}

//               {images[0] && (
//                 <button
//                   type="button"
//                   onClick={() => downloadImage(images[0])}
//                   className="w-full mt-4 flex items-center justify-center gap-2 px-5 py-3 rounded-2xl border-2 border-[#B8860B] text-[#B8860B] hover:bg-[#B8860B] hover:text-white font-semibold transition-all"
//                 >
//                   <Download className="w-5 h-5" />
//                   Download Generated Image
//                 </button>
//               )}

//               {mode === "ai-design" && (
//                 <div className="mt-4 flex flex-wrap gap-2">
//                   <span className="px-3 py-1.5 rounded-full bg-gray-100 text-xs font-semibold text-gray-600">
//                     Ratio: {result.aspectRatio || "4:5"}
//                   </span>

//                   <span className="px-3 py-1.5 rounded-full bg-gray-100 text-xs font-semibold text-gray-600">
//                     AI Design
//                   </span>

//                   <span className="px-3 py-1.5 rounded-full bg-gray-100 text-xs font-semibold text-gray-600">
//                     {result.brandingMode === "none"
//                       ? "No Layer"
//                       : result.brandingMode === "default"
//                         ? "Default Layer"
//                         : result.brandingMode === "custom"
//                           ? result.layerName || selectedLayer?.name || "Custom Layer"
//                           : "AI Generated Layer"}
//                   </span>

//                   {result.showMLS && mls.trim() && (
//                     <span className="px-3 py-1.5 rounded-full bg-gray-100 text-xs font-semibold text-gray-600">
//                       MLS: Shown
//                     </span>
//                   )}
//                 </div>
//               )}

//               {/* Part 8 continues here with carousel images,
//                   caption, platforms, scheduling, modal, and closing JSX. */}

//   {/* ======================================================
//       CAROUSEL IMAGES
//   ====================================================== */}

//   {images.length > 1 && (
//     <div className="mt-6">
//       <h3 className="font-semibold text-charcoal-dark">
//         Carousel Images
//       </h3>

//       <p className="text-sm text-gray-500 mt-1">
//         Add additional property or marketing images.
//       </p>

//       <div className="flex gap-4 overflow-x-auto mt-4 pb-2">
//         {images.slice(1).map((img, index) => (
//           <div
//             key={`${img}-${index}`}
//             className="relative group flex-shrink-0"
//           >
//             <button
//               type="button"
//               onClick={() => downloadImage(img)}
//               className="relative overflow-hidden rounded-2xl border border-gray-200 bg-gray-100 cursor-pointer"
//               title="Click to download"
//             >
//               <img
//                 src={img}
//                 alt={`Carousel ${index + 1}`}
//                 className="w-36 h-36 object-cover"
//               />

//               <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-all flex items-center justify-center">
//                 <Download className="w-6 h-6 text-white opacity-0 group-hover:opacity-100" />
//               </div>
//             </button>

//             <button
//               type="button"
//               onClick={() => removeImage(index + 1)}
//               className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 bg-black/70 text-white w-8 h-8 rounded-full flex items-center justify-center"
//               title="Remove image"
//             >
//               <X className="w-4 h-4" />
//             </button>
//           </div>
//         ))}
//       </div>
//     </div>
//   )}

//   {/* ADD / REMOVE IMAGES */}

//   <div className="flex flex-wrap gap-3 mt-8">
//     <label className="flex items-center gap-2 px-5 py-3 border border-gray-200 rounded-2xl hover:bg-gray-50 hover:border-[#B8860B] cursor-pointer font-medium">
//       <Upload className="w-4 h-4" />
//       Add Images

//       <input
//         type="file"
//         accept="image/*"
//         multiple
//         hidden
//         onChange={handleImageUpload}
//       />
//     </label>

//     {images.length > 1 && (
//       <button
//         type="button"
//         onClick={() => setImages((previous) => previous.slice(0, 1))}
//         className="px-5 py-3 rounded-2xl border border-red-200 text-red-600 hover:bg-red-50"
//       >
//         Remove Uploaded
//       </button>
//     )}
//   </div>
// </div>
// </div>

// {/* ======================================================
//     RIGHT SIDE
// ====================================================== */}

// <div className="space-y-6">

//   {/* CAPTION */}

//   <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
//     <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-2">
//       <FileText className="w-5 h-5 text-[#B8860B]" />

//       <h2 className="font-semibold text-charcoal-dark">
//         Caption
//       </h2>
//     </div>

//     <div className="p-6">
//       {result.caption ? (
//         <div className="whitespace-pre-wrap text-gray-700 leading-8">
//           {result.caption}
//         </div>
//       ) : (
//         <p className="text-gray-400">
//           No caption generated for this creative.
//         </p>
//       )}
//     </div>

//     {result.caption && (
//       <div className="px-6 py-4 border-t border-gray-100">
//         <button
//           type="button"
//           onClick={copyCaption}
//           className="flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg"
//         >
//           <Copy className="w-4 h-4" />
//           Copy Caption
//         </button>
//       </div>
//     )}
//   </div>

//   {/* SCHEDULE */}

//   <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
//     <div className="flex items-center gap-2 mb-6">
//       <CalendarDays className="w-5 h-5 text-[#B8860B]" />

//       <h2 className="font-semibold text-charcoal-dark">
//         Schedule &amp; Platforms
//       </h2>
//     </div>

//     <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">

//       {/* DATE AND TIME */}

//       <div>
//         <label className="block text-sm font-semibold text-gray-700 mb-3">
//           Publish Date &amp; Time
//         </label>

//         <div className="border border-gray-200 rounded-2xl overflow-hidden bg-white">
//           <DatePicker
//             selected={selectedDate}
//             onChange={(date: Date | null) => setSelectedDate(date)}
//             inline
//             minDate={new Date()}
//             showTimeSelect
//             timeIntervals={15}
//             dateFormat="MMMM d, yyyy h:mm aa"
//           />
//         </div>
//       </div>

//       {/* PLATFORMS */}

//       <div>
//         <label className="block text-sm font-semibold text-gray-700 mb-3">
//           Social Platforms
//         </label>

//         <div className="border border-gray-200 rounded-2xl p-4 bg-white space-y-3">

//           <button
//             type="button"
//             onClick={() => togglePlatform("Instagram")}
//             className={`w-full flex items-center justify-between px-4 py-4 rounded-xl border ${
//               platforms.includes("Instagram")
//                 ? "border-[#B8860B] bg-[#B8860B]/10"
//                 : "border-gray-200"
//             }`}
//           >
//             <div className="flex items-center gap-3">
//               <Instagram className="w-5 h-5" />

//               <span className="font-medium">
//                 Instagram
//               </span>
//             </div>

//             {platforms.includes("Instagram") && (
//               <Check className="w-5 h-5 text-[#B8860B]" />
//             )}
//           </button>

//           <button
//             type="button"
//             onClick={() => togglePlatform("Facebook")}
//             className={`w-full flex items-center justify-between px-4 py-4 rounded-xl border ${
//               platforms.includes("Facebook")
//                 ? "border-[#B8860B] bg-[#B8860B]/10"
//                 : "border-gray-200"
//             }`}
//           >
//             <div className="flex items-center gap-3">
//               <Facebook className="w-5 h-5" />

//               <span className="font-medium">
//                 Facebook
//               </span>
//             </div>

//             {platforms.includes("Facebook") && (
//               <Check className="w-5 h-5 text-[#B8860B]" />
//             )}
//           </button>

//         </div>
//       </div>
//     </div>

//     <button
//       type="button"
//       onClick={uploadPost}
//       disabled={loading}
//       className="w-full mt-8 flex items-center justify-center gap-2 px-5 py-3 bg-[#B8860B] text-white rounded-xl hover:bg-[#996515] disabled:opacity-50"
//     >
//       {loading ? (
//         <>
//           <Loader2 className="w-5 h-5 animate-spin" />
//           Scheduling...
//         </>
//       ) : (
//         <>
//           <Upload className="w-5 h-5" />
//           Schedule Post
//         </>
//       )}
//     </button>
//   </div>
// </div>
// </div>
// )}

// {/* ======================================================
//     CREATE / EDIT LAYER MODAL
// ====================================================== */}

// {showLayerModal && (
//   <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">

//     <div
//       className="absolute inset-0 bg-black/60 backdrop-blur-sm"
//       onClick={() => {
//         if (!savingLayer) {
//           setShowLayerModal(false);
//         }
//       }}
//     />

//     <div className="relative w-full max-w-4xl max-h-[94vh] overflow-y-auto bg-white rounded-3xl shadow-2xl">

//       {/* MODAL HEADER */}

//       <div className="sticky top-0 z-20 bg-white px-6 py-5 border-b border-gray-100 flex items-center justify-between">
//         <div className="flex items-center gap-3">
//           <div className="w-11 h-11 rounded-2xl bg-[#B8860B]/10 flex items-center justify-center">
//             {editingLayerId ? (
//               <Pencil className="w-5 h-5 text-[#B8860B]" />
//             ) : (
//               <Layers3 className="w-5 h-5 text-[#B8860B]" />
//             )}
//           </div>

//           <div>
//             <h2 className="text-xl font-bold text-gray-800">
//               {editingLayerId
//                 ? "Edit Design Layer"
//                 : "Create Design Layer"}
//             </h2>

//             <p className="text-sm text-gray-500 mt-1">
//               Customize your saved property branding.
//             </p>
//           </div>
//         </div>

//         <button
//           type="button"
//           disabled={savingLayer}
//           onClick={() => setShowLayerModal(false)}
//           className="w-10 h-10 rounded-xl flex items-center justify-center text-gray-400 hover:text-gray-700 hover:bg-gray-100"
//         >
//           <X className="w-5 h-5" />
//         </button>
//       </div>

//       {/* MODAL BODY */}

//       <div className="p-6 space-y-6">

//         {/* LAYER NAME */}

//         <div>
//           <label className="block text-sm font-semibold text-gray-700 mb-2">
//             Layer Name
//           </label>

//           <input
//             type="text"
//             value={customLayerForm.name}
//             onChange={(e) =>
//               setCustomLayerForm((previous) => ({
//                 ...previous,
//                 name: e.target.value,
//               }))
//             }
//             placeholder="Example: Premium Listing"
//             className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:border-[#B8860B] focus:ring-2 focus:ring-[#B8860B]/20 outline-none"
//           />
//         </div>

//         {/* AGENT PROFILE */}

//         <div className="rounded-2xl border border-[#B8860B]/20 bg-[#B8860B]/5 p-5">
//           <div className="flex items-start gap-3 mb-5">
//             <div className="w-10 h-10 rounded-xl bg-[#B8860B]/10 flex items-center justify-center">
//               <Pencil className="w-5 h-5 text-[#B8860B]" />
//             </div>

//             <div>
//               <h3 className="font-semibold text-gray-800">
//                 Agent Information
//               </h3>

//               <p className="text-xs text-gray-500 mt-1">
//                 These values are saved with the layer and can be changed later.
//               </p>
//             </div>
//           </div>

//           <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

//             <div>
//               <label className="block text-xs font-semibold text-gray-600 mb-2">
//                 Agent Name
//               </label>

//               <input
//                 type="text"
//                 value={customLayerForm.agentName}
//                 onChange={(e) =>
//                   setCustomLayerForm((previous) => ({
//                     ...previous,
//                     agentName: e.target.value,
//                   }))
//                 }
//                 className="w-full px-3 py-2.5 rounded-xl border border-gray-300 focus:border-[#B8860B] outline-none"
//               />
//             </div>

//             <div>
//               <label className="block text-xs font-semibold text-gray-600 mb-2">
//                 Phone
//               </label>

//               <input
//                 type="text"
//                 value={customLayerForm.phone}
//                 onChange={(e) =>
//                   setCustomLayerForm((previous) => ({
//                     ...previous,
//                     phone: e.target.value,
//                   }))
//                 }
//                 className="w-full px-3 py-2.5 rounded-xl border border-gray-300 focus:border-[#B8860B] outline-none"
//               />
//             </div>

//             <div>
//               <label className="block text-xs font-semibold text-gray-600 mb-2">
//                 REALTOR Text
//               </label>

//               <input
//                 type="text"
//                 value={customLayerForm.realtorText}
//                 onChange={(e) =>
//                   setCustomLayerForm((previous) => ({
//                     ...previous,
//                     realtorText: e.target.value,
//                   }))
//                 }
//                 className="w-full px-3 py-2.5 rounded-xl border border-gray-300 focus:border-[#B8860B] outline-none"
//               />
//             </div>

//           </div>
//         </div>

//         {/* MLS SETTING */}

//         <div className="flex items-center justify-between rounded-2xl border border-gray-200 p-4">
//           <div className="flex items-start gap-3">
//             <div className="w-9 h-9 rounded-xl bg-gray-100 flex items-center justify-center">
//               {customLayerForm.showMLS ? (
//                 <Eye className="w-4 h-4 text-gray-600" />
//               ) : (
//                 <EyeOff className="w-4 h-4 text-gray-400" />
//               )}
//             </div>

//             <div>
//               <p className="text-sm font-semibold text-gray-800">
//                 Show MLS® Number
//               </p>

//               <p className="text-xs text-gray-500 mt-1">
//                 Add the MLS® number to this layer when available.
//               </p>
//             </div>
//           </div>

//           <Toggle
//             checked={customLayerForm.showMLS}
//             onChange={() =>
//               setCustomLayerForm((previous) => ({
//                 ...previous,
//                 showMLS: !previous.showMLS,
//               }))
//             }
//           />
//         </div>

//         {/* LAYER ASSETS */}

//         <div className="rounded-2xl border border-gray-200 p-5">
//           <div className="flex items-start gap-3 mb-5">
//             <ImagePlus className="w-5 h-5 text-[#B8860B]" />

//             <div>
//               <h3 className="font-semibold text-gray-800">
//                 Layer Images
//               </h3>

//               <p className="text-xs text-gray-500 mt-1">
//                 Agent photo and brokerage logo are independent.
//               </p>
//             </div>
//           </div>

//           <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

//             {/* AGENT PHOTO */}

//             <div className="rounded-2xl border border-gray-200 p-4">
//               <div className="flex items-center justify-between mb-3">
//                 <div className="flex items-center gap-2">
//                   <Camera className="w-4 h-4 text-[#B8860B]" />

//                   <p className="text-sm font-semibold text-gray-800">
//                     Agent Photo
//                   </p>
//                 </div>

//                 <Toggle
//                   checked={customLayerForm.showAgentPhoto}
//                   onChange={() =>
//                     setCustomLayerForm((previous) => ({
//                       ...previous,
//                       showAgentPhoto: !previous.showAgentPhoto,
//                     }))
//                   }
//                 />
//               </div>

//               {agentPhotoUrl ? (
//                 <div className="relative rounded-xl overflow-hidden border border-gray-200 bg-gray-50">
//                   <img
//                     src={agentPhotoUrl}
//                     alt="Agent"
//                     className="w-full h-48 object-contain"
//                   />

//                   <button
//                     type="button"
//                     onClick={() => setAgentPhotoUrl("")}
//                     className="absolute top-2 right-2 w-8 h-8 rounded-full bg-black/70 text-white flex items-center justify-center"
//                   >
//                     <X className="w-4 h-4" />
//                   </button>
//                 </div>
//               ) : (
//                 <button
//                   type="button"
//                   onClick={() => agentPhotoInputRef.current?.click()}
//                   className="w-full h-48 rounded-xl border-2 border-dashed border-gray-300 hover:border-[#B8860B] bg-gray-50 flex flex-col items-center justify-center"
//                 >
//                   {uploadingAgentPhoto ? (
//                     <>
//                       <Loader2 className="w-7 h-7 text-[#B8860B] animate-spin mb-2" />

//                       <span className="text-sm text-gray-500">
//                         Uploading...
//                       </span>
//                     </>
//                   ) : (
//                     <>
//                       <Camera className="w-8 h-8 text-gray-400 mb-2" />

//                       <span className="text-sm font-semibold text-gray-600">
//                         Upload Agent Photo
//                       </span>
//                     </>
//                   )}
//                 </button>
//               )}

//               <input
//                 ref={agentPhotoInputRef}
//                 type="file"
//                 accept="image/*"
//                 hidden
//                 onChange={handleAgentPhotoUpload}
//               />
//             </div>

//             {/* BROKERAGE LOGO */}

//             <div className="rounded-2xl border border-gray-200 p-4">
//               <div className="flex items-center justify-between mb-3">
//                 <div className="flex items-center gap-2">
//                   <Building2 className="w-4 h-4 text-[#B8860B]" />

//                   <p className="text-sm font-semibold text-gray-800">
//                     Brokerage Logo
//                   </p>
//                 </div>

//                 <Toggle
//                   checked={customLayerForm.showBrokerageLogo}
//                   onChange={() =>
//                     setCustomLayerForm((previous) => ({
//                       ...previous,
//                       showBrokerageLogo: !previous.showBrokerageLogo,
//                     }))
//                   }
//                 />
//               </div>

//               {brokerageLogoUrl ? (
//                 <div className="relative rounded-xl overflow-hidden border border-gray-200 bg-gray-50">
//                   <img
//                     src={brokerageLogoUrl}
//                     alt="Brokerage"
//                     className="w-full h-48 object-contain p-4"
//                   />

//                   <button
//                     type="button"
//                     onClick={() => setBrokerageLogoUrl("")}
//                     className="absolute top-2 right-2 w-8 h-8 rounded-full bg-black/70 text-white flex items-center justify-center"
//                   >
//                     <X className="w-4 h-4" />
//                   </button>
//                 </div>
//               ) : (
//                 <button
//                   type="button"
//                   onClick={() => brokerageLogoInputRef.current?.click()}
//                   className="w-full h-48 rounded-xl border-2 border-dashed border-gray-300 hover:border-[#B8860B] bg-gray-50 flex flex-col items-center justify-center"
//                 >
//                   {uploadingBrokerageLogo ? (
//                     <>
//                       <Loader2 className="w-7 h-7 text-[#B8860B] animate-spin mb-2" />

//                       <span className="text-sm text-gray-500">
//                         Uploading...
//                       </span>
//                     </>
//                   ) : (
//                     <>
//                       <Building2 className="w-8 h-8 text-gray-400 mb-2" />

//                       <span className="text-sm font-semibold text-gray-600">
//                         Upload Brokerage Logo
//                       </span>
//                     </>
//                   )}
//                 </button>
//               )}

//               <input
//                 ref={brokerageLogoInputRef}
//                 type="file"
//                 accept="image/*"
//                 hidden
//                 onChange={handleBrokerageLogoUpload}
//               />
//             </div>

//           </div>
//         </div>

//         {/* FOOTER OPTIONS */}

//         <div className="rounded-2xl border border-gray-200 p-5">
//           <div className="flex items-center justify-between">
//             <div>
//               <p className="text-sm font-semibold text-gray-800">
//                 Footer
//               </p>

//               <p className="text-xs text-gray-500 mt-1">
//                 Keep the RealtorParth footer structure.
//               </p>
//             </div>

//             <Toggle
//               checked={customLayerForm.footerEnabled}
//               onChange={() =>
//                 setCustomLayerForm((previous) => ({
//                   ...previous,
//                   footerEnabled: !previous.footerEnabled,
//                 }))
//               }
//             />
//           </div>

//           {customLayerForm.footerEnabled && (
//             <div className="mt-4">
//               <label className="block text-xs font-semibold text-gray-600 mb-2">
//                 Right Footer Background
//               </label>

//               <div className="flex items-center gap-3">
//                 <input
//                   type="color"
//                   value={customLayerForm.footerBackground}
//                   onChange={(e) =>
//                     setCustomLayerForm((previous) => ({
//                       ...previous,
//                       footerBackground: e.target.value,
//                     }))
//                   }
//                   className="w-12 h-10 rounded-lg border border-gray-200 cursor-pointer"
//                 />

//                 <input
//                   type="text"
//                   value={customLayerForm.footerBackground}
//                   onChange={(e) =>
//                     setCustomLayerForm((previous) => ({
//                       ...previous,
//                       footerBackground: e.target.value,
//                     }))
//                   }
//                   className="flex-1 px-3 py-2 rounded-lg border border-gray-200 text-sm font-mono"
//                 />
//               </div>
//             </div>
//           )}
//         </div>

//         {/* PROPERTY OPTIONS */}

//         <div>
//           <h3 className="text-sm font-semibold text-gray-800 mb-3">
//             Property Information
//           </h3>

//           <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
//             {[
//               { key: "showPrice", label: "Price" },
//               { key: "showBeds", label: "Bedrooms" },
//               { key: "showBaths", label: "Bathrooms" },
//               { key: "showSqft", label: "Square Feet" },
//               { key: "showPropertyType", label: "Property Type" },
//             ].map((item) => {
//               const key = item.key as keyof CustomLayerForm;

//               return (
//                 <div
//                   key={item.key}
//                   className="flex items-center justify-between px-4 py-3 rounded-xl border border-gray-200"
//                 >
//                   <span className="text-sm font-medium text-gray-700">
//                     {item.label}
//                   </span>

//                   <Toggle
//                     checked={Boolean(customLayerForm[key])}
//                     onChange={() =>
//                       setCustomLayerForm((previous) => ({
//                         ...previous,
//                         [key]: !previous[key],
//                       }))
//                     }
//                   />
//                 </div>
//               );
//             })}
//           </div>
//         </div>

//         {/* INFORMATION */}

//         <div className="rounded-2xl border border-blue-100 bg-blue-50 p-4">
//           <div className="flex items-start gap-3">
//             <Settings2 className="w-5 h-5 text-blue-500 mt-0.5" />

//             <div>
//               <p className="text-sm font-semibold text-gray-700">
//                 How this works
//               </p>

//               <p className="text-xs text-gray-500 mt-1 leading-5">
//                 This layer is saved as an editable configuration.
//                 Agent name, phone number, REALTOR text, MLS visibility,
//                 and assets can be changed later.
//               </p>
//             </div>
//           </div>
//         </div>
//       </div>

//       {/* MODAL FOOTER */}

//       <div className="sticky bottom-0 bg-white border-t border-gray-100 px-6 py-4 flex items-center justify-end gap-3">
//         <button
//           type="button"
//           disabled={savingLayer}
//           onClick={() => setShowLayerModal(false)}
//           className="px-5 py-3 rounded-xl border border-gray-200 text-gray-700 font-medium hover:bg-gray-50 disabled:opacity-50"
//         >
//           Cancel
//         </button>

//         <button
//           type="button"
//           onClick={saveLayer}
//           disabled={
//             savingLayer ||
//             uploadingAgentPhoto ||
//             uploadingBrokerageLogo
//           }
//           className="flex items-center gap-2 px-5 py-3 rounded-xl bg-[#B8860B] text-white font-semibold hover:bg-[#996515] disabled:opacity-50"
//         >
//           {savingLayer ? (
//             <>
//               <Loader2 className="w-5 h-5 animate-spin" />
//               Saving...
//             </>
//           ) : (
//             <>
//               <Save className="w-5 h-5" />
//               {editingLayerId ? "Update Layer" : "Save Layer"}
//             </>
//           )}
//         </button>
//       </div>
//     </div>
//   </div>
// )}

// </div>
// );
// };

// export default SocialPostCreator;




































// import React, {
//   useEffect,
//   useRef,
//   useState,
// } from "react";

// import axios from "axios";

// import {
//   Sparkles,
//   Loader2,
//   ImageIcon,
//   FileText,
//   Upload,
//   Check,
//   CalendarDays,
//   Instagram,
//   Facebook,
//   X,
//   Wand2,
//   ImagePlus,
//   RefreshCw,
//   Copy,
//   Plus,
//   Layers3,
//   Save,
//   Trash2,
//   Settings2,
//   CheckCircle2,
//   Camera,
//   Building2,
//   Eye,
//   EyeOff,
//   Pencil,
//   Download,
//   Ban,
//   Bot,
// } from "lucide-react";

// import { GrUpdate } from "react-icons/gr";

// import DatePicker from "react-datepicker";
// import "react-datepicker/dist/react-datepicker.css";

// import { useNavigate } from "react-router-dom";

// import toast from "react-hot-toast";

// // ============================================================
// // API
// // ============================================================

// const API_URL = "https://realtorparth.ca";

// // ============================================================
// // TYPES
// // ============================================================

// type Mode =
//   | "topic"
//   | "mls"
//   | "ai-design";

// /**
//  * AI Design branding modes
//  *
//  * none    = No branding layer
//  * default = RealtorParth default layer
//  * custom  = User selected saved/custom layer
//  * ai      = AI automatically creates/chooses the layer
//  */
// type BrandingMode =
//   | "none"
//   | "default"
//   | "custom"
//   | "ai";

// interface ResultData {
//   topic: string;
//   caption: string;
//   imageURL: string;

//   property?: any;

//   prompt?: string;

//   aspectRatio?: string;

//   model?: string;

//   sourcePropertyImage?: string;

//   brandingMode?: BrandingMode;

//   layerId?: string;

//   showMLS?: boolean;

//   layerName?: string;

//   aiGeneratedLayer?: boolean;
// }

// interface DesignReferenceFile {
//   file: File;
//   preview: string;
// }

// interface LayerProfile {
//   agentName?: string;
//   agentPhone?: string;
//   phone?: string;
//   realtor?: string;
//   agentRole?: string;
//   realtorText?: string;
//   brokerage?: string;
// }

// interface SocialDesignLayerElement {
//   _id?: string;

//   type: string;

//   enabled?: boolean;

//   x?: number;
//   y?: number;

//   width?: number;
//   height?: number;

//   text?: string;
//   textKey?: string;
//   textTemplate?: string;

//   fontSize?: number;
//   fontWeight?: number | string;
//   fontFamily?: string;

//   color?: string;
//   background?: string;

//   opacity?: number;

//   borderRadius?: number;

//   borderWidth?: number;
//   borderColor?: string;

//   assetUrl?: string;
//   assetKey?: string;

//   fit?: string;

//   objectPosition?: string;

//   textAlign?: string;

//   lineHeight?: number;
//   letterSpacing?: number;

//   rotation?: number;
//   zIndex?: number;

//   config?: Record<string, any>;
// }

// interface SocialDesignLayer {
//   _id: string;

//   name: string;

//   description?: string;

//   type?: string;

//   isDefault?: boolean;

//   showMLS?: boolean;

//   elements?: SocialDesignLayerElement[];

//   profile?: LayerProfile;

//   createdAt?: string;

//   updatedAt?: string;
// }

// interface DesignPreferences {
//   defaultLayerId?: string | null;
//   defaultShowMLS?: boolean;
// }

// interface CustomLayerForm {
//   name: string;

//   footerEnabled: boolean;

//   footerBackground: string;

//   showTopPropertyCard: boolean;

//   showAgentPhoto: boolean;

//   showBrokerageLogo: boolean;

//   showPrice: boolean;

//   showBeds: boolean;

//   showBaths: boolean;

//   showSqft: boolean;

//   showPropertyType: boolean;

//   showMLS: boolean;

//   showAgentName: boolean;

//   showPhone: boolean;

//   showRealtorText: boolean;

//   agentName: string;

//   phone: string;

//   realtorText: string;
// }

// // ============================================================
// // DEFAULT FORM
// // ============================================================

// const DEFAULT_CUSTOM_LAYER_FORM: CustomLayerForm = {
//   name: "",

//   footerEnabled: true,

//   footerBackground: "#4B2B2B",

//   showTopPropertyCard: true,

//   showAgentPhoto: true,

//   showBrokerageLogo: true,

//   showPrice: true,

//   showBeds: true,

//   showBaths: true,

//   showSqft: true,

//   showPropertyType: true,

//   showMLS: false,

//   showAgentName: true,

//   showPhone: true,

//   showRealtorText: true,

//   agentName: "PARTH BRAHMBHATT",

//   phone: "403-439-1555",

//   realtorText: "REALTOR",
// };

// // ============================================================
// // TOGGLE
// // ============================================================

// interface ToggleProps {
//   checked: boolean;
//   onChange: () => void;
//   disabled?: boolean;
// }

// const Toggle: React.FC<ToggleProps> = ({
//   checked,
//   onChange,
//   disabled = false,
// }) => {
//   return (
//     <button
//       type="button"
//       role="switch"
//       aria-checked={checked}
//       disabled={disabled}
//       onClick={(e) => {
//         e.preventDefault();
//         e.stopPropagation();

//         if (!disabled) {
//           onChange();
//         }
//       }}
//       className={`relative flex-shrink-0 w-12 h-7 rounded-full transition-all ${disabled
//           ? "opacity-50 cursor-not-allowed"
//           : "cursor-pointer"
//         }`}
//       style={{
//         backgroundColor: checked
//           ? "#B8860B"
//           : "#D1D5DB",
//       }}
//     >
//       <span
//         className="absolute top-1 left-1 w-5 h-5 rounded-full bg-white shadow-md transition-transform duration-200"
//         style={{
//           transform: checked
//             ? "translateX(20px)"
//             : "translateX(0)",
//         }}
//       />
//     </button>
//   );
// };

// // ============================================================
// // COMPONENT
// // ============================================================

// const SocialPostCreator: React.FC = () => {
//   const navigate = useNavigate();

//   // ==========================================================
//   // BASIC
//   // ==========================================================

//   const [topic, setTopic] =
//     useState("");

//   const [mls, setMls] =
//     useState("");

//   const [loading, setLoading] =
//     useState(false);

//   const [result, setResult] =
//     useState<ResultData | null>(null);

//   const [selectedDate, setSelectedDate] =
//     useState<Date | null>(new Date());

//   const [platforms, setPlatforms] =
//     useState<string[]>([]);

//   const [scheduledCount, setScheduledCount] =
//     useState(0);

//   const [mode, setMode] =
//     useState<Mode>("topic");

//   const [images, setImages] =
//     useState<string[]>([]);

//   // ==========================================================
//   // AI DESIGN
//   // ==========================================================

//   const [
//     referenceImage,
//     setReferenceImage,
//   ] =
//     useState<DesignReferenceFile | null>(
//       null
//     );

//   const [
//     designPrompt,
//     setDesignPrompt,
//   ] =
//     useState("");

//   const [
//     analyzingDesign,
//     setAnalyzingDesign,
//   ] =
//     useState(false);

//   const [
//     generatingDesign,
//     setGeneratingDesign,
//   ] =
//     useState(false);

//   const [
//     isDraggingReference,
//     setIsDraggingReference,
//   ] =
//     useState(false);

//   const [
//     designStep,
//     setDesignStep,
//   ] =
//     useState(1);

//   const referenceInputRef =
//     useRef<HTMLInputElement | null>(
//       null
//     );

//   // ==========================================================
//   // DESIGN LAYERS
//   // ==========================================================

//   const [
//     savedLayers,
//     setSavedLayers,
//   ] =
//     useState<SocialDesignLayer[]>([]);

//   const [
//     layersLoading,
//     setLayersLoading,
//   ] =
//     useState(false);

//   /**
//    * Default is AI mode.
//    *
//    * This means the simplest workflow is:
//    *
//    * Reference image
//    *      ↓
//    * AI prompt
//    *      ↓
//    * Generate
//    *      ↓
//    * AI automatically creates the layer
//    *
//    * User can change this to:
//    * none / default / custom
//    */
//   const [
//     brandingMode,
//     setBrandingMode,
//   ] =
//     useState<BrandingMode>("ai");

//   const [
//     selectedLayerId,
//     setSelectedLayerId,
//   ] =
//     useState("");

//   const [
//     showMLS,
//     setShowMLS,
//   ] =
//     useState(false);

//   const [
//     savingLayerPreference,
//     setSavingLayerPreference,
//   ] =
//     useState(false);

//   // ==========================================================
//   // CREATE / EDIT LAYER MODAL
//   // ==========================================================

//   const [
//     showLayerModal,
//     setShowLayerModal,
//   ] =
//     useState(false);

//   const [
//     editingLayerId,
//     setEditingLayerId,
//   ] =
//     useState<string | null>(
//       null
//     );

//   const [
//     savingLayer,
//     setSavingLayer,
//   ] =
//     useState(false);

//   const [
//     customLayerForm,
//     setCustomLayerForm,
//   ] =
//     useState<CustomLayerForm>(
//       DEFAULT_CUSTOM_LAYER_FORM
//     );

//   // ==========================================================
//   // ASSETS
//   // ==========================================================

//   const [
//     agentPhotoUrl,
//     setAgentPhotoUrl,
//   ] =
//     useState("");

//   const [
//     brokerageLogoUrl,
//     setBrokerageLogoUrl,
//   ] =
//     useState("");

//   const [
//     uploadingAgentPhoto,
//     setUploadingAgentPhoto,
//   ] =
//     useState(false);

//   const [
//     uploadingBrokerageLogo,
//     setUploadingBrokerageLogo,
//   ] =
//     useState(false);

//   const agentPhotoInputRef =
//     useRef<HTMLInputElement | null>(
//       null
//     );

//   const brokerageLogoInputRef =
//     useRef<HTMLInputElement | null>(
//       null
//     );

//   // ==========================================================
//   // LOAD DESIGN LAYERS
//   // ==========================================================

//   const loadDesignLayers =
//     async (): Promise<void> => {
//       try {
//         setLayersLoading(true);

//         const response =
//           await axios.get(
//             `${API_URL}/api/socialpost/design-layers`,
//             {
//               timeout: 30000,
//             }
//           );

//         const layers =
//           response.data?.layers ||
//           response.data?.data ||
//           [];

//         if (
//           Array.isArray(layers)
//         ) {
//           setSavedLayers(
//             layers
//           );
//         }
//       } catch (err: any) {
//         console.error(
//           "LOAD DESIGN LAYERS ERROR:",
//           err
//         );

//         toast.error(
//           err?.response?.data
//             ?.message ||
//           "Failed to load design layers"
//         );
//       } finally {
//         setLayersLoading(false);
//       }
//     };

//   // ==========================================================
//   // LOAD PREFERENCES
//   // ==========================================================

//   const loadDesignPreferences =
//     async (): Promise<void> => {
//       try {
//         const response =
//           await axios.get(
//             `${API_URL}/api/socialpost/design-layers/preferences`,
//             {
//               timeout: 30000,
//             }
//           );

//         const preferences: DesignPreferences =
//           response.data
//             ?.preferences ||
//           response.data?.data ||
//           {};

//         if (
//           typeof preferences.defaultShowMLS ===
//           "boolean"
//         ) {
//           setShowMLS(
//             preferences.defaultShowMLS
//           );
//         }

//         /**
//          * We intentionally DO NOT automatically
//          * switch brandingMode here.
//          *
//          * The user should explicitly choose:
//          *
//          * No Layer
//          * Default Layer
//          * Custom Layer
//          * AI Generated Layer
//          *
//          * We only remember the previously selected
//          * custom layer ID.
//          */
//         if (
//           preferences.defaultLayerId
//         ) {
//           setSelectedLayerId(
//             preferences.defaultLayerId
//           );
//         }
//       } catch (err) {
//         console.error(
//           "LOAD DESIGN PREFERENCES ERROR:",
//           err
//         );
//       }
//     };

//   useEffect(() => {
//     loadDesignLayers();
//     loadDesignPreferences();
//   }, []);

//   // ==========================================================
//   // SAVE DESIGN PREFERENCES
//   // ==========================================================

//   const saveDesignPreferences =
//     async (
//       nextLayerId: string | null,
//       nextShowMLS: boolean
//     ): Promise<void> => {
//       try {
//         setSavingLayerPreference(
//           true
//         );

//         await axios.post(
//           `${API_URL}/api/socialpost/design-layers/preferences`,
//           {
//             defaultLayerId:
//               nextLayerId || null,

//             defaultShowMLS:
//               nextShowMLS,
//           },
//           {
//             timeout: 30000,
//           }
//         );
//       } catch (err) {
//         console.error(
//           "SAVE DESIGN PREFERENCES ERROR:",
//           err
//         );

//         toast.error(
//           "Could not save design preference"
//         );
//       } finally {
//         setSavingLayerPreference(
//           false
//         );
//       }
//     };

//   // ==========================================================
//   // CHANGE BRANDING MODE
//   // ==========================================================

//   const changeBrandingMode =
//     async (
//       nextMode: BrandingMode
//     ): Promise<void> => {
//       setBrandingMode(
//         nextMode
//       );

//       // ------------------------------------------------------
//       // NO LAYER
//       // ------------------------------------------------------

//       if (
//         nextMode ===
//         "none"
//       ) {
//         return;
//       }

//       // ------------------------------------------------------
//       // DEFAULT LAYER
//       // ------------------------------------------------------

//       if (
//         nextMode ===
//         "default"
//       ) {
//         return;
//       }

//       // ------------------------------------------------------
//       // AI GENERATED LAYER
//       // ------------------------------------------------------

//       if (
//         nextMode ===
//         "ai"
//       ) {
//         return;
//       }

//       // ------------------------------------------------------
//       // CUSTOM LAYER
//       // ------------------------------------------------------

//       if (
//         nextMode ===
//         "custom"
//       ) {
//         let layerId =
//           selectedLayerId;

//         if (
//           !layerId &&
//           savedLayers.length
//         ) {
//           const defaultLayer =
//             savedLayers.find(
//               (layer) =>
//                 layer.isDefault
//             );

//           if (defaultLayer) {
//             layerId =
//               defaultLayer._id;

//             setSelectedLayerId(
//               layerId
//             );
//           }
//         }

//         if (!layerId) {
//           toast.error(
//             "Please create or select a custom layer"
//           );

//           return;
//         }

//         await saveDesignPreferences(
//           layerId,
//           showMLS
//         );
//       }
//     };

//   // ==========================================================
//   // CHANGE CUSTOM LAYER
//   // ==========================================================

//   const changeSavedLayer =
//     async (
//       layerId: string
//     ): Promise<void> => {
//       setSelectedLayerId(
//         layerId
//       );

//       setBrandingMode(
//         "custom"
//       );

//       await saveDesignPreferences(
//         layerId,
//         showMLS
//       );
//     };

//   // ==========================================================
//   // MLS TOGGLE
//   // ==========================================================

//   const handleShowMLSChange =
//     async (
//       value: boolean
//     ): Promise<void> => {
//       setShowMLS(value);

//       await saveDesignPreferences(
//         brandingMode ===
//           "custom"
//           ? selectedLayerId ||
//           null
//           : null,
//         value
//       );
//     };

//   // ==========================================================
//   // UPLOAD LAYER ASSET
//   // ==========================================================

//   const uploadLayerAsset =
//     async (
//       file: File,
//       assetType:
//         | "agent"
//         | "brokerage"
//     ): Promise<void> => {
//       if (!file) {
//         return;
//       }

//       if (
//         !file.type.startsWith(
//           "image/"
//         )
//       ) {
//         toast.error(
//           "Please select an image"
//         );

//         return;
//       }

//       if (
//         file.size >
//         10 * 1024 * 1024
//       ) {
//         toast.error(
//           "Image must be 10MB or smaller"
//         );

//         return;
//       }

//       try {
//         if (
//           assetType ===
//           "agent"
//         ) {
//           setUploadingAgentPhoto(
//             true
//           );
//         } else {
//           setUploadingBrokerageLogo(
//             true
//           );
//         }

//         const formData =
//           new FormData();

//         formData.append(
//           "images",
//           file
//         );

//         const response =
//           await axios.post(
//             `${API_URL}/api/socialpost/upload-social-images`,
//             formData,
//             {
//               headers: {
//                 "Content-Type":
//                   "multipart/form-data",
//               },

//               timeout: 120000,
//             }
//           );

//         const urls =
//           response.data?.imageURLs ||
//           response.data?.urls ||
//           [];

//         const uploadedUrl =
//           urls[0];

//         if (!uploadedUrl) {
//           throw new Error(
//             "No image URL returned by server"
//           );
//         }

//         if (
//           assetType ===
//           "agent"
//         ) {
//           setAgentPhotoUrl(
//             uploadedUrl
//           );
//         } else {
//           setBrokerageLogoUrl(
//             uploadedUrl
//           );
//         }

//         toast.success(
//           assetType ===
//             "agent"
//             ? "Agent photo uploaded"
//             : "Brokerage logo uploaded"
//         );
//       } catch (err: any) {
//         console.error(
//           "UPLOAD LAYER ASSET ERROR:",
//           err
//         );

//         toast.error(
//           err?.response?.data
//             ?.message ||
//           err?.message ||
//           "Failed to upload image"
//         );
//       } finally {
//         if (
//           assetType ===
//           "agent"
//         ) {
//           setUploadingAgentPhoto(
//             false
//           );
//         } else {
//           setUploadingBrokerageLogo(
//             false
//           );
//         }
//       }
//     };

//   // ==========================================================
//   // AGENT PHOTO UPLOAD
//   // ==========================================================

//   const handleAgentPhotoUpload =
//     (
//       e: React.ChangeEvent<HTMLInputElement>
//     ) => {
//       const file =
//         e.target.files?.[0];

//       if (file) {
//         uploadLayerAsset(
//           file,
//           "agent"
//         );
//       }

//       e.target.value = "";
//     };

//   // ==========================================================
//   // BROKERAGE LOGO UPLOAD
//   // ==========================================================

//   const handleBrokerageLogoUpload =
//     (
//       e: React.ChangeEvent<HTMLInputElement>
//     ) => {
//       const file =
//         e.target.files?.[0];

//       if (file) {
//         uploadLayerAsset(
//           file,
//           "brokerage"
//         );
//       }

//       e.target.value = "";
//     };

//   // ==========================================================
//   // BUILD CUSTOM LAYER
//   // ==========================================================

//   const buildCustomLayerElements =
//     (): SocialDesignLayerElement[] => {
//       const elements: SocialDesignLayerElement[] =
//         [];

//       // ------------------------------------------------------
//       // TOP PROPERTY CARD
//       // ------------------------------------------------------

//       if (
//         customLayerForm.showTopPropertyCard
//       ) {
//         elements.push({
//           type: "rect",
//           enabled: true,

//           x: 285,
//           y: 32,

//           width: 647,
//           height: 205,

//           background:
//             "rgba(20,20,20,0.72)",

//           opacity: 1,

//           borderRadius: 0,

//           zIndex: 1,
//         });

//         elements.push({
//           type: "rect",
//           enabled: true,

//           x: 285,
//           y: 32,

//           width: 647,
//           height: 3,

//           background:
//             "#FFFFFF",

//           opacity: 1,

//           zIndex: 2,
//         });

//         elements.push({
//           type: "text",
//           enabled: true,

//           x: 310,
//           y: 48,

//           width: 590,
//           height: 42,

//           textKey:
//             "address",

//           textTemplate:
//             "{{address}}",

//           fontSize: 28,

//           fontWeight: 700,

//           fontFamily:
//             "Arial",

//           color:
//             "#FFFFFF",

//           opacity: 1,

//           textAlign:
//             "left",

//           zIndex: 10,
//         });

//         if (
//           customLayerForm.showMLS
//         ) {
//           elements.push({
//             type: "text",

//             enabled: true,

//             x: 310,

//             y: 88,

//             width: 400,

//             height: 28,

//             textKey:
//               "mls",

//             textTemplate:
//               "MLS® {{mls}}",

//             fontSize: 18,

//             fontWeight: 500,

//             fontFamily:
//               "Arial",

//             color:
//               "#FFFFFF",

//             opacity: 0.9,

//             textAlign:
//               "left",

//             zIndex: 11,
//           });
//         }

//         elements.push({
//           type: "text",

//           enabled: true,

//           x: 310,

//           y: 145,

//           width: 300,

//           height: 32,

//           textKey:
//             "city",

//           textTemplate:
//             "{{city}}",

//           fontSize: 20,

//           fontWeight: 600,

//           fontFamily:
//             "Arial",

//           color:
//             "#FFFFFF",

//           opacity: 0.95,

//           textAlign:
//             "left",

//           zIndex: 12,
//         });

//         if (
//           customLayerForm.showBeds
//         ) {
//           elements.push({
//             type: "text",

//             enabled: true,

//             x: 610,

//             y: 145,

//             width: 130,

//             height: 32,

//             textKey:
//               "beds",

//             textTemplate:
//               "{{beds}} Beds",

//             fontSize: 20,

//             fontWeight: 600,

//             fontFamily:
//               "Arial",

//             color:
//               "#FFFFFF",

//             opacity: 0.95,

//             textAlign:
//               "left",

//             zIndex: 13,
//           });
//         }

//         if (
//           customLayerForm.showBaths
//         ) {
//           elements.push({
//             type: "text",

//             enabled: true,

//             x: 760,

//             y: 145,

//             width: 130,

//             height: 32,

//             textKey:
//               "baths",

//             textTemplate:
//               "{{baths}} Baths",

//             fontSize: 20,

//             fontWeight: 600,

//             fontFamily:
//               "Arial",

//             color:
//               "#FFFFFF",

//             opacity: 0.95,

//             textAlign:
//               "left",

//             zIndex: 14,
//           });
//         }

//         if (
//           customLayerForm.showSqft
//         ) {
//           elements.push({
//             type: "text",

//             enabled: true,

//             x: 310,

//             y: 185,

//             width: 300,

//             height: 30,

//             textKey:
//               "sqft",

//             textTemplate:
//               "{{sqft}} Sq Ft",

//             fontSize: 19,

//             fontWeight: 600,

//             fontFamily:
//               "Arial",

//             color:
//               "#FFFFFF",

//             opacity: 0.9,

//             textAlign:
//               "left",

//             zIndex: 15,
//           });
//         }

//         if (
//           customLayerForm.showPropertyType
//         ) {
//           elements.push({
//             type: "text",

//             enabled: true,

//             x: 610,

//             y: 185,

//             width: 280,

//             height: 30,

//             textKey:
//               "propertyType",

//             textTemplate:
//               "{{propertyType}}",

//             fontSize: 18,

//             fontWeight: 500,

//             fontFamily:
//               "Arial",

//             color:
//               "#FFFFFF",

//             opacity: 0.85,

//             textAlign:
//               "left",

//             zIndex: 16,
//           });
//         }
//       }

//       // ------------------------------------------------------
//       // FOOTER
//       // ------------------------------------------------------

//       if (
//         customLayerForm.footerEnabled
//       ) {
//         elements.push({
//           type: "rect",

//           enabled: true,

//           x: 0,

//           y: 1160,

//           width: 280,

//           height: 190,

//           background:
//             "#FFFFFF",

//           opacity: 1,

//           zIndex: 30,
//         });

//         elements.push({
//           type: "rect",

//           enabled: true,

//           x: 280,

//           y: 1160,

//           width: 800,

//           height: 190,

//           background:
//             customLayerForm.footerBackground ||
//             "#4B2B2B",

//           opacity: 1,

//           zIndex: 31,
//         });

//         if (
//           customLayerForm.showPrice
//         ) {
//           elements.push({
//             type: "text",

//             enabled: true,

//             x: 25,

//             y: 1180,

//             width: 235,

//             height: 40,

//             textKey:
//               "price",

//             textTemplate:
//               "{{price}}",

//             fontSize: 30,

//             fontWeight: 700,

//             fontFamily:
//               "Arial",

//             color:
//               "#111111",

//             opacity: 1,

//             textAlign:
//               "left",

//             zIndex: 32,
//           });
//         }

//         if (
//           customLayerForm.showAgentName
//         ) {
//           elements.push({
//             type: "text",

//             enabled: true,

//             x: 315,

//             y: 1180,

//             width: 470,

//             height: 45,

//             text:
//               customLayerForm.agentName.trim(),

//             textKey:
//               "agentName",

//             fontSize: 30,

//             fontWeight: 700,

//             fontFamily:
//               "Arial",

//             color:
//               "#FFFFFF",

//             opacity: 1,

//             textAlign:
//               "left",

//             zIndex: 50,
//           });
//         }

//         if (
//           customLayerForm.showRealtorText
//         ) {
//           elements.push({
//             type: "text",

//             enabled: true,

//             x: 315,

//             y: 1225,

//             width: 300,

//             height: 32,

//             text:
//               customLayerForm.realtorText.trim(),

//             textKey:
//               "agentRole",

//             fontSize: 22,

//             fontWeight: 500,

//             fontFamily:
//               "Arial",

//             color:
//               "#FFFFFF",

//             opacity: 0.95,

//             textAlign:
//               "left",

//             zIndex: 51,
//           });
//         }

//         if (
//           customLayerForm.showPhone
//         ) {
//           elements.push({
//             type: "text",

//             enabled: true,

//             x: 315,

//             y: 1265,

//             width: 360,

//             height: 40,

//             text:
//               customLayerForm.phone.trim(),

//             textKey:
//               "phone",

//             fontSize: 24,

//             fontWeight: 600,

//             fontFamily:
//               "Arial",

//             color:
//               "#FFFFFF",

//             opacity: 1,

//             textAlign:
//               "left",

//             zIndex: 52,
//           });
//         }
//       }

//       // ------------------------------------------------------
//       // BROKERAGE LOGO
//       // ------------------------------------------------------

//       if (
//         customLayerForm.showBrokerageLogo
//       ) {
//         elements.push({
//           type: "image",

//           enabled: true,

//           assetKey:
//             "diamondRealtyLogo",

//           assetUrl:
//             brokerageLogoUrl,

//           x: 0,

//           y: 1160,

//           width: 280,

//           height: 190,

//           fit:
//             "contain",

//           objectPosition:
//             "center",

//           opacity: 1,

//           zIndex: 60,
//         });
//       }

//       // ------------------------------------------------------
//       // AGENT PHOTO
//       // ------------------------------------------------------

//       if (
//         customLayerForm.showAgentPhoto
//       ) {
//         elements.push({
//           type: "image",

//           enabled: true,

//           assetKey:
//             "agent12",

//           assetUrl:
//             agentPhotoUrl,

//           x: 740,

//           y: 960,

//           width: 340,

//           height: 390,

//           fit:
//             "contain",

//           objectPosition:
//             "center bottom",

//           opacity: 1,

//           zIndex: 70,

//           config: {
//             transparent:
//               true,

//             preserveAspectRatio:
//               true,

//             background:
//               "transparent",
//           },
//         });
//       }

//       return elements;
//     };

//   // ==========================================================
//   // APPLY PROFILE TO ELEMENTS
//   // ==========================================================

//   const applyProfileToElements =
//     (
//       elements: SocialDesignLayerElement[]
//     ) => {
//       return elements.map(
//         (element) => {
//           const next = {
//             ...element,
//           };

//           const key =
//             String(
//               next.textKey ||
//               ""
//             )
//               .trim()
//               .toLowerCase();

//           if (
//             key ===
//             "agentname" ||
//             key === "name"
//           ) {
//             next.text =
//               customLayerForm.agentName.trim();
//           }

//           if (
//             key ===
//             "phone" ||
//             key === "agentphone"
//           ) {
//             next.text =
//               customLayerForm.phone.trim();
//           }

//           if (
//             key ===
//             "agentrole" ||
//             key === "realtor" ||
//             key === "realtortext"
//           ) {
//             next.text =
//               customLayerForm.realtorText.trim();
//           }

//           return next;
//         }
//       );
//     };

//   // ==========================================================
//   // APPLY ASSET URLS
//   // ==========================================================

//   const applyAssetsToElements =
//     (
//       elements: SocialDesignLayerElement[]
//     ) => {
//       return elements.map(
//         (element) => {
//           const next = {
//             ...element,
//           };

//           const key =
//             String(
//               next.assetKey ||
//               ""
//             )
//               .trim()
//               .toLowerCase();

//           if (
//             key ===
//             "agent" ||
//             key ===
//             "agentphoto" ||
//             key ===
//             "agent12"
//           ) {
//             if (
//               agentPhotoUrl
//             ) {
//               next.assetKey =
//                 "agent12";

//               next.assetUrl =
//                 agentPhotoUrl;

//               next.fit =
//                 "contain";

//               next.objectPosition =
//                 "center bottom";

//               next.config = {
//                 ...(next.config ||
//                   {}),

//                 transparent:
//                   true,

//                 preserveAspectRatio:
//                   true,
//               };
//             }
//           }

//           if (
//             key ===
//             "brokerage" ||
//             key ===
//             "diamondrealty" ||
//             key ===
//             "diamondrealtylogo"
//           ) {
//             if (
//               brokerageLogoUrl
//             ) {
//               next.assetKey =
//                 "diamondRealtyLogo";

//               next.assetUrl =
//                 brokerageLogoUrl;

//               next.fit =
//                 "contain";

//               next.objectPosition =
//                 "center";
//             }
//           }

//           return next;
//         }
//       );
//     };

//   // ==========================================================
//   // OPEN CREATE MODAL
//   // ==========================================================

//   const openCreateLayerModal =
//     () => {
//       setEditingLayerId(
//         null
//       );

//       setCustomLayerForm({
//         ...DEFAULT_CUSTOM_LAYER_FORM,
//       });

//       setAgentPhotoUrl("");
//       setBrokerageLogoUrl("");

//       setShowLayerModal(
//         true
//       );
//     };

//   // ==========================================================
//   // OPEN EDIT MODAL
//   // ==========================================================

//   const openEditLayerModal =
//     (
//       layer: SocialDesignLayer
//     ) => {
//       const profile =
//         layer.profile ||
//         {};

//       const elements =
//         layer.elements ||
//         [];

//       const findText =
//         (
//           keys: string[],
//           fallback: string
//         ) => {
//           const element =
//             elements.find(
//               (item) =>
//                 keys.includes(
//                   String(
//                     item.textKey ||
//                     ""
//                   ).toLowerCase()
//                 )
//             );

//           return (
//             element?.text ||
//             fallback
//           );
//         };

//       const agentName =
//         profile.agentName ||
//         findText(
//           [
//             "agentname",
//             "name",
//           ],
//           "PARTH BRAHMBHATT"
//         );

//       const phone =
//         profile.agentPhone ||
//         profile.phone ||
//         findText(
//           [
//             "phone",
//             "agentphone",
//           ],
//           "403-439-1555"
//         );

//       const realtorText =
//         profile.realtorText ||
//         profile.realtor ||
//         profile.agentRole ||
//         findText(
//           [
//             "agentrole",
//             "realtor",
//             "realtortext",
//           ],
//           "REALTOR"
//         );

//       const agentElement =
//         elements.find(
//           (item) => {
//             const key =
//               String(
//                 item.assetKey ||
//                 ""
//               ).toLowerCase();

//             return (
//               key ===
//               "agent12" ||
//               key ===
//               "agentphoto" ||
//               key ===
//               "agent"
//             );
//           }
//         );

//       const brokerageElement =
//         elements.find(
//           (item) => {
//             const key =
//               String(
//                 item.assetKey ||
//                 ""
//               ).toLowerCase();

//             return (
//               key ===
//               "diamondrealtylogo" ||
//               key ===
//               "diamondrealty" ||
//               key ===
//               "brokerage"
//             );
//           }
//         );

//       setEditingLayerId(
//         layer._id
//       );

//       setCustomLayerForm({
//         ...DEFAULT_CUSTOM_LAYER_FORM,

//         name:
//           layer.name,

//         showMLS:
//           Boolean(
//             layer.showMLS
//           ),

//         agentName,

//         phone,

//         realtorText,
//       });

//       setAgentPhotoUrl(
//         agentElement?.assetUrl ||
//         ""
//       );

//       setBrokerageLogoUrl(
//         brokerageElement?.assetUrl ||
//         ""
//       );

//       setShowLayerModal(
//         true
//       );
//     };

//   // ==========================================================
//   // SAVE LAYER
//   // ==========================================================

//   const saveLayer =
//     async (): Promise<void> => {
//       const name =
//         customLayerForm.name.trim();

//       if (!name) {
//         toast.error(
//           "Please enter a layer name"
//         );

//         return;
//       }

//       if (
//         !customLayerForm.agentName.trim()
//       ) {
//         toast.error(
//           "Please enter agent name"
//         );

//         return;
//       }

//       if (
//         !customLayerForm.phone.trim()
//       ) {
//         toast.error(
//           "Please enter phone number"
//         );

//         return;
//       }

//       if (
//         !customLayerForm.realtorText.trim()
//       ) {
//         toast.error(
//           "Please enter REALTOR text"
//         );

//         return;
//       }

//       if (
//         customLayerForm.showAgentPhoto &&
//         !agentPhotoUrl &&
//         !editingLayerId
//       ) {
//         toast.error(
//           "Please upload an agent photo or turn Agent Photo off"
//         );

//         return;
//       }

//       if (
//         customLayerForm.showBrokerageLogo &&
//         !brokerageLogoUrl &&
//         !editingLayerId
//       ) {
//         toast.error(
//           "Please upload a brokerage logo or turn Brokerage Logo off"
//         );

//         return;
//       }

//       try {
//         setSavingLayer(true);

//         let elements =
//           buildCustomLayerElements();

//         if (
//           editingLayerId
//         ) {
//           const existing =
//             savedLayers.find(
//               (layer) =>
//                 layer._id ===
//                 editingLayerId
//             );

//           if (
//             existing?.elements?.length
//           ) {
//             elements =
//               existing.elements.map(
//                 (element) => ({
//                   ...element,
//                 })
//               );

//             elements =
//               applyProfileToElements(
//                 elements
//               );

//             elements =
//               applyAssetsToElements(
//                 elements
//               );
//           }
//         } else {
//           elements =
//             applyProfileToElements(
//               elements
//             );

//           elements =
//             applyAssetsToElements(
//               elements
//             );
//         }

//         const payload = {
//           name,

//           type:
//             "custom",

//           description:
//             "RealtorParth custom social design layer",

//           showMLS:
//             customLayerForm.showMLS,

//           profile: {
//             agentName:
//               customLayerForm.agentName.trim(),

//             agentPhone:
//               customLayerForm.phone.trim(),

//             phone:
//               customLayerForm.phone.trim(),

//             agentRole:
//               customLayerForm.realtorText.trim(),

//             realtor:
//               customLayerForm.realtorText.trim(),

//             realtorText:
//               customLayerForm.realtorText.trim(),
//           },

//           agentName:
//             customLayerForm.agentName.trim(),

//           agentPhone:
//             customLayerForm.phone.trim(),

//           phone:
//             customLayerForm.phone.trim(),

//           agentRole:
//             customLayerForm.realtorText.trim(),

//           realtor:
//             customLayerForm.realtorText.trim(),

//           realtorText:
//             customLayerForm.realtorText.trim(),

//           elements,
//         };

//         let response;

//         if (
//           editingLayerId
//         ) {
//           response =
//             await axios.put(
//               `${API_URL}/api/socialpost/design-layers/${editingLayerId}`,
//               payload,
//               {
//                 timeout: 30000,
//               }
//             );
//         } else {
//           response =
//             await axios.post(
//               `${API_URL}/api/socialpost/design-layers`,
//               payload,
//               {
//                 timeout: 30000,
//               }
//             );
//         }

//         const savedLayer =
//           response.data?.layer ||
//           response.data?.data;

//         if (
//           !savedLayer?._id
//         ) {
//           throw new Error(
//             "Server did not return the saved layer"
//           );
//         }

//         setSavedLayers(
//           (prev) => {
//             const exists =
//               prev.some(
//                 (item) =>
//                   item._id ===
//                   savedLayer._id
//               );

//             if (exists) {
//               return prev.map(
//                 (item) =>
//                   item._id ===
//                     savedLayer._id
//                     ? savedLayer
//                     : item
//               );
//             }

//             return [
//               ...prev,
//               savedLayer,
//             ];
//           }
//         );

//         setSelectedLayerId(
//           savedLayer._id
//         );

//         setBrandingMode(
//           "custom"
//         );

//         setShowMLS(
//           Boolean(
//             savedLayer.showMLS
//           )
//         );

//         await saveDesignPreferences(
//           savedLayer._id,
//           Boolean(
//             savedLayer.showMLS
//           )
//         );

//         setShowLayerModal(
//           false
//         );

//         toast.success(
//           editingLayerId
//             ? "Layer updated successfully"
//             : "Layer created successfully"
//         );
//       } catch (err: any) {
//         console.error(
//           "SAVE LAYER ERROR:",
//           err
//         );

//         toast.error(
//           err?.response?.data
//             ?.message ||
//           err?.message ||
//           "Failed to save layer"
//         );
//       } finally {
//         setSavingLayer(
//           false
//         );
//       }
//     };

//   // ==========================================================
//   // DELETE LAYER
//   // ==========================================================

//   const deleteCustomLayer =
//     async (
//       layer: SocialDesignLayer
//     ): Promise<void> => {
//       if (
//         layer.isDefault
//       ) {
//         toast.error(
//           "The default layer cannot be deleted"
//         );

//         return;
//       }

//       const confirmed =
//         window.confirm(
//           `Delete "${layer.name}"?`
//         );

//       if (!confirmed) {
//         return;
//       }

//       try {
//         await axios.delete(
//           `${API_URL}/api/socialpost/design-layers/${layer._id}`,
//           {
//             timeout: 30000,
//           }
//         );

//         setSavedLayers(
//           (prev) =>
//             prev.filter(
//               (item) =>
//                 item._id !==
//                 layer._id
//             )
//         );

//         if (
//           selectedLayerId ===
//           layer._id
//         ) {
//           setSelectedLayerId(
//             ""
//           );

//           if (
//             brandingMode ===
//             "custom"
//           ) {
//             setBrandingMode(
//               "ai"
//             );
//           }

//           await saveDesignPreferences(
//             null,
//             showMLS
//           );
//         }

//         toast.success(
//           "Design layer deleted"
//         );
//       } catch (err: any) {
//         console.error(
//           "DELETE DESIGN LAYER ERROR:",
//           err
//         );

//         toast.error(
//           err?.response?.data
//             ?.message ||
//           "Failed to delete layer"
//         );
//       }
//     };

//   // ==========================================================
//   // PLATFORM
//   // ==========================================================

//   const togglePlatform =
//     (
//       platform: string
//     ) => {
//       setPlatforms(
//         (prev) =>
//           prev.includes(
//             platform
//           )
//             ? prev.filter(
//               (item) =>
//                 item !==
//                 platform
//             )
//             : [
//               ...prev,
//               platform,
//             ]
//       );
//     };

//   // ==========================================================
//   // REFERENCE IMAGE
//   // ==========================================================

//   const clearReferenceImage =
//     () => {
//       if (
//         referenceImage?.preview
//       ) {
//         URL.revokeObjectURL(
//           referenceImage.preview
//         );
//       }

//       setReferenceImage(
//         null
//       );

//       setDesignPrompt("");

//       setDesignStep(1);
//     };

//   const processReferenceImage =
//     (
//       file: File
//     ) => {
//       if (!file) {
//         return;
//       }

//       if (
//         !file.type.startsWith(
//           "image/"
//         )
//       ) {
//         toast.error(
//           "Please select an image"
//         );

//         return;
//       }

//       if (
//         file.size >
//         10 * 1024 * 1024
//       ) {
//         toast.error(
//           "Reference image must be 10MB or smaller"
//         );

//         return;
//       }

//       if (
//         referenceImage?.preview
//       ) {
//         URL.revokeObjectURL(
//           referenceImage.preview
//         );
//       }

//       const preview =
//         URL.createObjectURL(
//           file
//         );

//       setReferenceImage({
//         file,
//         preview,
//       });

//       setDesignPrompt("");

//       setDesignStep(1);

//       toast.success(
//         "Reference design added"
//       );
//     };

//   const handleReferenceUpload =
//     (
//       e: React.ChangeEvent<HTMLInputElement>
//     ) => {
//       const file =
//         e.target.files?.[0];

//       if (file) {
//         processReferenceImage(
//           file
//         );
//       }

//       e.target.value = "";
//     };

//   // ==========================================================
//   // DRAG & DROP
//   // ==========================================================

//   const handleReferenceDragEnter =
//     (
//       e: React.DragEvent<HTMLDivElement>
//     ) => {
//       e.preventDefault();
//       e.stopPropagation();

//       setIsDraggingReference(
//         true
//       );
//     };

//   const handleReferenceDragOver =
//     (
//       e: React.DragEvent<HTMLDivElement>
//     ) => {
//       e.preventDefault();
//       e.stopPropagation();

//       e.dataTransfer.dropEffect =
//         "copy";

//       setIsDraggingReference(
//         true
//       );
//     };

//   const handleReferenceDragLeave =
//     (
//       e: React.DragEvent<HTMLDivElement>
//     ) => {
//       e.preventDefault();
//       e.stopPropagation();

//       setIsDraggingReference(
//         false
//       );
//     };

//   const handleReferenceDrop =
//     (
//       e: React.DragEvent<HTMLDivElement>
//     ) => {
//       e.preventDefault();
//       e.stopPropagation();

//       setIsDraggingReference(
//         false
//       );

//       const file =
//         e.dataTransfer.files?.[0];

//       if (file) {
//         processReferenceImage(
//           file
//         );
//       }
//     };

//   // ==========================================================
//   // ANALYZE DESIGN
//   // ==========================================================

//   const analyzeDesign =
//     async (): Promise<void> => {
//       if (
//         !referenceImage?.file
//       ) {
//         toast.error(
//           "Please upload a reference image first"
//         );

//         return;
//       }

//       try {
//         setAnalyzingDesign(
//           true
//         );

//         const formData =
//           new FormData();

//         formData.append(
//           "referenceImage",
//           referenceImage.file
//         );

//         const response =
//           await axios.post(
//             `${API_URL}/api/socialpost/analyze-design`,
//             formData,
//             {
//               headers: {
//                 "Content-Type":
//                   "multipart/form-data",
//               },

//               timeout: 120000,
//             }
//           );

//         const data =
//           response.data;

//         if (
//           !data?.success ||
//           !data?.prompt
//         ) {
//           throw new Error(
//             data?.message ||
//             "AI could not analyze the design"
//           );
//         }

//         setDesignPrompt(
//           data.prompt
//         );

//         setDesignStep(2);

//         toast.success(
//           "Design analyzed successfully"
//         );
//       } catch (err: any) {
//         console.error(
//           "DESIGN ANALYSIS ERROR:",
//           err
//         );

//         toast.error(
//           err?.response?.data
//             ?.message ||
//           err?.message ||
//           "Failed to analyze design"
//         );
//       } finally {
//         setAnalyzingDesign(
//           false
//         );
//       }
//     };

//   const selectedLayer =
//     savedLayers.find(
//       (layer) =>
//         layer._id ===
//         selectedLayerId
//     );

//   // ==========================================================
//   // GENERATE AI DESIGN
//   // ==========================================================

//   const generateAIDesign =
//     async (): Promise<void> => {
//       if (
//         !referenceImage?.file
//       ) {
//         toast.error(
//           "Please upload a reference image"
//         );

//         return;
//       }

//       if (
//         !designPrompt.trim()
//       ) {
//         toast.error(
//           "Please generate or enter a design prompt"
//         );

//         return;
//       }

//       /**
//        * MLS IS OPTIONAL.
//        *
//        * We intentionally do not validate MLS.
//        *
//        * The backend will:
//        *
//        * MLS provided:
//        *   → fetch property information
//        *
//        * MLS empty:
//        *   → generate using prompt/reference only
//        */

//       if (
//         brandingMode ===
//         "custom" &&
//         !selectedLayerId
//       ) {
//         toast.error(
//           "Please select a custom layer"
//         );

//         return;
//       }

//       try {
//         setGeneratingDesign(
//           true
//         );

//         setLoading(true);

//         setResult(
//           null
//         );

//         setImages([]);

//         const selected =
//           savedLayers.find(
//             (layer) =>
//               layer._id ===
//               selectedLayerId
//           );

//         const profile =
//           selected?.profile ||
//           {};

//         const formData =
//           new FormData();

//         // ------------------------------------------------------
//         // REFERENCE
//         // ------------------------------------------------------

//         formData.append(
//           "referenceImage",
//           referenceImage.file
//         );

//         // ------------------------------------------------------
//         // MLS OPTIONAL
//         // ------------------------------------------------------

//         formData.append(
//           "mls",
//           mls
//             .trim()
//             .toUpperCase()
//         );

//         // ------------------------------------------------------
//         // PROMPT
//         // ------------------------------------------------------

//         formData.append(
//           "prompt",
//           designPrompt.trim()
//         );

//         // ------------------------------------------------------
//         // NEW BRANDING MODE
//         // ------------------------------------------------------

//         formData.append(
//           "brandingMode",
//           brandingMode
//         );

//         /**
//          * Only send layerId when CUSTOM
//          * mode is selected.
//          */
//         if (
//           brandingMode ===
//           "custom" &&
//           selectedLayerId
//         ) {
//           formData.append(
//             "layerId",
//             selectedLayerId
//           );
//         }

//         // ------------------------------------------------------
//         // DEFAULT LAYER
//         // ------------------------------------------------------

//         if (
//           brandingMode ===
//           "default"
//         ) {
//           formData.append(
//             "useDefaultLayer",
//             "true"
//           );
//         } else {
//           formData.append(
//             "useDefaultLayer",
//             "false"
//           );
//         }

//         // ------------------------------------------------------
//         // NO LAYER
//         // ------------------------------------------------------

//         formData.append(
//           "noLayer",
//           String(
//             brandingMode ===
//             "none"
//           )
//         );

//         // ------------------------------------------------------
//         // AI GENERATED LAYER
//         // ------------------------------------------------------

//         formData.append(
//           "aiGeneratedLayer",
//           String(
//             brandingMode ===
//             "ai"
//           )
//         );

//         // ------------------------------------------------------
//         // MLS DISPLAY
//         // ------------------------------------------------------

//         formData.append(
//           "showMLS",
//           String(
//             showMLS &&
//             Boolean(
//               mls.trim()
//             )
//           )
//         );

//         // ------------------------------------------------------
//         // PROFILE
//         // ------------------------------------------------------

//         formData.append(
//           "agentName",
//           profile.agentName ||
//           "PARTH BRAHMBHATT"
//         );

//         formData.append(
//           "agentPhone",
//           profile.agentPhone ||
//           profile.phone ||
//           "403-439-1555"
//         );

//         formData.append(
//           "phone",
//           profile.agentPhone ||
//           profile.phone ||
//           "403-439-1555"
//         );

//         formData.append(
//           "agentRole",
//           profile.agentRole ||
//           profile.realtor ||
//           profile.realtorText ||
//           "REALTOR"
//         );

//         formData.append(
//           "realtor",
//           profile.agentRole ||
//           profile.realtor ||
//           profile.realtorText ||
//           "REALTOR"
//         );

//         formData.append(
//           "realtorText",
//           profile.agentRole ||
//           profile.realtor ||
//           profile.realtorText ||
//           "REALTOR"
//         );

//         // ------------------------------------------------------
//         // GENERATE
//         // ------------------------------------------------------

//         const response =
//           await axios.post(
//             `${API_URL}/api/socialpost/generate-design`,
//             formData,
//             {
//               headers: {
//                 "Content-Type":
//                   "multipart/form-data",
//               },

//               timeout: 300000,
//             }
//           );

//         const data =
//           response.data;

//         if (
//           !data?.success ||
//           !data?.imageURL
//         ) {
//           throw new Error(
//             data?.message ||
//             "AI design generation failed"
//           );
//         }

//         // ------------------------------------------------------
//         // RESULT
//         // ------------------------------------------------------

//         const generatedResult: ResultData =
//         {
//           topic:
//             data.topic ||
//             data.property
//               ?.address ||
//             data.property
//               ?.propertyAddress ||
//             (mls.trim()
//               ? mls
//                 .trim()
//                 .toUpperCase()
//               : "AI Property Design"),

//           caption:
//             data.caption ||
//             "",

//           imageURL:
//             data.imageURL,

//           property:
//             data.property,

//           prompt:
//             data.prompt ||
//             designPrompt,

//           aspectRatio:
//             data.aspectRatio ||
//             "4:5",

//           model:
//             data.model,

//           sourcePropertyImage:
//             data.sourcePropertyImage,

//           brandingMode:
//             brandingMode,

//           layerId:
//             data.layer?.id ||
//             data.layerId ||
//             (brandingMode ===
//               "custom"
//               ? selectedLayerId
//               : undefined),

//           layerName:
//             data.layer?.name ||
//             data.layerName ||
//             (brandingMode ===
//               "custom"
//               ? selectedLayer?.name
//               : brandingMode ===
//                 "default"
//                 ? "Default Layer"
//                 : brandingMode ===
//                   "ai"
//                   ? "AI Generated Layer"
//                   : "No Layer"),

//           aiGeneratedLayer:
//             Boolean(
//               data.aiGeneratedLayer ||
//               brandingMode ===
//               "ai"
//             ),

//           showMLS:
//             data.layer
//               ?.showMLS ??
//             (showMLS &&
//               Boolean(
//                 mls.trim()
//               )),
//         };

//         setResult(
//           generatedResult
//         );

//         setImages([
//           data.imageURL,
//         ]);

//         setDesignStep(3);

//         toast.success(
//           "AI property design generated successfully"
//         );
//       } catch (err: any) {
//         console.error(
//           "AI DESIGN GENERATION ERROR:",
//           err
//         );

//         toast.error(
//           err?.response?.data
//             ?.message ||
//           err?.message ||
//           "Failed to generate AI design"
//         );
//       } finally {
//         setGeneratingDesign(
//           false
//         );

//         setLoading(false);
//       }
//     };

//   // ==========================================================
//   // GENERATE POST
//   // ==========================================================

//   const generatePost =
//     async (): Promise<void> => {
//       if (
//         mode ===
//         "ai-design"
//       ) {
//         if (
//           !referenceImage
//         ) {
//           toast.error(
//             "Please upload a reference image first"
//           );

//           return;
//         }

//         if (
//           !designPrompt.trim()
//         ) {
//           await analyzeDesign();

//           return;
//         }

//         await generateAIDesign();

//         return;
//       }

//       if (
//         mode ===
//         "topic" &&
//         !topic.trim()
//       ) {
//         toast.error(
//           "Please enter a topic"
//         );

//         return;
//       }

//       if (
//         mode ===
//         "mls" &&
//         !mls.trim()
//       ) {
//         toast.error(
//           "Please enter an MLS® number"
//         );

//         return;
//       }

//       try {
//         setLoading(true);

//         setResult(
//           null
//         );

//         setImages([]);

//         let response;

//         if (
//           mode ===
//           "topic"
//         ) {
//           response =
//             await axios.post(
//               `${API_URL}/api/socialpost/generate`,
//               {
//                 topic:
//                   topic.trim(),
//               },
//               {
//                 timeout: 120000,
//               }
//             );
//         } else {
//           response =
//             await axios.post(
//               `${API_URL}/api/socialpost/generate-property`,
//               {
//                 mls:
//                   mls
//                     .trim()
//                     .toUpperCase(),
//               },
//               {
//                 timeout: 180000,
//               }
//             );
//         }

//         const data =
//           response.data;

//         if (
//           !data?.success
//         ) {
//           throw new Error(
//             data?.message ||
//             "Generation failed"
//           );
//         }

//         setResult({
//           topic:
//             data.topic ||
//             "",

//           caption:
//             data.caption ||
//             "",

//           imageURL:
//             data.imageURL ||
//             "",

//           property:
//             data.property,

//           sourcePropertyImage:
//             data.sourcePropertyImage,
//         });

//         if (
//           data.imageURL
//         ) {
//           setImages([
//             data.imageURL,
//           ]);
//         }

//         toast.success(
//           "Post generated successfully"
//         );
//       } catch (err: any) {
//         console.error(
//           err
//         );

//         toast.error(
//           err?.response?.data
//             ?.message ||
//           err?.message ||
//           "Failed to generate post"
//         );
//       } finally {
//         setLoading(false);
//       }
//     };

//   // ==========================================================
//   // COPY CAPTION
//   // ==========================================================

//   const copyCaption =
//     (): void => {
//       if (
//         !result?.caption
//       ) {
//         return;
//       }

//       navigator.clipboard
//         .writeText(
//           result.caption
//         )
//         .then(() =>
//           toast.success(
//             "Caption copied"
//           )
//         )
//         .catch(() =>
//           toast.error(
//             "Unable to copy caption"
//           )
//         );
//     };

//   // ==========================================================
//   // DOWNLOAD GENERATED IMAGE
//   // ==========================================================

//   const downloadImage =
//     async (
//       imageUrl?: string
//     ): Promise<void> => {
//       const url =
//         imageUrl ||
//         result?.imageURL ||
//         images[0];

//       if (!url) {
//         toast.error(
//           "No image available to download"
//         );

//         return;
//       }

//       try {
//         /**
//          * Try fetching the image first so the
//          * browser downloads it instead of opening
//          * the image in another tab.
//          */
//         const response =
//           await fetch(url);

//         if (!response.ok) {
//           throw new Error(
//             "Unable to download image"
//           );
//         }

//         const blob =
//           await response.blob();

//         const blobUrl =
//           URL.createObjectURL(
//             blob
//           );

//         const link =
//           document.createElement(
//             "a"
//           );

//         link.href =
//           blobUrl;

//         link.download =
//           `realtorparth-ai-design-${Date.now()}.png`;

//         document.body.appendChild(
//           link
//         );

//         link.click();

//         link.remove();

//         URL.revokeObjectURL(
//           blobUrl
//         );

//         toast.success(
//           "Image downloaded"
//         );
//       } catch (err) {
//         console.error(
//           "DOWNLOAD IMAGE ERROR:",
//           err
//         );

//         /**
//          * Fallback for servers that don't
//          * allow browser fetch/CORS.
//          */
//         try {
//           const link =
//             document.createElement(
//               "a"
//             );

//           link.href =
//             url;

//           link.download =
//             `realtorparth-ai-design-${Date.now()}.png`;

//           link.target =
//             "_blank";

//           document.body.appendChild(
//             link
//           );

//           link.click();

//           link.remove();

//           toast.success(
//             "Opening image for download"
//           );
//         } catch {
//           toast.error(
//             "Unable to download image"
//           );
//         }
//       }
//     };

//   // ==========================================================
//   // UPLOAD CAROUSEL IMAGES
//   // ==========================================================

//   const handleImageUpload =
//     async (
//       e: React.ChangeEvent<HTMLInputElement>
//     ) => {
//       try {
//         const files =
//           Array.from(
//             e.target.files ||
//             []
//           );

//         if (
//           !files.length
//         ) {
//           return;
//         }

//         if (
//           images.length +
//           files.length >
//           10
//         ) {
//           toast.error(
//             "Maximum 10 images allowed"
//           );

//           return;
//         }

//         for (
//           const file of files
//         ) {
//           if (
//             !file.type.startsWith(
//               "image/"
//             )
//           ) {
//             toast.error(
//               `${file.name} is not an image`
//             );

//             return;
//           }

//           if (
//             file.size >
//             10 *
//             1024 *
//             1024
//           ) {
//             toast.error(
//               `${file.name} exceeds 10MB`
//             );

//             return;
//           }
//         }

//         const formData =
//           new FormData();

//         files.forEach(
//           (file) => {
//             formData.append(
//               "images",
//               file
//             );
//           }
//         );

//         setLoading(true);

//         const response =
//           await axios.post(
//             `${API_URL}/api/socialpost/upload-social-images`,
//             formData,
//             {
//               headers: {
//                 "Content-Type":
//                   "multipart/form-data",
//               },

//               timeout: 120000,
//             }
//           );

//         const urls =
//           response.data?.imageURLs ||
//           response.data?.urls ||
//           [];

//         if (
//           !urls.length
//         ) {
//           throw new Error(
//             "No uploaded image URLs returned"
//           );
//         }

//         setImages(
//           (prev) => [
//             ...prev,
//             ...urls,
//           ]
//         );

//         toast.success(
//           `${urls.length} image${urls.length ===
//             1
//             ? ""
//             : "s"
//           } uploaded`
//         );
//       } catch (err: any) {
//         console.error(
//           err
//         );

//         toast.error(
//           err?.response?.data
//             ?.message ||
//           err?.message ||
//           "Failed to upload images"
//         );
//       } finally {
//         setLoading(false);

//         e.target.value = "";
//       }
//     };

//   // ==========================================================
//   // REMOVE IMAGE
//   // ==========================================================

//   const removeImage =
//     (
//       index: number
//     ) => {
//       setImages(
//         (prev) =>
//           prev.filter(
//             (
//               _,
//               i
//             ) =>
//               i !==
//               index
//           )
//       );
//     };

//   // ==========================================================
//   // SCHEDULE
//   // ==========================================================

//   const uploadPost =
//     async (): Promise<void> => {
//       if (!result) {
//         toast.error(
//           "Please generate a post first"
//         );

//         return;
//       }

//       if (
//         !selectedDate
//       ) {
//         toast.error(
//           "Please select publish date and time"
//         );

//         return;
//       }

//       if (
//         !platforms.length
//       ) {
//         toast.error(
//           "Please select at least one platform"
//         );

//         return;
//       }

//       if (
//         !images.length
//       ) {
//         toast.error(
//           "Please add at least one image"
//         );

//         return;
//       }

//       try {
//         setLoading(true);

//         const response =
//           await axios.post(
//             `${API_URL}/api/socialpost/schedule`,
//             {
//               topic:
//                 result.topic,

//               caption:
//                 result.caption,

//               images,

//               platforms,

//               publishDate:
//                 selectedDate,

//               property:
//                 result.property,

//               prompt:
//                 result.prompt ||
//                 "",

//               aspectRatio:
//                 result.aspectRatio ||
//                 "",

//               model:
//                 result.model ||
//                 "",

//               sourcePropertyImage:
//                 result.sourcePropertyImage ||
//                 "",

//               /**
//                * New branding information
//                */
//               brandingMode:
//                 result.brandingMode ||
//                 brandingMode,

//               layerId:
//                 result.layerId ||
//                 (result.brandingMode ===
//                   "custom"
//                   ? selectedLayerId
//                   : null),

//               layerName:
//                 result.layerName ||
//                 "",

//               showMLS:
//                 result.showMLS ||
//                 false,

//               aiGeneratedLayer:
//                 Boolean(
//                   result.aiGeneratedLayer
//                 ),
//             },
//             {
//               timeout: 60000,
//             }
//           );

//         if (
//           response.data?.success
//         ) {
//           setScheduledCount(
//             (prev) =>
//               prev + 1
//           );

//           setResult(
//             null
//           );

//           setTopic("");

//           setMls("");

//           setMode(
//             "topic"
//           );

//           setPlatforms([]);

//           setImages([]);

//           setSelectedDate(
//             new Date()
//           );

//           clearReferenceImage();

//           toast.success(
//             "Post scheduled successfully"
//           );
//         } else {
//           throw new Error(
//             response.data?.message ||
//             "Failed to schedule post"
//           );
//         }
//       } catch (err: any) {
//         console.error(
//           "SCHEDULE ERROR:",
//           err
//         );

//         toast.error(
//           err?.response?.data
//             ?.message ||
//           err?.message ||
//           "Failed to schedule post"
//         );
//       } finally {
//         setLoading(false);
//       }
//     };

//   // ==========================================================
//   // MODE
//   // ==========================================================

//   const changeMode =
//     (
//       nextMode: Mode
//     ) => {
//       setMode(
//         nextMode
//       );

//       if (
//         nextMode !==
//         "ai-design"
//       ) {
//         setDesignStep(
//           1
//         );
//       }
//     };

//   // ==========================================================
//   // AI DESIGN BUTTON LABEL
//   // ==========================================================

//   const getDesignStepLabel =
//     () => {
//       if (
//         generatingDesign
//       ) {
//         return "Generating Design...";
//       }

//       if (
//         analyzingDesign
//       ) {
//         return "Analyzing Reference...";
//       }

//       if (
//         !referenceImage
//       ) {
//         return "Upload Reference";
//       }

//       if (
//         !designPrompt.trim()
//       ) {
//         return "Analyze Design";
//       }

//       return "Generate Property Design";
//     };

//   // ==========================================================
//   // SELECTED LAYER
//   // ==========================================================

//   // ==========================================================
//   // BRANDING DESCRIPTION
//   // ==========================================================

//   const getBrandingDescription =
//     () => {
//       switch (
//       brandingMode
//       ) {
//         case "none":
//           return "AI image only — no branding layer";

//         case "default":
//           return "RealtorParth default branding";

//         case "custom":
//           return selectedLayer
//             ? `Using ${selectedLayer.name}`
//             : "Select a saved layer";

//         case "ai":
//         default:
//           return "AI will automatically create the best layer";
//       }
//     };

//   // ==========================================================
//   // RENDER
//   // ==========================================================

//   return (
//     <div className="space-y-6">

//       {/* ======================================================
//           HEADER
//       ====================================================== */}

//       <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">

//         <div>
//           <h1 className="text-3xl font-bold text-charcoal-dark">
//             AI Social Post Creator
//           </h1>

//           <p className="text-gray-500 mt-1">
//             Create professional real-estate
//             social media content in a few clicks.
//           </p>
//         </div>

//         <div className="flex items-center gap-3">

//           <button
//             type="button"
//             onClick={() =>
//               navigate(
//                 "/admin/scheduledpost"
//               )
//             }
//             className="relative flex items-center justify-center gap-2 px-5 py-3 border border-gray-300 text-charcoal-dark rounded-xl hover:border-[#B8860B] hover:text-[#B8860B] transition-colors"
//           >
//             <CalendarDays className="w-5 h-5" />

//             Scheduled Posts

//             {scheduledCount >
//               0 && (
//                 <span className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-[#B8860B] text-white text-xs font-bold flex items-center justify-center shadow-lg">
//                   {
//                     scheduledCount
//                   }
//                 </span>
//               )}
//           </button>

//           <button
//             type="button"
//             onClick={
//               generatePost
//             }
//             disabled={
//               loading ||
//               analyzingDesign ||
//               generatingDesign
//             }
//             className="flex items-center justify-center gap-2 px-5 py-3 bg-[#B8860B] text-white rounded-xl hover:bg-[#996515] transition-colors shadow-sm disabled:opacity-50"
//           >
//             {loading ||
//               analyzingDesign ||
//               generatingDesign ? (
//               <>
//                 <Loader2 className="w-5 h-5 animate-spin" />

//                 {mode ===
//                   "ai-design"
//                   ? getDesignStepLabel()
//                   : "Generating..."}
//               </>
//             ) : (
//               <>
//                 {mode ===
//                   "ai-design" ? (
//                   <Wand2 className="w-5 h-5" />
//                 ) : (
//                   <Sparkles className="w-5 h-5" />
//                 )}

//                 {mode ===
//                   "ai-design"
//                   ? getDesignStepLabel()
//                   : "Generate Post"}
//               </>
//             )}
//           </button>

//         </div>
//       </div>

//       {/* ======================================================
//           INPUT CARD
//       ====================================================== */}

//       <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6">

//         {/* MODE */}

//         <div className="flex flex-wrap items-center gap-2 mb-6">

//           <button
//             type="button"
//             onClick={() =>
//               changeMode(
//                 "topic"
//               )
//             }
//             className={`px-5 py-2.5 rounded-xl font-semibold transition-all ${mode ===
//                 "topic"
//                 ? "bg-[#B8860B] text-white shadow"
//                 : "bg-gray-100 text-gray-700 hover:bg-gray-200"
//               }`}
//           >
//             Topic
//           </button>

//           <button
//             type="button"
//             onClick={() =>
//               changeMode(
//                 "mls"
//               )
//             }
//             className={`px-5 py-2.5 rounded-xl font-semibold transition-all ${mode ===
//                 "mls"
//                 ? "bg-[#B8860B] text-white shadow"
//                 : "bg-gray-100 text-gray-700 hover:bg-gray-200"
//               }`}
//           >
//             MLS® Number
//           </button>

//           <button
//             type="button"
//             onClick={() =>
//               changeMode(
//                 "ai-design"
//               )
//             }
//             className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold transition-all ${mode ===
//                 "ai-design"
//                 ? "bg-[#B8860B] text-white shadow"
//                 : "bg-gray-100 text-gray-700 hover:bg-gray-200"
//               }`}
//           >
//             <Wand2 className="w-4 h-4" />

//             AI Design
//           </button>

//         </div>

//         {/* ====================================================
//             TOPIC
//         ==================================================== */}

//         {mode ===
//           "topic" && (
//             <div>
//               <label className="block text-sm font-semibold text-gray-700 mb-3">
//                 Post Topic
//               </label>

//               <textarea
//                 rows={4}
//                 value={topic}
//                 onChange={(e) =>
//                   setTopic(
//                     e.target.value
//                   )
//                 }
//                 placeholder="Example: Calgary luxury condos market update"
//                 className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:border-[#B8860B] focus:ring-2 focus:ring-[#B8860B]/20 outline-none resize-none"
//               />
//             </div>
//           )}

//         {/* ====================================================
//             MLS
//         ==================================================== */}

//         {mode ===
//           "mls" && (
//             <div>
//               <label className="block text-sm font-semibold text-gray-700 mb-3">
//                 MLS® Number
//               </label>

//               <input
//                 type="text"
//                 value={
//                   mls
//                 }
//                 onChange={(e) =>
//                   setMls(
//                     e.target.value.toUpperCase()
//                   )
//                 }
//                 placeholder="Example: A2234567"
//                 className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:border-[#B8860B] focus:ring-2 focus:ring-[#B8860B]/20 outline-none"
//               />

//               <p className="mt-2 text-sm text-gray-500">
//                 Enter the MLS® number to
//                 generate the property creative.
//               </p>
//             </div>
//           )}

//         {/* ====================================================
//             AI DESIGN
//         ==================================================== */}

//         {mode ===
//           "ai-design" && (
//             <div className="space-y-6">

//               {/* STEP INDICATOR */}

//               <div className="flex items-center gap-3">

//                 {[
//                   {
//                     number: 1,
//                     title:
//                       "Reference",
//                   },
//                   {
//                     number: 2,
//                     title:
//                       "Design",
//                   },
//                   {
//                     number: 3,
//                     title:
//                       "Generate",
//                   },
//                 ].map(
//                   (
//                     step,
//                     index
//                   ) => {
//                     const active =
//                       designStep >=
//                       step.number;

//                     return (
//                       <React.Fragment
//                         key={
//                           step.number
//                         }
//                       >

//                         <div
//                           className={`flex items-center gap-2 ${active
//                               ? "text-[#B8860B]"
//                               : "text-gray-400"
//                             }`}
//                         >

//                           <div
//                             className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${active
//                                 ? "bg-[#B8860B] text-white"
//                                 : "bg-gray-100 text-gray-400"
//                               }`}
//                           >
//                             {active &&
//                               designStep >
//                               step.number ? (
//                               <Check className="w-4 h-4" />
//                             ) : (
//                               step.number
//                             )}
//                           </div>

//                           <span className="text-sm font-semibold hidden sm:block">
//                             {
//                               step.title
//                             }
//                           </span>

//                         </div>

//                         {index <
//                           2 && (
//                             <div className="flex-1 h-px bg-gray-200" />
//                           )}

//                       </React.Fragment>
//                     );
//                   }
//                 )}

//               </div>

//               {/* ==================================================
//                 REFERENCE
//             ================================================== */}

//               <div>

//                 <label className="block text-sm font-semibold text-gray-700 mb-3">
//                   Reference Design
//                 </label>

//                 {!referenceImage ? (
//                   <div
//                     onDragEnter={
//                       handleReferenceDragEnter
//                     }
//                     onDragOver={
//                       handleReferenceDragOver
//                     }
//                     onDragLeave={
//                       handleReferenceDragLeave
//                     }
//                     onDrop={
//                       handleReferenceDrop
//                     }
//                     onClick={() =>
//                       referenceInputRef.current?.click()
//                     }
//                     className={`cursor-pointer rounded-2xl border-2 border-dashed transition-all p-10 ${isDraggingReference
//                         ? "border-[#B8860B] bg-[#B8860B]/10"
//                         : "border-gray-300 bg-gray-50 hover:border-[#B8860B] hover:bg-[#B8860B]/5"
//                       }`}
//                   >

//                     <input
//                       ref={
//                         referenceInputRef
//                       }
//                       type="file"
//                       accept="image/*"
//                       hidden
//                       onChange={
//                         handleReferenceUpload
//                       }
//                     />

//                     <div className="flex flex-col items-center text-center">

//                       <div className="w-16 h-16 rounded-2xl bg-[#B8860B]/10 flex items-center justify-center mb-4">

//                         {isDraggingReference ? (
//                           <ImagePlus className="w-8 h-8 text-[#B8860B]" />
//                         ) : (
//                           <Upload className="w-8 h-8 text-[#B8860B]" />
//                         )}

//                       </div>

//                       <h3 className="font-semibold text-gray-800 text-lg">
//                         Upload Reference Design
//                       </h3>

//                       <p className="text-sm text-gray-500 mt-2">
//                         Drag & drop or click to browse
//                       </p>

//                       <p className="text-xs text-gray-400 mt-2">
//                         PNG, JPG, JPEG • Maximum 10MB
//                       </p>

//                     </div>

//                   </div>
//                 ) : (
//                   <div className="rounded-2xl border border-gray-200 bg-gray-50 overflow-hidden">

//                     <div className="relative">

//                       <img
//                         src={
//                           referenceImage.preview
//                         }
//                         alt="Reference"
//                         className="w-full max-h-[600px] object-contain bg-gray-100"
//                       />

//                       <button
//                         type="button"
//                         onClick={
//                           clearReferenceImage
//                         }
//                         className="absolute top-4 right-4 w-10 h-10 rounded-full bg-black/70 text-white flex items-center justify-center hover:bg-black"
//                       >
//                         <X className="w-5 h-5" />
//                       </button>

//                     </div>

//                     <div className="p-4 flex flex-wrap items-center justify-between gap-3">

//                       <div>
//                         <p className="font-semibold text-gray-800">
//                           {
//                             referenceImage
//                               .file
//                               .name
//                           }
//                         </p>

//                         <p className="text-xs text-gray-500 mt-1">
//                           {(
//                             referenceImage
//                               .file
//                               .size /
//                             (1024 *
//                               1024)
//                           ).toFixed(
//                             2
//                           )}{" "}
//                           MB
//                         </p>
//                       </div>

//                       <button
//                         type="button"
//                         onClick={
//                           analyzeDesign
//                         }
//                         disabled={
//                           analyzingDesign
//                         }
//                         className="flex items-center gap-2 px-5 py-3 bg-[#B8860B] text-white rounded-xl hover:bg-[#996515] disabled:opacity-50"
//                       >
//                         {analyzingDesign ? (
//                           <>
//                             <Loader2 className="w-4 h-4 animate-spin" />
//                             Analyzing...
//                           </>
//                         ) : (
//                           <>
//                             <Sparkles className="w-4 h-4" />
//                             Analyze Design
//                           </>
//                         )}
//                       </button>

//                     </div>

//                   </div>
//                 )}

//               </div>

//               {/* ==================================================
//                 PROMPT
//             ================================================== */}

//               {designPrompt && (
//                 <div className="rounded-2xl border border-[#B8860B]/20 bg-[#B8860B]/5 p-5">

//                   <div className="flex items-center justify-between gap-3 mb-3">

//                     <div>

//                       <h3 className="font-semibold text-gray-800 flex items-center gap-2">
//                         <Sparkles className="w-5 h-5 text-[#B8860B]" />
//                         AI Design Instructions
//                       </h3>

//                       <p className="text-sm text-gray-500 mt-1">
//                         Review or edit before generating.
//                       </p>

//                     </div>

//                     <button
//                       type="button"
//                       onClick={
//                         analyzeDesign
//                       }
//                       disabled={
//                         analyzingDesign
//                       }
//                       className="flex items-center gap-2 px-3 py-2 rounded-lg border border-gray-200 bg-white text-gray-700 hover:border-[#B8860B] hover:text-[#B8860B]"
//                     >
//                       <RefreshCw className="w-4 h-4" />
//                       Regenerate
//                     </button>

//                   </div>

//                   <textarea
//                     value={
//                       designPrompt
//                     }
//                     onChange={(e) => {
//                       setDesignPrompt(
//                         e.target.value
//                       );

//                       setDesignStep(
//                         2
//                       );
//                     }}
//                     rows={10}
//                     className="w-full px-4 py-3 rounded-xl border border-gray-300 bg-white focus:border-[#B8860B] focus:ring-2 focus:ring-[#B8860B]/20 outline-none resize-y text-sm leading-6"
//                   />

//                   <div className="flex items-center justify-between mt-4">

//                     <span className="text-xs text-gray-400">
//                       {
//                         designPrompt.length
//                       }{" "}
//                       characters
//                     </span>

//                     <button
//                       type="button"
//                       onClick={() =>
//                         navigator.clipboard
//                           .writeText(
//                             designPrompt
//                           )
//                           .then(() =>
//                             toast.success(
//                               "Prompt copied"
//                             )
//                           )
//                       }
//                       className="flex items-center gap-2 text-sm text-gray-600 hover:text-[#B8860B]"
//                     >
//                       <Copy className="w-4 h-4" />
//                       Copy Prompt
//                     </button>

//                   </div>

//                 </div>
//               )}

//               {/* ==================================================
//                 BRANDING / LAYER
//             ================================================== */}

//               {designPrompt && (
//                 <div className="rounded-2xl border border-gray-200 bg-white overflow-hidden">

//                   <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">

//                     <div className="flex items-center gap-3">

//                       <div className="w-10 h-10 rounded-xl bg-[#B8860B]/10 flex items-center justify-center">
//                         <Layers3 className="w-5 h-5 text-[#B8860B]" />
//                       </div>

//                       <div>
//                         <h3 className="font-semibold text-gray-800">
//                           Property Branding
//                         </h3>

//                         <p className="text-sm text-gray-500">
//                           Choose how the property image should be branded.
//                         </p>
//                       </div>

//                     </div>

//                     {savingLayerPreference && (
//                       <Loader2 className="w-4 h-4 animate-spin text-gray-400" />
//                     )}

//                   </div>

//                   <div className="p-5 space-y-5">

//                     {/* ==================================================
//                       BRANDING OPTIONS
//                   ================================================== */}

//                     <div className="grid grid-cols-1 md:grid-cols-2 gap-3">

//                       {/* NO LAYER */}

//                       <button
//                         type="button"
//                         onClick={() =>
//                           changeBrandingMode(
//                             "none"
//                           )
//                         }
//                         className={`text-left rounded-2xl border-2 p-4 transition-all ${brandingMode ===
//                             "none"
//                             ? "border-[#B8860B] bg-[#B8860B]/5"
//                             : "border-gray-200 hover:border-gray-300"
//                           }`}
//                       >

//                         <div className="flex items-center justify-between">

//                           <div className="flex items-center gap-3">

//                             <div className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center">
//                               <Ban className="w-5 h-5 text-gray-500" />
//                             </div>

//                             <div>

//                               <p className="font-semibold text-gray-800">
//                                 No Layer
//                               </p>

//                               <p className="text-xs text-gray-500">
//                                 Pure AI image
//                               </p>

//                             </div>

//                           </div>

//                           {brandingMode ===
//                             "none" && (
//                               <Check className="w-5 h-5 text-[#B8860B]" />
//                             )}

//                         </div>

//                       </button>

//                       {/* DEFAULT LAYER */}

//                       <button
//                         type="button"
//                         onClick={() =>
//                           changeBrandingMode(
//                             "default"
//                           )
//                         }
//                         className={`text-left rounded-2xl border-2 p-4 transition-all ${brandingMode ===
//                             "default"
//                             ? "border-[#B8860B] bg-[#B8860B]/5"
//                             : "border-gray-200 hover:border-gray-300"
//                           }`}
//                       >

//                         <div className="flex items-center justify-between">

//                           <div className="flex items-center gap-3">

//                             <div className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center">
//                               <ImageIcon className="w-5 h-5 text-gray-500" />
//                             </div>

//                             <div>

//                               <p className="font-semibold text-gray-800">
//                                 Default Layer
//                               </p>

//                               <p className="text-xs text-gray-500">
//                                 RealtorParth default
//                               </p>

//                             </div>

//                           </div>

//                           {brandingMode ===
//                             "default" && (
//                               <Check className="w-5 h-5 text-[#B8860B]" />
//                             )}

//                         </div>

//                       </button>

//                       {/* CUSTOM */}

//                       <button
//                         type="button"
//                         onClick={() =>
//                           changeBrandingMode(
//                             "custom"
//                           )
//                         }
//                         className={`text-left rounded-2xl border-2 p-4 transition-all ${brandingMode ===
//                             "custom"
//                             ? "border-[#B8860B] bg-[#B8860B]/5"
//                             : "border-gray-200 hover:border-gray-300"
//                           }`}
//                       >

//                         <div className="flex items-center justify-between">

//                           <div className="flex items-center gap-3">

//                             <div className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center">
//                               <Layers3 className="w-5 h-5 text-gray-500" />
//                             </div>

//                             <div>

//                               <p className="font-semibold text-gray-800">
//                                 Customize Layer
//                               </p>

//                               <p className="text-xs text-gray-500">
//                                 Use your saved design
//                               </p>

//                             </div>

//                           </div>

//                           {brandingMode ===
//                             "custom" && (
//                               <Check className="w-5 h-5 text-[#B8860B]" />
//                             )}

//                         </div>

//                       </button>

//                       {/* AI GENERATED */}

//                       <button
//                         type="button"
//                         onClick={() =>
//                           changeBrandingMode(
//                             "ai"
//                           )
//                         }
//                         className={`text-left rounded-2xl border-2 p-4 transition-all ${brandingMode ===
//                             "ai"
//                             ? "border-[#B8860B] bg-[#B8860B]/5"
//                             : "border-gray-200 hover:border-gray-300"
//                           }`}
//                       >

//                         <div className="flex items-center justify-between">

//                           <div className="flex items-center gap-3">

//                             <div className="w-10 h-10 rounded-xl bg-[#B8860B]/10 flex items-center justify-center">
//                               <Bot className="w-5 h-5 text-[#B8860B]" />
//                             </div>

//                             <div>

//                               <p className="font-semibold text-gray-800">
//                                 AI Generated Layer
//                               </p>

//                               <p className="text-xs text-gray-500">
//                                 Let AI design the layer
//                               </p>

//                             </div>

//                           </div>

//                           {brandingMode ===
//                             "ai" && (
//                               <Check className="w-5 h-5 text-[#B8860B]" />
//                             )}

//                         </div>

//                       </button>

//                     </div>

//                     {/* CURRENT SELECTION */}

//                     <div className="rounded-2xl bg-gray-50 border border-gray-200 p-4">

//                       <div className="flex items-center gap-3">

//                         <div className="w-9 h-9 rounded-xl bg-white border border-gray-200 flex items-center justify-center">
//                           {brandingMode ===
//                             "none" ? (
//                             <Ban className="w-4 h-4 text-gray-500" />
//                           ) : brandingMode ===
//                             "default" ? (
//                             <ImageIcon className="w-4 h-4 text-gray-500" />
//                           ) : brandingMode ===
//                             "custom" ? (
//                             <Layers3 className="w-4 h-4 text-[#B8860B]" />
//                           ) : (
//                             <Bot className="w-4 h-4 text-[#B8860B]" />
//                           )}
//                         </div>

//                         <div>

//                           <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
//                             Selected
//                           </p>

//                           <p className="text-sm font-semibold text-gray-800 mt-0.5">
//                             {brandingMode ===
//                               "none" &&
//                               "No Layer"}

//                             {brandingMode ===
//                               "default" &&
//                               "Default Layer"}

//                             {brandingMode ===
//                               "custom" &&
//                               (selectedLayer
//                                 ?.name ||
//                                 "Choose a custom layer")}

//                             {brandingMode ===
//                               "ai" &&
//                               "AI Generated Layer"}
//                           </p>

//                         </div>

//                       </div>

//                       <p className="text-xs text-gray-500 mt-3">
//                         {
//                           getBrandingDescription()
//                         }
//                       </p>

//                     </div>

//                     {/* ==================================================
//                       CUSTOM LAYERS
//                   ================================================== */}

//                     {brandingMode ===
//                       "custom" && (
//                         <div className="rounded-2xl border border-gray-200 bg-gray-50 p-4">

//                           <div className="flex items-center justify-between gap-3 mb-4">

//                             <div>
//                               <p className="font-semibold text-gray-800">
//                                 Saved Layers
//                               </p>

//                               <p className="text-xs text-gray-500 mt-1">
//                                 Select a layer or create one.
//                               </p>
//                             </div>

//                             <button
//                               type="button"
//                               onClick={
//                                 openCreateLayerModal
//                               }
//                               className="flex items-center gap-2 px-3 py-2 rounded-lg bg-[#B8860B] text-white text-sm font-semibold hover:bg-[#996515]"
//                             >
//                               <Plus className="w-4 h-4" />
//                               Create
//                             </button>

//                           </div>

//                           {layersLoading ? (
//                             <div className="py-8 flex justify-center text-gray-500">

//                               <Loader2 className="w-5 h-5 animate-spin mr-2" />

//                               Loading layers...

//                             </div>
//                           ) : savedLayers.length ===
//                             0 ? (
//                             <div className="py-8 text-center">

//                               <Layers3 className="w-8 h-8 text-gray-300 mx-auto mb-2" />

//                               <p className="text-sm font-semibold text-gray-600">
//                                 No saved layers yet
//                               </p>

//                               <button
//                                 type="button"
//                                 onClick={
//                                   openCreateLayerModal
//                                 }
//                                 className="mt-4 px-4 py-2 rounded-lg border border-[#B8860B] text-[#B8860B]"
//                               >
//                                 Create First Layer
//                               </button>

//                             </div>
//                           ) : (
//                             <div className="space-y-2">

//                               {savedLayers.map(
//                                 (
//                                   layer
//                                 ) => (
//                                   <div
//                                     key={
//                                       layer._id
//                                     }
//                                     className={`flex items-center gap-2 p-3 rounded-xl border ${selectedLayerId ===
//                                         layer._id
//                                         ? "border-[#B8860B] bg-white"
//                                         : "border-gray-200 bg-white"
//                                       }`}
//                                   >

//                                     <button
//                                       type="button"
//                                       onClick={() =>
//                                         changeSavedLayer(
//                                           layer._id
//                                         )
//                                       }
//                                       className="flex-1 text-left"
//                                     >

//                                       <div className="flex items-center gap-3">

//                                         <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${selectedLayerId ===
//                                             layer._id
//                                             ? "bg-[#B8860B] text-white"
//                                             : "bg-gray-100 text-gray-500"
//                                           }`}>
//                                           <Layers3 className="w-4 h-4" />
//                                         </div>

//                                         <div className="min-w-0">

//                                           <div className="flex items-center gap-2">

//                                             <p className="font-semibold text-sm text-gray-800 truncate">
//                                               {
//                                                 layer.name
//                                               }
//                                             </p>

//                                             {layer.isDefault && (
//                                               <span className="px-2 py-0.5 rounded-full bg-[#B8860B]/10 text-[#B8860B] text-[10px] font-bold">
//                                                 DEFAULT
//                                               </span>
//                                             )}

//                                           </div>

//                                           <p className="text-xs text-gray-400 mt-1">
//                                             {
//                                               layer.elements
//                                                 ?.length ||
//                                               0
//                                             }{" "}
//                                             elements
//                                           </p>

//                                         </div>

//                                       </div>

//                                     </button>

//                                     {selectedLayerId ===
//                                       layer._id && (
//                                         <CheckCircle2 className="w-5 h-5 text-[#B8860B]" />
//                                       )}

//                                     <button
//                                       type="button"
//                                       onClick={() =>
//                                         openEditLayerModal(
//                                           layer
//                                         )
//                                       }
//                                       className="w-9 h-9 rounded-lg flex items-center justify-center text-gray-400 hover:text-[#B8860B] hover:bg-[#B8860B]/10"
//                                       title="Edit layer"
//                                     >
//                                       <Pencil className="w-4 h-4" />
//                                     </button>

//                                     {!layer.isDefault && (
//                                       <button
//                                         type="button"
//                                         onClick={() =>
//                                           deleteCustomLayer(
//                                             layer
//                                           )
//                                         }
//                                         className="w-9 h-9 rounded-lg flex items-center justify-center text-gray-400 hover:text-red-600 hover:bg-red-50"
//                                         title="Delete layer"
//                                       >
//                                         <Trash2 className="w-4 h-4" />
//                                       </button>
//                                     )}

//                                   </div>
//                                 )
//                               )}

//                             </div>
//                           )}

//                         </div>
//                       )}

//                     {/* ==================================================
//                       MLS
//                   ================================================== */}

//                     <div className="flex items-center justify-between gap-4 rounded-2xl border border-gray-200 p-4 bg-white">

//                       <div className="flex items-start gap-3">

//                         <div className="w-9 h-9 rounded-xl bg-gray-100 flex items-center justify-center">

//                           {showMLS ? (
//                             <Eye className="w-4 h-4 text-gray-600" />
//                           ) : (
//                             <EyeOff className="w-4 h-4 text-gray-400" />
//                           )}

//                         </div>

//                         <div>

//                           <p className="text-sm font-semibold text-gray-800">
//                             Show MLS® Number
//                           </p>

//                           <p className="text-xs text-gray-500 mt-1">
//                             {mls.trim()
//                               ? showMLS
//                                 ? "MLS® number will be shown."
//                                 : "MLS® number will remain hidden."
//                               : "MLS® is optional. Enter one above if you want it shown."}
//                           </p>

//                         </div>

//                       </div>

//                       <Toggle
//                         checked={
//                           showMLS &&
//                           Boolean(
//                             mls.trim()
//                           )
//                         }
//                         disabled={
//                           !mls.trim()
//                         }
//                         onChange={() =>
//                           handleShowMLSChange(
//                             !showMLS
//                           )
//                         }
//                       />

//                     </div>

//                   </div>

//                 </div>
//               )}

//               {/* ==================================================
//                 PROPERTY / MLS
//             ================================================== */}

//               {designPrompt && (
//                 <div className="rounded-2xl border border-gray-200 bg-white p-5">

//                   <div className="flex items-start gap-3 mb-4">

//                     <div className="w-10 h-10 rounded-xl bg-[#B8860B]/10 flex items-center justify-center">
//                       <ImageIcon className="w-5 h-5 text-[#B8860B]" />
//                     </div>

//                     <div>

//                       <h3 className="font-semibold text-gray-800">
//                         Property Information
//                       </h3>

//                       <p className="text-sm text-gray-500 mt-1">
//                         MLS® is optional. Leave it empty to generate
//                         directly from your AI prompt and reference.
//                       </p>

//                     </div>

//                   </div>

//                   <div className="flex flex-col sm:flex-row gap-3">

//                     <input
//                       type="text"
//                       value={
//                         mls
//                       }
//                       onChange={(e) =>
//                         setMls(
//                           e.target.value.toUpperCase()
//                         )
//                       }
//                       placeholder="MLS® Number (Optional)"
//                       className="flex-1 px-4 py-3 rounded-xl border border-gray-300 focus:border-[#B8860B] focus:ring-2 focus:ring-[#B8860B]/20 outline-none"
//                     />

//                     <button
//                       type="button"
//                       onClick={
//                         generateAIDesign
//                       }
//                       disabled={
//                         generatingDesign ||
//                         !designPrompt.trim() ||
//                         (brandingMode ===
//                           "custom" &&
//                           !selectedLayerId)
//                       }
//                       className="flex items-center justify-center gap-2 px-6 py-3 bg-[#B8860B] text-white rounded-xl hover:bg-[#996515] disabled:opacity-50"
//                     >

//                       {generatingDesign ? (
//                         <>
//                           <Loader2 className="w-5 h-5 animate-spin" />
//                           Generating...
//                         </>
//                       ) : (
//                         <>
//                           <Wand2 className="w-5 h-5" />
//                           Generate Design
//                         </>
//                       )}

//                     </button>

//                   </div>

//                   <div className="mt-4 flex flex-wrap items-center gap-2">

//                     <span className="px-3 py-1.5 rounded-full bg-gray-100 text-xs font-semibold text-gray-600">
//                       {brandingMode ===
//                         "none"
//                         ? "No Layer"
//                         : brandingMode ===
//                           "default"
//                           ? "Default Layer"
//                           : brandingMode ===
//                             "custom"
//                             ? `Custom: ${selectedLayer?.name ||
//                             "Not Selected"
//                             }`
//                             : "AI Generated Layer"}
//                     </span>

//                     {mls.trim() && (
//                       <span className="px-3 py-1.5 rounded-full bg-gray-100 text-xs font-semibold text-gray-600">
//                         MLS:{" "}
//                         {showMLS
//                           ? "Shown"
//                           : "Hidden"}
//                       </span>
//                     )}

//                   </div>

//                 </div>
//               )}

//             </div>
//           )}

//       </div>

//       {/* ======================================================
//           RESULT
//       ====================================================== */}

//       {result && (
//         <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">

//           {/* ==================================================
//               IMAGE
//           ================================================== */}

//           <div className="bg-white rounded-3xl border border-gray-200 shadow-sm overflow-hidden">

//             <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between">

//               <div className="flex items-center gap-3">

//                 <div className="w-10 h-10 rounded-2xl bg-[#B8860B]/10 flex items-center justify-center">
//                   <ImageIcon className="w-5 h-5 text-[#B8860B]" />
//                 </div>

//                 <div>
//                   <h2 className="font-semibold text-charcoal-dark text-lg">
//                     Generated Creative
//                   </h2>

//                   <p className="text-sm text-gray-500">
//                     Click the image to download
//                   </p>
//                 </div>

//               </div>

//               <div className="px-3 py-1 rounded-full bg-gray-100 text-sm font-semibold text-gray-600">
//                 {
//                   images.length
//                 }
//                 /10
//               </div>

//             </div>

//             <div className="p-6">

//               {images[0] && (
//                 <div className="relative rounded-3xl overflow-hidden border border-gray-200 bg-gray-100 shadow-sm group">

//                   {/* DOWNLOAD ON IMAGE CLICK */}

//                   <button
//                     type="button"
//                     onClick={() =>
//                       downloadImage(
//                         images[0]
//                       )
//                     }
//                     className="block w-full cursor-pointer"
//                     title="Click to download image"
//                   >

//                     <img
//                       src={
//                         images[0]
//                       }
//                       alt="Generated"
//                       loading="lazy"
//                       className="w-full h-auto object-contain transition-transform duration-300 group-hover:scale-[1.01]"
//                     />

//                   </button>

//                   {/* DOWNLOAD OVERLAY */}

//                   <button
//                     type="button"
//                     onClick={() =>
//                       downloadImage(
//                         images[0]
//                       )
//                     }
//                     className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-2 px-5 py-3 rounded-xl bg-black/80 hover:bg-black text-white shadow-xl opacity-0 group-hover:opacity-100 transition-all"
//                   >
//                     <Download className="w-4 h-4" />

//                     Download Image
//                   </button>

//                   {mode ===
//                     "ai-design" && (
//                       <div className="absolute top-4 left-4 bg-[#B8860B] text-white px-4 py-2 rounded-full text-xs font-bold shadow-lg">
//                         AI GENERATED
//                       </div>
//                     )}

//                   <button
//                     type="button"
//                     onClick={
//                       generatePost
//                     }
//                     disabled={
//                       loading ||
//                       mode ===
//                       "ai-design"
//                     }
//                     className="absolute top-4 right-4 flex items-center gap-2 px-4 py-2 rounded-xl bg-black/70 hover:bg-black text-white disabled:opacity-50"
//                   >

//                     {loading ? (
//                       <Loader2 className="w-4 h-4 animate-spin" />
//                     ) : (
//                       <GrUpdate className="w-4 h-4" />
//                     )}

//                     Change Image

//                   </button>

//                 </div>
//               )}

//               {/* DOWNLOAD BUTTON */}

//               {images[0] && (
//                 <button
//                   type="button"
//                   onClick={() =>
//                     downloadImage(
//                       images[0]
//                     )
//                   }
//                   className="w-full mt-4 flex items-center justify-center gap-2 px-5 py-3 rounded-2xl border-2 border-[#B8860B] text-[#B8860B] hover:bg-[#B8860B] hover:text-white font-semibold transition-all"
//                 >
//                   <Download className="w-5 h-5" />

//                   Download Generated Image
//                 </button>
//               )}

//               {mode ===
//                 "ai-design" && (
//                   <div className="mt-4 flex flex-wrap gap-2">

//                     <span className="px-3 py-1.5 rounded-full bg-gray-100 text-xs font-semibold text-gray-600">
//                       Ratio:{" "}
//                       {
//                         result.aspectRatio ||
//                         "4:5"
//                       }
//                     </span>

//                     <span className="px-3 py-1.5 rounded-full bg-gray-100 text-xs font-semibold text-gray-600">
//                       AI Design
//                     </span>

//                     <span className="px-3 py-1.5 rounded-full bg-gray-100 text-xs font-semibold text-gray-600">

//                       {result.brandingMode ===
//                         "none"
//                         ? "No Layer"
//                         : result.brandingMode ===
//                           "default"
//                           ? "Default Layer"
//                           : result.brandingMode ===
//                             "custom"
//                             ? result.layerName ||
//                             selectedLayer?.name ||
//                             "Custom Layer"
//                             : "AI Generated Layer"}

//                     </span>

//                     {result.showMLS &&
//                       mls.trim() && (
//                         <span className="px-3 py-1.5 rounded-full bg-gray-100 text-xs font-semibold text-gray-600">
//                           MLS: Shown
//                         </span>
//                       )}

//                   </div>
//                 )}

//               {images.length >
//                 1 && (
//                   <div className="mt-6">

//                     <h3 className="font-semibold text-charcoal-dark">
//                       Carousel Images
//                     </h3>

//                     <p className="text-sm text-gray-500 mt-1">
//                       Add additional property or marketing
//                       images.
//                     </p>

//                     <div className="flex gap-4 overflow-x-auto mt-4 pb-2">

//                       {images
//                         .slice(1)
//                         .map(
//                           (
//                             img,
//                             index
//                           ) => (
//                             <div
//                               key={`${img}-${index}`}
//                               className="relative group flex-shrink-0"
//                             >

//                               <button
//                                 type="button"
//                                 onClick={() =>
//                                   downloadImage(
//                                     img
//                                   )
//                                 }
//                                 className="relative overflow-hidden rounded-2xl border border-gray-200 bg-gray-100 cursor-pointer"
//                                 title="Click to download"
//                               >

//                                 <img
//                                   src={
//                                     img
//                                   }
//                                   alt={`Carousel ${index +
//                                     1
//                                     }`}
//                                   className="w-36 h-36 object-cover"
//                                 />

//                                 <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-all flex items-center justify-center">

//                                   <Download className="w-6 h-6 text-white opacity-0 group-hover:opacity-100" />

//                                 </div>

//                               </button>

//                               <button
//                                 type="button"
//                                 onClick={() =>
//                                   removeImage(
//                                     index +
//                                     1
//                                   )
//                                 }
//                                 className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 bg-black/70 text-white w-8 h-8 rounded-full flex items-center justify-center"
//                               >
//                                 <X className="w-4 h-4" />
//                               </button>

//                             </div>
//                           )
//                         )}

//                     </div>

//                   </div>
//                 )}

//               <div className="flex flex-wrap gap-3 mt-8">

//                 <label className="flex items-center gap-2 px-5 py-3 border border-gray-200 rounded-2xl hover:bg-gray-50 hover:border-[#B8860B] cursor-pointer font-medium">

//                   <Upload className="w-4 h-4" />

//                   Add Images

//                   <input
//                     type="file"
//                     accept="image/*"
//                     multiple
//                     hidden
//                     onChange={
//                       handleImageUpload
//                     }
//                   />

//                 </label>

//                 {images.length >
//                   1 && (
//                     <button
//                       type="button"
//                       onClick={() =>
//                         setImages(
//                           images.slice(
//                             0,
//                             1
//                           )
//                         )
//                       }
//                       className="px-5 py-3 rounded-2xl border border-red-200 text-red-600 hover:bg-red-50"
//                     >
//                       Remove Uploaded
//                     </button>
//                   )}

//               </div>

//             </div>

//           </div>

//           {/* ==================================================
//               RIGHT SIDE
//           ================================================== */}

//           <div className="space-y-6">

//             {/* CAPTION */}

//             <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">

//               <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-2">

//                 <FileText className="w-5 h-5 text-[#B8860B]" />

//                 <h2 className="font-semibold text-charcoal-dark">
//                   Caption
//                 </h2>

//               </div>

//               <div className="p-6">

//                 {result.caption ? (
//                   <div className="whitespace-pre-wrap text-gray-700 leading-8">
//                     {
//                       result.caption
//                     }
//                   </div>
//                 ) : (
//                   <p className="text-gray-400">
//                     No caption generated for this creative.
//                   </p>
//                 )}

//               </div>

//               {result.caption && (
//                 <div className="px-6 py-4 border-t border-gray-100">

//                   <button
//                     type="button"
//                     onClick={
//                       copyCaption
//                     }
//                     className="flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg"
//                   >
//                     <Copy className="w-4 h-4" />
//                     Copy Caption
//                   </button>

//                 </div>
//               )}

//             </div>

//             {/* SCHEDULE */}

//             <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">

//               <div className="flex items-center gap-2 mb-6">

//                 <CalendarDays className="w-5 h-5 text-[#B8860B]" />

//                 <h2 className="font-semibold text-charcoal-dark">
//                   Schedule & Platforms
//                 </h2>

//               </div>

//               <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">

//                 <div>

//                   <label className="block text-sm font-semibold text-gray-700 mb-3">
//                     Publish Date & Time
//                   </label>

//                   <div className="border border-gray-200 rounded-2xl overflow-hidden bg-white">

//                     <DatePicker
//                       selected={
//                         selectedDate
//                       }
//                       onChange={(
//                         date: Date | null
//                       ) =>
//                         setSelectedDate(
//                           date
//                         )
//                       }
//                       inline
//                       minDate={
//                         new Date()
//                       }
//                       showTimeSelect
//                       timeIntervals={
//                         15
//                       }
//                       dateFormat="MMMM d, yyyy h:mm aa"
//                     />

//                   </div>

//                 </div>

//                 <div>

//                   <label className="block text-sm font-semibold text-gray-700 mb-3">
//                     Social Platforms
//                   </label>

//                   <div className="border border-gray-200 rounded-2xl p-4 bg-white space-y-3">

//                     <button
//                       type="button"
//                       onClick={() =>
//                         togglePlatform(
//                           "Instagram"
//                         )
//                       }
//                       className={`w-full flex items-center justify-between px-4 py-4 rounded-xl border ${platforms.includes(
//                         "Instagram"
//                       )
//                           ? "border-[#B8860B] bg-[#B8860B]/10"
//                           : "border-gray-200"
//                         }`}
//                     >

//                       <div className="flex items-center gap-3">

//                         <Instagram className="w-5 h-5" />

//                         <span className="font-medium">
//                           Instagram
//                         </span>

//                       </div>

//                       {platforms.includes(
//                         "Instagram"
//                       ) && (
//                           <Check className="w-5 h-5 text-[#B8860B]" />
//                         )}

//                     </button>

//                     <button
//                       type="button"
//                       onClick={() =>
//                         togglePlatform(
//                           "Facebook"
//                         )
//                       }
//                       className={`w-full flex items-center justify-between px-4 py-4 rounded-xl border ${platforms.includes(
//                         "Facebook"
//                       )
//                           ? "border-[#B8860B] bg-[#B8860B]/10"
//                           : "border-gray-200"
//                         }`}
//                     >

//                       <div className="flex items-center gap-3">

//                         <Facebook className="w-5 h-5" />

//                         <span className="font-medium">
//                           Facebook
//                         </span>

//                       </div>

//                       {platforms.includes(
//                         "Facebook"
//                       ) && (
//                           <Check className="w-5 h-5 text-[#B8860B]" />
//                         )}

//                     </button>

//                   </div>

//                 </div>

//               </div>

//               <button
//                 type="button"
//                 onClick={
//                   uploadPost
//                 }
//                 disabled={
//                   loading
//                 }
//                 className="w-full mt-8 flex items-center justify-center gap-2 px-5 py-3 bg-[#B8860B] text-white rounded-xl hover:bg-[#996515] disabled:opacity-50"
//               >

//                 {loading ? (
//                   <>
//                     <Loader2 className="w-5 h-5 animate-spin" />
//                     Scheduling...
//                   </>
//                 ) : (
//                   <>
//                     <Upload className="w-5 h-5" />
//                     Schedule Post
//                   </>
//                 )}

//               </button>

//             </div>

//           </div>

//         </div>
//       )}

//       {/* ======================================================
//           CREATE / EDIT LAYER MODAL
//       ====================================================== */}

//       {showLayerModal && (
//         <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">

//           <div
//             className="absolute inset-0 bg-black/60 backdrop-blur-sm"
//             onClick={() => {
//               if (!savingLayer) {
//                 setShowLayerModal(
//                   false
//                 );
//               }
//             }}
//           />

//           <div className="relative w-full max-w-4xl max-h-[94vh] overflow-y-auto bg-white rounded-3xl shadow-2xl">

//             {/* HEADER */}

//             <div className="sticky top-0 z-20 bg-white px-6 py-5 border-b border-gray-100 flex items-center justify-between">

//               <div className="flex items-center gap-3">

//                 <div className="w-11 h-11 rounded-2xl bg-[#B8860B]/10 flex items-center justify-center">

//                   {editingLayerId ? (
//                     <Pencil className="w-5 h-5 text-[#B8860B]" />
//                   ) : (
//                     <Layers3 className="w-5 h-5 text-[#B8860B]" />
//                   )}

//                 </div>

//                 <div>

//                   <h2 className="text-xl font-bold text-gray-800">
//                     {editingLayerId
//                       ? "Edit Design Layer"
//                       : "Create Design Layer"}
//                   </h2>

//                   <p className="text-sm text-gray-500 mt-1">
//                     Customize your saved property branding.
//                   </p>

//                 </div>

//               </div>

//               <button
//                 type="button"
//                 disabled={
//                   savingLayer
//                 }
//                 onClick={() =>
//                   setShowLayerModal(
//                     false
//                   )
//                 }
//                 className="w-10 h-10 rounded-xl flex items-center justify-center text-gray-400 hover:text-gray-700 hover:bg-gray-100"
//               >
//                 <X className="w-5 h-5" />
//               </button>

//             </div>

//             {/* BODY */}

//             <div className="p-6 space-y-6">

//               {/* NAME */}

//               <div>

//                 <label className="block text-sm font-semibold text-gray-700 mb-2">
//                   Layer Name
//                 </label>

//                 <input
//                   type="text"
//                   value={
//                     customLayerForm.name
//                   }
//                   onChange={(e) =>
//                     setCustomLayerForm(
//                       (prev) => ({
//                         ...prev,
//                         name:
//                           e.target.value,
//                       })
//                     )
//                   }
//                   placeholder="Example: Premium Listing"
//                   className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:border-[#B8860B] focus:ring-2 focus:ring-[#B8860B]/20 outline-none"
//                 />

//               </div>

//               {/* PROFILE */}

//               <div className="rounded-2xl border border-[#B8860B]/20 bg-[#B8860B]/5 p-5">

//                 <div className="flex items-start gap-3 mb-5">

//                   <div className="w-10 h-10 rounded-xl bg-[#B8860B]/10 flex items-center justify-center">

//                     <Pencil className="w-5 h-5 text-[#B8860B]" />

//                   </div>

//                   <div>

//                     <h3 className="font-semibold text-gray-800">
//                       Agent Information
//                     </h3>

//                     <p className="text-xs text-gray-500 mt-1">
//                       These values are saved with the layer
//                       and can be changed later.
//                     </p>

//                   </div>

//                 </div>

//                 <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

//                   <div>

//                     <label className="block text-xs font-semibold text-gray-600 mb-2">
//                       Agent Name
//                     </label>

//                     <input
//                       type="text"
//                       value={
//                         customLayerForm.agentName
//                       }
//                       onChange={(e) =>
//                         setCustomLayerForm(
//                           (prev) => ({
//                             ...prev,
//                             agentName:
//                               e.target.value,
//                           })
//                         )
//                       }
//                       className="w-full px-3 py-2.5 rounded-xl border border-gray-300 focus:border-[#B8860B] outline-none"
//                     />

//                   </div>

//                   <div>

//                     <label className="block text-xs font-semibold text-gray-600 mb-2">
//                       Phone
//                     </label>

//                     <input
//                       type="text"
//                       value={
//                         customLayerForm.phone
//                       }
//                       onChange={(e) =>
//                         setCustomLayerForm(
//                           (prev) => ({
//                             ...prev,
//                             phone:
//                               e.target.value,
//                           })
//                         )
//                       }
//                       className="w-full px-3 py-2.5 rounded-xl border border-gray-300 focus:border-[#B8860B] outline-none"
//                     />

//                   </div>

//                   <div>

//                     <label className="block text-xs font-semibold text-gray-600 mb-2">
//                       REALTOR Text
//                     </label>

//                     <input
//                       type="text"
//                       value={
//                         customLayerForm.realtorText
//                       }
//                       onChange={(e) =>
//                         setCustomLayerForm(
//                           (prev) => ({
//                             ...prev,
//                             realtorText:
//                               e.target.value,
//                           })
//                         )
//                       }
//                       className="w-full px-3 py-2.5 rounded-xl border border-gray-300 focus:border-[#B8860B] outline-none"
//                     />

//                   </div>

//                 </div>

//               </div>

//               {/* MLS */}

//               <div className="flex items-center justify-between rounded-2xl border border-gray-200 p-4">

//                 <div className="flex items-start gap-3">

//                   <div className="w-9 h-9 rounded-xl bg-gray-100 flex items-center justify-center">

//                     {customLayerForm.showMLS ? (
//                       <Eye className="w-4 h-4 text-gray-600" />
//                     ) : (
//                       <EyeOff className="w-4 h-4 text-gray-400" />
//                     )}

//                   </div>

//                   <div>

//                     <p className="text-sm font-semibold text-gray-800">
//                       Show MLS® Number
//                     </p>

//                     <p className="text-xs text-gray-500 mt-1">
//                       Add the MLS® number to this layer when
//                       available.
//                     </p>

//                   </div>

//                 </div>

//                 <Toggle
//                   checked={
//                     customLayerForm.showMLS
//                   }
//                   onChange={() =>
//                     setCustomLayerForm(
//                       (prev) => ({
//                         ...prev,
//                         showMLS:
//                           !prev.showMLS,
//                       })
//                     )
//                   }
//                 />

//               </div>

//               {/* ASSETS */}

//               <div className="rounded-2xl border border-gray-200 p-5">

//                 <div className="flex items-start gap-3 mb-5">

//                   <ImagePlus className="w-5 h-5 text-[#B8860B]" />

//                   <div>

//                     <h3 className="font-semibold text-gray-800">
//                       Layer Images
//                     </h3>

//                     <p className="text-xs text-gray-500 mt-1">
//                       Agent photo and brokerage logo are
//                       independent.
//                     </p>

//                   </div>

//                 </div>

//                 <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

//                   {/* AGENT PHOTO */}

//                   <div className="rounded-2xl border border-gray-200 p-4">

//                     <div className="flex items-center justify-between mb-3">

//                       <div className="flex items-center gap-2">

//                         <Camera className="w-4 h-4 text-[#B8860B]" />

//                         <p className="text-sm font-semibold text-gray-800">
//                           Agent Photo
//                         </p>

//                       </div>

//                       <Toggle
//                         checked={
//                           customLayerForm.showAgentPhoto
//                         }
//                         onChange={() =>
//                           setCustomLayerForm(
//                             (prev) => ({
//                               ...prev,
//                               showAgentPhoto:
//                                 !prev.showAgentPhoto,
//                             })
//                           )
//                         }
//                       />

//                     </div>

//                     {agentPhotoUrl ? (
//                       <div className="relative rounded-xl overflow-hidden border border-gray-200 bg-gray-50">

//                         <img
//                           src={
//                             agentPhotoUrl
//                           }
//                           alt="Agent"
//                           className="w-full h-48 object-contain"
//                         />

//                         <button
//                           type="button"
//                           onClick={() =>
//                             setAgentPhotoUrl(
//                               ""
//                             )
//                           }
//                           className="absolute top-2 right-2 w-8 h-8 rounded-full bg-black/70 text-white flex items-center justify-center"
//                         >
//                           <X className="w-4 h-4" />
//                         </button>

//                       </div>
//                     ) : (
//                       <button
//                         type="button"
//                         onClick={() =>
//                           agentPhotoInputRef.current?.click()
//                         }
//                         className="w-full h-48 rounded-xl border-2 border-dashed border-gray-300 hover:border-[#B8860B] bg-gray-50 flex flex-col items-center justify-center"
//                       >

//                         {uploadingAgentPhoto ? (
//                           <>
//                             <Loader2 className="w-7 h-7 text-[#B8860B] animate-spin mb-2" />

//                             <span className="text-sm text-gray-500">
//                               Uploading...
//                             </span>
//                           </>
//                         ) : (
//                           <>
//                             <Camera className="w-8 h-8 text-gray-400 mb-2" />

//                             <span className="text-sm font-semibold text-gray-600">
//                               Upload Agent Photo
//                             </span>
//                           </>
//                         )}

//                       </button>
//                     )}

//                     <input
//                       ref={
//                         agentPhotoInputRef
//                       }
//                       type="file"
//                       accept="image/*"
//                       hidden
//                       onChange={
//                         handleAgentPhotoUpload
//                       }
//                     />

//                   </div>

//                   {/* BROKERAGE */}

//                   <div className="rounded-2xl border border-gray-200 p-4">

//                     <div className="flex items-center justify-between mb-3">

//                       <div className="flex items-center gap-2">

//                         <Building2 className="w-4 h-4 text-[#B8860B]" />

//                         <p className="text-sm font-semibold text-gray-800">
//                           Brokerage Logo
//                         </p>

//                       </div>

//                       <Toggle
//                         checked={
//                           customLayerForm.showBrokerageLogo
//                         }
//                         onChange={() =>
//                           setCustomLayerForm(
//                             (prev) => ({
//                               ...prev,
//                               showBrokerageLogo:
//                                 !prev.showBrokerageLogo,
//                             })
//                           )
//                         }
//                       />

//                     </div>

//                     {brokerageLogoUrl ? (
//                       <div className="relative rounded-xl overflow-hidden border border-gray-200 bg-gray-50">

//                         <img
//                           src={
//                             brokerageLogoUrl
//                           }
//                           alt="Brokerage"
//                           className="w-full h-48 object-contain p-4"
//                         />

//                         <button
//                           type="button"
//                           onClick={() =>
//                             setBrokerageLogoUrl(
//                               ""
//                             )
//                           }
//                           className="absolute top-2 right-2 w-8 h-8 rounded-full bg-black/70 text-white flex items-center justify-center"
//                         >
//                           <X className="w-4 h-4" />
//                         </button>

//                       </div>
//                     ) : (
//                       <button
//                         type="button"
//                         onClick={() =>
//                           brokerageLogoInputRef.current?.click()
//                         }
//                         className="w-full h-48 rounded-xl border-2 border-dashed border-gray-300 hover:border-[#B8860B] bg-gray-50 flex flex-col items-center justify-center"
//                       >

//                         {uploadingBrokerageLogo ? (
//                           <>
//                             <Loader2 className="w-7 h-7 text-[#B8860B] animate-spin mb-2" />

//                             <span className="text-sm text-gray-500">
//                               Uploading...
//                             </span>
//                           </>
//                         ) : (
//                           <>
//                             <Building2 className="w-8 h-8 text-gray-400 mb-2" />

//                             <span className="text-sm font-semibold text-gray-600">
//                               Upload Brokerage Logo
//                             </span>
//                           </>
//                         )}

//                       </button>
//                     )}

//                     <input
//                       ref={
//                         brokerageLogoInputRef
//                       }
//                       type="file"
//                       accept="image/*"
//                       hidden
//                       onChange={
//                         handleBrokerageLogoUpload
//                       }
//                     />

//                   </div>

//                 </div>

//               </div>

//               {/* FOOTER */}

//               <div className="rounded-2xl border border-gray-200 p-5">

//                 <div className="flex items-center justify-between">

//                   <div>

//                     <p className="text-sm font-semibold text-gray-800">
//                       Footer
//                     </p>

//                     <p className="text-xs text-gray-500 mt-1">
//                       Keep the RealtorParth footer structure.
//                     </p>

//                   </div>

//                   <Toggle
//                     checked={
//                       customLayerForm.footerEnabled
//                     }
//                     onChange={() =>
//                       setCustomLayerForm(
//                         (prev) => ({
//                           ...prev,
//                           footerEnabled:
//                             !prev.footerEnabled,
//                         })
//                       )
//                     }
//                   />

//                 </div>

//                 {customLayerForm.footerEnabled && (
//                   <div className="mt-4">

//                     <label className="block text-xs font-semibold text-gray-600 mb-2">
//                       Right Footer Background
//                     </label>

//                     <div className="flex items-center gap-3">

//                       <input
//                         type="color"
//                         value={
//                           customLayerForm.footerBackground
//                         }
//                         onChange={(e) =>
//                           setCustomLayerForm(
//                             (prev) => ({
//                               ...prev,
//                               footerBackground:
//                                 e.target.value,
//                             })
//                           )
//                         }
//                         className="w-12 h-10 rounded-lg border border-gray-200 cursor-pointer"
//                       />

//                       <input
//                         type="text"
//                         value={
//                           customLayerForm.footerBackground
//                         }
//                         onChange={(e) =>
//                           setCustomLayerForm(
//                             (prev) => ({
//                               ...prev,
//                               footerBackground:
//                                 e.target.value,
//                             })
//                           )
//                         }
//                         className="flex-1 px-3 py-2 rounded-lg border border-gray-200 text-sm font-mono"
//                       />

//                     </div>

//                   </div>
//                 )}

//               </div>

//               {/* PROPERTY OPTIONS */}

//               <div>

//                 <h3 className="text-sm font-semibold text-gray-800 mb-3">
//                   Property Information
//                 </h3>

//                 <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">

//                   {[
//                     {
//                       key: "showPrice",
//                       label: "Price",
//                     },
//                     {
//                       key: "showBeds",
//                       label: "Bedrooms",
//                     },
//                     {
//                       key: "showBaths",
//                       label: "Bathrooms",
//                     },
//                     {
//                       key: "showSqft",
//                       label: "Square Feet",
//                     },
//                     {
//                       key: "showPropertyType",
//                       label: "Property Type",
//                     },
//                   ].map((item) => {
//                     const key = item.key as keyof CustomLayerForm;

//                     return (
//                       <div
//                         key={item.key}
//                         className="flex items-center justify-between px-4 py-3 rounded-xl border border-gray-200"
//                       >
//                         <span className="text-sm font-medium text-gray-700">
//                           {item.label}
//                         </span>

//                         <Toggle
//                           checked={Boolean(customLayerForm[key])}
//                           onChange={() =>
//                             setCustomLayerForm((prev) => ({
//                               ...prev,
//                               [key]: !prev[key],
//                             }))
//                           }
//                         />
//                       </div>
//                     );
//                   })}

//                 </div>

//               </div>

//               {/* INFO */}

//               <div className="rounded-2xl border border-blue-100 bg-blue-50 p-4">

//                 <div className="flex items-start gap-3">

//                   <Settings2 className="w-5 h-5 text-blue-500 mt-0.5" />

//                   <div>

//                     <p className="text-sm font-semibold text-gray-700">
//                       How this works
//                     </p>

//                     <p className="text-xs text-gray-500 mt-1 leading-5">
//                       This layer is saved as an editable
//                       configuration. Agent name, phone number,
//                       REALTOR text, MLS visibility and assets
//                       can be changed later without rebuilding
//                       the layer.
//                     </p>

//                   </div>

//                 </div>

//               </div>

//             </div>

//             {/* FOOTER */}

//             <div className="sticky bottom-0 bg-white border-t border-gray-100 px-6 py-4 flex items-center justify-end gap-3">

//               <button
//                 type="button"
//                 disabled={
//                   savingLayer
//                 }
//                 onClick={() =>
//                   setShowLayerModal(
//                     false
//                   )
//                 }
//                 className="px-5 py-3 rounded-xl border border-gray-200 text-gray-700 font-medium hover:bg-gray-50 disabled:opacity-50"
//               >
//                 Cancel
//               </button>

//               <button
//                 type="button"
//                 onClick={
//                   saveLayer
//                 }
//                 disabled={
//                   savingLayer ||
//                   uploadingAgentPhoto ||
//                   uploadingBrokerageLogo
//                 }
//                 className="flex items-center gap-2 px-5 py-3 rounded-xl bg-[#B8860B] text-white font-semibold hover:bg-[#996515] disabled:opacity-50"
//               >

//                 {savingLayer ? (
//                   <>
//                     <Loader2 className="w-5 h-5 animate-spin" />
//                     Saving...
//                   </>
//                 ) : (
//                   <>
//                     <Save className="w-5 h-5" />

//                     {editingLayerId
//                       ? "Update Layer"
//                       : "Save Layer"}
//                   </>
//                 )}

//               </button>

//             </div>

//           </div>

//         </div>
//       )}

//     </div>
//   );
// };

// export default SocialPostCreator;













// 🎨 AI DESIGN GENERATION
// MLS: A2293199
// Branding Mode: ai
// Reference Image: YES
// Show MLS: false
// Selected Layer: NONE
// ============================================================
// ❌ AI DESIGN GENERATION ERROR: {
//   type: 'https://developers.cloudflare.com/support/troubleshooting/http-status-codes/cloudflare-5xx-errors/error-502/',
//   title: 'Error 502: Bad gateway',
//   status: 502,
//   detail: 'The origin web server returned an invalid or incomplete response to Cloudflare. This typically indicates the origin is overloaded or misconfigured.',
//   instance: 'a479b6fc493b556d',
//   error_code: 502,
//   error_name: 'origin_bad_gateway',
//   error_category: 'origin',
//   ray_id: 'a479b6fc493b556d',
//   timestamp: '2026-10-09T01:46:59Z',
//   zone: 'realtorparth.ca',
//   cloudflare_error: true,
//   retryable: true,
//   retry_after: 60,
//   owner_action_required: true,
//   what_you_should_do: '**Wait and retry.** Back off for at least 60 seconds. If the error persists, the website operator should check their origin server health and configuration.',
//   footer: 'This error was generated by Cloudflare on behalf of the website owner.'
// }






























// import React, {
//   useRef,
//   useState,
// } from "react";

// import axios from "axios";

// import {
//   Sparkles,
//   Loader2,
//   ImageIcon,
//   FileText,
//   Upload,
//   Check,
//   CalendarDays,
//   Instagram,
//   Facebook,
//   X,
//   Wand2,
//   ImagePlus,
//   ArrowRight,
//   RefreshCw,
//   Copy,
//   GripVertical,
// } from "lucide-react";

// import { GrUpdate } from "react-icons/gr";

// import DatePicker from "react-datepicker";

// import "react-datepicker/dist/react-datepicker.css";

// import {
//   useNavigate,
// } from "react-router-dom";

// import toast from "react-hot-toast";

// // =====================================================
// // API
// // =====================================================

// const API_URL =
//   "https://realtorparth.ca";

// // =====================================================
// // TYPES
// // =====================================================

// type Mode =
//   | "topic"
//   | "mls"
//   | "ai-design";

// interface ResultData {
//   topic: string;
//   caption: string;
//   imageURL: string;
//   property?: any;
//   prompt?: string;
//   aspectRatio?: string;
//   model?: string;
//   sourcePropertyImage?: string;
// }

// interface DesignReferenceFile {
//   file: File;
//   preview: string;
// }

// // =====================================================
// // COMPONENT
// // =====================================================

// const SocialPostCreator: React.FC =
//   () => {
//     // =================================================
//     // BASIC STATE
//     // =================================================

//     const [topic, setTopic] =
//       useState<string>("");

//     const [mls, setMls] =
//       useState<string>("");

//     const [loading, setLoading] =
//       useState<boolean>(false);

//     const [result, setResult] =
//       useState<ResultData | null>(null);

//     const [selectedDate, setSelectedDate] =
//       useState<Date | null>(new Date());

//     const [platforms, setPlatforms] =
//       useState<string[]>([]);

//     const [scheduledCount, setScheduledCount] =
//       useState<number>(0);

//     const [mode, setMode] =
//       useState<Mode>("topic");

//     // =================================================
//     // CAROUSEL IMAGES
//     // =================================================

//     const [images, setImages] =
//       useState<string[]>([]);

//     // =================================================
//     // AI DESIGN
//     // =================================================

//     const [
//       referenceImage,
//       setReferenceImage,
//     ] =
//       useState<DesignReferenceFile | null>(
//         null
//       );

//     const [
//       designPrompt,
//       setDesignPrompt,
//     ] =
//       useState<string>("");

//     const [
//       analyzingDesign,
//       setAnalyzingDesign,
//     ] =
//       useState<boolean>(false);

//     const [
//       generatingDesign,
//       setGeneratingDesign,
//     ] =
//       useState<boolean>(false);

//     const [
//       isDraggingReference,
//       setIsDraggingReference,
//     ] =
//       useState<boolean>(false);

//     const [
//       designStep,
//       setDesignStep,
//     ] =
//       useState<number>(1);

//     const referenceInputRef =
//       useRef<HTMLInputElement | null>(
//         null
//       );

//     const navigate =
//       useNavigate();

//     // =================================================
//     // PLATFORM TOGGLE
//     // =================================================

//     const togglePlatform =
//       (platform: string) => {
//         setPlatforms((prev) =>
//           prev.includes(platform)
//             ? prev.filter(
//                 (p) => p !== platform
//               )
//             : [...prev, platform]
//         );
//       };

//     // =================================================
//     // CLEAN REFERENCE IMAGE
//     // =================================================

//     const clearReferenceImage =
//       () => {
//         if (
//           referenceImage?.preview
//         ) {
//           URL.revokeObjectURL(
//             referenceImage.preview
//           );
//         }

//         setReferenceImage(null);
//         setDesignPrompt("");
//         setDesignStep(1);
//         setMls("");
//       };

//     // =================================================
//     // PROCESS REFERENCE IMAGE
//     // =================================================

//     const processReferenceImage =
//       (file: File) => {
//         if (!file) return;

//         // -------------------------------
//         // IMAGE TYPE
//         // -------------------------------

//         if (
//           !file.type.startsWith(
//             "image/"
//           )
//         ) {
//           toast.error(
//             "Please select an image file"
//           );

//           return;
//         }

//         // -------------------------------
//         // 10 MB
//         // -------------------------------

//         if (
//           file.size >
//           10 * 1024 * 1024
//         ) {
//           toast.error(
//             "Reference image must be 10MB or smaller"
//           );

//           return;
//         }

//         // -------------------------------
//         // CLEAN OLD PREVIEW
//         // -------------------------------

//         if (
//           referenceImage?.preview
//         ) {
//           URL.revokeObjectURL(
//             referenceImage.preview
//           );
//         }

//         // -------------------------------
//         // CREATE PREVIEW
//         // -------------------------------

//         const preview =
//           URL.createObjectURL(file);

//         setReferenceImage({
//           file,
//           preview,
//         });

//         setDesignPrompt("");
//         setDesignStep(1);

//         toast.success(
//           "Reference image added"
//         );
//       };

//     // =================================================
//     // FILE INPUT
//     // =================================================

//     const handleReferenceUpload =
//       (
//         e: React.ChangeEvent<HTMLInputElement>
//       ) => {
//         const file =
//           e.target.files?.[0];

//         if (file) {
//           processReferenceImage(
//             file
//           );
//         }

//         // Allow selecting the same file again
//         e.target.value = "";
//       };

//     // =================================================
//     // DRAG ENTER
//     // =================================================

//     const handleReferenceDragEnter =
//       (
//         e: React.DragEvent<HTMLDivElement>
//       ) => {
//         e.preventDefault();
//         e.stopPropagation();

//         setIsDraggingReference(
//           true
//         );
//       };

//     // =================================================
//     // DRAG OVER
//     // =================================================

//     const handleReferenceDragOver =
//       (
//         e: React.DragEvent<HTMLDivElement>
//       ) => {
//         e.preventDefault();
//         e.stopPropagation();

//         e.dataTransfer.dropEffect =
//           "copy";

//         setIsDraggingReference(
//           true
//         );
//       };

//     // =================================================
//     // DRAG LEAVE
//     // =================================================

//     const handleReferenceDragLeave =
//       (
//         e: React.DragEvent<HTMLDivElement>
//       ) => {
//         e.preventDefault();
//         e.stopPropagation();

//         setIsDraggingReference(
//           false
//         );
//       };

//     // =================================================
//     // DROP
//     // =================================================

//     const handleReferenceDrop =
//       (
//         e: React.DragEvent<HTMLDivElement>
//       ) => {
//         e.preventDefault();
//         e.stopPropagation();

//         setIsDraggingReference(
//           false
//         );

//         const file =
//           e.dataTransfer.files?.[0];

//         if (file) {
//           processReferenceImage(
//             file
//           );
//         }
//       };

//     // =================================================
//     // ANALYZE DESIGN
//     // =================================================

//     const analyzeDesign =
//       async (): Promise<void> => {
//         if (!referenceImage?.file) {
//           toast.error(
//             "Please upload a reference image first"
//           );

//           return;
//         }

//         try {
//           setAnalyzingDesign(
//             true
//           );

//           setDesignStep(1);

//           const formData =
//             new FormData();

//           formData.append(
//             "referenceImage",
//             referenceImage.file
//           );

//           const response =
//             await axios.post(
//               `${API_URL}/api/socialpost/analyze-design`,
//               formData,
//               {
//                 headers: {
//                   "Content-Type":
//                     "multipart/form-data",
//                 },

//                 timeout: 120000,
//               }
//             );

//           const data =
//             response.data;

//           if (
//             !data?.success ||
//             !data?.prompt
//           ) {
//             throw new Error(
//               data?.message ||
//                 "AI could not analyze the design"
//             );
//           }

//           setDesignPrompt(
//             data.prompt
//           );

//           setDesignStep(2);

//           toast.success(
//             "Design prompt generated successfully"
//           );
//         } catch (err: any) {
//           console.error(
//             "DESIGN ANALYSIS ERROR:",
//             err
//           );

//           toast.error(
//             err?.response?.data
//               ?.message ||
//               err?.message ||
//               "Failed to analyze reference design"
//           );
//         } finally {
//           setAnalyzingDesign(
//             false
//           );
//         }
//       };

//     // =================================================
//     // GENERATE AI DESIGN
//     // =================================================

//     const generateAIDesign =
//       async (): Promise<void> => {
//         if (!referenceImage?.file) {
//           toast.error(
//             "Please upload a reference image"
//           );

//           return;
//         }

//         if (!designPrompt.trim()) {
//           toast.error(
//             "Please generate or enter a design prompt"
//           );

//           return;
//         }

//         if (!mls.trim()) {
//           toast.error(
//             "Please enter an MLS® Number"
//           );

//           return;
//         }

//         try {
//           setGeneratingDesign(
//             true
//           );

//           setLoading(true);

//           setResult(null);

//           setImages([]);

//           const formData =
//             new FormData();

//           // ---------------------------------
//           // REFERENCE IMAGE
//           // ---------------------------------

//           formData.append(
//             "referenceImage",
//             referenceImage.file
//           );

//           // ---------------------------------
//           // MLS
//           // ---------------------------------

//           formData.append(
//             "mls",
//             mls.trim().toUpperCase()
//           );

//           // ---------------------------------
//           // EDITED PROMPT
//           // ---------------------------------

//           formData.append(
//             "prompt",
//             designPrompt.trim()
//           );

//           const response =
//             await axios.post(
//               `${API_URL}/api/socialpost/generate-design`,
//               formData,
//               {
//                 headers: {
//                   "Content-Type":
//                     "multipart/form-data",
//                 },

//                 timeout: 300000,
//               }
//             );

//           const data =
//             response.data;

//           if (
//             !data?.success ||
//             !data?.imageURL
//           ) {
//             throw new Error(
//               data?.message ||
//                 "AI design generation failed"
//             );
//           }

//           const generatedResult: ResultData =
//             {
//               topic:
//                 data.topic ||
//                 data.property
//                   ?.UnparsedAddress ||
//                 mls.trim().toUpperCase(),

//               caption:
//                 data.caption || "",

//               imageURL:
//                 data.imageURL,

//               property:
//                 data.property,

//               prompt:
//                 data.prompt,

//               aspectRatio:
//                 data.aspectRatio,

//               model:
//                 data.model,

//               sourcePropertyImage:
//                 data.sourcePropertyImage,
//             };

//           setResult(
//             generatedResult
//           );

//           setImages([
//             data.imageURL,
//           ]);

//           setDesignStep(3);

//           toast.success(
//             "AI property design generated successfully!"
//           );
//         } catch (err: any) {
//           console.error(
//             "AI DESIGN GENERATION ERROR:",
//             err
//           );

//           toast.error(
//             err?.response?.data
//               ?.message ||
//               err?.message ||
//               "Failed to generate AI property design"
//           );
//         } finally {
//           setGeneratingDesign(
//             false
//           );

//           setLoading(false);
//         }
//       };

//     // =================================================
//     // GENERATE NORMAL POST
//     // =================================================

//     const generatePost =
//       async (): Promise<void> => {
//         // =============================================
//         // AI DESIGN
//         // =============================================

//         if (
//           mode ===
//           "ai-design"
//         ) {
//           if (
//             !referenceImage
//           ) {
//             toast.error(
//               "Please upload a reference image first"
//             );

//             return;
//           }

//           if (
//             !designPrompt.trim()
//           ) {
//             await analyzeDesign();
//             return;
//           }

//           if (!mls.trim()) {
//             toast.error(
//               "Please enter an MLS® Number"
//             );

//             return;
//           }

//           await generateAIDesign();

//           return;
//         }

//         // =============================================
//         // TOPIC
//         // =============================================

//         if (
//           mode === "topic" &&
//           !topic.trim()
//         ) {
//           toast.error(
//             "Please enter a topic"
//           );

//           return;
//         }

//         // =============================================
//         // MLS
//         // =============================================

//         if (
//           mode === "mls" &&
//           !mls.trim()
//         ) {
//           toast.error(
//             "Please enter an MLS® Number"
//           );

//           return;
//         }

//         try {
//           setLoading(true);

//           setResult(null);

//           setImages([]);

//           let response;

//           // =========================================
//           // TOPIC GENERATOR
//           // =========================================

//           if (
//             mode === "topic"
//           ) {
//             response =
//               await axios.post(
//                 `${API_URL}/api/socialpost/generate`,
//                 {
//                   topic:
//                     topic.trim(),
//                 }
//               );
//           }

//           // =========================================
//           // MLS GENERATOR
//           // =========================================

//           else {
//             response =
//               await axios.post(
//                 `${API_URL}/api/socialpost/generate-property`,
//                 {
//                   mls:
//                     mls
//                       .trim()
//                       .toUpperCase(),
//                 }
//               );
//           }

//           const data =
//             response.data;

//           setResult({
//             topic:
//               data.topic,

//             caption:
//               data.caption,

//             imageURL:
//               data.imageURL,

//             property:
//               data.property,
//           });

//           setImages([
//             data.imageURL,
//           ]);

//           toast.success(
//             "Post generated successfully!"
//           );
//         } catch (err: any) {
//           console.error(err);

//           toast.error(
//             err?.response?.data
//               ?.message ||
//               "Failed to generate post"
//           );
//         } finally {
//           setLoading(false);
//         }
//       };

//     // =================================================
//     // COPY CAPTION
//     // =================================================

//     const copyCaption =
//       (): void => {
//         if (!result?.caption)
//           return;

//         navigator.clipboard
//           .writeText(
//             result.caption
//           )
//           .then(() => {
//             toast.success(
//               "Caption copied!"
//             );
//           })
//           .catch(() => {
//             toast.error(
//               "Unable to copy caption"
//             );
//           });
//       };

//     // =================================================
//     // IMAGE UPLOAD
//     // =================================================

//     const handleImageUpload =
//       async (
//         e: React.ChangeEvent<HTMLInputElement>
//       ) => {
//         try {
//           const files =
//             Array.from(
//               e.target.files || []
//             );

//           if (!files.length)
//             return;

//           // ===========================================
//           // MAX 10
//           // ===========================================

//           if (
//             images.length +
//               files.length >
//             10
//           ) {
//             toast.error(
//               "Maximum 10 images allowed"
//             );

//             return;
//           }

//           // ===========================================
//           // VALIDATE FILES
//           // ===========================================

//           for (const file of files) {
//             if (
//               !file.type.startsWith(
//                 "image/"
//               )
//             ) {
//               toast.error(
//                 `${file.name} is not an image`
//               );

//               return;
//             }

//             // Backend is now 10MB
//             if (
//               file.size >
//               10 * 1024 * 1024
//             ) {
//               toast.error(
//                 `${file.name} exceeds 10MB limit`
//               );

//               return;
//             }
//           }

//           // ===========================================
//           // FORM DATA
//           // ===========================================

//           const formData =
//             new FormData();

//           files.forEach(
//             (file) => {
//               formData.append(
//                 "images",
//                 file
//               );
//             }
//           );

//           setLoading(true);

//           // ===========================================
//           // UPLOAD
//           // ===========================================

//           const response =
//             await axios.post(
//               `${API_URL}/api/socialpost/upload-social-images`,
//               formData,
//               {
//                 headers: {
//                   "Content-Type":
//                     "multipart/form-data",
//                 },

//                 timeout: 120000,
//               }
//             );

//           const urls =
//             response.data?.urls ||
//             [];

//           setImages(
//             (prev) => [
//               ...prev,
//               ...urls,
//             ]
//           );

//           toast.success(
//             `${urls.length} image${
//               urls.length === 1
//                 ? ""
//                 : "s"
//             } uploaded`
//           );
//         } catch (err: any) {
//           console.error(err);

//           toast.error(
//             err?.response?.data
//               ?.message ||
//               "Failed to upload images"
//           );
//         } finally {
//           setLoading(false);
//         }
//       };

//     // =================================================
//     // REMOVE IMAGE
//     // =================================================

//     const removeImage =
//       (index: number) => {
//         setImages(
//           (prev) =>
//             prev.filter(
//               (_, i) =>
//                 i !== index
//             )
//         );
//       };

//     // =================================================
//     // SCHEDULE POST
//     // =================================================

//     const uploadPost =
//       async (): Promise<void> => {
//         if (!result) {
//           toast.error(
//             "Please generate a post first"
//           );

//           return;
//         }

//         if (!selectedDate) {
//           toast.error(
//             "Please select a publish date & time"
//           );

//           return;
//         }

//         if (!platforms.length) {
//           toast.error(
//             "Please select at least one social platform"
//           );

//           return;
//         }

//         if (!images.length) {
//           toast.error(
//             "Please upload at least one image"
//           );

//           return;
//         }

//         try {
//           setLoading(true);

//           const response =
//             await axios.post(
//               `${API_URL}/api/socialpost/schedule`,
//               {
//                 topic:
//                   result.topic,

//                 caption:
//                   result.caption,

//                 images,

//                 platforms,

//                 publishDate:
//                   selectedDate,
//               }
//             );

//           if (
//             response.data.success
//           ) {
//             setScheduledCount(
//               (prev) =>
//                 prev + 1
//             );

//             // =======================================
//             // RESET
//             // =======================================

//             setResult(null);

//             setTopic("");

//             setMls("");

//             setMode("topic");

//             setPlatforms([]);

//             setImages([]);

//             setSelectedDate(
//               new Date()
//             );

//             clearReferenceImage();

//             toast.success(
//               "Post scheduled successfully"
//             );
//           } else {
//             toast.error(
//               "Failed to schedule post"
//             );
//           }
//         } catch (err: any) {
//           console.error(err);

//           toast.error(
//             err?.response?.data
//               ?.message ||
//               "Something went wrong while scheduling the post"
//           );
//         } finally {
//           setLoading(false);
//         }
//       };

//     // =================================================
//     // MODE CHANGE
//     // =================================================

//     const changeMode =
//       (nextMode: Mode) => {
//         setMode(nextMode);

//         // Don't destroy the generated result
//         // unnecessarily.

//         if (
//           nextMode !==
//           "ai-design"
//         ) {
//           setDesignStep(1);
//         }
//       };

//     // =================================================
//     // AI DESIGN STEP LABEL
//     // =================================================

//     const getDesignStepLabel =
//       () => {
//         if (
//           generatingDesign
//         ) {
//           return "Generating Design...";
//         }

//         if (
//           analyzingDesign
//         ) {
//           return "Analyzing Reference...";
//         }

//         if (
//           designStep === 1
//         ) {
//           return "Analyze Design";
//         }

//         if (
//           designStep === 2 &&
//           !mls.trim()
//         ) {
//           return "Enter MLS® Number";
//         }

//         return "Generate Property Design";
//       };

//     // =================================================
//     // RENDER
//     // =================================================

//     return (
//       <div className="space-y-6">
//         {/* =================================================
//             HEADER
//         ================================================= */}

//         <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
//           <div>
//             <h1 className="text-3xl font-bold text-charcoal-dark">
//               AI Social Post Creator
//             </h1>

//             <p className="text-gray-500 mt-1">
//               Generate branded real estate
//               social media content instantly
//             </p>
//           </div>

//           <div className="flex items-center gap-3">
//             {/* =============================================
//                 SCHEDULED POSTS
//             ============================================== */}

//             <button
//               onClick={() =>
//                 navigate(
//                   "/admin/scheduledpost"
//                 )
//               }
//               className="relative flex items-center justify-center gap-2 px-5 py-3 border border-gray-300 text-charcoal-dark rounded-lg hover:border-bronze hover:text-bronze transition-colors"
//             >
//               <CalendarDays className="w-5 h-5" />

//               Scheduled Posts

//               {scheduledCount >
//                 0 && (
//                 <div className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-bronze text-white text-xs font-bold flex items-center justify-center shadow-lg">
//                   {scheduledCount}
//                 </div>
//               )}
//             </button>

//             {/* =============================================
//                 GENERATE
//             ============================================== */}

//             <button
//               onClick={
//                 generatePost
//               }
//               disabled={
//                 loading ||
//                 analyzingDesign ||
//                 generatingDesign
//               }
//               className="flex items-center justify-center gap-2 px-5 py-3 bg-bronze text-white rounded-lg hover:bg-bronze-dark transition-colors shadow-sm disabled:opacity-50"
//             >
//               {loading ||
//               analyzingDesign ||
//               generatingDesign ? (
//                 <>
//                   <Loader2 className="w-5 h-5 animate-spin" />

//                   {mode ===
//                   "ai-design"
//                     ? getDesignStepLabel()
//                     : "Generating..."}
//                 </>
//               ) : (
//                 <>
//                   {mode ===
//                   "ai-design" ? (
//                     <Wand2 className="w-5 h-5" />
//                   ) : (
//                     <Sparkles className="w-5 h-5" />
//                   )}

//                   {mode ===
//                   "ai-design"
//                     ? getDesignStepLabel()
//                     : "Generate Post"}
//                 </>
//               )}
//             </button>
//           </div>
//         </div>

//         {/* =================================================
//             INPUT
//         ================================================= */}

//         <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
//           {/* ===============================================
//               MODE SWITCH
//           ================================================ */}

//           <div className="flex flex-wrap items-center gap-2 mb-6">
//             {/* TOPIC */}

//             <button
//               onClick={() =>
//                 changeMode(
//                   "topic"
//                 )
//               }
//               className={`px-5 py-2.5 rounded-xl font-semibold transition-all ${
//                 mode === "topic"
//                   ? "bg-bronze text-white shadow"
//                   : "bg-gray-100 text-gray-700 hover:bg-gray-200"
//               }`}
//             >
//               Topic
//             </button>

//             {/* MLS */}

//             <button
//               onClick={() =>
//                 changeMode(
//                   "mls"
//                 )
//               }
//               className={`px-5 py-2.5 rounded-xl font-semibold transition-all ${
//                 mode === "mls"
//                   ? "bg-bronze text-white shadow"
//                   : "bg-gray-100 text-gray-700 hover:bg-gray-200"
//               }`}
//             >
//               MLS® Number
//             </button>

//             {/* AI DESIGN */}

//             <button
//               onClick={() =>
//                 changeMode(
//                   "ai-design"
//                 )
//               }
//               className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold transition-all ${
//                 mode ===
//                 "ai-design"
//                   ? "bg-bronze text-white shadow"
//                   : "bg-gray-100 text-gray-700 hover:bg-gray-200"
//               }`}
//             >
//               <Wand2 className="w-4 h-4" />

//               AI Design
//             </button>
//           </div>

//           {/* =================================================
//               TOPIC MODE
//           ================================================= */}

//           {mode === "topic" && (
//             <>
//               <label className="block text-sm font-semibold text-gray-700 mb-3">
//                 Post Topic
//               </label>

//               <textarea
//                 rows={4}
//                 placeholder="Example: Calgary luxury condos market update"
//                 className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:border-bronze focus:ring-2 focus:ring-bronze/20 outline-none transition-all resize-none"
//                 value={topic}
//                 onChange={(e) =>
//                   setTopic(
//                     e.target.value
//                   )
//                 }
//               />
//             </>
//           )}

//           {/* =================================================
//               MLS MODE
//           ================================================= */}

//           {mode === "mls" && (
//             <>
//               <label className="block text-sm font-semibold text-gray-700 mb-3">
//                 MLS® Number
//               </label>

//               <input
//                 type="text"
//                 value={mls}
//                 onChange={(e) =>
//                   setMls(
//                     e.target.value.toUpperCase()
//                   )
//                 }
//                 placeholder="Example: A2234567"
//                 className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:border-bronze focus:ring-2 focus:ring-bronze/20 outline-none transition-all"
//               />

//               <p className="mt-2 text-sm text-gray-500">
//                 Enter an Alberta MLS®
//                 Number to automatically
//                 generate a branded property
//                 post.
//               </p>
//             </>
//           )}

//           {/* =================================================
//               AI DESIGN MODE
//           ================================================= */}

//           {mode ===
//             "ai-design" && (
//             <div className="space-y-6">
//               {/* ============================================
//                   STEP INDICATOR
//               ============================================= */}

//               <div className="flex items-center gap-3">
//                 {[
//                   {
//                     number: 1,
//                     title:
//                       "Reference",
//                   },
//                   {
//                     number: 2,
//                     title:
//                       "AI Prompt",
//                   },
//                   {
//                     number: 3,
//                     title:
//                       "Property",
//                   },
//                 ].map(
//                   (step, index) => {
//                     const active =
//                       designStep >=
//                       step.number;

//                     return (
//                       <React.Fragment
//                         key={
//                           step.number
//                         }
//                       >
//                         <div
//                           className={`flex items-center gap-2 ${
//                             active
//                               ? "text-bronze"
//                               : "text-gray-400"
//                           }`}
//                         >
//                           <div
//                             className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
//                               active
//                                 ? "bg-bronze text-white"
//                                 : "bg-gray-100 text-gray-400"
//                             }`}
//                           >
//                             {active &&
//                             designStep >
//                               step.number ? (
//                               <Check className="w-4 h-4" />
//                             ) : (
//                               step.number
//                             )}
//                           </div>

//                           <span className="text-sm font-semibold hidden sm:block">
//                             {
//                               step.title
//                             }
//                           </span>
//                         </div>

//                         {index <
//                           2 && (
//                           <div className="flex-1 h-px bg-gray-200" />
//                         )}
//                       </React.Fragment>
//                     );
//                   }
//                 )}
//               </div>

//               {/* ============================================
//                   STEP 1 — REFERENCE IMAGE
//               ============================================= */}

//               <div>
//                 <label className="block text-sm font-semibold text-gray-700 mb-3">
//                   Reference Design
//                 </label>

//                 {!referenceImage ? (
//                   <div
//                     onDragEnter={
//                       handleReferenceDragEnter
//                     }
//                     onDragOver={
//                       handleReferenceDragOver
//                     }
//                     onDragLeave={
//                       handleReferenceDragLeave
//                     }
//                     onDrop={
//                       handleReferenceDrop
//                     }
//                     onClick={() =>
//                       referenceInputRef.current?.click()
//                     }
//                     className={`relative cursor-pointer rounded-2xl border-2 border-dashed transition-all p-10 ${
//                       isDraggingReference
//                         ? "border-bronze bg-bronze/10"
//                         : "border-gray-300 bg-gray-50 hover:border-bronze hover:bg-bronze/5"
//                     }`}
//                   >
//                     <input
//                       ref={
//                         referenceInputRef
//                       }
//                       type="file"
//                       accept="image/*"
//                       hidden
//                       onChange={
//                         handleReferenceUpload
//                       }
//                     />

//                     <div className="flex flex-col items-center justify-center text-center">
//                       <div className="w-16 h-16 rounded-2xl bg-bronze/10 flex items-center justify-center mb-4">
//                         {isDraggingReference ? (
//                           <ImagePlus className="w-8 h-8 text-bronze" />
//                         ) : (
//                           <Upload className="w-8 h-8 text-bronze" />
//                         )}
//                       </div>

//                       <h3 className="font-semibold text-gray-800 text-lg">
//                         {isDraggingReference
//                           ? "Drop Image Here"
//                           : "Upload Reference Design"}
//                       </h3>

//                       <p className="text-sm text-gray-500 mt-2">
//                         Drag & drop an image
//                         here or click to
//                         browse
//                       </p>

//                       <p className="text-xs text-gray-400 mt-2">
//                         PNG, JPG, JPEG •
//                         Maximum 10MB
//                       </p>
//                     </div>
//                   </div>
//                 ) : (
//                   <div className="rounded-2xl border border-gray-200 bg-gray-50 overflow-hidden">
//                     <div className="relative">
//                       <img
//                         src={
//                           referenceImage.preview
//                         }
//                         alt="Reference design"
//                         className="w-full max-h-[600px] object-contain bg-gray-100"
//                       />

//                       <button
//                         type="button"
//                         onClick={
//                           clearReferenceImage
//                         }
//                         className="absolute top-4 right-4 w-10 h-10 rounded-full bg-black/70 text-white flex items-center justify-center hover:bg-black transition-colors"
//                       >
//                         <X className="w-5 h-5" />
//                       </button>

//                       <div className="absolute bottom-4 left-4 bg-black/70 text-white px-3 py-2 rounded-lg text-xs font-medium backdrop-blur-sm">
//                         Reference Image
//                       </div>
//                     </div>

//                     <div className="p-4 flex flex-wrap items-center justify-between gap-3">
//                       <div>
//                         <p className="font-semibold text-gray-800">
//                           {
//                             referenceImage
//                               .file
//                               .name
//                           }
//                         </p>

//                         <p className="text-xs text-gray-500 mt-1">
//                           {(
//                             referenceImage
//                               .file
//                               .size /
//                             (1024 *
//                               1024)
//                           ).toFixed(
//                             2
//                           )}{" "}
//                           MB
//                         </p>
//                       </div>

//                       <button
//                         type="button"
//                         onClick={
//                           analyzeDesign
//                         }
//                         disabled={
//                           analyzingDesign ||
//                           generatingDesign
//                         }
//                         className="flex items-center gap-2 px-5 py-3 bg-bronze text-white rounded-xl hover:bg-bronze-dark transition-colors disabled:opacity-50"
//                       >
//                         {analyzingDesign ? (
//                           <>
//                             <Loader2 className="w-4 h-4 animate-spin" />
//                             Analyzing...
//                           </>
//                         ) : (
//                           <>
//                             <Sparkles className="w-4 h-4" />
//                             Analyze Design
//                           </>
//                         )}
//                       </button>
//                     </div>
//                   </div>
//                 )}
//               </div>

//               {/* ============================================
//                   STEP 2 — PROMPT
//               ============================================= */}

//               {designPrompt && (
//                 <div className="rounded-2xl border border-bronze/20 bg-bronze/5 p-5">
//                   <div className="flex items-center justify-between gap-3 mb-3">
//                     <div>
//                       <h3 className="font-semibold text-gray-800 flex items-center gap-2">
//                         <Sparkles className="w-5 h-5 text-bronze" />

//                         AI Design Prompt
//                       </h3>

//                       <p className="text-sm text-gray-500 mt-1">
//                         Review and edit the
//                         generated prompt before
//                         creating the property
//                         design.
//                       </p>
//                     </div>

//                     <button
//                       type="button"
//                       onClick={
//                         analyzeDesign
//                       }
//                       disabled={
//                         analyzingDesign ||
//                         !referenceImage
//                       }
//                       className="flex items-center gap-2 px-3 py-2 rounded-lg border border-gray-200 bg-white text-gray-700 hover:border-bronze hover:text-bronze transition-colors disabled:opacity-50"
//                     >
//                       <RefreshCw className="w-4 h-4" />

//                       Regenerate
//                     </button>
//                   </div>

//                   <textarea
//                     value={
//                       designPrompt
//                     }
//                     onChange={(e) => {
//                       setDesignPrompt(
//                         e.target.value
//                       );

//                       setDesignStep(2);
//                     }}
//                     rows={10}
//                     className="w-full px-4 py-3 rounded-xl border border-gray-300 bg-white focus:border-bronze focus:ring-2 focus:ring-bronze/20 outline-none transition-all resize-y text-sm leading-6"
//                     placeholder="AI design prompt..."
//                   />

//                   <div className="flex items-center justify-between gap-3 mt-4">
//                     <span className="text-xs text-gray-400">
//                       {
//                         designPrompt.length
//                       }{" "}
//                       characters
//                     </span>

//                     <button
//                       type="button"
//                       onClick={() => {
//                         navigator.clipboard
//                           .writeText(
//                             designPrompt
//                           )
//                           .then(() =>
//                             toast.success(
//                               "Design prompt copied!"
//                             )
//                           );
//                       }}
//                       className="flex items-center gap-2 text-sm text-gray-600 hover:text-bronze transition-colors"
//                     >
//                       <Copy className="w-4 h-4" />

//                       Copy Prompt
//                     </button>
//                   </div>
//                 </div>
//               )}

//               {/* ============================================
//                   STEP 3 — MLS
//               ============================================= */}

//               {designPrompt && (
//                 <div className="rounded-2xl border border-gray-200 bg-white p-5">
//                   <div className="flex items-start gap-3 mb-4">
//                     <div className="w-10 h-10 rounded-xl bg-bronze/10 flex items-center justify-center flex-shrink-0">
//                       <ImageIcon className="w-5 h-5 text-bronze" />
//                     </div>

//                     <div>
//                       <h3 className="font-semibold text-gray-800">
//                         Property Information
//                       </h3>

//                       <p className="text-sm text-gray-500 mt-1">
//                         Enter the MLS® number.
//                         The actual property
//                         image and verified
//                         property information
//                         will be used by the AI.
//                       </p>
//                     </div>
//                   </div>

//                   <label className="block text-sm font-semibold text-gray-700 mb-2">
//                     MLS® Number
//                   </label>

//                   <div className="flex flex-col sm:flex-row gap-3">
//                     <input
//                       type="text"
//                       value={mls}
//                       onChange={(e) =>
//                         setMls(
//                           e.target.value.toUpperCase()
//                         )
//                       }
//                       placeholder="Example: A2234567"
//                       className="flex-1 px-4 py-3 rounded-xl border border-gray-300 focus:border-bronze focus:ring-2 focus:ring-bronze/20 outline-none transition-all"
//                     />

//                     <button
//                       type="button"
//                       onClick={
//                         generateAIDesign
//                       }
//                       disabled={
//                         generatingDesign ||
//                         !referenceImage ||
//                         !designPrompt.trim() ||
//                         !mls.trim()
//                       }
//                       className="flex items-center justify-center gap-2 px-6 py-3 bg-bronze text-white rounded-xl hover:bg-bronze-dark transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
//                     >
//                       {generatingDesign ? (
//                         <>
//                           <Loader2 className="w-5 h-5 animate-spin" />

//                           Generating...
//                         </>
//                       ) : (
//                         <>
//                           <Wand2 className="w-5 h-5" />

//                           Generate Design
//                         </>
//                       )}
//                     </button>
//                   </div>
//                 </div>
//               )}

//               {/* ============================================
//                   AI DESIGN INFO
//               ============================================= */}

//               {!referenceImage && (
//                 <div className="flex items-start gap-3 rounded-xl bg-gray-50 border border-gray-200 p-4">
//                   <GripVertical className="w-5 h-5 text-gray-400 mt-0.5" />

//                   <div>
//                     <p className="text-sm font-semibold text-gray-700">
//                       How AI Design works
//                     </p>

//                     <p className="text-sm text-gray-500 mt-1 leading-6">
//                       Upload a design you like.
//                       AI analyzes its visual
//                       style, composition,
//                       typography, overlays and
//                       layout. You can edit the
//                       generated prompt, then enter
//                       an MLS® number to create a
//                       new design using the actual
//                       property.
//                     </p>
//                   </div>
//                 </div>
//               )}
//             </div>
//           )}
//         </div>

//         {/* =================================================
//             RESULT
//         ================================================= */}

//         {result && (
//           <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
//             {/* =================================================
//                 IMAGE SIDE
//             ================================================= */}

//             <div className="bg-white rounded-3xl border border-gray-200 shadow-sm overflow-hidden">
//               {/* HEADER */}

//               <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between">
//                 <div className="flex items-center gap-3">
//                   <div className="w-10 h-10 rounded-2xl bg-bronze/10 flex items-center justify-center">
//                     <ImageIcon className="w-5 h-5 text-bronze" />
//                   </div>

//                   <div>
//                     <h2 className="font-semibold text-charcoal-dark text-lg">
//                       Generated Creative
//                     </h2>

//                     <p className="text-sm text-gray-500 mt-0.5">
//                       AI image + uploaded
//                       carousel images
//                     </p>
//                   </div>
//                 </div>

//                 {/* IMAGE COUNT */}

//                 <div className="px-3 py-1 rounded-full bg-gray-100 text-sm font-semibold text-gray-600">
//                   {images.length}/10
//                 </div>
//               </div>

//               {/* CONTENT */}

//               <div className="p-6">
//                 {/* MAIN IMAGE */}

//                 {images[0] && (
//                   <div className="relative group rounded-3xl overflow-hidden border border-gray-200 bg-gray-100 shadow-sm">
//                     <img
//                       src={
//                         images[0]
//                       }
//                       alt="AI Generated"
//                       loading="lazy"
//                       className="w-full h-auto object-contain"
//                     />

//                     {/* AI BADGE */}

//                     <div className="absolute top-4 left-4 bg-bronze text-white px-4 py-2 rounded-full text-xs font-bold tracking-wide shadow-lg backdrop-blur-sm">
//                       AI GENERATED
//                     </div>

//                     {/* CHANGE IMAGE */}

//                     <button
//                       onClick={
//                         generatePost
//                       }
//                       disabled={
//                         loading ||
//                         mode ===
//                           "ai-design"
//                       }
//                       className="absolute top-4 right-4 flex items-center gap-2 px-4 py-2 rounded-xl bg-black/70 hover:bg-black text-white backdrop-blur-md transition-all disabled:opacity-50"
//                     >
//                       {loading ? (
//                         <Loader2 className="w-4 h-4 animate-spin" />
//                       ) : (
//                         <GrUpdate className="w-4 h-4" />
//                       )}

//                       Change Image
//                     </button>
//                   </div>
//                 )}

//                 {/* AI DESIGN DETAILS */}

//                 {mode ===
//                   "ai-design" &&
//                   result.aspectRatio && (
//                     <div className="mt-4 flex flex-wrap gap-2">
//                       <div className="px-3 py-1.5 rounded-full bg-gray-100 text-xs font-semibold text-gray-600">
//                         Ratio:{" "}
//                         {
//                           result.aspectRatio
//                         }
//                       </div>

//                       {result.model && (
//                         <div className="px-3 py-1.5 rounded-full bg-gray-100 text-xs font-semibold text-gray-600">
//                           AI Design
//                         </div>
//                       )}
//                     </div>
//                   )}

//                 {/* EXTRA IMAGES */}

//                 {images.length >
//                   1 && (
//                   <div className="mt-6">
//                     {/* TITLE */}

//                     <div className="flex items-center justify-between mb-4">
//                       <div>
//                         <h3 className="font-semibold text-charcoal-dark">
//                           Carousel Images
//                         </h3>

//                         <p className="text-sm text-gray-500 mt-1">
//                           Additional uploaded
//                           images
//                         </p>
//                       </div>

//                       <div className="text-xs font-semibold text-gray-400">
//                         {
//                           images.length -
//                           1
//                         }{" "}
//                         Added
//                       </div>
//                     </div>

//                     {/* THUMBNAILS */}

//                     <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide">
//                       {images
//                         .slice(1)
//                         .map(
//                           (
//                             img,
//                             index
//                           ) => (
//                             <div
//                               key={
//                                 `${img}-${index}`
//                               }
//                               className="relative group flex-shrink-0"
//                             >
//                               <div className="relative overflow-hidden rounded-2xl border border-gray-200 bg-gray-100 shadow-sm">
//                                 <img
//                                   src={
//                                     img
//                                   }
//                                   alt={`Carousel ${
//                                     index +
//                                     1
//                                   }`}
//                                   loading="lazy"
//                                   className="w-36 h-36 object-cover transition-transform duration-300 group-hover:scale-105"
//                                 />

//                                 <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

//                                 <button
//                                   onClick={() =>
//                                     removeImage(
//                                       index +
//                                         1
//                                     )
//                                   }
//                                   className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-all bg-black/70 hover:bg-black text-white w-8 h-8 rounded-full flex items-center justify-center backdrop-blur-sm"
//                                 >
//                                   <X className="w-4 h-4" />
//                                 </button>
//                               </div>
//                             </div>
//                           )
//                         )}

//                       {/* ADD MORE */}

//                       {images.length <
//                         10 && (
//                         <label
//                           className={`flex-shrink-0 w-36 h-36 rounded-2xl border-2 border-dashed border-gray-300 hover:border-bronze bg-gray-50 hover:bg-bronze/5 transition-all flex flex-col items-center justify-center cursor-pointer group ${
//                             loading
//                               ? "opacity-50 pointer-events-none"
//                               : ""
//                           }`}
//                         >
//                           {loading ? (
//                             <Loader2 className="w-6 h-6 text-gray-400 animate-spin mb-2" />
//                           ) : (
//                             <Upload className="w-6 h-6 text-gray-400 group-hover:text-bronze transition-colors mb-2" />
//                           )}

//                           <span className="text-sm font-medium text-gray-500 group-hover:text-bronze transition-colors">
//                             Add More
//                           </span>

//                           <input
//                             type="file"
//                             accept="image/*"
//                             multiple
//                             hidden
//                             onChange={
//                               handleImageUpload
//                             }
//                           />
//                         </label>
//                       )}
//                     </div>
//                   </div>
//                 )}

//                 {/* BOTTOM ACTIONS */}

//                 <div className="flex flex-wrap gap-3 mt-8">
//                   {/* UPLOAD BUTTON */}

//                   <label
//                     className={`flex items-center gap-2 px-5 py-3 border border-gray-200 rounded-2xl transition-all cursor-pointer font-medium ${
//                       loading
//                         ? "opacity-50 pointer-events-none"
//                         : "hover:bg-gray-50 hover:border-bronze"
//                     }`}
//                   >
//                     {loading ? (
//                       <Loader2 className="w-4 h-4 animate-spin" />
//                     ) : (
//                       <Upload className="w-4 h-4" />
//                     )}

//                     Upload Images

//                     <input
//                       type="file"
//                       accept="image/*"
//                       multiple
//                       hidden
//                       onChange={
//                         handleImageUpload
//                       }
//                     />
//                   </label>

//                   {/* CLEAR ALL */}

//                   {images.length >
//                     1 && (
//                     <button
//                       onClick={() =>
//                         setImages(
//                           images.slice(
//                             0,
//                             1
//                           )
//                         )
//                       }
//                       className="px-5 py-3 rounded-2xl border border-red-200 text-red-600 hover:bg-red-50 transition-all font-medium"
//                     >
//                       Remove All Uploaded
//                     </button>
//                   )}
//                 </div>
//               </div>
//             </div>

//             {/* =================================================
//                 RIGHT SIDE
//             ================================================= */}

//             <div className="space-y-6">
//               {/* =================================================
//                   CAPTION
//               ================================================= */}

//               <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden flex flex-col">
//                 <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-2">
//                   <FileText className="w-5 h-5 text-bronze" />

//                   <h2 className="font-semibold text-charcoal-dark">
//                     AI Caption
//                   </h2>
//                 </div>

//                 <div className="p-6 flex-1">
//                   <div className="whitespace-pre-wrap text-gray-700 leading-8">
//                     {result.caption}
//                   </div>
//                 </div>

//                 <div className="px-6 py-4 border-t border-gray-100">
//                   <button
//                     onClick={
//                       copyCaption
//                     }
//                     className="flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
//                   >
//                     <Copy className="w-4 h-4" />

//                     Copy Caption
//                   </button>
//                 </div>
//               </div>

//               {/* =================================================
//                   SCHEDULE
//               ================================================= */}

//               <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
//                 <div className="flex items-center gap-2 mb-6">
//                   <CalendarDays className="w-5 h-5 text-bronze" />

//                   <h2 className="font-semibold text-charcoal-dark">
//                     Schedule & Platforms
//                   </h2>
//                 </div>

//                 <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
//                   {/* CALENDAR */}

//                   <div>
//                     <label className="block text-sm font-semibold text-gray-700 mb-3">
//                       Publish Date
//                     </label>

//                     <div className="border border-gray-200 rounded-2xl overflow-hidden bg-white h-full flex items-center justify-center">
//                       <DatePicker
//                         selected={
//                           selectedDate
//                         }
//                         onChange={(
//                           date: Date | null
//                         ) =>
//                           setSelectedDate(
//                             date
//                           )
//                         }
//                         inline
//                         minDate={
//                           new Date()
//                         }
//                         showTimeSelect
//                         timeIntervals={
//                           15
//                         }
//                         dateFormat="MMMM d, yyyy h:mm aa"
//                       />
//                     </div>
//                   </div>

//                   {/* PLATFORMS */}

//                   <div>
//                     <label className="block text-sm font-semibold text-gray-700 mb-3">
//                       Social Platforms
//                     </label>

//                     <div className="border border-gray-200 rounded-2xl p-4 bg-white space-y-3 h-full">
//                       {/* INSTAGRAM */}

//                       <button
//                         onClick={() =>
//                           togglePlatform(
//                             "Instagram"
//                           )
//                         }
//                         className={`w-full flex items-center justify-between px-4 py-4 rounded-xl border transition-all ${
//                           platforms.includes(
//                             "Instagram"
//                           )
//                             ? "border-bronze bg-bronze/10"
//                             : "border-gray-200 hover:border-bronze/40"
//                         }`}
//                       >
//                         <div className="flex items-center gap-3">
//                           <Instagram className="w-5 h-5" />

//                           <span className="font-medium">
//                             Instagram
//                           </span>
//                         </div>

//                         {platforms.includes(
//                           "Instagram"
//                         ) && (
//                           <Check className="w-5 h-5 text-bronze" />
//                         )}
//                       </button>

//                       {/* FACEBOOK */}

//                       <button
//                         onClick={() =>
//                           togglePlatform(
//                             "Facebook"
//                           )
//                         }
//                         className={`w-full flex items-center justify-between px-4 py-4 rounded-xl border transition-all ${
//                           platforms.includes(
//                             "Facebook"
//                           )
//                             ? "border-bronze bg-bronze/10"
//                             : "border-gray-200 hover:border-bronze/40"
//                         }`}
//                       >
//                         <div className="flex items-center gap-3">
//                           <Facebook className="w-5 h-5" />

//                           <span className="font-medium">
//                             Facebook
//                           </span>
//                         </div>

//                         {platforms.includes(
//                           "Facebook"
//                         ) && (
//                           <Check className="w-5 h-5 text-bronze" />
//                         )}
//                       </button>
//                     </div>
//                   </div>
//                 </div>

//                 {/* SCHEDULE BUTTON */}

//                 <button
//                   onClick={
//                     uploadPost
//                   }
//                   disabled={
//                     loading
//                   }
//                   className="w-full mt-8 xl:mt-28 flex items-center justify-center gap-2 px-5 py-3 bg-bronze text-white rounded-xl hover:bg-bronze-dark transition-colors disabled:opacity-50"
//                 >
//                   {loading ? (
//                     <Loader2 className="w-5 h-5 animate-spin" />
//                   ) : (
//                     <Upload className="w-5 h-5" />
//                   )}

//                   {loading
//                     ? "Scheduling..."
//                     : "Schedule & Upload Post"}
//                 </button>
//               </div>
//             </div>
//           </div>
//         )}
//       </div>
//     );
//   };

// export default SocialPostCreator;


































// import React, { useState } from "react";
// import axios from "axios";
// import { Sparkles, Loader2, ImageIcon, FileText, Upload, Check, CalendarDays, Instagram, Facebook, X } from "lucide-react";
// import { GrUpdate } from "react-icons/gr";
// import DatePicker from "react-datepicker";
// import "react-datepicker/dist/react-datepicker.css";
// import { useNavigate } from "react-router-dom";
// import toast from "react-hot-toast";

// const API_URL = "https://realtorparth.ca";

// interface ResultData {
//   topic: string;
//   caption: string;
//   imageURL: string;
//   property?: any;
// }

// const SocialPostCreator: React.FC = () => {
//   const [topic, setTopic] = useState<string>("");
//   const [loading, setLoading] = useState<boolean>(false);
//   const [result, setResult] = useState<ResultData | null>(null);
//   const [selectedDate, setSelectedDate] = useState<Date | null>(new Date());
//   const [platforms, setPlatforms] = useState<string[]>([]);
//   const [scheduledCount, setScheduledCount] = useState<number>(0);
//   const [mode, setMode] = useState<"topic" | "mls">("topic");
//   const [mls, setMls] = useState("");
//   // URLS ONLY
//   const [images, setImages] = useState<string[]>([]);
//   const navigate = useNavigate();
//   // ===============================
//   // PLATFORM TOGGLE
//   // ===============================
//   const togglePlatform =
//     (platform: string) => {
//       setPlatforms((prev) =>
//         prev.includes(platform)
//           ? prev.filter((p) => p !== platform)
//           : [...prev, platform]
//       );
//     };
//   // ===============================
//   // GENERATE POST
//   // ===============================
//   const generatePost = async (): Promise<void> => {
//     // ===============================
//     // VALIDATION
//     // ===============================
//     if (mode === "topic" && !topic.trim()) {
//       toast.error("Please enter a topic");
//       return;
//     }
//     if (mode === "mls" && !mls.trim()) {
//       toast.error("Please enter an MLS® Number");
//       return;
//     }
//     try {
//       setLoading(true);
//       setResult(null);
//       setImages([]);
//       let response;
//       // ===============================
//       // TOPIC GENERATOR
//       // ===============================
//       if (mode === "topic") {
//         response = await axios.post(
//           `${API_URL}/api/socialpost/generate`,
//           {
//             topic: topic.trim()
//           }
//         );
//       }
//       // ===============================
//       // MLS GENERATOR
//       // ===============================
//       else {
//         response = await axios.post(
//           `${API_URL}/api/socialpost/generate-property`,
//           {
//             mls: mls.trim().toUpperCase()
//           }
//         );
//       }
//       const data = response.data;
//       setResult({
//         topic: data.topic,
//         caption: data.caption,
//         imageURL: data.imageURL
//       });
//       setImages([data.imageURL]);
//       toast.success("Post generated successfully!");
//     }
//     catch (err: any) {
//       console.error(err);
//       toast.error(
//         err?.response?.data?.message ||
//         "Failed to generate post"
//       );
//     }
//     finally {
//       setLoading(false);
//     }
//   };

//   // ===============================
//   // COPY CAPTION
//   // ===============================
//   const copyCaption =
//     (): void => {
//       if (!result?.caption)
//         return;
//       navigator.clipboard.writeText(
//         result.caption
//       );
//       alert("Caption copied!");
//     };
//   // ===============================
//   // IMAGE UPLOAD
//   // ===============================
//   const handleImageUpload =
//     async (
//       e: React.ChangeEvent<HTMLInputElement>
//     ) => {
//       try {
//         const files =
//           Array.from(
//             e.target.files || []
//           );
//         if (!files.length)
//           return;
//         // ===============================
//         // VALIDATION
//         // ===============================
//         if (images.length + files.length > 10) {
//           alert("Maximum 10 images allowed");
//           return;
//         }
//         for (const file of files) {
//           // IMAGE TYPE
//           if (!file.type.startsWith("image/")) {
//             alert(`${file.name} is not an image`);
//             return;
//           }
//           // 5MB LIMIT
//           if (
//             file.size >
//             5 * 1024 * 1024
//           ) {
//             alert(`${file.name} exceeds 5MB limit`);
//             return;
//           }
//         }
//         // ===============================
//         // FORM DATA
//         // ===============================
//         const formData = new FormData();
//         files.forEach((file) => {
//           formData.append(
//             "images",
//             file
//           );
//         });
//         setLoading(true);
//         // ===============================
//         // UPLOAD TO SERVER
//         // ===============================
//         const response =
//           await axios.post(
//             `${API_URL}/api/socialpost/upload-social-images`,
//             formData,
//             {
//               headers: {
//                 "Content-Type":
//                   "multipart/form-data",
//               },
//             }
//           );
//         // ===============================
//         // SAVE URLS
//         // ===============================
//         setImages((prev) => [
//           ...prev,
//           ...response.data.urls
//         ]);
//       } catch (err) {
//         console.error(err);
//         alert("Failed to upload images");
//       } finally {
//         setLoading(false);
//       }
//     };
//   // ===============================
//   // REMOVE IMAGE
//   // ===============================
//   const removeImage =
//     (index: number) => {
//       setImages(
//         images.filter(
//           (_, i) => i !== index
//         )
//       );
//     };
//   // ===============================
//   // SCHEDULE POST
//   // ===============================
//   const uploadPost =
//     async (): Promise<void> => {
//       if (!result) {
//         toast.error("Please generate a post first");
//         return;
//       }
//       if (!selectedDate) {
//         toast.error("Please select a publish date & time");
//         return;
//       }
//       if (!platforms.length) {
//         toast.error("Please select at least one social platform");
//         return;
//       }
//       if (!images.length) {
//         toast.error("Please upload at least one image");
//         return;
//       }
//       try {
//         setLoading(true);
//         const response =
//           await axios.post(
//             `${API_URL}/api/socialpost/schedule`,
//             {
//               topic: result.topic,
//               caption: result.caption,
//               // ARRAY OF URLS
//               images,
//               platforms,
//               publishDate: selectedDate,
//             }
//           );
//         if (response.data.success) {
//           setScheduledCount(
//             (prev) => prev + 1
//           );
//           // RESET
//           setResult(null);
//           setTopic("");
//           setMls("");
//           setMode("topic");
//           setPlatforms([]);
//           setImages([]);
//           setSelectedDate(new Date());
//           toast.success("Post scheduled successfully");
//         } else {
//           toast.error("Failed to schedule post");
//         }
//       } catch (err) {
//         console.error(err);
//         toast.error("Something went wrong while scheduling the post");
//       } finally {
//         setLoading(false);
//       }
//     };
//   return (
//     <div className="space-y-6">
//       {/* HEADER */}
//       <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
//         <div>
//           <h1 className="text-3xl font-bold text-charcoal-dark">
//             AI Social Post Creator
//           </h1>
//           <p className="text-gray-500 mt-1">
//             Generate branded real estate social media content instantly
//           </p>
//         </div>
//         <div className="flex items-center gap-3">
//           {/* SCHEDULED POSTS */}
//           <button
//             onClick={() =>
//               navigate("/admin/scheduledpost")
//             }
//             className="relative flex items-center justify-center gap-2 px-5 py-3 border border-gray-300 text-charcoal-dark rounded-lg hover:border-bronze hover:text-bronze transition-colors"
//           >
//             <CalendarDays className="w-5 h-5" />
//             Scheduled Posts
//             {
//               scheduledCount > 0 && (
//                 <div className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-bronze text-white text-xs font-bold flex items-center justify-center shadow-lg">
//                   {scheduledCount}
//                 </div>
//               )
//             }
//           </button>
//           {/* GENERATE */}
//           <button
//             onClick={generatePost}
//             disabled={loading}
//             className="flex items-center justify-center gap-2 px-5 py-3 bg-bronze text-white rounded-lg hover:bg-bronze-dark transition-colors shadow-sm disabled:opacity-50"
//           >
//             {
//               loading ? (
//                 <>
//                   <Loader2 className="w-5 h-5 animate-spin" />
//                   Generating...
//                 </>
//               ) : (
//                 <>
//                   <Sparkles className="w-5 h-5" />
//                   Generate Post
//                 </>
//               )
//             }
//           </button>
//         </div>
//       </div>
//       {/* INPUT */}
//       <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
//         {/* MODE SWITCH */}
//         <div className="flex items-center gap-2 mb-6">
//           <button
//             onClick={() => setMode("topic")}
//             className={`px-5 py-2.5 rounded-xl font-semibold transition-all ${mode === "topic"
//               ? "bg-bronze text-white shadow"
//               : "bg-gray-100 text-gray-700 hover:bg-gray-200"
//               }`}
//           >
//             Topic
//           </button>
//           <button
//             onClick={() => setMode("mls")}
//             className={`px-5 py-2.5 rounded-xl font-semibold transition-all ${mode === "mls"
//               ? "bg-bronze text-white shadow"
//               : "bg-gray-100 text-gray-700 hover:bg-gray-200"
//               }`}
//           >
//             MLS® Number
//           </button>
//         </div>
//         {
//           mode === "topic" ? (
//             <>
//               <label className="block text-sm font-semibold text-gray-700 mb-3">
//                 Post Topic
//               </label>
//               <textarea
//                 rows={4}
//                 placeholder="Example: Calgary luxury condos market update"
//                 className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:border-bronze focus:ring-2 focus:ring-bronze/20 outline-none transition-all resize-none"
//                 value={topic}
//                 onChange={(e) =>
//                   setTopic(e.target.value)
//                 }
//               />
//             </>
//           ) : (
//             <>
//               <label className="block text-sm font-semibold text-gray-700 mb-3">
//                 MLS® Number
//               </label>
//               <input
//                 type="text"
//                 value={mls}
//                 onChange={(e) =>
//                   setMls(
//                     e.target.value.toUpperCase()
//                   )
//                 }
//                 placeholder="Example: A2234567"
//                 className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:border-bronze focus:ring-2 focus:ring-bronze/20 outline-none transition-all"
//               />
//               <p className="mt-2 text-sm text-gray-500">
//                 Enter an Alberta MLS® Number to automatically generate a branded property post.
//               </p>
//             </>
//           )
//         }
//       </div>
//       {/* RESULT */}
//       {
//         result && (
//           <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
//             {/* IMAGE SIDE */}
//             <div className="bg-white rounded-3xl border border-gray-200 shadow-sm overflow-hidden">
//               {/* HEADER */}
//               <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between">
//                 <div className="flex items-center gap-3">
//                   <div className="w-10 h-10 rounded-2xl bg-bronze/10 flex items-center justify-center">
//                     <ImageIcon className="w-5 h-5 text-bronze" />
//                   </div>
//                   <div>
//                     <h2 className="font-semibold text-charcoal-dark text-lg">
//                       Generated Creative
//                     </h2>
//                     <p className="text-sm text-gray-500 mt-0.5">
//                       AI image + uploaded carousel images
//                     </p>
//                   </div>
//                 </div>
//                 {/* IMAGE COUNT */}
//                 <div className="px-3 py-1 rounded-full bg-gray-100 text-sm font-semibold text-gray-600">
//                   {images.length}/10
//                 </div>
//               </div>
//               {/* CONTENT */}
//               <div className="p-6">
//                 {/* MAIN IMAGE */}
//                 {
//                   images[0] && (
//                     <div className="relative group rounded-3xl overflow-hidden border border-gray-200 bg-gray-100 shadow-sm">
//                       <img
//                         src={images[0]}
//                         alt="AI Generated"
//                         loading="lazy"
//                         className="w-full h-auto object-contain"
//                       />
//                       {/* AI BADGE */}
//                       <div className="absolute top-4 left-4 bg-bronze text-white px-4 py-2 rounded-full text-xs font-bold tracking-wide shadow-lg backdrop-blur-sm">
//                         AI GENERATED
//                       </div>
//                       {/* CHANGE IMAGE BUTTON */}
//                       <button
//                         onClick={generatePost}
//                         disabled={loading}
//                         className="absolute top-4 right-4 flex items-center gap-2 px-4 py-2 rounded-xl bg-black/70 hover:bg-black text-white backdrop-blur-md transition-all disabled:opacity-50"
//                       >
//                         {
//                           loading ? (
//                             <Loader2 className="w-4 h-4 animate-spin" />
//                           ) : (
//                             <GrUpdate className="w-4 h-4" />
//                           )
//                         }
//                         Change Image
//                       </button>
//                     </div>
//                   )
//                 }

//                 {/* EXTRA IMAGES */}
//                 {
//                   images.length > 1 && (
//                     <div className="mt-6">
//                       {/* TITLE */}
//                       <div className="flex items-center justify-between mb-4">
//                         <div>
//                           <h3 className="font-semibold text-charcoal-dark">
//                             Carousel Images
//                           </h3>
//                           <p className="text-sm text-gray-500 mt-1">
//                             Additional uploaded images
//                           </p>
//                         </div>
//                         <div className="text-xs font-semibold text-gray-400">
//                           {images.length - 1} Added
//                         </div>
//                       </div>
//                       {/* THUMBNAILS */}
//                       <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide">
//                         {
//                           images
//                             .slice(1)
//                             .map(
//                               (
//                                 img,
//                                 index
//                               ) => (

//                                 <div
//                                   key={img}
//                                   className="relative group flex-shrink-0"
//                                 >
//                                   <div className="relative overflow-hidden rounded-2xl border border-gray-200 bg-gray-100 shadow-sm">
//                                     <img
//                                       src={img}
//                                       alt={`Carousel ${index + 1}`}
//                                       loading="lazy"
//                                       className="w-36 h-36 object-cover transition-transform duration-300 group-hover:scale-105"
//                                     />
//                                     {/* OVERLAY */}
//                                     <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
//                                     {/* REMOVE BUTTON */}
//                                     <button
//                                       onClick={() =>
//                                         removeImage(index + 1)
//                                       }
//                                       className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-all bg-black/70 hover:bg-black text-white w-8 h-8 rounded-full flex items-center justify-center backdrop-blur-sm"
//                                     >
//                                       <X className="w-4 h-4" />
//                                     </button>
//                                   </div>
//                                 </div>
//                               )
//                             )
//                         }

//                         {/* ADD MORE CARD */}
//                         {
//                           images.length < 10 && (
//                             <label className={`flex-shrink-0 w-36 h-36 rounded-2xl border-2 border-dashed border-gray-300 hover:border-bronze bg-gray-50 hover:bg-bronze/5 transition-all flex flex-col items-center justify-center cursor-pointer group ${loading
//                               ? "opacity-50 pointer-events-none"
//                               : ""
//                               }`}>
//                               {
//                                 loading ? (
//                                   <Loader2 className="w-6 h-6 text-gray-400 animate-spin mb-2" />
//                                 ) : (
//                                   <Upload className="w-6 h-6 text-gray-400 group-hover:text-bronze transition-colors mb-2" />
//                                 )
//                               }
//                               <span className="text-sm font-medium text-gray-500 group-hover:text-bronze transition-colors">
//                                 Add More
//                               </span>
//                               <input
//                                 type="file"
//                                 accept="image/*"
//                                 multiple
//                                 hidden
//                                 onChange={
//                                   handleImageUpload
//                                 }
//                               />
//                             </label>
//                           )
//                         }
//                       </div>
//                     </div>
//                   )
//                 }

//                 {/* BOTTOM ACTIONS */}
//                 <div className="flex flex-wrap gap-3 mt-8">
//                   {/* UPLOAD BUTTON */}
//                   <label
//                     className={`flex items-center gap-2 px-5 py-3 border border-gray-200 rounded-2xl transition-all cursor-pointer font-medium ${loading
//                       ? "opacity-50 pointer-events-none"
//                       : "hover:bg-gray-50 hover:border-bronze"
//                       }`}
//                   >
//                     {
//                       loading ? (
//                         <Loader2 className="w-4 h-4 animate-spin" />
//                       ) : (
//                         <Upload className="w-4 h-4" />
//                       )
//                     }
//                     Upload Images
//                     <input
//                       type="file"
//                       accept="image/*"
//                       multiple
//                       hidden
//                       onChange={
//                         handleImageUpload
//                       }
//                     />
//                   </label>
//                   {/* CLEAR ALL */}
//                   {
//                     images.length > 1 && (

//                       <button
//                         onClick={() =>
//                           setImages(
//                             images.slice(0, 1)
//                           )
//                         }
//                         className="px-5 py-3 rounded-2xl border border-red-200 text-red-600 hover:bg-red-50 transition-all font-medium"
//                       >
//                         Remove All Uploaded
//                       </button>
//                     )
//                   }
//                 </div>
//               </div>
//             </div>

//             {/* RIGHT SIDE */}
//             <div className="space-y-6">
//               {/* CAPTION */}
//               <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden flex flex-col">
//                 <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-2">
//                   <FileText className="w-5 h-5 text-bronze" />
//                   <h2 className="font-semibold text-charcoal-dark">
//                     AI Caption
//                   </h2>
//                 </div>
//                 <div className="p-6 flex-1">
//                   <div className="whitespace-pre-wrap text-gray-700 leading-8">
//                     {result.caption}
//                   </div>
//                 </div>
//                 <div className="px-6 py-4 border-t border-gray-100">
//                   <button
//                     onClick={copyCaption}
//                     className="px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
//                   >
//                     Copy Caption
//                   </button>
//                 </div>
//               </div>

//               {/* SCHEDULE */}
//               <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
//                 <div className="flex items-center gap-2 mb-6">
//                   <CalendarDays className="w-5 h-5 text-bronze" />
//                   <h2 className="font-semibold text-charcoal-dark">
//                     Schedule & Platforms
//                   </h2>
//                 </div>
//                 {/* CONTENT */}
//                 <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
//                   {/* CALENDAR */}
//                   <div>
//                     <label className="block text-sm font-semibold text-gray-700 mb-3">
//                       Publish Date
//                     </label>
//                     <div className="border border-gray-200 rounded-2xl overflow-hidden bg-white h-full flex items-center justify-center">
//                       <DatePicker
//                         selected={
//                           selectedDate
//                         }
//                         onChange={(
//                           date: any
//                         ) =>
//                           setSelectedDate(date)
//                         }
//                         inline
//                         minDate={
//                           new Date()
//                         }
//                       />
//                     </div>
//                   </div>

//                   {/* PLATFORMS */}
//                   <div>
//                     <label className="block text-sm font-semibold text-gray-700 mb-3">
//                       Social Platforms
//                     </label>
//                     <div className="border border-gray-200 rounded-2xl p-4 bg-white space-y-3 h-full">
//                       {/* INSTAGRAM */}
//                       <button
//                         onClick={() =>
//                           togglePlatform(
//                             "Instagram"
//                           )
//                         }
//                         className={`w-full flex items-center justify-between px-4 py-4 rounded-xl border transition-all ${platforms.includes(
//                           "Instagram"
//                         )
//                           ? "border-bronze bg-bronze/10"
//                           : "border-gray-200 hover:border-bronze/40"
//                           }`}
//                       >
//                         <div className="flex items-center gap-3">
//                           <Instagram className="w-5 h-5" />
//                           <span className="font-medium">
//                             Instagram
//                           </span>
//                         </div>
//                         {
//                           platforms.includes(
//                             "Instagram"
//                           ) && (
//                             <Check className="w-5 h-5 text-bronze" />
//                           )
//                         }
//                       </button>
//                       {/* FACEBOOK */}
//                       <button
//                         onClick={() =>
//                           togglePlatform(
//                             "Facebook"
//                           )
//                         }
//                         className={`w-full flex items-center justify-between px-4 py-4 rounded-xl border transition-all ${platforms.includes(
//                           "Facebook"
//                         )
//                           ? "border-bronze bg-bronze/10"
//                           : "border-gray-200 hover:border-bronze/40"
//                           }`}
//                       >
//                         <div className="flex items-center gap-3">
//                           <Facebook className="w-5 h-5" />
//                           <span className="font-medium">
//                             Facebook
//                           </span>
//                         </div>
//                         {
//                           platforms.includes(
//                             "Facebook"
//                           ) && (
//                             <Check className="w-5 h-5 text-bronze" />
//                           )
//                         }
//                       </button>
//                       {/* LINKEDIN */}
//                     </div>
//                   </div>
//                 </div>

//                 {/* BUTTON */}
//                 <button
//                   onClick={uploadPost}
//                   disabled={loading}
//                   className="w-full mt-8 xl:mt-28 flex items-center justify-center gap-2 px-5 py-3 bg-bronze text-white rounded-xl hover:bg-bronze-dark transition-colors disabled:opacity-50"
//                 >
//                   {
//                     loading ? (
//                       <Loader2 className="w-5 h-5 animate-spin" />
//                     ) : (
//                       <Upload className="w-5 h-5" />
//                     )
//                   }
//                   {
//                     loading
//                       ? "Scheduling..."
//                       : "Schedule & Upload Post"
//                   }
//                 </button>
//               </div>
//             </div>
//           </div>
//         )
//       }
//     </div>
//   );
// };

// export default SocialPostCreator;
