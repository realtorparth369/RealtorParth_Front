import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import {
  // ArrowLeft,
  ArrowRight,
  Camera,
  Check,
  CheckCircle2,
  FileCheck2,
  FileText,
  CreditCard,
  Loader2,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Upload,
  User,
  X,
  AlertCircle,
  RefreshCw,
} from "lucide-react";

import {
  useNavigate,
  useParams,
} from "react-router-dom";


// ============================================================
// API
// ============================================================

const API_BASE = "https://realtorparth.ca/api/transactions/parties";


// ============================================================
// TYPES
// ============================================================

type DocumentType =
  | "license"
  | "passport";


type DocumentImages = {
  license: string;
  passport: string;
};


type IdentityData = {
  license?: Record<string, any>;
  passport?: Record<string, any>;
};


type DocumentVerification = {
  uploaded: boolean;
  verified: boolean;
  confidence: number;
  verifiedAt: string | null;
};


type SelfieComparison = {
  documentNumberMatch: boolean;
  nameMatch: boolean;
  dateOfBirthMatch: boolean;
  expiryDateMatch: boolean;
  documentTypeMatch: boolean;
  issuingCountryMatch: boolean;
  nationalityMatch: boolean;
  faceMatch: boolean;
};


type SelfieExtractedDocumentData = {
  documentType: string;

  fullName: string;
  firstName: string;
  lastName: string;

  documentNumber: string;

  dateOfBirth: string;
  issueDate: string;
  expiryDate: string;

  nationality: string;

  issuingCountry: string;
  issuingProvince: string;

  address: string;

  sex: string;
  placeOfBirth: string;

  class: string;
  restrictions: string;

  raw?: Record<string, any>;
};


type SelfieVerification = {
  // Actual captured selfie returned by the backend and persisted in DB.
  selfieImage: string;
  uploaded: boolean;
  verified: boolean;

  documentType:
  | DocumentType
  | null;

  faceDetected: boolean;
  documentDetected: boolean;
  documentHeld: boolean;
  documentTypeMatches: boolean;
  documentDataMatches: boolean;
  faceVisuallyConsistent: boolean;
  imageQualityGood: boolean;

  confidence: number;

  extractedDocumentData:
  SelfieExtractedDocumentData;

  comparison:
  SelfieComparison;

  verifiedAt:
  string | null;
};


type IdentityVerification = {
  status:
  | "pending"
  | "document_verified"
  | "selfie_pending"
  | "verified"
  | "failed";

  documents: {
    license: DocumentVerification;
    passport: DocumentVerification;
  };

  selfie?: SelfieVerification;

  failureReason?: string;

  verifiedAt?: string | null;
};


type Party = {
  _id: string;

  name: string;
  email: string;
  phone?: string;
  role?: string;

  licenseImage?: string;
  passportImage?: string;

  identityData?: IdentityData;

  identityVerification?:
  IdentityVerification;
};


// ============================================================
// DEFAULT VALUES
// ============================================================

const emptyDocumentVerification =
  (): DocumentVerification => ({
    uploaded: false,
    verified: false,
    confidence: 0,
    verifiedAt: null,
  });


const emptySelfieVerification =
  (): SelfieVerification => ({
    selfieImage: "",
    uploaded: false,
    verified: false,

    documentType: null,

    faceDetected: false,
    documentDetected: false,
    documentHeld: false,
    documentTypeMatches: false,
    documentDataMatches: false,
    faceVisuallyConsistent: false,
    imageQualityGood: false,

    confidence: 0,

    extractedDocumentData: {
      documentType: "",

      fullName: "",
      firstName: "",
      lastName: "",

      documentNumber: "",

      dateOfBirth: "",
      issueDate: "",
      expiryDate: "",

      nationality: "",

      issuingCountry: "",
      issuingProvince: "",

      address: "",

      sex: "",
      placeOfBirth: "",

      class: "",
      restrictions: "",

      raw: {},
    },

    comparison: {
      documentNumberMatch: false,
      nameMatch: false,
      dateOfBirthMatch: false,
      expiryDateMatch: false,
      documentTypeMatch: false,
      issuingCountryMatch: false,
      nationalityMatch: false,
      faceMatch: false,
    },

    verifiedAt: null,
  });


const emptyIdentityVerification =
  (): IdentityVerification => ({
    status: "pending",

    documents: {
      license:
        emptyDocumentVerification(),

      passport:
        emptyDocumentVerification(),
    },

    selfie:
      emptySelfieVerification(),

    failureReason: "",

    verifiedAt: null,
  });


// ============================================================
// COMPONENT
// ============================================================

const Partiesdata: React.FC = () => {
  const { id } =
    useParams<{
      id: string;
    }>();

  const navigate =
    useNavigate();


  // ==========================================================
  // PARTY
  // ==========================================================

  const [party, setParty] =
    useState<Party | null>(null);


  const [loading, setLoading] =
    useState(true);


  const [pageError, setPageError] =
    useState("");


  // ==========================================================
  // DOCUMENT IMAGES
  // ==========================================================

  const [images, setImages] =
    useState<DocumentImages>({
      license: "",
      passport: "",
    });


  // ==========================================================
  // IDENTITY DATA
  // ==========================================================

  const [identityData, setIdentityData] =
    useState<IdentityData>({});


  // ==========================================================
  // IDENTITY VERIFICATION
  // ==========================================================

  const [
    identityVerification,
    setIdentityVerification,
  ] = useState<IdentityVerification>(
    emptyIdentityVerification()
  );


  // ==========================================================
  // DOCUMENT UPLOAD
  // ==========================================================

  const [
    selectedFiles,
    setSelectedFiles,
  ] = useState<{
    license: File | null;
    passport: File | null;
  }>({
    license: null,
    passport: null,
  });


  const licenseInputRef =
    useRef<HTMLInputElement | null>(
      null
    );


  const passportInputRef =
    useRef<HTMLInputElement | null>(
      null
    );


  const [
    documentLoading,
    setDocumentLoading,
  ] = useState(false);


  const [
    documentError,
    setDocumentError,
  ] = useState("");


  const [
    documentMessage,
    setDocumentMessage,
  ] = useState("");

  // ==========================================================
  // REPLACEMENT / RE-VERIFICATION STATE
  // ==========================================================

  // A newly selected document image is not verified until the
  // user runs document verification again.
  const [
    pendingDocumentChanges,
    setPendingDocumentChanges,
  ] = useState(false);

  // A new selfie must be verified again before FINTRAC.
  const [
    selfieChangedAfterVerification,
    setSelfieChangedAfterVerification,
  ] = useState(false);


  // ==========================================================
  // DOCUMENT PREVIEW
  // ==========================================================

  const [
    documentPreview,
    setDocumentPreview,
  ] = useState<{
    type: DocumentType | null;
    image: string;
  }>({
    type: null,
    image: "",
  });


  // ==========================================================
  // SELFIE
  // ==========================================================

  const [
    selfieDocument,
    setSelfieDocument,
  ] = useState<
    DocumentType | null
  >(null);


  const [
    selfiePreview,
    setSelfiePreview,
  ] = useState("");


  const [
    selfieBlob,
    setSelfieBlob,
  ] = useState<Blob | null>(null);


  const [
    selfieLoading,
    setSelfieLoading,
  ] = useState(false);


  const [
    selfieError,
    setSelfieError,
  ] = useState("");


  const [
    selfieMessage,
    setSelfieMessage,
  ] = useState("");


  // ==========================================================
  // CAMERA
  // ==========================================================

  const videoRef =
    useRef<HTMLVideoElement | null>(
      null
    );


  const canvasRef =
    useRef<HTMLCanvasElement | null>(
      null
    );


  const [
    cameraOpen,
    setCameraOpen,
  ] = useState(false);


  const [
    cameraFacing,
    setCameraFacing,
  ] = useState<
    "user" | "environment"
  >("user");


  const [
    cameraStream,
    setCameraStream,
  ] = useState<MediaStream | null>(
    null
  );


  const [
    cameraError,
    setCameraError,
  ] = useState("");


  const [
    cameraStarting,
    setCameraStarting,
  ] = useState(false);


  const [cameraPurpose, setCameraPurpose] = useState<"document" | "selfie">("document");
  const [cameraDocumentType, setCameraDocumentType] = useState<DocumentType | null>(null);
  const [flashEnabled, setFlashEnabled] = useState(false);
  const [documentSourceChoice, setDocumentSourceChoice] = useState<DocumentType | null>(null);

  const [cameraDocumentPreview, setCameraDocumentPreview] = useState<{
    type: DocumentType;
    image: string;
    blob: Blob;
  } | null>(null);


  // ==========================================================
  // GENERAL TOAST
  // ==========================================================

  const [
    toast,
    setToast,
  ] = useState<{
    type: "success" | "error" | "";
    message: string;
  }>({
    type: "",
    message: "",
  });


  // ==========================================================
  // SHOW TOAST
  // ==========================================================

  const showToast = useCallback(
    (
      type:
        | "success"
        | "error",
      message: string
    ) => {
      setToast({
        type,
        message,
      });

      window.setTimeout(() => {
        setToast({
          type: "",
          message: "",
        });
      }, 4000);
    },
    []
  );


  // ==========================================================
  // LOAD PARTY
  // ==========================================================

  const loadParty =
    useCallback(
      async () => {
        if (!id) {
          setPageError(
            "Invalid party link."
          );

          setLoading(false);

          return;
        }


        try {
          setLoading(true);
          setPageError("");


          const response =
            await fetch(
              `${API_BASE}/party/${id}`
            );


          const data =
            await response.json();


          if (
            !response.ok ||
            !data?.success ||
            !data?.party
          ) {
            throw new Error(
              data?.message ||
              "Unable to load party."
            );
          }


          const loadedParty:
            Party =
            data.party;


          setParty(
            loadedParty
          );


          setImages({
            license:
              loadedParty.licenseImage ||
              "",

            passport:
              loadedParty.passportImage ||
              "",
          });


          setIdentityData(
            loadedParty.identityData ||
            {}
          );


          const loadedVerification =
            loadedParty.identityVerification;


          const normalizedVerification:
            IdentityVerification = {
            status:
              loadedVerification
                ?.status ||
              "pending",

            documents: {
              license:
                loadedVerification
                  ?.documents
                  ?.license ||
                emptyDocumentVerification(),

              passport:
                loadedVerification
                  ?.documents
                  ?.passport ||
                emptyDocumentVerification(),
            },

            selfie: {
              ...emptySelfieVerification(),
              ...(loadedVerification?.selfie || {}),
              selfieImage:
                loadedVerification?.selfie?.selfieImage || "",
            },

            failureReason:
              loadedVerification
                ?.failureReason ||
              "",

            verifiedAt:
              loadedVerification
                ?.verifiedAt ||
              null,
          };


          setIdentityVerification(
            normalizedVerification
          );

          // Server state is authoritative after a reload.
          setPendingDocumentChanges(false);
          setSelfieChangedAfterVerification(false);


          // ====================================================
          // RESTORE SELECTED SELFIE DOCUMENT
          // ====================================================

          const existingSelfie =
            normalizedVerification
              .selfie;


          if (
            existingSelfie?.documentType
          ) {
            setSelfieDocument(
              existingSelfie.documentType
            );
          } else {
            setSelfieDocument(
              null
            );
          }


          // ====================================================
          // RESTORE SAVED VERIFIED SELFIE
          // ====================================================

          setSelfiePreview(
            normalizedVerification.selfie?.selfieImage || ""
          );

        } catch (error: any) {
          console.error(
            "LOAD PARTY ERROR:",
            error
          );

          setPageError(
            error?.message ||
            "Unable to load party."
          );

        } finally {
          setLoading(false);
        }
      },
      [id]
    );


  useEffect(() => {
    loadParty();
  }, [loadParty]);


  // ==========================================================
  // VERIFIED DOCUMENTS
  // ==========================================================

  const verifiedDocuments =
    useMemo<
      DocumentType[]
    >(() => {
      const result:
        DocumentType[] = [];


      if (
        identityVerification
          ?.documents
          ?.license
          ?.verified
      ) {
        result.push(
          "license"
        );
      }


      if (
        identityVerification
          ?.documents
          ?.passport
          ?.verified
      ) {
        result.push(
          "passport"
        );
      }


      return result;
    }, [
      identityVerification,
    ]);


  // ==========================================================
  // DOCUMENT LABEL
  // ==========================================================

  const getDocumentLabel =
    (
      type:
        | DocumentType
        | null
    ) => {
      if (
        type === "license"
      ) {
        return "Driving Licence";
      }

      if (
        type === "passport"
      ) {
        return "Passport";
      }

      return "Identity Document";
    };


  // ==========================================================
  // DOCUMENT ICON
  // ==========================================================

  const getDocumentIcon =
    (
      type: DocumentType
    ) => {
      if (
        type === "license"
      ) {
        return (
          <CreditCard
            className="h-6 w-6"
          />
        );
      }

      return (
        <FileText
          className="h-6 w-6"
        />
      );
    };


  // ==========================================================
  // AUTO SELECT SELFIE DOCUMENT
  //
  // If exactly one verified document exists, automatically
  // select it.
  //
  // If both exist, user must choose.
  // ==========================================================

  useEffect(() => {
    if (
      verifiedDocuments.length ===
      1
    ) {
      const onlyDocument =
        verifiedDocuments[0];

      setSelfieDocument(
        onlyDocument
      );

      return;
    }


    if (
      verifiedDocuments.length ===
      0
    ) {
      setSelfieDocument(
        null
      );

      return;
    }


    // Both documents verified.
    // Keep current selection if it is still valid.

    if (
      selfieDocument &&
      verifiedDocuments.includes(
        selfieDocument
      )
    ) {
      return;
    }


    // Do not automatically select when both are verified.
    setSelfieDocument(
      null
    );

  }, [
    verifiedDocuments,
    selfieDocument,
  ]);


  // ==========================================================
  // DOCUMENT FILE → BASE64
  // ==========================================================

  const fileToBase64 =
    (
      file: File
    ): Promise<string> => {
      return new Promise(
        (
          resolve,
          reject
        ) => {
          const reader =
            new FileReader();


          reader.onload =
            () => {
              resolve(
                String(
                  reader.result ||
                  ""
                )
              );
            };


          reader.onerror =
            () => {
              reject(
                new Error(
                  "Unable to read image."
                )
              );
            };


          reader.readAsDataURL(
            file
          );
        }
      );
    };


  // ==========================================================
  // COMPRESS IMAGE
  //
  // Browser-side compression before sending to server.
  // ==========================================================

  const compressImage =
    (
      file: File,
      maxWidth = 1400,
      quality = 0.78
    ): Promise<string> => {
      return new Promise(
        (
          resolve,
          reject
        ) => {
          const reader =
            new FileReader();


          reader.onload =
            () => {
              const img =
                new Image();


              img.onload =
                () => {
                  let width =
                    img.width;

                  let height =
                    img.height;


                  if (
                    width >
                    maxWidth
                  ) {
                    const ratio =
                      maxWidth /
                      width;

                    width =
                      maxWidth;

                    height =
                      Math.round(
                        height *
                        ratio
                      );
                  }


                  const canvas =
                    document.createElement(
                      "canvas"
                    );


                  canvas.width =
                    width;

                  canvas.height =
                    height;


                  const context =
                    canvas.getContext(
                      "2d"
                    );


                  if (!context) {
                    reject(
                      new Error(
                        "Unable to process image."
                      )
                    );

                    return;
                  }


                  context.drawImage(
                    img,
                    0,
                    0,
                    width,
                    height
                  );


                  resolve(
                    canvas.toDataURL(
                      "image/jpeg",
                      quality
                    )
                  );
                };


              img.onerror =
                () => {
                  reject(
                    new Error(
                      "Invalid image."
                    )
                  );
                };


              img.src =
                String(
                  reader.result
                );
            };


          reader.onerror =
            () => {
              reject(
                new Error(
                  "Unable to read image."
                )
              );
            };


          reader.readAsDataURL(
            file
          );
        }
      );
    };


  // ==========================================================
  // HANDLE DOCUMENT FILE
  // ==========================================================

  const handleDocumentFile =
    async (
      type: DocumentType,
      file: File | undefined
    ) => {
      if (!file) {
        return;
      }


      setDocumentError("");
      setDocumentMessage("");


      if (
        !file.type.startsWith(
          "image/"
        )
      ) {
        setDocumentError(
          `Please select an image for the ${getDocumentLabel(
            type
          )}.`
        );

        return;
      }


      try {
        const compressed =
          await compressImage(
            file,
            1400,
            0.78
          );


        setSelectedFiles(
          (previous) => ({
            ...previous,
            [type]: file,
          })
        );

        // This image is a replacement and therefore must be
        // verified again before it can be used for FINTRAC.
        setPendingDocumentChanges(true);

        // A selfie verified against the previous document(s)
        // is no longer valid after a document replacement.
        setSelfiePreview("");
        setSelfieBlob(null);
        setSelfieChangedAfterVerification(true);

        setIdentityVerification(
          (previous) => ({
            ...previous,
            status: "selfie_pending",
            documents: {
              ...previous.documents,
              [type]: {
                ...previous.documents[type],
                uploaded: true,
                verified: false,
                confidence: 0,
                verifiedAt: null,
              },
            },
            selfie: emptySelfieVerification(),
            failureReason: "",
            verifiedAt: null,
          })
        );


        setImages(
          (previous) => ({
            ...previous,
            [type]: compressed,
          })
        );

      } catch (error: any) {
        console.error(
          "DOCUMENT IMAGE ERROR:",
          error
        );

        setDocumentError(
          error?.message ||
          "Unable to process image."
        );
      }
    };


  // ==========================================================
  // UPLOAD DOCUMENT
  // ==========================================================

  const uploadAndVerifyDocuments =
    async () => {
      if (!id) {
        return;
      }


      const hasLicense =
        Boolean(
          images.license
        );


      const hasPassport =
        Boolean(
          images.passport
        );


      if (
        !hasLicense &&
        !hasPassport
      ) {
        setDocumentError(
          "Please upload at least one identity document."
        );

        return;
      }


      try {
        setDocumentLoading(
          true
        );

        setDocumentError("");
        setDocumentMessage("");

        setSelfieError("");
        setSelfieMessage("");


        const response =
          await fetch(
            `${API_BASE}/upload-documents`,
            {
              method: "POST",

              headers: {
                "Content-Type":
                  "application/json",
              },

              body: JSON.stringify({
                partyId: id,

                licenseImage:
                  images.license ||
                  "",

                passportImage:
                  images.passport ||
                  "",
              }),
            }
          );


        const data =
          await response.json();


        // ====================================================
        // DOCUMENTS REJECTED
        // ====================================================

        if (
          !response.ok ||
          !data?.success
        ) {
          const resultDocuments =
            data?.documents;


          if (
            resultDocuments
          ) {
            const messages:
              string[] = [];


            if (
              resultDocuments
                ?.license
                ?.uploaded &&
              !resultDocuments
                ?.license
                ?.valid
            ) {
              messages.push(
                resultDocuments
                  ?.license
                  ?.message ||
                "Driving Licence verification failed."
              );
            }


            if (
              resultDocuments
                ?.passport
                ?.uploaded &&
              !resultDocuments
                ?.passport
                ?.valid
            ) {
              messages.push(
                resultDocuments
                  ?.passport
                  ?.message ||
                "Passport verification failed."
              );
            }


            if (
              messages.length
            ) {
              setDocumentError(
                messages.join(
                  " "
                )
              );

            } else {
              setDocumentError(
                data?.message ||
                "Document verification failed."
              );
            }

          } else {
            setDocumentError(
              data?.message ||
              "Document verification failed."
            );
          }


          // Refresh server state in case one of two uploaded
          // documents was actually accepted.

          await loadParty();

          return;
        }


        // ====================================================
        // UPDATE LOCAL STATE
        // ====================================================

        if (
          data.identityData
        ) {
          setIdentityData(
            data.identityData
          );
        }


        if (
          data.identityVerification
        ) {
          setIdentityVerification(
            (previous) => ({
              ...previous,

              ...data.identityVerification,

              documents: {
                ...previous.documents,

                ...(
                  data.identityVerification
                    .documents ||
                  {}
                ),
              },

              selfie:
                data.identityVerification
                  .selfie ||
                previous.selfie ||
                emptySelfieVerification(),
            })
          );
        }


        // ====================================================
        // DOCUMENT RESULT MESSAGES
        // ====================================================

        const results =
          data?.documents;


        const successMessages:
          string[] = [];


        if (
          results?.license?.valid
        ) {
          successMessages.push(
            "Driving Licence verified."
          );
        }


        if (
          results?.passport?.valid
        ) {
          successMessages.push(
            "Passport verified."
          );
        }


        setDocumentMessage(
          successMessages.length
            ? successMessages.join(
              " "
            )
            : data?.message ||
            "Document verification completed."
        );


        setPendingDocumentChanges(false);
        setSelfieChangedAfterVerification(false);

        showToast(
          "success",
          "Document verification completed."
        );


        // ====================================================
        // IMPORTANT
        //
        // Document verification is NOT the final verification.
        //
        // User must now take ONE selfie.
        // ====================================================

        await loadParty();

      } catch (error: any) {
        console.error(
          "UPLOAD DOCUMENTS ERROR:",
          error
        );

        setDocumentError(
          error?.message ||
          "Unable to verify documents."
        );

      } finally {
        setDocumentLoading(
          false
        );
      }
    };


  // ==========================================================
  // DOCUMENT SOURCE CHOICE
  // ==========================================================

  const openDocumentSourceChoice = (type: DocumentType) => {
    setDocumentError("");
    setDocumentMessage("");
    setDocumentSourceChoice(type);
  };

  const chooseDocumentUpload = (type: DocumentType) => {
    setDocumentSourceChoice(null);
    if (type === "license") licenseInputRef.current?.click();
    else passportInputRef.current?.click();
  };

  const chooseDocumentCamera = async (type: DocumentType) => {
    setDocumentSourceChoice(null);
    setCameraPurpose("document");
    setCameraDocumentType(type);
    setFlashEnabled(false);
    await startCamera("environment");
  };

  const toggleFlash = async () => {
    if (!cameraStream) return;
    const track = cameraStream.getVideoTracks()[0];
    if (!track) return;
    const capabilities = track.getCapabilities?.();
    if (!capabilities || !("torch" in capabilities)) {
      showToast("error", "Flash is not supported on this camera.");
      return;
    }
    try {
      const next = !flashEnabled;
      await track.applyConstraints({
        advanced: [{ torch: next } as MediaTrackConstraintSet],
      });
      setFlashEnabled(next);
    } catch (error) {
      console.error("FLASH ERROR:", error);
      showToast("error", "Flash is not supported on this camera.");
    }
  };

  const captureDocument = async () => {
    if (!cameraDocumentType || !videoRef.current) return;
    const video = videoRef.current;
    if (!video.videoWidth || !video.videoHeight) {
      setCameraError("Camera is not ready yet.");
      return;
    }
    const canvas = canvasRef.current || document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const context = canvas.getContext("2d");
    if (!context) {
      setCameraError("Unable to capture image.");
      return;
    }
    context.drawImage(video, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.92));
    if (!blob) {
      setCameraError("Failed to capture image.");
      return;
    }
    const dataUrl = await blobToBase64(blob);

    // Keep the original document-camera behavior: after capture,
    // show a review screen with Retake / Save before replacing the image.
    setCameraDocumentPreview({
      type: cameraDocumentType,
      image: dataUrl,
      blob,
    });

    setDocumentError("");
    setDocumentMessage("");
    setCameraError("");
    stopCamera();
  };

  // ==========================================================
  // SAVE / RETAKE DOCUMENT CAMERA PREVIEW
  // ==========================================================

  const retakeDocumentCamera = async () => {
    const type = cameraDocumentPreview?.type || cameraDocumentType;
    setCameraDocumentPreview(null);
    if (type) {
      setCameraPurpose("document");
      setCameraDocumentType(type);
      await startCamera("environment");
    }
  };

  const saveDocumentCameraPreview = () => {
    if (!cameraDocumentPreview) return;

    const { type, image } = cameraDocumentPreview;

    setImages((previous) => ({
      ...previous,
      [type]: image,
    }));

    setSelectedFiles((previous) => ({
      ...previous,
      [type]: null,
    }));

    setPendingDocumentChanges(true);
    setSelfiePreview("");
    setSelfieBlob(null);
    setSelfieChangedAfterVerification(true);

    setIdentityVerification((previous) => ({
      ...previous,
      status: "selfie_pending",
      documents: {
        ...previous.documents,
        [type]: {
          ...previous.documents[type],
          uploaded: true,
          verified: false,
          confidence: 0,
          verifiedAt: null,
        },
      },
      selfie: emptySelfieVerification(),
      failureReason: "",
      verifiedAt: null,
    }));

    setCameraDocumentPreview(null);
    setDocumentError("");
    setDocumentMessage("");
  };

  // ==========================================================
  // START CAMERA
  // ==========================================================

  const startCamera =
    async (
      facing:
        | "user"
        | "environment" = "user"
    ) => {
      try {
        setCameraError("");
        setCameraStarting(
          true
        );


        // Stop existing camera first.

        if (
          cameraStream
        ) {
          cameraStream
            .getTracks()
            .forEach(
              (
                track
              ) => track.stop()
            );

          setCameraStream(
            null
          );
        }


        if (
          !navigator.mediaDevices ||
          !navigator.mediaDevices.getUserMedia
        ) {
          throw new Error(
            "Camera is not supported by this browser."
          );
        }


        const stream =
          await navigator.mediaDevices.getUserMedia(
            {
              video: {
                facingMode:
                  facing,

                width: {
                  ideal: 1920,
                },

                height: {
                  ideal: 1080,
                },
              },

              audio: false,
            }
          );


        setCameraStream(
          stream
        );


        setCameraFacing(
          facing
        );


        setCameraOpen(
          true
        );


        // Wait for video element to be rendered.

        window.setTimeout(
          () => {
            if (
              videoRef.current
            ) {
              videoRef.current.srcObject =
                stream;


              videoRef.current
                .play()
                .catch(
                  (
                    error
                  ) => {
                    console.error(
                      "VIDEO PLAY ERROR:",
                      error
                    );
                  }
                );
            }
          },
          100
        );

      } catch (error: any) {
        console.error(
          "START CAMERA ERROR:",
          error
        );


        setCameraError(
          error?.message ||
          "Unable to access camera. Please allow camera permission."
        );


        setCameraOpen(
          true
        );

      } finally {
        setCameraStarting(
          false
        );
      }
    };


  // ==========================================================
  // STOP CAMERA
  // ==========================================================

  const stopCamera =
    useCallback(() => {
      if (
        cameraStream
      ) {
        cameraStream
          .getTracks()
          .forEach(
            (
              track
            ) => track.stop()
          );
      }


      if (
        videoRef.current
      ) {
        videoRef.current.srcObject =
          null;
      }


      setCameraStream(
        null
      );


      setCameraOpen(
        false
      );


      setCameraError(
        ""
      );
    }, [
      cameraStream,
    ]);


  // ==========================================================
  // STOP CAMERA ON UNMOUNT
  // ==========================================================

  useEffect(() => {
    return () => {
      if (
        cameraStream
      ) {
        cameraStream
          .getTracks()
          .forEach(
            (
              track
            ) => track.stop()
          );
      }
    };
  }, [
    cameraStream,
  ]);


  // ==========================================================
  // SWITCH CAMERA
  // ==========================================================

  const switchCamera =
    async () => {
      const newFacing =
        cameraFacing ===
          "user"
          ? "environment"
          : "user";


      await startCamera(
        newFacing
      );
    };


  // ==========================================================
  // CAPTURE SELFIE
  // ==========================================================

  const captureSelfie =
    async () => {
      if (
        !videoRef.current
      ) {
        setCameraError(
          "Camera is not ready."
        );

        return;
      }


      const video =
        videoRef.current;


      if (
        video.readyState <
        2
      ) {
        setCameraError(
          "Camera is still starting. Please wait."
        );

        return;
      }


      const width =
        video.videoWidth;


      const height =
        video.videoHeight;


      if (
        !width ||
        !height
      ) {
        setCameraError(
          "Unable to capture camera image."
        );

        return;
      }


      const canvas =
        canvasRef.current ||
        document.createElement(
          "canvas"
        );


      canvas.width =
        width;

      canvas.height =
        height;


      const context =
        canvas.getContext(
          "2d"
        );


      if (!context) {
        setCameraError(
          "Unable to capture image."
        );

        return;
      }


      // ======================================================
      // FRONT CAMERA MIRROR
      //
      // The preview is mirrored.
      // We also mirror the captured selfie so it feels natural
      // to the user.
      // ======================================================

      if (
        cameraFacing ===
        "user"
      ) {
        context.save();

        context.translate(
          width,
          0
        );

        context.scale(
          -1,
          1
        );

        context.drawImage(
          video,
          0,
          0,
          width,
          height
        );

        context.restore();

      } else {
        context.drawImage(
          video,
          0,
          0,
          width,
          height
        );
      }


      const imageData =
        canvas.toDataURL(
          "image/jpeg",
          0.85
        );


      // ======================================================
      // PREVIEW
      // ======================================================

      setSelfiePreview(
        imageData
      );

      // Capturing a new selfie invalidates any previous successful
      // selfie verification until this exact image passes AI.
      setSelfieChangedAfterVerification(true);
      setIdentityVerification((previous) => ({
        ...previous,
        status: "selfie_pending",
        selfie: {
          ...(previous.selfie || emptySelfieVerification()),
          selfieImage: "",
          uploaded: true,
          verified: false,
          verifiedAt: null,
        },
        failureReason: "",
        verifiedAt: null,
      }));


      // ======================================================
      // CONVERT TO BLOB
      // ======================================================

      canvas.toBlob(
        (
          blob
        ) => {
          if (
            blob
          ) {
            setSelfieBlob(
              blob
            );
          }
        },
        "image/jpeg",
        0.85
      );


      stopCamera();


      setSelfieError(
        ""
      );

      setSelfieMessage(
        ""
      );
    };


  // ==========================================================
  // RETAKE SELFIE
  // ==========================================================

  const retakeSelfie =
    () => {
      // Retaking immediately invalidates the old verified selfie.
      setSelfieChangedAfterVerification(true);
      setIdentityVerification((previous) => ({
        ...previous,
        status: "selfie_pending",
        selfie: {
          ...(previous.selfie || emptySelfieVerification()),
          selfieImage: "",
          uploaded: false,
          verified: false,
          verifiedAt: null,
        },
        failureReason: "",
        verifiedAt: null,
      }));

      setSelfiePreview(
        ""
      );

      setSelfieBlob(
        null
      );

      setSelfieError(
        ""
      );

      setSelfieMessage(
        ""
      );


      const documentForSelfie =
        selfieDocument ||
        identityVerification?.selfie?.documentType ||
        (verifiedDocuments.length === 1 ? verifiedDocuments[0] : null);

      if (documentForSelfie) {
        setSelfieDocument(documentForSelfie);
        setCameraPurpose("selfie");
        setCameraDocumentType(null);
        void startCamera("user");
      }
    };


  // ==========================================================
  // SELECT SELFIE DOCUMENT
  // ==========================================================

  const selectSelfieDocument =
    (
      type: DocumentType
    ) => {
      const verified =
        identityVerification
          ?.documents
          ?.[type]
          ?.verified;


      if (!verified) {
        return;
      }


      // If changing the document, remove any previous selfie
      // preview because that selfie may have been holding the
      // other document.

      if (
        selfieDocument !==
        type
      ) {
        setSelfiePreview(
          ""
        );

        setSelfieBlob(
          null
        );

        setSelfieChangedAfterVerification(true);

        setIdentityVerification((previous) => ({
          ...previous,
          status: "selfie_pending",
          selfie: {
            ...(previous.selfie || emptySelfieVerification()),
            selfieImage: "",
            uploaded: false,
            verified: false,
            documentType: type,
            verifiedAt: null,
          },
          failureReason: "",
          verifiedAt: null,
        }));

        setSelfieError(
          ""
        );

        setSelfieMessage(
          ""
        );
      }


      setSelfieDocument(
        type
      );
    };


  // ==========================================================
  // OPEN SELFIE CAMERA
  // ==========================================================

  const openSelfieCamera =
    async () => {
      if (
        !selfieDocument
      ) {
        setSelfieError(
          "Please select the verified document you will hold."
        );

        return;
      }


      if (
        !verifiedDocuments.includes(
          selfieDocument
        )
      ) {
        setSelfieError(
          "The selected document is not verified."
        );

        return;
      }


      setSelfieError(
        ""
      );

      setSelfieMessage(
        ""
      );

      setCameraPurpose("selfie");
      setCameraDocumentType(null);

      await startCamera(
        "user"
      );
    };


  // ==========================================================
  // SELFIE BLOB → BASE64
  // ==========================================================

  const blobToBase64 =
    (
      blob: Blob
    ): Promise<string> => {
      return new Promise(
        (
          resolve,
          reject
        ) => {
          const reader =
            new FileReader();


          reader.onload =
            () => {
              resolve(
                String(
                  reader.result ||
                  ""
                )
              );
            };


          reader.onerror =
            () => {
              reject(
                new Error(
                  "Unable to read selfie."
                )
              );
            };


          reader.readAsDataURL(
            blob
          );
        }
      );
    };


  // ==========================================================
  // VERIFY SELFIE
  // ==========================================================

  const verifySelfie =
    async () => {
      if (!id) {
        return;
      }


      if (
        !selfieDocument
      ) {
        setSelfieError(
          "Please select the verified document you are holding."
        );

        return;
      }


      if (
        !verifiedDocuments.includes(
          selfieDocument
        )
      ) {
        setSelfieError(
          "The selected document is not verified."
        );

        return;
      }


      if (
        !selfieBlob
      ) {
        setSelfieError(
          "Please take a selfie first."
        );

        return;
      }


      try {
        setSelfieLoading(
          true
        );

        setSelfieError("");
        setSelfieMessage("");


        const selfieBase64 =
          await blobToBase64(
            selfieBlob
          );


        // ====================================================
        // BACKEND
        // ====================================================

        const response =
          await fetch(
            `${API_BASE}/validate-selfie`,
            {
              method: "POST",

              headers: {
                "Content-Type":
                  "application/json",
              },

              body: JSON.stringify({
                partyId: id,

                documentType:
                  selfieDocument,

                selfie:
                  selfieBase64,
              }),
            }
          );


        const data =
          await response.json();


        // ====================================================
        // FAILED
        // ====================================================

        if (
          !response.ok ||
          !data?.success ||
          data?.verified !== true
        ) {
          const failureMessage =
            data?.message ||
            data?.identityVerification
              ?.failureReason ||
            "Selfie verification failed. Please try again.";


          setSelfieError(
            failureMessage
          );


          // ==================================================
          // UPDATE VERIFICATION OBJECT IF RETURNED
          // ==================================================

          if (
            data?.identityVerification
          ) {
            setIdentityVerification(
              (previous) => ({
                ...previous,

                ...data.identityVerification,

                documents: {
                  ...previous.documents,

                  ...(
                    data.identityVerification
                      .documents ||
                    {}
                  ),
                },

                selfie: {
                  ...(previous.selfie || emptySelfieVerification()),
                  ...(data.identityVerification.selfie || {}),
                  // Keep the newly captured image visible after a failed check.
                  selfieImage:
                    previous.selfie?.selfieImage || "",
                },
              })
            );
          }


          showToast(
            "error",
            failureMessage
          );


          return;
        }


        // ====================================================
        // SUCCESS
        // ====================================================

        if (
          data?.identityVerification
        ) {
          setIdentityVerification(
            (previous) => ({
              ...previous,

              ...data.identityVerification,

              status:
                "verified",

              documents: {
                ...previous.documents,

                ...(
                  data.identityVerification
                    .documents ||
                  {}
                ),
              },

              selfie: {
                ...(previous.selfie || emptySelfieVerification()),
                ...(data.identityVerification.selfie || {}),
                selfieImage:
                  data.identityVerification.selfie?.selfieImage ||
                  previous.selfie?.selfieImage ||
                  "",
              },
            })
          );
        }


        setSelfieChangedAfterVerification(false);

        setSelfieMessage(
          "Identity verification completed successfully."
        );


        setSelfieError(
          ""
        );


        showToast(
          "success",
          "Identity verification completed successfully."
        );


        // ====================================================
        // Refresh from backend
        // ====================================================

        await loadParty();

      } catch (error: any) {
        console.error(
          "VERIFY SELFIE ERROR:",
          error
        );


        setSelfieError(
          error?.message ||
          "Unable to verify selfie."
        );

      } finally {
        setSelfieLoading(
          false
        );
      }
    };


  // ==========================================================
  // IS SELFIE VERIFIED
  // ==========================================================

  const isSelfieVerified =
    identityVerification
      ?.selfie
      ?.verified === true;

  // A previously verified selfie is not active after Change / Retake
  // or after a new selfie has been captured.
  const selfieVerificationActive =
    isSelfieVerified &&
    !selfieChangedAfterVerification;


  // ==========================================================
  // CAN TAKE SELFIE
  // ==========================================================

  const canTakeSelfie =
    verifiedDocuments.length >
    0 &&
    Boolean(
      selfieDocument
    ) &&
    verifiedDocuments.includes(
      selfieDocument as DocumentType
    );


  // ==========================================================
  // DOCUMENTS VERIFIED
  // ==========================================================

  const documentsVerified =
    verifiedDocuments.length >
    0;


  // ==========================================================
  // NEXT ENABLED
  //
  // ONLY after one selfie has passed.
  // ==========================================================

  const canGoNext =
    documentsVerified &&
    selfieVerificationActive &&
    !pendingDocumentChanges;


  // ==========================================================
  // HANDLE NEXT
  // ==========================================================

  const handleNext =
    () => {
      if (
        !canGoNext
      ) {
        setSelfieError(
          "Please complete selfie verification before continuing."
        );

        return;
      }


      // ======================================================
      // FINTRAC
      // ======================================================

      navigate(
        `/party/fintrac/${id}`
      );
    };


  // ==========================================================
  // REMOVE DOCUMENT
  //
  // This removes the selected document image from the UI AND
  // requests permanent deletion from the database.
  //
  // IMPORTANT:
  // The backend must expose:
  // DELETE /delete-document/:partyId/:documentType
  //
  // The current parties router you supplied does not yet contain
  // that endpoint. The request below is ready for that endpoint.
  // ==========================================================

  const removeDocument =
    async (
      type: DocumentType
    ) => {
      if (!id) {
        return;
      }

      const label =
        getDocumentLabel(type);

      const confirmed =
        window.confirm(
          `Remove this ${label}? This will permanently remove the saved document and its verification data.`
        );

      if (!confirmed) {
        return;
      }

      try {
        setDocumentLoading(true);
        setDocumentError("");
        setDocumentMessage("");

        const response =
          await fetch(
            `${API_BASE}/delete-document/${id}/${type}`,
            {
              method: "DELETE",
            }
          );

        const data =
          await response.json().catch(() => ({}));

        if (!response.ok || !data?.success) {
          throw new Error(
            data?.message ||
            `Unable to remove ${label}.`
          );
        }

        // Clear local image immediately after the database confirms
        // deletion.
        setSelectedFiles(
          (previous) => ({
            ...previous,
            [type]: null,
          })
        );

        setImages(
          (previous) => ({
            ...previous,
            [type]: "",
          })
        );

        // If this was the document used for the selfie, the old
        // selfie can no longer remain valid.
        if (
          selfieDocument === type
        ) {
          setSelfieDocument(null);
          setSelfiePreview("");
          setSelfieBlob(null);
        }

        // Remove any local verification state for this document.
        setIdentityVerification(
          (previous) => ({
            ...previous,

            status: "pending",

            documents: {
              ...previous.documents,

              [type]:
                emptyDocumentVerification(),
            },

            selfie:
              emptySelfieVerification(),

            failureReason: "",
            verifiedAt: null,
          })
        );

        setIdentityData(
          (previous) => {
            const next = { ...previous };
            delete next[type];
            return next;
          }
        );

        setPendingDocumentChanges(false);
        setSelfieChangedAfterVerification(false);

        showToast(
          "success",
          `${label} removed successfully.`
        );

        // Refresh from database so the UI is always synchronized
        // with the server.
        await loadParty();

      } catch (error: any) {
        console.error(
          "REMOVE DOCUMENT ERROR:",
          error
        );

        setDocumentError(
          error?.message ||
          `Unable to remove ${label}.`
        );

        showToast(
          "error",
          error?.message ||
          `Unable to remove ${label}.`
        );

      } finally {
        setDocumentLoading(false);
      }
    };

  // ==========================================================
  // REMOVE LOCAL / NEW DOCUMENT IMAGE
  //
  // If the image has not been saved to the server yet, simply
  // remove it locally without making a database request.
  // ==========================================================

  const clearSelectedDocument =
    (
      type: DocumentType
    ) => {
      setSelectedFiles(
        (previous) => ({
          ...previous,
          [type]: null,
        })
      );

      setImages(
        (previous) => ({
          ...previous,
          [type]: "",
        })
      );

      setDocumentError("");
      setDocumentMessage("");

      setPendingDocumentChanges(
        (currentPending) => {
          if (!currentPending) {
            return false;
          }

          const otherType: DocumentType =
            type === "license"
              ? "passport"
              : "license";

          return Boolean(
            selectedFiles[otherType] ||
            (images[otherType] &&
              !identityVerification?.documents?.[otherType]?.verified)
          );
        }
      );
    };


  // ==========================================================
  // DOCUMENT CARD
  // ==========================================================

  const DocumentCard =
    ({
      type,
    }: {
      type: DocumentType;
    }) => {
      const image =
        images[type];


      const verification =
        identityVerification
          ?.documents
        ?.[type] ||
        emptyDocumentVerification();


      const verified =
        verification.verified;


      const uploaded =
        Boolean(image);


      return (
        <div
          className={`
            relative overflow-hidden rounded-2xl border
            transition-all duration-200
            ${verified
              ? "border-emerald-300 bg-emerald-50/50"
              : uploaded
                ? "border-slate-300 bg-white"
                : "border-slate-200 bg-white"
            }
          `}
        >

          {/* ================================================
              TOP
          ================================================ */}

          <div
            className="flex items-start justify-between gap-4 border-b border-slate-100 p-5"
          >

            <div
              className="flex items-center gap-3"
            >

              <div
                className={`
                  flex h-11 w-11 items-center justify-center
                  rounded-xl
                  ${verified
                    ? "bg-emerald-100 text-emerald-600"
                    : "bg-slate-100 text-slate-600"
                  }
                `}
              >
                {getDocumentIcon(
                  type
                )}
              </div>


              <div>

                <h3
                  className="font-semibold text-slate-900"
                >
                  {getDocumentLabel(
                    type
                  )}
                </h3>

                <p
                  className="mt-1 text-xs text-slate-500"
                >
                  Upload a clear image
                </p>

              </div>

            </div>


            {verified && (
              <div
                className="flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1.5 text-xs font-semibold text-emerald-700"
              >
                <CheckCircle2
                  className="h-4 w-4"
                />

                Verified
              </div>
            )}

          </div>


          {/* ================================================
              IMAGE
          ================================================ */}

          <div
            className="p-5"
          >

            {image ? (
              <div
                className="relative overflow-hidden rounded-xl border border-slate-200 bg-slate-100"
              >

                <img
                  src={image}
                  alt={getDocumentLabel(
                    type
                  )}
                  className="max-h-[260px] w-full object-contain"
                />


                <div
                  className="absolute right-3 top-3 flex gap-2"
                >

                  <button
                    type="button"
                    onClick={() =>
                      setDocumentPreview(
                        {
                          type,
                          image,
                        }
                      )
                    }
                    className="rounded-lg bg-black/60 px-3 py-2 text-xs font-medium text-white backdrop-blur transition hover:bg-black/75"
                  >
                    Preview
                  </button>


                  <button
                    type="button"
                    disabled={documentLoading}
                    onClick={() =>
                      verified
                        ? void removeDocument(type)
                        : clearSelectedDocument(type)
                    }
                    className="flex h-9 items-center justify-center gap-1.5 rounded-lg bg-red-500/90 px-3 text-xs font-semibold text-white transition hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-50"
                    title={
                      verified
                        ? "Remove saved document"
                        : "Remove selected image"
                    }
                  >
                    <X
                      className="h-4 w-4"
                    />
                    Remove
                  </button>

                </div>

              </div>

            ) : (
              <button
                type="button"
                onClick={() => openDocumentSourceChoice(type)}
                className="flex min-h-[220px] w-full flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-200 bg-slate-50 px-6 text-center transition hover:border-slate-400 hover:bg-slate-100"
              >

                <div
                  className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-slate-500 shadow-sm"
                >
                  <Upload
                    className="h-6 w-6"
                  />
                </div>


                <p
                  className="font-semibold text-slate-800"
                >
                  Upload{" "}
                  {getDocumentLabel(
                    type
                  )}
                </p>


                <p
                  className="mt-2 max-w-xs text-sm leading-6 text-slate-500"
                >
                  Choose a clear photo of your
                  document. AI will verify the
                  document before you continue.
                </p>

              </button>
            )}


            {/* ================================================
                INPUT
            ================================================ */}

            <input
              ref={
                type ===
                  "license"
                  ? licenseInputRef
                  : passportInputRef
              }
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(event) => {
                const file =
                  event.target.files?.[0];

                void handleDocumentFile(
                  type,
                  file
                );

                event.target.value =
                  "";
              }}
            />


            {/* ================================================
                ACTION
            ================================================ */}

            {image && (
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => openDocumentSourceChoice(type)}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                >
                  <RefreshCw
                    className="h-4 w-4"
                  />

                  {verified
                    ? "Change Image"
                    : "Replace Image"}
                </button>

                {!verified && (
                  <button
                    type="button"
                    onClick={() => clearSelectedDocument(type)}
                    className="flex w-full items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700 transition hover:border-red-300 hover:bg-red-100"
                  >
                    <X
                      className="h-4 w-4"
                    />

                    Remove Image
                  </button>
                )}
              </div>
            )}


            {/* ================================================
                REPLACEMENT INFO
            ================================================ */}

            {pendingDocumentChanges &&
              uploaded &&
              selectedFiles[type] && (
                <div
                  className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4"
                >
                  <div className="flex items-start gap-3">
                    <RefreshCw
                      className="mt-0.5 h-5 w-5 shrink-0 text-amber-600"
                    />

                    <div>
                      <p className="text-sm font-semibold text-amber-800">
                        New image selected
                      </p>

                      <p className="mt-1 text-xs leading-5 text-amber-700">
                        This replacement image must be verified again before you can continue.
                      </p>
                    </div>
                  </div>
                </div>
              )}


            {/* ================================================
                VERIFICATION INFO
            ================================================ */}

            {uploaded &&
              verified && (
                <div
                  className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-4"
                >

                  <div
                    className="flex items-center justify-between"
                  >

                    <div
                      className="flex items-center gap-2"
                    >

                      <ShieldCheck
                        className="h-5 w-5 text-emerald-600"
                      />

                      <span
                        className="text-sm font-semibold text-emerald-800"
                      >
                        AI document verification passed
                      </span>

                    </div>


                    <span
                      className="text-xs font-semibold text-emerald-700"
                    >
                      {Math.round(
                        verification.confidence
                      )}
                      %
                    </span>

                  </div>

                </div>
              )}

          </div>

        </div>
      );
    };


  // ==========================================================
  // SELFIE CHECK ITEM
  // ==========================================================

  const SelfieCheck =
    ({
      label,
      passed,
    }: {
      label: string;
      passed: boolean;
    }) => {
      return (
        <div
          className="flex items-center gap-3"
        >

          <div
            className={`
              flex h-7 w-7 shrink-0 items-center justify-center
              rounded-full
              ${passed
                ? "bg-emerald-100 text-emerald-600"
                : "bg-slate-100 text-slate-400"
              }
            `}
          >
            {passed ? (
              <Check
                className="h-4 w-4"
              />
            ) : (
              <span
                className="h-2 w-2 rounded-full bg-slate-300"
              />
            )}
          </div>


          <span
            className={`
              text-sm
              ${passed
                ? "font-medium text-slate-800"
                : "text-slate-500"
              }
            `}
          >
            {label}
          </span>

        </div>
      );
    };


  // ==========================================================
  // LOADING
  // ==========================================================

  if (loading) {
    return (
      <div
        className="flex min-h-screen items-center justify-center bg-slate-50"
      >

        <div
          className="flex flex-col items-center gap-4"
        >

          <div
            className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white shadow-sm"
          >

            <Loader2
              className="h-7 w-7 animate-spin text-slate-600"
            />

          </div>


          <p
            className="text-sm font-medium text-slate-500"
          >
            Loading verification...
          </p>

        </div>

      </div>
    );
  }


  // ==========================================================
  // PAGE ERROR
  // ==========================================================

  if (
    pageError ||
    !party
  ) {
    return (
      <div
        className="flex min-h-screen items-center justify-center bg-slate-50 px-6"
      >

        <div
          className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm"
        >

          <div
            className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-red-500"
          >

            <AlertCircle
              className="h-7 w-7"
            />

          </div>


          <h1
            className="mt-5 text-xl font-bold text-slate-900"
          >
            Unable to load verification
          </h1>


          <p
            className="mt-2 text-sm leading-6 text-slate-500"
          >
            {pageError ||
              "This verification link is invalid."}
          </p>


          <button
            type="button"
            onClick={() =>
              void loadParty()
            }
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
          >

            <RefreshCw
              className="h-4 w-4"
            />

            Try Again

          </button>

        </div>

      </div>
    );
  }


  // ==========================================================
  // PAGE
  // ==========================================================

  return (
    <div
      className="min-h-screen bg-slate-50 text-slate-900"
    >

      {/* ======================================================
          HEADER
      ====================================================== */}

      <header
        className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur"
      >

        <div
          className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8"
        >

          <div
            className="flex items-center gap-3"
          >

            <div
              className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white"
            >
              <ShieldCheck
                className="h-5 w-5"
              />
            </div>


            <div>

              <p
                className="text-base font-bold text-slate-900"
              >
                RealtorParth
              </p>

              <p
                className="text-xs text-slate-500"
              >
                Identity Verification
              </p>

            </div>

          </div>


          <div
            className="hidden items-center gap-2 text-sm text-slate-500 sm:flex"
          >

            <span>
              Hello,
            </span>

            <span
              className="font-semibold text-slate-800"
            >
              {party.name}
            </span>

          </div>

        </div>

      </header>


      {/* ======================================================
          MAIN
      ====================================================== */}

      <main
        className="mx-auto max-w-7xl px-4 py-8 pb-32 sm:px-6 lg:px-8"
      >

        {/* ====================================================
            INTRO
        ==================================================== */}

        <section
          className="mb-8"
        >

          <div
            className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between"
          >

            <div>

              <div
                className="mb-3 inline-flex items-center gap-2 rounded-full bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white"
              >

                <Sparkles
                  className="h-3.5 w-3.5"
                />

                Secure Verification

              </div>


              <h1
                className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl"
              >
                Verify your identity
              </h1>


              <p
                className="mt-3 max-w-2xl text-sm leading-7 text-slate-500 sm:text-base"
              >
                Upload your identity document first.
                Once it has been verified, you will
                take one selfie while holding one of
                your verified documents.
              </p>

            </div>


            <div
              className="rounded-2xl border border-slate-200 bg-white px-5 py-4 shadow-sm"
            >

              <div
                className="flex items-center gap-3"
              >

                <div
                  className={`
                    flex h-10 w-10 items-center justify-center rounded-xl
                    ${selfieVerificationActive
                      ? "bg-emerald-100 text-emerald-600"
                      : "bg-slate-100 text-slate-500"
                    }
                  `}
                >

                  {selfieVerificationActive ? (
                    <CheckCircle2
                      className="h-5 w-5"
                    />
                  ) : (
                    <User
                      className="h-5 w-5"
                    />
                  )}

                </div>


                <div>

                  <p
                    className="text-xs font-medium uppercase tracking-wide text-slate-400"
                  >
                    Verification status
                  </p>

                  <p
                    className="mt-1 text-sm font-bold text-slate-800"
                  >
                    {selfieVerificationActive
                      ? "Identity verified"
                      : documentsVerified
                        ? "Selfie required"
                        : "Documents required"}
                  </p>

                </div>

              </div>

            </div>

          </div>

        </section>


        {/* ====================================================
            PROGRESS
        ==================================================== */}

        <section
          className="mb-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
        >

          <div
            className="flex items-center justify-between gap-4"
          >

            <div
              className="flex flex-1 items-center"
            >

              {/* DOCUMENT STEP */}

              <div
                className="flex items-center gap-3"
              >

                <div
                  className={`
                    flex h-9 w-9 items-center justify-center rounded-full
                    ${documentsVerified
                      ? "bg-emerald-500 text-white"
                      : "bg-slate-900 text-white"
                    }
                  `}
                >

                  {documentsVerified ? (
                    <Check
                      className="h-4 w-4"
                    />
                  ) : (
                    <span
                      className="text-sm font-bold"
                    >
                      1
                    </span>
                  )}

                </div>


                <div
                  className="hidden sm:block"
                >

                  <p
                    className="text-sm font-semibold text-slate-800"
                  >
                    Documents
                  </p>

                  <p
                    className="text-xs text-slate-400"
                  >
                    Upload & verify
                  </p>

                </div>

              </div>


              <div
                className={`
                  mx-4 h-px flex-1
                  ${documentsVerified
                    ? "bg-emerald-300"
                    : "bg-slate-200"
                  }
                `}
              />


              {/* SELFIE STEP */}

              <div
                className="flex items-center gap-3"
              >

                <div
                  className={`
                    flex h-9 w-9 items-center justify-center rounded-full
                    ${selfieVerificationActive
                      ? "bg-emerald-500 text-white"
                      : documentsVerified
                        ? "bg-slate-900 text-white"
                        : "bg-slate-100 text-slate-400"
                    }
                  `}
                >

                  {selfieVerificationActive ? (
                    <Check
                      className="h-4 w-4"
                    />
                  ) : (
                    <span
                      className="text-sm font-bold"
                    >
                      2
                    </span>
                  )}

                </div>


                <div
                  className="hidden sm:block"
                >

                  <p
                    className="text-sm font-semibold text-slate-800"
                  >
                    Selfie
                  </p>

                  <p
                    className="text-xs text-slate-400"
                  >
                    One selfie
                  </p>

                </div>

              </div>


              <div
                className={`
                  mx-4 h-px flex-1
                  ${selfieVerificationActive
                    ? "bg-emerald-300"
                    : "bg-slate-200"
                  }
                `}
              />


              {/* FINTRAC STEP */}

              <div
                className="flex items-center gap-3"
              >

                <div
                  className={`
                    flex h-9 w-9 items-center justify-center rounded-full
                    ${selfieVerificationActive
                      ? "bg-slate-900 text-white"
                      : "bg-slate-100 text-slate-400"
                    }
                  `}
                >

                  <span
                    className="text-sm font-bold"
                  >
                    3
                  </span>

                </div>


                <div
                  className="hidden sm:block"
                >

                  <p
                    className="text-sm font-semibold text-slate-800"
                  >
                    FINTRAC
                  </p>

                  <p
                    className="text-xs text-slate-400"
                  >
                    Next step
                  </p>

                </div>

              </div>

            </div>

          </div>

        </section>


        {/* ====================================================
            DOCUMENT SECTION
        ==================================================== */}

        <section
          className="mb-8"
        >

          <div
            className="mb-5"
          >

            <div
              className="flex items-center gap-3"
            >

              <div
                className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white"
              >

                <FileCheck2
                  className="h-5 w-5"
                />

              </div>


              <div>

                <h2
                  className="text-xl font-bold text-slate-900"
                >
                  Step 1 — Upload your document
                </h2>

                <p
                  className="mt-1 text-sm text-slate-500"
                >
                  Upload one or both supported identity documents.
                </p>

              </div>

            </div>

          </div>


          {/* DOCUMENT CARDS */}

          <div
            className="grid gap-6 lg:grid-cols-2"
          >

            <DocumentCard
              type="license"
            />

            <DocumentCard
              type="passport"
            />

          </div>


          {/* DOCUMENT ERROR */}

          {documentError && (
            <div
              className="mt-5 flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
            >

              <AlertCircle
                className="mt-0.5 h-5 w-5 shrink-0"
              />

              <p
                className="leading-6"
              >
                {documentError}
              </p>

            </div>
          )}


          {/* DOCUMENT SUCCESS */}

          {documentMessage && (
            <div
              className="mt-5 flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700"
            >

              <CheckCircle2
                className="mt-0.5 h-5 w-5 shrink-0"
              />

              <p
                className="leading-6"
              >
                {documentMessage}
              </p>

            </div>
          )}


          {/* VERIFY DOCUMENT BUTTON */}

          {(
            pendingDocumentChanges ||
            Boolean(
              (images.license && !identityVerification?.documents?.license?.verified) ||
              (images.passport && !identityVerification?.documents?.passport?.verified)
            )
          ) && (
            <div
              className="mt-6 flex justify-end"
            >

              <button
                type="button"
                disabled={
                  documentLoading ||
                  !(
                    images.license ||
                    images.passport
                  )
                }
                onClick={() =>
                  void uploadAndVerifyDocuments()
                }
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
              >

                {documentLoading ? (
                  <>
                    <Loader2
                      className="h-4 w-4 animate-spin"
                    />

                    Saving & Verifying...
                  </>
                ) : (
                  <>
                    <ShieldCheck
                      className="h-4 w-4"
                    />

                    Save & Verify Documents
                  </>
                )}

              </button>

            </div>
          )}

        </section>


        {/* ====================================================
            SELFIE SECTION
        ==================================================== */}

        {documentsVerified && (
          <section
            className="mb-8 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm"
          >

            {/* SELFIE HEADER */}

            <div
              className="border-b border-slate-200 bg-slate-50 p-6 sm:p-8"
            >

              <div
                className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between"
              >

                <div
                  className="flex items-start gap-4"
                >

                  <div
                    className={`
                      flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl
                      ${selfieVerificationActive
                        ? "bg-emerald-100 text-emerald-600"
                        : "bg-slate-900 text-white"
                      }
                    `}
                  >

                    {selfieVerificationActive ? (
                      <CheckCircle2
                        className="h-6 w-6"
                      />
                    ) : (
                      <Camera
                        className="h-6 w-6"
                      />
                    )}

                  </div>


                  <div>

                    <p
                      className="mb-1 text-xs font-bold uppercase tracking-wider text-slate-400"
                    >
                      Step 2
                    </p>


                    <h2
                      className="text-xl font-bold text-slate-900"
                    >
                      {selfieVerificationActive
                        ? "Selfie verified"
                        : "Take one selfie with your document"}
                    </h2>


                    <p
                      className="mt-2 max-w-2xl text-sm leading-6 text-slate-500"
                    >
                      {selfieVerificationActive
                        ? "Your identity verification is complete. You can continue to FINTRAC."
                        : "Hold one verified identity document beside your face and take one clear selfie."}
                    </p>

                  </div>

                </div>


                {selfieVerificationActive && (
                  <div
                    className="inline-flex items-center gap-2 self-start rounded-full bg-emerald-100 px-4 py-2 text-sm font-semibold text-emerald-700"
                  >

                    <Check
                      className="h-4 w-4"
                    />

                    Verified

                  </div>
                )}

              </div>

            </div>


            <div
              className="p-6 sm:p-8"
            >

              {!selfieVerificationActive ? (
                <>
                  {/* ==========================================
                      CHOOSE DOCUMENT
                  ========================================== */}

                  {verifiedDocuments.length >
                    1 && (
                      <div
                        className="mb-7"
                      >

                        <h3
                          className="text-sm font-bold text-slate-900"
                        >
                          Choose the document you will hold
                        </h3>


                        <p
                          className="mt-1 text-sm text-slate-500"
                        >
                          You only need to hold one verified document.
                        </p>


                        <div
                          className="mt-4 grid gap-4 sm:grid-cols-2"
                        >

                          {verifiedDocuments.map(
                            (
                              type
                            ) => {
                              const selected =
                                selfieDocument ===
                                type;


                              return (
                                <button
                                  key={
                                    type
                                  }
                                  type="button"
                                  onClick={() =>
                                    selectSelfieDocument(
                                      type
                                    )
                                  }
                                  className={`
                                  relative flex items-center gap-4 rounded-2xl border p-4 text-left transition
                                  ${selected
                                      ? "border-slate-900 bg-slate-50 ring-2 ring-slate-900/10"
                                      : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50"
                                    }
                                `}
                                >

                                  <div
                                    className={`
                                    flex h-12 w-12 shrink-0 items-center justify-center rounded-xl
                                    ${selected
                                        ? "bg-slate-900 text-white"
                                        : "bg-slate-100 text-slate-600"
                                      }
                                  `}
                                  >

                                    {getDocumentIcon(
                                      type
                                    )}

                                  </div>


                                  <div
                                    className="min-w-0 flex-1"
                                  >

                                    <p
                                      className="font-semibold text-slate-900"
                                    >
                                      {getDocumentLabel(
                                        type
                                      )}
                                    </p>


                                    <p
                                      className="mt-1 text-xs text-emerald-600"
                                    >
                                      Verified document
                                    </p>

                                  </div>


                                  <div
                                    className={`
                                    flex h-6 w-6 items-center justify-center rounded-full border
                                    ${selected
                                        ? "border-slate-900 bg-slate-900 text-white"
                                        : "border-slate-300"
                                      }
                                  `}
                                  >

                                    {selected && (
                                      <Check
                                        className="h-4 w-4"
                                      />
                                    )}

                                  </div>

                                </button>
                              );
                            }
                          )}

                        </div>

                      </div>
                    )}


                  {/* ==========================================
                      AUTOMATIC DOCUMENT
                  ========================================== */}

                  {verifiedDocuments.length ===
                    1 && (
                      <div
                        className="mb-7 rounded-2xl border border-emerald-200 bg-emerald-50 p-5"
                      >

                        <div
                          className="flex items-start gap-3"
                        >

                          <CheckCircle2
                            className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600"
                          />


                          <div>

                            <p
                              className="font-semibold text-emerald-800"
                            >
                              {getDocumentLabel(
                                verifiedDocuments[0]
                              )} is verified
                            </p>


                            <p
                              className="mt-1 text-sm leading-6 text-emerald-700"
                            >
                              You only need one selfie. Hold this verified document while taking your selfie.
                            </p>

                          </div>

                        </div>

                      </div>
                    )}


                  {/* ==========================================
                      SELFIE INSTRUCTIONS
                  ========================================== */}

                  <div
                    className="grid gap-5 lg:grid-cols-3"
                  >

                    <div
                      className="rounded-2xl border border-slate-200 bg-white p-5"
                    >

                      <div
                        className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-600"
                      >
                        <User
                          className="h-5 w-5"
                        />
                      </div>


                      <h3
                        className="font-semibold text-slate-900"
                      >
                        Show your face
                      </h3>


                      <p
                        className="mt-2 text-sm leading-6 text-slate-500"
                      >
                        Keep your entire face clearly visible and look toward the camera.
                      </p>

                    </div>


                    <div
                      className="rounded-2xl border border-slate-200 bg-white p-5"
                    >

                      <div
                        className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-600"
                      >
                        <CreditCard
                          className="h-5 w-5"
                        />
                      </div>


                      <h3
                        className="font-semibold text-slate-900"
                      >
                        Hold one document
                      </h3>


                      <p
                        className="mt-2 text-sm leading-6 text-slate-500"
                      >
                        Hold the selected verified document in your hand so the document is visible.
                      </p>

                    </div>


                    <div
                      className="rounded-2xl border border-slate-200 bg-white p-5"
                    >

                      <div
                        className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-600"
                      >
                        <Camera
                          className="h-5 w-5"
                        />
                      </div>


                      <h3
                        className="font-semibold text-slate-900"
                      >
                        Take one clear selfie
                      </h3>


                      <p
                        className="mt-2 text-sm leading-6 text-slate-500"
                      >
                        Avoid blur, glare, dark lighting, and covering the document.
                      </p>

                    </div>

                  </div>


                  {/* ==========================================
                      SELECTED DOCUMENT + CAMERA
                  ========================================== */}

                  <div
                    className="mt-7 rounded-2xl border border-slate-200 bg-slate-50 p-5 sm:p-6"
                  >

                    <div
                      className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between"
                    >

                      <div>

                        <p
                          className="text-xs font-bold uppercase tracking-wider text-slate-400"
                        >
                          Selected document
                        </p>


                        <div
                          className="mt-2 flex items-center gap-3"
                        >

                          <div
                            className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-slate-600 shadow-sm"
                          >

                            {selfieDocument
                              ? getDocumentIcon(
                                selfieDocument
                              )
                              : (
                                <FileText
                                  className="h-5 w-5"
                                />
                              )}

                          </div>


                          <div>

                            <p
                              className="font-semibold text-slate-900"
                            >
                              {getDocumentLabel(
                                selfieDocument
                              )}
                            </p>


                            {!selfieDocument && (
                              <p
                                className="text-sm text-red-500"
                              >
                                Please select a verified document
                              </p>
                            )}

                          </div>

                        </div>

                      </div>


                      <button
                        type="button"
                        disabled={
                          !canTakeSelfie ||
                          selfieLoading
                        }
                        onClick={() =>
                          void openSelfieCamera()
                        }
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
                      >

                        <Camera
                          className="h-4 w-4"
                        />

                        Take Selfie

                      </button>

                    </div>

                  </div>


                  {/* ==========================================
                      SELFIE PREVIEW
                  ========================================== */}

                  {selfiePreview && (
                    <div
                      className="mt-7 overflow-hidden rounded-2xl border border-slate-200 bg-white"
                    >

                      <div
                        className="border-b border-slate-200 p-5"
                      >

                        <div
                          className="flex items-center justify-between gap-4"
                        >

                          <div>

                            <h3
                              className="font-semibold text-slate-900"
                            >
                              Review your selfie
                            </h3>


                            <p
                              className="mt-1 text-sm text-slate-500"
                            >
                              Make sure your face and the selected document are clearly visible.
                            </p>

                          </div>


                          <span
                            className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600"
                          >
                            One selfie
                          </span>

                        </div>

                      </div>


                      <div
                        className="grid gap-6 p-5 lg:grid-cols-[1fr_auto]"
                      >

                        <div
                          className="overflow-hidden rounded-2xl bg-slate-950"
                        >

                          <img
                            src={
                              selfiePreview
                            }
                            alt="Selfie preview"
                            className="max-h-[560px] w-full object-contain"
                          />

                        </div>


                        <div
                          className="flex flex-col justify-center gap-3"
                        >

                          <button
                            type="button"
                            disabled={
                              selfieLoading
                            }
                            onClick={
                              retakeSelfie
                            }
                            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
                          >

                            <RotateCcw
                              className="h-4 w-4"
                            />

                            Retake Selfie

                          </button>


                          <button
                            type="button"
                            disabled={
                              selfieLoading ||
                              !selfieBlob
                            }
                            onClick={() =>
                              void verifySelfie()
                            }
                            className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
                          >

                            {selfieLoading ? (
                              <>
                                <Loader2
                                  className="h-4 w-4 animate-spin"
                                />

                                Submitting & Verifying...
                              </>
                            ) : (
                              <>
                                <ShieldCheck
                                  className="h-4 w-4"
                                />

                                Submit Selfie
                              </>
                            )}

                          </button>

                        </div>

                      </div>

                    </div>
                  )}


                  {/* ==========================================
                      SELFIE ERROR
                  ========================================== */}

                  {selfieError && (
                    <div
                      className="mt-5 flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
                    >

                      <AlertCircle
                        className="mt-0.5 h-5 w-5 shrink-0"
                      />

                      <p
                        className="leading-6"
                      >
                        {selfieError}
                      </p>

                    </div>
                  )}


                  {/* ==========================================
                      SELFIE SUCCESS
                  ========================================== */}

                  {selfieMessage && (
                    <div
                      className="mt-5 flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700"
                    >

                      <CheckCircle2
                        className="mt-0.5 h-5 w-5 shrink-0"
                      />

                      <p
                        className="leading-6"
                      >
                        {selfieMessage}
                      </p>

                    </div>
                  )}

                </>
              ) : (
                /* ============================================
                   VERIFIED STATE
                ============================================ */

                <div>

                  <div
                    className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6"
                  >

                    <div
                      className="flex items-start gap-4"
                    >

                      <div
                        className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-white"
                      >

                        <Check
                          className="h-6 w-6"
                        />

                      </div>


                      <div>

                        <h3
                          className="text-lg font-bold text-emerald-900"
                        >
                          Identity verification complete
                        </h3>


                        <p
                          className="mt-2 text-sm leading-6 text-emerald-800"
                        >
                          Your document and selfie verification have been successfully completed.
                        </p>


                        {identityVerification
                          ?.selfie
                          ?.documentType && (
                            <div
                              className="mt-4 inline-flex items-center gap-2 rounded-full bg-white px-3 py-2 text-xs font-semibold text-emerald-700"
                            >

                              {getDocumentIcon(
                                identityVerification
                                  .selfie
                                  .documentType
                              )}

                              Selfie verified with{" "}
                              {getDocumentLabel(
                                identityVerification
                                  .selfie
                                  .documentType
                              )}

                            </div>
                          )}

                      </div>

                    </div>

                  </div>


                  {/* ==========================================
                      SAVED VERIFIED SELFIE
                  ========================================== */}

                  {selfiePreview && (
                    <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-5">
                      <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                        <div className="overflow-hidden rounded-2xl bg-slate-950 sm:w-[280px]">
                          <img
                            src={selfiePreview}
                            alt="Verified selfie"
                            className="max-h-[360px] w-full object-contain"
                          />
                        </div>
                        <div className="flex-1">
                          <p className="text-sm font-semibold text-slate-900">
                            Verified selfie
                          </p>
                          <p className="mt-1 text-sm leading-6 text-slate-500">
                            This is the selfie currently saved for your identity verification.
                          </p>
                          <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-emerald-100 px-3 py-2 text-xs font-semibold text-emerald-700">
                            <CheckCircle2 className="h-4 w-4" />
                            Selfie verified
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* ==========================================
                      CHANGE / RETAKE VERIFIED SELFIE
                  ========================================== */}

                  <div
                    className="mt-6 flex flex-wrap items-center gap-3"
                  >
                    <button
                      type="button"
                      disabled={selfieLoading}
                      onClick={() => {
                        setSelfiePreview("");
                        setSelfieBlob(null);
                        setSelfieChangedAfterVerification(true);
                        setSelfieError("");
                        setSelfieMessage("");

                        setIdentityVerification((previous) => ({
                          ...previous,
                          status: "selfie_pending",
                          selfie: {
                            ...(previous.selfie || emptySelfieVerification()),
                            selfieImage: "",
                            uploaded: false,
                            verified: false,
                            verifiedAt: null,
                          },
                          failureReason: "",
                          verifiedAt: null,
                        }));

                        const documentForSelfie =
                          selfieDocument ||
                          identityVerification?.selfie?.documentType ||
                          (verifiedDocuments.length === 1 ? verifiedDocuments[0] : null);

                        if (documentForSelfie) {
                          setSelfieDocument(documentForSelfie);
                          setCameraPurpose("selfie");
                          setCameraDocumentType(null);
                          void startCamera("user");
                        }
                      }}
                      className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <RotateCcw
                        className="h-4 w-4"
                      />

                      Change / Retake Selfie
                    </button>

                    {selfieChangedAfterVerification && (
                      <span className="text-sm font-medium text-amber-700">
                        New selfie requires verification.
                      </span>
                    )}
                  </div>


                  {/* ==========================================
                      CHECK RESULTS
                  ========================================== */}

                  <div
                    className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
                  >

                    <SelfieCheck
                      label="Face detected"
                      passed={
                        identityVerification
                          ?.selfie
                          ?.faceDetected ===
                        true
                      }
                    />


                    <SelfieCheck
                      label="Document detected"
                      passed={
                        identityVerification
                          ?.selfie
                          ?.documentDetected ===
                        true
                      }
                    />


                    <SelfieCheck
                      label="Document held"
                      passed={
                        identityVerification
                          ?.selfie
                          ?.documentHeld ===
                        true
                      }
                    />


                    <SelfieCheck
                      label="Document matched"
                      passed={
                        identityVerification
                          ?.selfie
                          ?.documentDataMatches ===
                        true
                      }
                    />


                    <SelfieCheck
                      label="Document type matched"
                      passed={
                        identityVerification
                          ?.selfie
                          ?.documentTypeMatches ===
                        true
                      }
                    />


                    <SelfieCheck
                      label="Face visually consistent"
                      passed={
                        identityVerification
                          ?.selfie
                          ?.faceVisuallyConsistent ===
                        true
                      }
                    />


                    <SelfieCheck
                      label="Image quality good"
                      passed={
                        identityVerification
                          ?.selfie
                          ?.imageQualityGood ===
                        true
                      }
                    />


                    <SelfieCheck
                      label="Identity verified"
                      passed={
                        identityVerification
                          ?.selfie
                          ?.verified ===
                        true
                      }
                    />

                  </div>


                  {/* ==========================================
                      CONFIDENCE
                  ========================================== */}

                  <div
                    className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-5"
                  >

                    <div
                      className="flex items-center justify-between"
                    >

                      <span
                        className="text-sm font-semibold text-slate-700"
                      >
                        Verification confidence
                      </span>


                      <span
                        className="text-sm font-bold text-slate-900"
                      >
                        {Math.round(
                          identityVerification
                            ?.selfie
                            ?.confidence ||
                          0
                        )}
                        %
                      </span>

                    </div>


                    <div
                      className="mt-3 h-2 overflow-hidden rounded-full bg-slate-200"
                    >

                      <div
                        className="h-full rounded-full bg-emerald-500 transition-all"
                        style={{
                          width: `${Math.max(
                            0,
                            Math.min(
                              100,
                              identityVerification
                                ?.selfie
                                ?.confidence ||
                              0
                            )
                          )}%`,
                        }}
                      />

                    </div>

                  </div>

                </div>
              )}

            </div>

          </section>
        )}


        {/* ====================================================
            FOOTER INFO
        ==================================================== */}

        <section
          className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
        >

          <div
            className="flex items-start gap-3"
          >

            <ShieldCheck
              className="mt-0.5 h-5 w-5 shrink-0 text-slate-500"
            />


            <div>

              <p
                className="text-sm font-semibold text-slate-800"
              >
                Secure identity verification
              </p>


              <p
                className="mt-1 text-sm leading-6 text-slate-500"
              >
                Your identity document is verified before the selfie step. Only one selfie is required, and it must show you holding one verified document.
              </p>

            </div>

          </div>

        </section>

      </main>


      {/* ======================================================
          FIXED FOOTER
      ====================================================== */}

      <footer
        className="fixed bottom-0 left-0 right-0 z-30 border-t border-slate-200 bg-white/95 backdrop-blur"
      >

        <div
          className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8"
        >

          {/* <button
            type="button"
            onClick={() =>
              navigate(-1)
            }
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >

            <ArrowLeft
              className="h-4 w-4"
            />

            Back

          </button> */}


          <div
            className="hidden text-center sm:block"
          >

            <p
              className="text-xs font-medium text-slate-400"
            >
              {canGoNext
                ? "Verification complete"
                : pendingDocumentChanges
                  ? "Verify the new document image before continuing"
                  : selfieChangedAfterVerification
                    ? "Verify the new selfie before continuing"
                    : "Complete identity verification to continue"}
            </p>

          </div>


          <button
            type="button"
            disabled={
              !canGoNext
            }
            onClick={
              handleNext
            }
            className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40"
          >

            Continue to FINTRAC

            <ArrowRight
              className="h-4 w-4"
            />

          </button>

        </div>

      </footer>


      {/* ======================================================
          DOCUMENT SOURCE MODAL
      ====================================================== */}

      {documentSourceChoice && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm" onClick={() => setDocumentSourceChoice(null)}>
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl" onClick={(event) => event.stopPropagation()}>
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">{getDocumentLabel(documentSourceChoice)}</p>
                <h2 className="mt-1 text-xl font-bold text-slate-900">Choose how to add your document</h2>
                <p className="mt-2 text-sm leading-6 text-slate-500">Take a new photo with your camera or choose an existing image from your device.</p>
              </div>
              <button type="button" onClick={() => setDocumentSourceChoice(null)} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-600 transition hover:bg-slate-200"><X className="h-5 w-5" /></button>
            </div>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <button type="button" onClick={() => void chooseDocumentCamera(documentSourceChoice)} className="rounded-2xl border border-slate-200 bg-slate-50 p-5 text-left transition hover:border-slate-400 hover:bg-white hover:shadow-md">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-900 text-white"><Camera className="h-6 w-6" /></div>
                <p className="mt-4 font-semibold text-slate-900">Use Camera</p>
                <p className="mt-1 text-xs leading-5 text-slate-500">Open the full-screen camera and take a document photo.</p>
              </button>
              <button type="button" onClick={() => chooseDocumentUpload(documentSourceChoice)} className="rounded-2xl border border-slate-200 bg-slate-50 p-5 text-left transition hover:border-slate-400 hover:bg-white hover:shadow-md">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-700"><Upload className="h-6 w-6" /></div>
                <p className="mt-4 font-semibold text-slate-900">Upload Image</p>
                <p className="mt-1 text-xs leading-5 text-slate-500">Choose an existing document image from your device.</p>
              </button>
            </div>
            <button type="button" onClick={() => setDocumentSourceChoice(null)} className="mt-5 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50">Cancel</button>
          </div>
        </div>
      )}


      {/* ======================================================
          DOCUMENT FULLSCREEN PREVIEW
      ====================================================== */}

      {documentPreview.type &&
        documentPreview.image && (
          <div
            className="fixed inset-0 z-[80] flex items-center justify-center bg-black/90 p-4"
            onClick={() =>
              setDocumentPreview({
                type: null,
                image: "",
              })
            }
          >

            <button
              type="button"
              onClick={() =>
                setDocumentPreview({
                  type: null,
                  image: "",
                })
              }
              className="absolute right-5 top-5 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white backdrop-blur transition hover:bg-white/20"
            >

              <X
                className="h-6 w-6"
              />

            </button>


            <div
              className="flex max-h-full max-w-6xl flex-col items-center"
              onClick={(event) =>
                event.stopPropagation()
              }
            >

              <div
                className="mb-4 rounded-full bg-white/10 px-4 py-2 text-sm font-semibold text-white backdrop-blur"
              >
                {getDocumentLabel(
                  documentPreview.type
                )}
              </div>


              <img
                src={
                  documentPreview.image
                }
                alt="Document preview"
                className="max-h-[85vh] max-w-full rounded-xl object-contain shadow-2xl"
              />

            </div>

          </div>
        )}


      {/* ======================================================
          DOCUMENT CAMERA REVIEW
      ====================================================== */}

      {cameraDocumentPreview && (
        <div className="fixed inset-0 z-[105] flex items-center justify-center bg-black p-4">
          <div className="flex h-full w-full max-w-4xl flex-col">
            <div className="flex items-center justify-between py-4 text-white">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-white/50">Review photo</p>
                <h2 className="mt-1 text-lg font-bold">{getDocumentLabel(cameraDocumentPreview.type)}</h2>
              </div>
              <button type="button" onClick={() => setCameraDocumentPreview(null)} className="flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white backdrop-blur transition hover:bg-white/20">
                <X className="h-6 w-6" />
              </button>
            </div>

            <div className="min-h-0 flex-1 overflow-hidden rounded-2xl bg-slate-950">
              <img src={cameraDocumentPreview.image} alt="Captured document" className="h-full w-full object-contain" />
            </div>

            <div className="flex gap-3 py-5">
              <button type="button" onClick={() => void retakeDocumentCamera()} className="flex-1 rounded-xl border border-white/20 bg-white/10 px-5 py-3.5 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/20">
                <span className="inline-flex items-center justify-center gap-2"><RotateCcw className="h-4 w-4" /> Retake</span>
              </button>
              <button type="button" onClick={saveDocumentCameraPreview} className="flex-1 rounded-xl bg-white px-5 py-3.5 text-sm font-semibold text-slate-900 transition hover:bg-slate-100">
                <span className="inline-flex items-center justify-center gap-2"><Check className="h-4 w-4" /> Save Photo</span>
              </button>
            </div>
          </div>
        </div>
      )}


      {/* ======================================================
          FULLSCREEN CAMERA
      ====================================================== */}

      {cameraOpen && (
        <div
          className="fixed inset-0 z-[100] bg-black"
        >

          {/* ==================================================
              VIDEO
          ================================================== */}

          <div
            className="absolute inset-0 flex items-center justify-center overflow-hidden"
          >

            {cameraStream ? (
              <video
                ref={
                  videoRef
                }
                autoPlay
                playsInline
                muted
                className={`
                  h-full w-full object-cover
                  ${cameraFacing ===
                    "user"
                    ? "-scale-x-100"
                    : ""
                  }
                `}
              />
            ) : (
              <div
                className="flex h-full w-full items-center justify-center bg-slate-950 p-6 text-center"
              >

                <div
                  className="max-w-md"
                >

                  <div
                    className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-white/10 text-white"
                  >

                    <Camera
                      className="h-7 w-7"
                    />

                  </div>


                  <h2
                    className="mt-5 text-xl font-bold text-white"
                  >
                    Camera unavailable
                  </h2>


                  <p
                    className="mt-2 text-sm leading-6 text-white/60"
                  >
                    {cameraError ||
                      "Please allow camera access and try again."}
                  </p>

                </div>

              </div>
            )}

          </div>


          {/* ==================================================
              TOP BAR
          ================================================== */}

          <div
            className="absolute left-0 right-0 top-0 z-10 bg-gradient-to-b from-black/70 to-transparent px-5 pb-10 pt-5"
          >

            <div
              className="flex items-center justify-between"
            >

              <button
                type="button"
                onClick={
                  stopCamera
                }
                className="flex h-11 w-11 items-center justify-center rounded-full bg-black/40 text-white backdrop-blur transition hover:bg-black/60"
              >

                <X
                  className="h-6 w-6"
                />

              </button>


              <div
                className="rounded-full bg-black/40 px-4 py-2 text-center text-sm font-semibold text-white backdrop-blur"
              >

                {cameraPurpose === "document"
                  ? `Take ${getDocumentLabel(cameraDocumentType)}`
                  : `Selfie with ${getDocumentLabel(selfieDocument)}`}

              </div>


              <button type="button" onClick={() => void toggleFlash()} className={`flex h-11 w-11 items-center justify-center rounded-full backdrop-blur transition ${flashEnabled ? "bg-white text-slate-900" : "bg-black/40 text-white"}`} title="Toggle flash">⚡</button>

            </div>

          </div>


          {/* ==================================================
              CAMERA GUIDE

              IMPORTANT:
              - Document camera stays unchanged.
              - This special side-by-side guide is ONLY shown
                during selfie verification.
          ================================================== */}

          {cameraPurpose === "selfie" ? (
            <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center px-5">
              <div className="relative h-[76vh] w-full max-w-[650px]">

                {/* ----------------------------------------------
                    SIDE-BY-SIDE SELFIE GUIDE
                    Human on the RIGHT
                    Document on the LEFT
                ---------------------------------------------- */}

                {/* Simple dotted person guide — head joined naturally to shoulders/chest */}
                <div className="absolute right-[3%] top-[5%] h-[66vh] w-[52%]">

                  {/* Head */}
                  <div className="absolute left-1/2 top-0 h-[150px] w-[150px] -translate-x-1/2 rounded-full border-[3px] border-dashed border-white/90 bg-white/[0.025]" />

                  {/* Neck */}
                  <div className="absolute left-1/2 top-[137px] h-[52px] w-[58px] -translate-x-1/2 rounded-b-xl border-x-[3px] border-dashed border-white/85 bg-white/[0.02]" />

                  {/* Shoulders → chest → tummy */}
                  <div className="absolute left-1/2 top-[165px] h-[355px] w-[86%] -translate-x-1/2 rounded-t-[145px] rounded-b-[80px] border-[3px] border-dashed border-white/90 bg-white/[0.025]" />

                </div>


                {/* ----------------------------------------------
                    DOCUMENT GUIDE — LEFT SIDE
                ---------------------------------------------- */}

                <div className="absolute left-[2%] top-[29%] flex flex-col items-center">

                  {selfieDocument === "license" ? (
                    <>
                      {/* Driving licence card */}
                      <div className="relative h-[132px] w-[205px] rounded-xl border-[3px] border-dashed border-white/95 bg-white/[0.05] shadow-[0_0_28px_rgba(255,255,255,0.10)] backdrop-blur-sm">

                        {/* Photo placeholder */}
                        <div className="absolute left-4 top-4 h-[50px] w-[41px] rounded-md border-2 border-dashed border-white/75" />

                        {/* Text placeholders */}
                        <div className="absolute left-[57px] right-4 top-4 h-2 rounded-full border border-dashed border-white/70" />
                        <div className="absolute left-[57px] right-8 top-10 h-2 rounded-full border border-dashed border-white/50" />
                        <div className="absolute left-4 right-4 bottom-8 h-2 rounded-full border border-dashed border-white/50" />
                        <div className="absolute left-4 right-[65px] bottom-5 h-1.5 rounded-full bg-white/25" />

                      </div>

                      <div className="mt-3 rounded-full bg-black/55 px-3 py-1.5 text-[11px] font-semibold text-white backdrop-blur">
                        Driving Licence
                      </div>
                    </>
                  ) : (
                    <>
                      {/* Passport */}
                      <div className="relative h-[168px] w-[124px] rounded-xl border-[3px] border-dashed border-white/95 bg-white/[0.05] shadow-[0_0_28px_rgba(255,255,255,0.10)] backdrop-blur-sm">

                        <div className="absolute inset-2 rounded-lg border border-dashed border-white/30" />

                        {/* Passport emblem */}
                        <div className="absolute left-1/2 top-[25px] h-9 w-9 -translate-x-1/2 rounded-full border-2 border-dashed border-white/70" />

                        {/* Passport lines */}
                        <div className="absolute left-1/2 top-[76px] h-1.5 w-14 -translate-x-1/2 rounded-full bg-white/45" />
                        <div className="absolute left-1/2 top-[86px] h-1.5 w-16 -translate-x-1/2 rounded-full bg-white/30" />

                        {/* MRZ */}
                        <div className="absolute bottom-4 left-3 right-3 space-y-1">
                          <div className="h-1.5 rounded-full bg-white/30" />
                          <div className="h-1.5 rounded-full bg-white/30" />
                        </div>

                      </div>

                      <div className="mt-3 rounded-full bg-black/55 px-3 py-1.5 text-[11px] font-semibold text-white backdrop-blur">
                        Passport
                      </div>
                    </>
                  )}

                </div>



                {/* ----------------------------------------------
                    TEXT
                ---------------------------------------------- */}

                <div className="absolute bottom-[1%] left-1/2 w-[calc(100%-20px)] -translate-x-1/2 rounded-2xl bg-black/60 px-4 py-3 text-center text-xs font-medium leading-5 text-white backdrop-blur">
                  Hold your {getDocumentLabel(selfieDocument)} in your left hand,
                  keep your face fully visible, and keep both inside the guide.
                </div>

              </div>
            </div>
          ) : (
            /* ----------------------------------------------
               DOCUMENT CAMERA GUIDE — KEEP THE EXISTING STYLE
            ---------------------------------------------- */
            <div
              className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center px-5"
            >

              <div className="flex flex-col items-center justify-center">

                {cameraDocumentType === "passport" ? (
                  <div
                    className="relative h-[55vh] max-h-[520px] w-[38vw] max-w-[350px] min-w-[245px] rounded-2xl border-[3px] border-dashed border-white/90 bg-white/[0.04] shadow-[0_0_35px_rgba(255,255,255,0.12)] backdrop-blur-[1px]"
                  >
                    <div className="absolute inset-4 rounded-xl border border-dashed border-white/35" />

                    <div className="absolute left-1/2 top-[22%] h-20 w-20 -translate-x-1/2 rounded-full border-2 border-dashed border-white/65" />

                    <div className="absolute left-1/2 top-[43%] h-2 w-24 -translate-x-1/2 rounded-full bg-white/35" />
                    <div className="absolute left-1/2 top-[47%] h-2 w-28 -translate-x-1/2 rounded-full bg-white/25" />

                    <div className="absolute bottom-8 left-6 right-6 space-y-2">
                      <div className="h-2 rounded-full border border-dashed border-white/45" />
                      <div className="h-2 rounded-full border border-dashed border-white/45" />
                    </div>
                  </div>
                ) : (
                  <div
                    className="relative h-[34vh] max-h-[330px] w-[82vw] max-w-[560px] min-h-[210px] rounded-2xl border-[3px] border-dashed border-white/90 bg-white/[0.04] shadow-[0_0_35px_rgba(255,255,255,0.12)] backdrop-blur-[1px]"
                  >
                    <div className="absolute left-5 top-5 h-[42%] w-[24%] rounded-lg border-2 border-dashed border-white/65" />
                    <div className="absolute left-[32%] right-6 top-6 h-3 rounded-full border border-dashed border-white/65" />
                    <div className="absolute left-[32%] right-12 top-12 h-3 rounded-full border border-dashed border-white/45" />
                    <div className="absolute left-6 right-6 bottom-14 h-3 rounded-full border border-dashed border-white/45" />
                    <div className="absolute left-6 right-[28%] bottom-7 h-2 rounded-full bg-white/25" />
                  </div>
                )}

                <div className="mt-5 rounded-full bg-black/60 px-5 py-2 text-sm font-semibold text-white backdrop-blur">
                  Align your {cameraDocumentType === "passport" ? "Passport" : "Driving Licence"} inside the frame
                </div>

              </div>

            </div>
          )}

          {/* ==================================================
              CAMERA ERROR
          ================================================== */}

          {cameraError && (
            <div
              className="absolute left-4 right-4 top-24 z-20 mx-auto max-w-md rounded-2xl border border-red-400/30 bg-red-950/80 p-4 text-center text-sm text-white backdrop-blur"
            >

              {cameraError}

            </div>
          )}


          {/* ==================================================
              BOTTOM CAMERA CONTROLS
          ================================================== */}

          <div
            className="absolute bottom-0 left-0 right-0 z-20 bg-gradient-to-t from-black/80 via-black/40 to-transparent px-6 pb-8 pt-20"
          >

            <div
              className="mx-auto flex max-w-md items-center justify-between"
            >

              {cameraPurpose === "document" ? (
                <button type="button" onClick={() => { stopCamera(); if (cameraDocumentType) chooseDocumentUpload(cameraDocumentType); }} className="flex h-12 w-12 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur transition hover:bg-white/25" title="Upload image instead"><Upload className="h-5 w-5" /></button>
              ) : (
                <button type="button" onClick={() => void switchCamera()} disabled={cameraStarting} className="flex h-12 w-12 items-center justify-center rounded-full bg-white/10 text-white backdrop-blur transition hover:bg-white/20 disabled:opacity-50"><RefreshCw className="h-5 w-5" /></button>
              )}


              {/* CAPTURE */}

              <button
                type="button"
                onClick={() =>
                  cameraPurpose === "document"
                    ? void captureDocument()
                    : void captureSelfie()
                }
                disabled={
                  cameraStarting ||
                  !cameraStream
                }
                className="flex h-20 w-20 items-center justify-center rounded-full border-4 border-white/90 bg-white shadow-2xl transition active:scale-95 disabled:opacity-50"
              >

                <div
                  className="h-14 w-14 rounded-full bg-white ring-2 ring-slate-300"
                />

              </button>


              {cameraPurpose === "document" ? (
                <button type="button" onClick={() => void switchCamera()} disabled={cameraStarting} className="flex h-12 w-12 items-center justify-center rounded-full bg-white/10 text-white backdrop-blur transition hover:bg-white/20 disabled:opacity-50" title="Switch camera"><RefreshCw className="h-5 w-5" /></button>
              ) : (
                <button type="button" onClick={stopCamera} className="flex h-12 w-12 items-center justify-center rounded-full bg-white/10 text-white backdrop-blur transition hover:bg-white/20"><X className="h-5 w-5" /></button>
              )}

            </div>


            <p
              className="mt-5 text-center text-xs text-white/70"
            >
              Make sure your face and the document are clearly visible.
            </p>

          </div>


          <canvas
            ref={
              canvasRef
            }
            className="hidden"
          />

        </div>
      )}


      {/* ======================================================
          TOAST
      ====================================================== */}

      {toast.message && (
        <div
          className="fixed right-5 top-5 z-[120] max-w-sm"
        >

          <div
            className={`
              flex items-start gap-3 rounded-2xl border px-4 py-3 shadow-xl backdrop-blur
              ${toast.type ===
                "success"
                ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                : "border-red-200 bg-red-50 text-red-800"
              }
            `}
          >

            {toast.type ===
              "success" ? (
              <CheckCircle2
                className="mt-0.5 h-5 w-5 shrink-0"
              />
            ) : (
              <AlertCircle
                className="mt-0.5 h-5 w-5 shrink-0"
              />
            )}


            <p
              className="text-sm font-medium leading-6"
            >
              {toast.message}
            </p>


            <button
              type="button"
              onClick={() =>
                setToast({
                  type: "",
                  message: "",
                })
              }
              className="ml-2 text-current opacity-60 hover:opacity-100"
            >

              <X
                className="h-4 w-4"
              />

            </button>

          </div>

        </div>
      )}

    </div>
  );
};


export default Partiesdata;


















































// import { useEffect, useRef, useState } from "react";
// import { useParams, useNavigate } from "react-router-dom";
// import toast from "react-hot-toast";

// type DocumentType = "license" | "passport";

// type ImagesState = {
//   license: Blob | null;
//   passport: Blob | null;
// };

// type StoredImages = {
//   license: string | null;
//   passport: string | null;
// };

// export default function Partiesdata() {
//   const { id } = useParams();
//   const navigate = useNavigate();

//   // ================= REFS =================

//   const videoRef = useRef<HTMLVideoElement>(null);
//   const canvasRef = useRef<HTMLCanvasElement>(null);
//   const fileInputRef = useRef<HTMLInputElement>(null);

//   const streamRef = useRef<MediaStream | null>(null);

//   // ================= STATE =================

//   const [stream, setStream] = useState<MediaStream | null>(null);

//   const [preview, setPreview] = useState("");

//   const [activeDoc, setActiveDoc] =
//     useState<DocumentType | null>(null);

//   const [images, setImages] = useState<ImagesState>({
//     license: null,
//     passport: null,
//   });

//   const [isUploaded, setIsUploaded] = useState(false);

//   const [loading, setLoading] = useState(false);

//   const [facingMode, setFacingMode] =
//     useState<"user" | "environment">("environment");

//   const [cameraLoading, setCameraLoading] =
//     useState(false);

//   const [flashEnabled, setFlashEnabled] =
//     useState(false);

//   // ================= STORAGE =================

//   const storageKey = id
//     ? `party-documents-${id}`
//     : "party-documents";

//   // ================= BLOB HELPERS =================

//   const blobToDataURL = (
//     blob: Blob
//   ): Promise<string> => {
//     return new Promise((resolve, reject) => {
//       const reader = new FileReader();

//       reader.onloadend = () => {
//         resolve(reader.result as string);
//       };

//       reader.onerror = reject;

//       reader.readAsDataURL(blob);
//     });
//   };

//   const dataURLToBlob = async (
//     dataURL: string
//   ): Promise<Blob> => {
//     const response = await fetch(dataURL);
//     return await response.blob();
//   };

//   // ================= SAVE LOCAL =================

//   const saveImagesToLocalStorage = async (
//     newImages: ImagesState
//   ) => {
//     try {
//       const stored: StoredImages = {
//         license: newImages.license
//           ? await blobToDataURL(newImages.license)
//           : null,

//         passport: newImages.passport
//           ? await blobToDataURL(newImages.passport)
//           : null,
//       };

//       localStorage.setItem(
//         storageKey,
//         JSON.stringify(stored)
//       );
//     } catch (error) {
//       console.error(
//         "Failed to save images:",
//         error
//       );

//       toast.error(
//         "Could not save image locally"
//       );
//     }
//   };

//   // ================= REMOVE LOCAL =================

//   const clearLocalStorageImage = (
//     doc: DocumentType
//   ) => {
//     try {
//       const storedRaw =
//         localStorage.getItem(storageKey);

//       if (!storedRaw) return;

//       const stored: StoredImages =
//         JSON.parse(storedRaw);

//       stored[doc] = null;

//       if (
//         !stored.license &&
//         !stored.passport
//       ) {
//         localStorage.removeItem(storageKey);
//       } else {
//         localStorage.setItem(
//           storageKey,
//           JSON.stringify(stored)
//         );
//       }
//     } catch (error) {
//       console.error(error);
//     }
//   };

//   // ================= RESTORE LOCAL =================

//   const restoreLocalImages =
//     async (): Promise<ImagesState> => {
//       const empty: ImagesState = {
//         license: null,
//         passport: null,
//       };

//       try {
//         const storedRaw =
//           localStorage.getItem(storageKey);

//         if (!storedRaw) {
//           return empty;
//         }

//         const stored: StoredImages =
//           JSON.parse(storedRaw);

//         return {
//           license: stored.license
//             ? await dataURLToBlob(
//               stored.license
//             )
//             : null,

//           passport: stored.passport
//             ? await dataURLToBlob(
//               stored.passport
//             )
//             : null,
//         };
//       } catch (error) {
//         console.error(error);
//         return empty;
//       }
//     };

//   // ================= COMPRESS IMAGE =================

//   const compressToBase64 = (
//     file: Blob
//   ): Promise<string> => {
//     return new Promise((resolve, reject) => {
//       const img = new Image();
//       const reader = new FileReader();

//       reader.onload = (e) => {
//         img.src =
//           e.target?.result as string;
//       };

//       reader.onerror = reject;

//       reader.readAsDataURL(file);

//       img.onload = () => {
//         const canvas =
//           document.createElement("canvas");

//         const MAX_WIDTH = 1200;

//         const scale =
//           img.width > MAX_WIDTH
//             ? MAX_WIDTH / img.width
//             : 1;

//         canvas.width = Math.round(
//           img.width * scale
//         );

//         canvas.height = Math.round(
//           img.height * scale
//         );

//         const ctx =
//           canvas.getContext("2d");

//         if (!ctx) {
//           reject(
//             new Error(
//               "Could not create canvas"
//             )
//           );
//           return;
//         }

//         ctx.drawImage(
//           img,
//           0,
//           0,
//           canvas.width,
//           canvas.height
//         );

//         resolve(
//           canvas.toDataURL(
//             "image/jpeg",
//             0.75
//           )
//         );
//       };

//       img.onerror = () => {
//         reject(
//           new Error("Could not load image")
//         );
//       };
//     });
//   };

//   // ============================================================
//   // FETCH PARTY
//   // ============================================================

//   useEffect(() => {
//     if (!id) return;

//     const fetchImage = async (
//       url: string | null | undefined
//     ): Promise<Blob | null> => {
//       try {
//         if (!url) return null;

//         const res = await fetch(url);

//         if (!res.ok) return null;

//         return await res.blob();
//       } catch {
//         return null;
//       }
//     };

//     const fetchPartyData = async () => {
//       try {
//         const localImages =
//           await restoreLocalImages();

//         const controller =
//           new AbortController();

//         const timeout = setTimeout(
//           () => controller.abort(),
//           10000
//         );

//         const res = await fetch(
//           `https://realtorparth.ca/api/transactions/parties/party/${id}`,
//           {
//             signal: controller.signal,
//           }
//         );

//         clearTimeout(timeout);

//         let data;

//         try {
//           data = await res.json();
//         } catch {
//           throw new Error(
//             "Invalid server response"
//           );
//         }

//         if (!res.ok) {
//           throw new Error(
//             data?.message ||
//             `Error ${res.status}`
//           );
//         }

//         if (
//           data?.success &&
//           data.party
//         ) {
//           const party = data.party;

//           const serverLicense =
//             await fetchImage(
//               party.licenseImage
//             );

//           const serverPassport =
//             await fetchImage(
//               party.passportImage
//             );

//           const finalImages: ImagesState = {
//             license:
//               localImages.license ||
//               serverLicense,

//             passport:
//               localImages.passport ||
//               serverPassport,
//           };

//           setImages(finalImages);

//           if (
//             serverLicense ||
//             serverPassport
//           ) {
//             setIsUploaded(true);
//           }
//         } else {
//           setImages(localImages);
//         }
//       } catch (err: any) {
//         console.error(
//           "Fetch party error:",
//           err
//         );

//         const localImages =
//           await restoreLocalImages();

//         if (
//           localImages.license ||
//           localImages.passport
//         ) {
//           setImages(localImages);
//         }

//         if (err.name === "AbortError") {
//           toast.error(
//             "Request timed out"
//           );
//         } else if (
//           err.name === "TypeError"
//         ) {
//           toast.error(
//             "Server Down or Network error"
//           );
//         } else {
//           toast.error(
//             err.message ||
//             "Failed to load party"
//           );
//         }
//       }
//     };

//     fetchPartyData();
//   }, [id]);

//   // ============================================================
//   // IMPORTANT:
//   // ATTACH STREAM ONLY AFTER VIDEO ELEMENT EXISTS
//   // ============================================================

//   useEffect(() => {
//     if (!videoRef.current || !stream) {
//       return;
//     }

//     const video = videoRef.current;

//     video.srcObject = stream;

//     const playVideo = async () => {
//       try {
//         await video.play();
//       } catch (error) {
//         console.error(
//           "Video play error:",
//           error
//         );
//       }
//     };

//     if (video.readyState >= 1) {
//       playVideo();
//     } else {
//       video.onloadedmetadata =
//         playVideo;
//     }

//     return () => {
//       video.onloadedmetadata = null;
//     };
//   }, [stream]);

//   // ============================================================
//   // CAMERA
//   // ============================================================

//   const stopCamera = () => {
//     if (streamRef.current) {
//       streamRef.current
//         .getTracks()
//         .forEach((track) => {
//           track.stop();
//         });

//       streamRef.current = null;
//     }

//     setStream(null);

//     if (videoRef.current) {
//       videoRef.current.srcObject = null;
//     }
//   };

//   const startCamera = async (
//     mode = facingMode
//   ) => {
//     try {
//       setCameraLoading(true);

//       stopCamera();

//       if (
//         !navigator.mediaDevices ||
//         !navigator.mediaDevices.getUserMedia
//       ) {
//         toast.error(
//           "Camera is not supported on this device"
//         );

//         return;
//       }

//       let mediaStream: MediaStream;

//       try {
//         mediaStream =
//           await navigator.mediaDevices.getUserMedia(
//             {
//               video: {
//                 facingMode: {
//                   exact: mode,
//                 },

//                 width: {
//                   ideal: 1920,
//                 },

//                 height: {
//                   ideal: 1080,
//                 },
//               },

//               audio: false,
//             }
//           );
//       } catch {
//         /*
//          * Some browsers don't support exact
//          * facingMode.
//          *
//          * Fallback to ideal.
//          */

//         mediaStream =
//           await navigator.mediaDevices.getUserMedia(
//             {
//               video: {
//                 facingMode: {
//                   ideal: mode,
//                 },

//                 width: {
//                   ideal: 1920,
//                 },

//                 height: {
//                   ideal: 1080,
//                 },
//               },

//               audio: false,
//             }
//           );
//       }

//       streamRef.current =
//         mediaStream;

//       setFacingMode(mode);

//       /*
//        * IMPORTANT:
//        *
//        * We only set state here.
//        *
//        * The useEffect above attaches the
//        * stream to the video after React
//        * renders the video element.
//        */

//       setStream(mediaStream);
//     } catch (error) {
//       console.error(
//         "Camera error:",
//         error
//       );

//       toast.error(
//         "Camera not working or permission denied"
//       );

//       setStream(null);
//     } finally {
//       setCameraLoading(false);
//     }
//   };

//   // ============================================================
//   // FLIP CAMERA
//   // ============================================================

//   const flipCamera = async () => {
//     const newMode =
//       facingMode === "user"
//         ? "environment"
//         : "user";

//     await startCamera(newMode);
//   };

//   // ============================================================
//   // FLASH
//   // ============================================================

//   const toggleFlash = async () => {
//     if (!streamRef.current) return;

//     const videoTrack =
//       streamRef.current.getVideoTracks()[0];

//     if (!videoTrack) return;

//     const capabilities =
//       videoTrack.getCapabilities?.();

//     if (
//       capabilities &&
//       "torch" in capabilities
//     ) {
//       try {
//         await videoTrack.applyConstraints({
//           advanced: [
//             {
//               torch: !flashEnabled,
//             } as MediaTrackConstraintSet,
//           ],
//         });

//         setFlashEnabled(
//           !flashEnabled
//         );
//       } catch (error) {
//         console.error(
//           "Flash error:",
//           error
//         );

//         toast.error(
//           "Flash is not supported on this camera"
//         );
//       }
//     } else {
//       toast.error(
//         "Flash is not supported on this device"
//       );
//     }
//   };

//   // ============================================================
//   // CAPTURE
//   // ============================================================

//   const captureImage = () => {
//     if (
//       !videoRef.current ||
//       !canvasRef.current ||
//       !activeDoc
//     ) {
//       return;
//     }

//     const video = videoRef.current;
//     const canvas = canvasRef.current;

//     if (
//       !video.videoWidth ||
//       !video.videoHeight
//     ) {
//       toast.error(
//         "Camera is not ready yet"
//       );

//       return;
//     }

//     canvas.width =
//       video.videoWidth;

//     canvas.height =
//       video.videoHeight;

//     const ctx =
//       canvas.getContext("2d");

//     if (!ctx) {
//       toast.error(
//         "Unable to capture image"
//       );

//       return;
//     }

//     /*
//      * DO NOT mirror the actual captured
//      * document.
//      *
//      * Even though front camera preview
//      * looks mirrored, saved image remains
//      * normal.
//      */

//     ctx.drawImage(
//       video,
//       0,
//       0,
//       canvas.width,
//       canvas.height
//     );

//     canvas.toBlob(
//       async (blob) => {
//         if (!blob) {
//           toast.error(
//             "Failed to capture image"
//           );

//           return;
//         }

//         const newImages: ImagesState = {
//           ...images,
//           [activeDoc]: blob,
//         };

//         setImages(newImages);

//         await saveImagesToLocalStorage(
//           newImages
//         );

//         setPreview(
//           URL.createObjectURL(blob)
//         );

//         stopCamera();
//       },
//       "image/jpeg",
//       0.92
//     );
//   };

//   // ============================================================
//   // GALLERY
//   // ============================================================

//   const openGallery = () => {
//     fileInputRef.current?.click();
//   };

//   const handleGalleryChange =
//     async (file: File | null) => {
//       if (!file || !activeDoc) {
//         return;
//       }

//       if (
//         !file.type.startsWith(
//           "image/"
//         )
//       ) {
//         toast.error(
//           "Please select an image file"
//         );

//         return;
//       }

//       const newImages: ImagesState = {
//         ...images,
//         [activeDoc]: file,
//       };

//       setImages(newImages);

//       await saveImagesToLocalStorage(
//         newImages
//       );

//       setPreview(
//         URL.createObjectURL(file)
//       );

//       if (fileInputRef.current) {
//         fileInputRef.current.value =
//           "";
//       }
//     };

//   // ============================================================
//   // SELECT DOCUMENT
//   // ============================================================

//   const selectDocument = (
//     doc: DocumentType
//   ) => {
//     setActiveDoc(doc);

//     if (images[doc]) {
//       setPreview(
//         URL.createObjectURL(
//           images[doc] as Blob
//         )
//       );
//     } else {
//       setPreview("");
//     }
//   };

//   // ============================================================
//   // REMOVE
//   // ============================================================

//   const removeImage = (
//     doc: DocumentType
//   ) => {
//     const newImages: ImagesState = {
//       ...images,
//       [doc]: null,
//     };

//     setImages(newImages);

//     clearLocalStorageImage(doc);

//     setPreview("");
//     setActiveDoc(null);

//     if (
//       !newImages.license &&
//       !newImages.passport
//     ) {
//       setIsUploaded(false);
//     }

//     toast.success(
//       `${doc === "license"
//         ? "Driving License"
//         : "Passport"
//       } removed`
//     );
//   };

//   // ============================================================
//   // RETAKE
//   // ============================================================

//   const handleRetake = () => {
//     setPreview("");

//     if (activeDoc) {
//       startCamera();
//     }
//   };

//   // ============================================================
//   // SAVE PREVIEW
//   // ============================================================

//   const handleSavePreview = () => {
//     setPreview("");
//     setActiveDoc(null);
//   };

//   // ============================================================
//   // SUBMIT
//   // ============================================================

//   const handleSubmitAll = async () => {
//     if (
//       !images.license &&
//       !images.passport
//     ) {
//       toast.error(
//         "Upload at least one document"
//       );

//       return;
//     }

//     if (!id) {
//       toast.error(
//         "Party ID is missing"
//       );

//       return;
//     }

//     setLoading(true);

//     try {
//       const licenseBase64 =
//         images.license
//           ? await compressToBase64(
//             images.license
//           )
//           : null;

//       const passportBase64 =
//         images.passport
//           ? await compressToBase64(
//             images.passport
//           )
//           : null;

//       const controller =
//         new AbortController();

//       const timeout = setTimeout(
//         () => controller.abort(),
//         15000
//       );

//       const res = await fetch(
//         "https://realtorparth.ca/api/transactions/parties/upload-documents",
//         {
//           method: "POST",

//           headers: {
//             "Content-Type":
//               "application/json",
//           },

//           body: JSON.stringify({
//             partyId: id,
//             licenseImage:
//               licenseBase64,
//             passportImage:
//               passportBase64,
//           }),

//           signal: controller.signal,
//         }
//       );

//       clearTimeout(timeout);

//       let data;

//       try {
//         data = await res.json();
//       } catch {
//         throw new Error(
//           "Invalid server response"
//         );
//       }

//       if (!res.ok) {
//         throw new Error(
//           data?.message ||
//           `Error ${res.status}`
//         );
//       }

//       if (!data.success) {
//         throw new Error(
//           data.message ||
//           "Upload failed"
//         );
//       }

//       toast.success(
//         "Documents uploaded ✅"
//       );

//       setIsUploaded(true);

//       localStorage.removeItem(
//         storageKey
//       );
//     } catch (err: any) {
//       console.error(err);

//       if (
//         err.name === "AbortError"
//       ) {
//         toast.error(
//           "Upload timeout"
//         );
//       } else if (
//         err.name === "TypeError"
//       ) {
//         toast.error(
//           "Server Down or Network error"
//         );
//       } else {
//         toast.error(
//           err.message ||
//           "Image too large or server error"
//         );
//       }
//     } finally {
//       setLoading(false);
//     }
//   };

//   // ============================================================
//   // CLEANUP
//   // ============================================================

//   useEffect(() => {
//     return () => {
//       if (streamRef.current) {
//         streamRef.current
//           .getTracks()
//           .forEach((track) =>
//             track.stop()
//           );

//         streamRef.current = null;
//       }
//     };
//   }, []);

//   // ============================================================
//   // UI
//   // ============================================================

//   return (
//     <div className="min-h-screen bg-gray-50">

//       {/* ======================================================
//           PAGE HEADER
//       ======================================================= */}

//       <div className="border-b bg-white px-6 py-4">
//         <h2 className="text-lg font-semibold text-center">
//           Complete Your Verification
//         </h2>
//       </div>

//       {/* ======================================================
//           CONTENT
//       ======================================================= */}

//       <div className="w-full px-4 sm:px-6 py-6">

//         <div className="w-full max-w-4xl mx-auto bg-white rounded-xl shadow border border-gray-200 text-gray-800 overflow-hidden">

//           {/* HEADER */}

//           <div className="px-4 py-3 border-b border-gray-200">

//             <h2 className="text-sm font-semibold">
//               Upload Identity Documents
//             </h2>

//             <p className="text-xs text-gray-500 mt-1">
//               Upload at least one identity
//               document (Driving License or
//               Passport) to continue
//               verification.
//             </p>

//           </div>

//           {/* ==================================================
//               DOCUMENT SELECTION
//           =================================================== */}

//           {!activeDoc && (
//             <div className="px-4 py-4 space-y-4">

//               {[
//                 {
//                   key: "license" as DocumentType,
//                   title: "Driving License",
//                   desc: "Upload your driving license",
//                 },
//                 {
//                   key: "passport" as DocumentType,
//                   title: "Passport",
//                   desc: "Upload your passport page",
//                 },
//               ].map((doc) => {

//                 const img =
//                   images[doc.key];

//                 return (
//                   <div
//                     key={doc.key}
//                     className="space-y-2"
//                   >

//                     <button
//                       type="button"
//                       onClick={() =>
//                         selectDocument(
//                           doc.key
//                         )
//                       }
//                       className="w-full bg-gray-100 hover:bg-gray-200 p-3 rounded-lg text-left transition"
//                     >

//                       <div className="flex justify-between items-center">

//                         <span className="text-sm font-medium">
//                           {doc.title}
//                         </span>

//                         {img && (
//                           <span className="text-green-600 text-xs font-medium">
//                             ✔ Uploaded
//                           </span>
//                         )}

//                       </div>

//                       <p className="text-xs text-gray-500 mt-1">
//                         {doc.desc}
//                       </p>

//                     </button>

//                     {img && (
//                       <div className="relative">

//                         <img
//                           src={URL.createObjectURL(
//                             img
//                           )}
//                           alt={doc.title}
//                           className="w-full h-[240px] object-contain bg-gray-100 rounded border"
//                         />

//                         <button
//                           type="button"
//                           onClick={() =>
//                             removeImage(
//                               doc.key
//                             )
//                           }
//                           className="absolute top-2 right-2 w-9 h-9 rounded-full bg-red-600 hover:bg-red-700 text-white flex items-center justify-center shadow-lg"
//                         >
//                           ✕
//                         </button>

//                       </div>
//                     )}

//                   </div>
//                 );
//               })}

//             </div>
//           )}

//           {/* ==================================================
//     FULL SCREEN CAMERA
// =================================================== */}

//           {activeDoc && !preview && stream && (
//             <div className="fixed inset-0 z-[9999] bg-black">

//               {/* ================================================
//         LIVE CAMERA
//     ================================================= */}

//               <div className="absolute inset-0 overflow-hidden">

//                 <video
//                   ref={videoRef}
//                   autoPlay
//                   playsInline
//                   muted
//                   className={`absolute inset-0 w-full h-full object-cover ${facingMode === "user"
//                       ? "scale-x-[-1]"
//                       : ""
//                     }`}
//                 />

//                 {/* ================================================
//           TOP GRADIENT
//       ================================================= */}

//                 <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-black/80 via-black/30 to-transparent pointer-events-none" />

//                 {/* ================================================
//           TOP CONTROLS
//       ================================================= */}

//                 <div className="absolute top-0 left-0 right-0 z-20 pt-[env(safe-area-inset-top)]">

//                   <div className="px-5 pt-5 flex items-center justify-between">

//                     {/* CLOSE */}

//                     <button
//                       type="button"
//                       onClick={stopCamera}
//                       className="w-11 h-11 rounded-full bg-black/40 backdrop-blur-md border border-white/20 text-white flex items-center justify-center text-xl active:scale-90 transition"
//                     >
//                       ✕
//                     </button>

//                     {/* CAMERA NAME */}

//                     <div className="px-4 py-2 rounded-full bg-black/40 backdrop-blur-md border border-white/20 text-white text-sm font-medium">
//                       {facingMode === "user"
//                         ? "Front Camera"
//                         : "Rear Camera"}
//                     </div>

//                     {/* FLASH */}

//                     <button
//                       type="button"
//                       onClick={toggleFlash}
//                       className={`w-11 h-11 rounded-full backdrop-blur-md border border-white/20 flex items-center justify-center text-xl active:scale-90 transition ${flashEnabled
//                           ? "bg-white text-black"
//                           : "bg-black/40 text-white"
//                         }`}
//                     >
//                       ⚡
//                     </button>

//                   </div>

//                 </div>

//                 {/* ================================================
//           DOCUMENT SCANNING FRAME
//       ================================================= */}

//                 <div className="absolute inset-0 flex items-center justify-center pointer-events-none">

//                   <div className="relative w-[88vw] max-w-[700px] aspect-[1.58/1]">

//                     {/* TOP LEFT */}

//                     <div className="absolute left-0 top-0 w-12 h-12 border-l-[3px] border-t-[3px] border-white rounded-tl-xl" />

//                     {/* TOP RIGHT */}

//                     <div className="absolute right-0 top-0 w-12 h-12 border-r-[3px] border-t-[3px] border-white rounded-tr-xl" />

//                     {/* BOTTOM LEFT */}

//                     <div className="absolute left-0 bottom-0 w-12 h-12 border-l-[3px] border-b-[3px] border-white rounded-bl-xl" />

//                     {/* BOTTOM RIGHT */}

//                     <div className="absolute right-0 bottom-0 w-12 h-12 border-r-[3px] border-b-[3px] border-white rounded-br-xl" />

//                     {/* CENTER INSTRUCTION */}

//                     <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">

//                       <div className="bg-black/50 backdrop-blur-md text-white text-sm px-5 py-2.5 rounded-full whitespace-nowrap">
//                         Align document inside frame
//                       </div>

//                     </div>

//                   </div>

//                 </div>

//                 {/* ================================================
//           BOTTOM GRADIENT
//       ================================================= */}

//                 <div className="absolute inset-x-0 bottom-0 h-64 bg-gradient-to-t from-black via-black/60 to-transparent pointer-events-none" />

//                 {/* ================================================
//           BOTTOM CAMERA CONTROLS
//       ================================================= */}

//                 <div className="absolute bottom-0 left-0 right-0 z-20 pb-[calc(env(safe-area-inset-bottom)+24px)]">

//                   <div className="px-8">

//                     <div className="flex items-center justify-between">

//                       {/* GALLERY */}

//                       <button
//                         type="button"
//                         onClick={openGallery}
//                         className="w-12 h-12 rounded-full bg-white/15 backdrop-blur-md border border-white/30 text-white flex items-center justify-center text-xl active:scale-90 transition"
//                       >
//                         🖼️
//                       </button>

//                       {/* ==========================================
//                 SHUTTER
//             =========================================== */}

//                       <button
//                         type="button"
//                         onClick={captureImage}
//                         className="w-[88px] h-[88px] rounded-full border-[5px] border-white flex items-center justify-center active:scale-90 transition-transform"
//                       >
//                         <span className="w-[70px] h-[70px] rounded-full bg-white" />
//                       </button>

//                       {/* ==========================================
//                 FLIP CAMERA
//             =========================================== */}

//                       <button
//                         type="button"
//                         onClick={flipCamera}
//                         className="w-12 h-12 rounded-full bg-white/15 backdrop-blur-md border border-white/30 text-white flex items-center justify-center text-2xl active:scale-90 transition"
//                       >
//                         🔄
//                       </button>

//                     </div>

//                     {/* CAMERA MODE */}

//                     <div className="text-center text-white text-xs font-semibold tracking-widest mt-5">
//                       PHOTO
//                     </div>

//                   </div>

//                 </div>

//               </div>

//             </div>
//           )}

//           {/* ==================================================
//     CAMERA START SCREEN
// =================================================== */}

//           {activeDoc && !preview && !stream && (
//             <div className="px-4 py-4 space-y-3">

//               <button
//                 type="button"
//                 disabled={cameraLoading}
//                 onClick={() => startCamera()}
//                 className="w-full bg-[#B8860B] hover:bg-[#a57909] disabled:opacity-60 text-white py-3 rounded-lg text-sm font-medium"
//               >
//                 {cameraLoading
//                   ? "Opening Camera..."
//                   : "📷 Use Camera"}
//               </button>

//               <button
//                 type="button"
//                 onClick={openGallery}
//                 className="w-full bg-gray-100 hover:bg-gray-200 py-3 rounded-lg text-sm border"
//               >
//                 🖼 Upload from Device
//               </button>

//               <button
//                 type="button"
//                 onClick={() => setActiveDoc(null)}
//                 className="text-sm text-gray-500 hover:text-gray-800"
//               >
//                 ← Back
//               </button>

//             </div>
//           )}

//           {/* ==================================================
//               PREVIEW
//           =================================================== */}

//           {preview && activeDoc && (
//             <div className="p-4 space-y-4">

//               <div className="relative bg-gray-100 rounded-xl overflow-hidden border">

//                 <img
//                   src={preview}
//                   alt="Document preview"
//                   className="w-full max-h-[420px] object-contain"
//                 />

//                 {/* REMOVE */}

//                 <button
//                   type="button"
//                   onClick={() =>
//                     removeImage(
//                       activeDoc
//                     )
//                   }
//                   className="absolute top-3 right-3 w-10 h-10 rounded-full bg-red-600 hover:bg-red-700 text-white flex items-center justify-center shadow-lg"
//                 >
//                   ✕
//                 </button>

//               </div>

//               <div className="flex gap-3">

//                 <button
//                   type="button"
//                   onClick={
//                     handleRetake
//                   }
//                   className="flex-1 bg-gray-100 hover:bg-gray-200 py-3 rounded-lg text-sm border font-medium"
//                 >
//                   📷 Retake
//                 </button>

//                 <button
//                   type="button"
//                   onClick={
//                     handleSavePreview
//                   }
//                   className="flex-1 bg-green-600 hover:bg-green-700 text-white py-3 rounded-lg text-sm font-medium"
//                 >
//                   ✓ Save
//                 </button>

//               </div>

//             </div>
//           )}

//           {/* ==================================================
//               FINAL ACTIONS
//           =================================================== */}

//           {(images.license ||
//             images.passport) &&
//             !activeDoc &&
//             !preview && (

//               <div className="px-4 py-4 border-t space-y-3">

//                 <button
//                   type="button"
//                   onClick={
//                     handleSubmitAll
//                   }
//                   disabled={loading}
//                   className={`w-full bg-[#B8860B] hover:bg-[#a57909] text-white py-3 rounded-lg text-sm font-medium ${loading
//                       ? "opacity-60 cursor-not-allowed"
//                       : ""
//                     }`}
//                 >
//                   {loading
//                     ? "Uploading..."
//                     : "Submit Documents"}
//                 </button>

//                 {isUploaded && (
//                   <button
//                     type="button"
//                     onClick={() =>
//                       navigate(
//                         `/party/fintrac/${id}`
//                       )
//                     }
//                     className="w-full bg-gray-100 hover:bg-gray-200 py-3 rounded-lg text-sm border font-medium"
//                   >
//                     Next →
//                   </button>
//                 )}

//               </div>
//             )}

//           {/* ==================================================
//               INPUT
//           =================================================== */}

//           <input
//             ref={fileInputRef}
//             type="file"
//             accept="image/*"
//             hidden
//             onChange={(e) =>
//               handleGalleryChange(
//                 e.target.files?.[0] ||
//                 null
//               )
//             }
//           />

//           <canvas
//             ref={canvasRef}
//             className="hidden"
//           />

//         </div>
//       </div>
//     </div>
//   );
// }