import React, { useState, useEffect } from "react";
import JSZip from "jszip";
import { saveAs } from "file-saver";
import axios from "axios";
import toast from "react-hot-toast";

type DesignType =
    | "social-portrait"
    | "social-landscape"
    | "blog-portrait"
    | "blog-landscape"
    | "social-portrait2"
    | "social-landscape2";

export default function ImageDesigner() {
    const [files, setFiles] = useState<File[]>([]);
    const [design, setDesign] = useState<DesignType>("social-portrait");
    const [generatedImages, setGeneratedImages] = useState<string[]>([]);
    const [zipBlob, setZipBlob] = useState<Blob | null>(null);
    const [dragging, setDragging] = useState(false);

    const [showBrandModal, setShowBrandModal] = useState(false);


    const API_URL = "https://realtorparth.ca";

    const [agentName, setAgentName] = useState("");
    const [agentPhone, setAgentPhone] = useState("");

    const [agentImage, setAgentImage] =
        useState<File | null>(null);

    const [brokerLogo, setBrokerLogo] =
        useState<File | null>(null);

    const [goldenBrokerLogo, setGoldenBrokerLogo] =
        useState<File | null>(null);

    const [savedGoldenBrokerLogo, setSavedGoldenBrokerLogo] =
        useState("");

    const [savedAgentImage, setSavedAgentImage] =
        useState("");

    const [savedBrokerLogo, setSavedBrokerLogo] =
        useState("");

    const [savingBranding, setSavingBranding] =
        useState(false);



    const loadBranding = async () => {

        try {

            const adminEmail =
                localStorage.getItem(
                    "adminEmail"
                );

            if (!adminEmail)
                return;

            const res =
                await axios.get(
                    `${API_URL}/api/design-branding/${adminEmail}`
                );

            const branding =
                res.data.branding;

            if (!branding)
                return;

            setAgentName(
                branding.agentName || ""
            );

            setAgentPhone(
                branding.phone || ""
            );

            setSavedAgentImage(
                branding.agentImage || ""
            );

            setSavedGoldenBrokerLogo(
                branding.goldenBrokerageLogo || ""
            );

            setSavedBrokerLogo(
                branding.brokerageLogo || ""
            );

        } catch (err) {

            console.error(err);
        }
    };


    useEffect(() => {
        loadBranding();
    }, []);


    const saveBranding = async () => {

        try {

            setSavingBranding(true);

            const formData =
                new FormData();

            formData.append(
                "adminEmail",
                localStorage.getItem(
                    "adminEmail"
                ) || ""
            );

            formData.append(
                "agentName",
                agentName
            );

            formData.append(
                "phone",
                agentPhone
            );

            if (agentImage) {

                formData.append(
                    "agentImage",
                    agentImage
                );
            }

            if (brokerLogo) {

                formData.append(
                    "brokerageLogo",
                    brokerLogo
                );
            }

            if (goldenBrokerLogo) {
                formData.append(
                    "goldenBrokerageLogo",
                    goldenBrokerLogo
                );
            }

            await axios.post(
                `${API_URL}/api/design-branding/save`,
                formData
            );

            await loadBranding();

            setShowBrandModal(false);

            toast.success(
                "Brand settings saved successfully"
            );

        } catch (err) {

            console.error(err);

            toast.error(
                "Failed to save brand settings"
            );

        } finally {

            setSavingBranding(false);
        }
    };

    const deleteBranding = async () => {
        try {
            const adminEmail = localStorage.getItem("adminEmail");
            await axios.delete(`${API_URL}/api/design-branding/${adminEmail}`);
            setAgentName("");
            setAgentPhone("");
            setAgentImage(null);
            setBrokerLogo(null);
            setSavedAgentImage("");
            setSavedBrokerLogo("");
            setGoldenBrokerLogo(null);
            setSavedGoldenBrokerLogo("");
            toast.success("Branding deleted successfully");
        } catch (err) {
            console.error(err);
        }
    };

    const handleDrop = (
        e: React.DragEvent<HTMLDivElement>
    ) => {
        e.preventDefault();
        e.stopPropagation();
        setDragging(false);
        setGeneratedImages([]);
        setZipBlob(null);
        const droppedFiles =
            Array.from(
                e.dataTransfer.files
            ).filter((file) =>
                file.type.startsWith(
                    "image/"
                )
            );

        if (droppedFiles.length) {
            setFiles((prev) => [
                ...prev,
                ...droppedFiles,
            ]);
        }
    };
    const handleFiles = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (!e.target.files) return;
        setFiles(Array.from(e.target.files));
        setGeneratedImages([]);
        setZipBlob(null);
    };

    const loadImage = (
        src: string
    ): Promise<HTMLImageElement> =>
        new Promise(
            (
                resolve,
                reject
            ) => {
                const img = new Image();
                img.onload = () => resolve(img);
                img.onerror = () =>
                    reject(
                        new Error(
                            `Failed to load ${src}`
                        )
                    );
                img.src = src;
            }
        );

    const fileToImage = (file: File): Promise<HTMLImageElement> =>
        new Promise((resolve) => {
            const reader = new FileReader();
            reader.onload = () => {
                const img = new Image();
                img.onload = () => resolve(img);
                img.src = reader.result as string;
            };
            reader.readAsDataURL(file);
        });

    const hasBrandSettings = () => {
        return (
            agentName?.trim() &&
            agentPhone?.trim() &&
            savedAgentImage &&
            savedBrokerLogo &&
            savedGoldenBrokerLogo
        );
    };

    const handleGenerateClick = () => {
        if (!hasBrandSettings()) {
            toast.error("Please complete Brand Settings first");
            setShowBrandModal(true);
            return;
        }
        generateZip();
    };


    function drawImageCover(
        ctx: CanvasRenderingContext2D,
        img: HTMLImageElement,
        x: number,
        y: number,
        w: number,
        h: number
    ) {
        const scale = Math.max(
            w / img.width,
            h / img.height
        );

        const newWidth =
            img.width * scale;

        const newHeight =
            img.height * scale;

        const offsetX =
            x + (w - newWidth) / 2;

        const offsetY =
            y + (h - newHeight) / 2;

        ctx.drawImage(
            img,
            offsetX,
            offsetY,
            newWidth,
            newHeight
        );
    }

    const generateZip = async () => {
        try {
            console.log("🚀 Starting generation");
            if (!files.length) {
                toast.error("Please upload at least one image");
                return;
            }
            if (!savedAgentImage) {
                toast.error("Please upload an agent photo in Brand Settings");
                return;
            }
            if (!savedBrokerLogo) {
                toast.error("Please upload a White & Black logo");
                return;
            }
            if (!savedGoldenBrokerLogo) {
                toast.error("Please upload a Golden & Black logo");
                return;
            }

            const zip = new JSZip();
            const previewImages: string[] = [];
            // ===============================
            // LOAD ASSETS
            // ===============================

            const agent = await loadImage(
                savedAgentImage || "/agent222.png"
            );
            const logo = await loadImage(
                design.startsWith("social")
                    ? (
                        savedBrokerLogo ||
                        "/diamond_realty.jpeg"
                    )
                    : (
                        savedGoldenBrokerLogo ||
                        "/diamond_realty2.jpeg"
                    )
            );
            const displayName =
                (
                    agentName ||
                    "PARTH BRAHMBHATT"
                ).toUpperCase();
            const displayPhone = agentPhone || "403-439-1555";

            console.log("✅ Assets loaded");
            // ===============================
            // LOOP IMAGES
            // ===============================
            for (let i = 0; i < files.length; i++) {
                console.log(`🖼 Processing ${i + 1}/${files.length}`);
                const img = await fileToImage(files[i]);
                const canvas = document.createElement("canvas");
                const ctx = canvas.getContext("2d");
                if (!ctx) {
                    throw new Error(
                        "Canvas context unavailable"
                    );
                }
                ctx.imageSmoothingEnabled = true;
                ctx.imageSmoothingQuality = "high";
                // ===============================
                // SOCIAL DESIGN
                // ===============================
                if (design === "social-portrait") {
                    canvas.width = 1080;
                    canvas.height = 1350;
                    // BACKGROUND
                    // ctx.drawImage(
                    //     img,
                    //     0,
                    //     0,
                    //     1080,
                    //     1350
                    // );
                    drawImageCover(
                        ctx,
                        img,
                        0,
                        0,
                        1080,
                        1350
                    );
                    // ==================================
                    // REALTOR IMAGE
                    // ==================================
                    const agentHeight = 900;
                    const agentWidth = (agent.width / agent.height) * agentHeight;
                    ctx.drawImage(
                        agent,
                        1080 - agentWidth + 120, // move right/left
                        400,                     // move up/down
                        agentWidth,
                        agentHeight
                    );
                    // ==================================
                    // FOOTER LEFT
                    // ==================================
                    ctx.fillStyle = "#ffffff";
                    ctx.fillRect(
                        0,
                        1150,
                        360,
                        200
                    );
                    // ==================================
                    // FOOTER RIGHT
                    // ==================================
                    ctx.fillStyle = "#111111";
                    ctx.fillRect(
                        360,
                        1150,
                        720,
                        200
                    );
                    // DIVIDER
                    ctx.fillStyle = "#2b2b2b";
                    ctx.fillRect(
                        360,
                        1150,
                        2,
                        200
                    );
                    // ==================================
                    // LOGO
                    // ==================================
                    ctx.drawImage(
                        logo,
                        0,
                        1155,
                        360,
                        190
                    );
                    // ==================================
                    // CONTACT INFO
                    // ==================================
                    ctx.textAlign = "center";
                    ctx.fillStyle = "#ffffff";
                    ctx.font = "700 44px Arial";
                    ctx.fillText(
                        displayPhone,
                        720,
                        1235
                    );
                    ctx.font = "800 48px Arial";
                    ctx.fillText(
                        displayName,
                        720,
                        1298
                    );
                    ctx.fillStyle = "#d4d4d4";
                    ctx.font = "500 24px Arial";
                    ctx.fillText(
                        "REALTOR",
                        720,
                        1340
                    );
                }

                else if (design === "social-landscape") {
                    canvas.width = 1200;
                    canvas.height = 800;
                    // ctx.drawImage(
                    //     img,
                    //     0,
                    //     0,
                    //     1200,
                    //     800
                    // );
                    drawImageCover(
                        ctx,
                        img,
                        0,
                        0,
                        1200,
                        800
                    );
                    // REALTOR (larger)
                    ctx.drawImage(
                        agent,
                        730, // was 780
                        120, // was 220
                        540, // was 420
                        720  // was 560
                    );
                    // FOOTER LEFT
                    ctx.fillStyle = "#ffffff";
                    ctx.fillRect(
                        0,
                        650,
                        320,
                        150
                    );
                    // FOOTER RIGHT
                    ctx.fillStyle = "#111111";
                    ctx.fillRect(
                        320,
                        650,
                        880,
                        150
                    );
                    // DIVIDER
                    ctx.fillStyle = "#2b2b2b";
                    ctx.fillRect(
                        320,
                        650,
                        2,
                        150
                    );
                    // LOGO
                    ctx.drawImage(
                        logo,
                        0,
                        650,
                        320,
                        150
                    );
                    // TEXT
                    ctx.textAlign = "center";
                    ctx.fillStyle = "#ffffff";
                    ctx.font = "700 30px Arial";
                    ctx.fillText(
                        displayPhone,
                        760,
                        700
                    );
                    ctx.font = "800 38px Arial";
                    ctx.fillText(
                        displayName,
                        760,
                        745
                    );
                    ctx.font = "600 22px Arial";
                    ctx.fillText(
                        "REALTOR",
                        760,
                        785
                    );
                }
                // ===============================
                // BLOG DESIGN
                // ===============================
                else if (design === "blog-landscape") {
                    canvas.width = 1200;
                    canvas.height = 800;
                    // ctx.drawImage(
                    //     img,
                    //     0,
                    //     0,
                    //     1200,
                    //     800
                    // );
                    drawImageCover(
                        ctx,
                        img,
                        0,
                        0,
                        1200,
                        800
                    );
                    // REALTOR
                    ctx.drawImage(
                        agent,
                        730, // was 780
                        120, // was 220
                        540, // was 420
                        720  // was 560
                    );
                    // FOOTER LEFT
                    ctx.fillStyle = "#ffffff";
                    ctx.fillRect(
                        0,
                        650,
                        320,
                        150
                    );
                    // FOOTER RIGHT
                    ctx.fillStyle = "#111111";
                    ctx.fillRect(
                        320,
                        650,
                        880,
                        150
                    );
                    // DIVIDER
                    ctx.fillStyle = "#2b2b2b";
                    ctx.fillRect(
                        320,
                        650,
                        2,
                        150
                    );
                    // LOGO
                    ctx.drawImage(
                        logo,
                        0,
                        650,
                        320,
                        150
                    );
                    // TEXT
                    ctx.textAlign = "center";
                    ctx.fillStyle = "#d6a72b";
                    ctx.font = "700 30px Arial";
                    ctx.fillText(
                        // "403-439-1555",
                        displayPhone,
                        760,
                        700
                    );
                    ctx.font = "800 38px Arial";
                    ctx.fillText(
                        // "PARTH BRAHMBHATT",
                        displayName,
                        760,
                        745
                    );
                    ctx.font = "600 22px Arial";
                    ctx.fillText(
                        "REALTOR",
                        760,
                        785
                    );
                }
                else if (design === "blog-portrait") {
                    canvas.width = 1080;
                    canvas.height = 1350;
                    // BACKGROUND
                    // ctx.drawImage(
                    //     img,
                    //     0,
                    //     0,
                    //     1080,
                    //     1350
                    // );
                    drawImageCover(
                        ctx,
                        img,
                        0,
                        0,
                        1080,
                        1350
                    );
                    // ==================================
                    // REALTOR IMAGE
                    // ==================================
                    const agentHeight = 900;
                    const agentWidth = (agent.width / agent.height) * agentHeight;
                    ctx.drawImage(
                        agent,
                        1080 - agentWidth + 120,
                        400,
                        agentWidth,
                        agentHeight
                    );
                    // ==================================
                    // FOOTER LEFT
                    // ==================================
                    ctx.fillStyle = "#ffffff";
                    ctx.fillRect(
                        0,
                        1150,
                        360,
                        200
                    );
                    // ==================================
                    // FOOTER RIGHT
                    // ==================================
                    ctx.fillStyle = "#111111";
                    ctx.fillRect(
                        360,
                        1150,
                        720,
                        200
                    );
                    // DIVIDER
                    ctx.fillStyle = "#2b2b2b";
                    ctx.fillRect(
                        360,
                        1150,
                        2,
                        200
                    );
                    // ==================================
                    // LOGO
                    // ==================================
                    ctx.drawImage(
                        logo,
                        0,
                        1150,
                        365,
                        200
                    );

                    // ==================================
                    // CONTACT INFO
                    // ==================================
                    ctx.textAlign = "center";
                    ctx.fillStyle = "#d6a72b";
                    ctx.font = "700 44px Arial";
                    ctx.fillText(
                        // "403-439-1555",
                        displayPhone,
                        720,
                        1235
                    );
                    ctx.font = "800 48px Arial";
                    ctx.fillText(
                        // "PARTH BRAHMBHATT",
                        displayName,
                        720,
                        1298
                    );
                    ctx.font = "500 24px Arial";
                    ctx.fillText(
                        "REALTOR",
                        720,
                        1340
                    );
                } 


                else if (design === "social-portrait2") {
                    canvas.width = 1080;
                    canvas.height = 1350;

                    // 1. BACKGROUND IMAGE
                    drawImageCover(
                        ctx,
                        img,
                        0,
                        0,
                        1080,
                        1350
                    );

                    // ==================================
                    // 2. FOOTER BACKGROUNDS 
                    // ==================================
                    // LEFT FOOTER (White box for logo)
                    ctx.fillStyle = "#ffffff";
                    ctx.fillRect(0, 1160, 280, 190);

                    // RIGHT FOOTER (Brand deep brown)
                    ctx.fillStyle = "#4b2b2b";
                    ctx.fillRect(280, 1160, 800, 190);

                    // ==================================
                    // 3. LOGO (Drawn over white area)
                    // ==================================
                    ctx.drawImage(
                        logo,
                        12,                // Left offset
                        1168,              // Top offset
                        255,               // Scaled width
                        175                // Scaled height
                    );

                    // ==================================
                    // 4. CONTACT INFO (Left side of the brown block)
                    // ==================================
                    ctx.textAlign = "left";
                    ctx.fillStyle = "#ffffff";

                    // NAME 
                    ctx.font = "800 38px Arial, Helvetica, sans-serif";
                    ctx.fillText(
                        displayName.toUpperCase(),
                        315,
                        1220
                    );

                    // ROLE
                    ctx.font = "400 30px Arial, Helvetica, sans-serif";
                    ctx.fillText(
                        "Realtor",
                        450,
                        1272
                    );

                    // PHONE
                    ctx.font = "500 38px Arial, Helvetica, sans-serif";
                    ctx.fillText(
                        displayPhone,
                        380,
                        1325
                    );

                    // ==================================
                    // 5. REALTOR IMAGE (Scaled up to crop cleanly at chest / first blazer button level)
                    // ==================================
                    const agentHeight = 580; // Increased from 640 to 880 to zoom in on his upper body/chest
                    const agentWidth = (agent.width / agent.height) * agentHeight;
                    ctx.drawImage(
                        agent,
                        650,                          // Adjusted X position slightly left to match the larger width gracefully
                        canvas.height - agentHeight,  // Aligns his base way below canvas so he crops right at the chest button level
                        agentWidth,
                        agentHeight
                    );
                } 

                else if (design === "social-landscape2") {

                    canvas.width = 1200;
                    canvas.height = 800;

                    // ==================================
                    // BACKGROUND
                    // ==================================

                    drawImageCover(
                        ctx,
                        img,
                        0,
                        0,
                        1200,
                        800
                    );

                    // ==================================
                    // FOOTER
                    // ==================================

                    // White Logo Area
                    ctx.fillStyle = "#ffffff";
                    ctx.fillRect(
                        0,
                        650,
                        300,
                        150
                    );

                    // Brown Info Area
                    ctx.fillStyle = "#4b2b2b";
                    ctx.fillRect(
                        300,
                        650,
                        900,
                        150
                    );

                    // ==================================
                    // LOGO
                    // ==================================

                    ctx.drawImage(
                        logo,
                        8,
                        655,
                        285,
                        140
                    );

                    // ==================================
                    // TEXT
                    // ==================================

                    ctx.textAlign = "center";
                    ctx.fillStyle = "#ffffff";

                    // NAME
                    ctx.font = "800 34px Arial";

                    ctx.fillText(
                        displayName.toUpperCase(),
                        600,
                        695
                    );

                    // REALTOR
                    ctx.font = "400 30px Arial";

                    ctx.fillText(
                        "Realtor",
                        600,
                        735
                    );

                    // PHONE
                    ctx.font = "500 36px Arial";

                    ctx.fillText(
                        displayPhone,
                        600,
                        780
                    );

                    // ==================================
                    // REALTOR IMAGE
                    // ==================================

                    const agentHeight = 560;

                    const agentWidth =
                        (agent.width / agent.height) *
                        agentHeight;

                    ctx.drawImage(
                        agent,
                        740,
                        canvas.height - agentHeight,
                        agentWidth,
                        agentHeight
                    );
                }

                // ===============================
                // CREATE BLOB
                // ===============================
                const blob = await new Promise<Blob>(
                    (
                        resolve,
                        reject
                    ) => {
                        canvas.toBlob(
                            (
                                generatedBlob
                            ) => {
                                if (
                                    !generatedBlob
                                ) {
                                    reject(
                                        new Error(
                                            "Failed to generate image blob"
                                        )
                                    );
                                    return;
                                }
                                resolve(
                                    generatedBlob
                                );
                            },
                            "image/jpeg",
                            0.95
                        );
                    }
                );
                zip.file(
                    `image-${i + 1}.jpg`,
                    blob
                );
                const previewUrl = URL.createObjectURL(blob);
                previewImages.push(previewUrl);
            }

            // ===============================
            // ZIP
            // ===============================
            setGeneratedImages(previewImages);
            console.log("📦 Creating ZIP...");
            const zipBlob =
                await zip.generateAsync({
                    type: "blob",
                    compression: "DEFLATE",
                    compressionOptions: { level: 9 }
                });
            setZipBlob(zipBlob);
            toast.success(`${files.length} image(s) generated successfully`);
            console.log("✅ Preview Generated");
        } catch (err) {
            console.error("❌ ZIP ERROR:", err);
            toast.error(
                err instanceof Error
                    ? `Generation failed: ${err.message}`
                    : "Failed to generate images"
            );
        }
    };

    const designs = [
        {
            id: "social-portrait",
            title: "White & Black Portrait",
            // title: "Social Portrait",
            size: "1080 × 1350",
            preview: "/social-portrait.jpg",
        },
        {
            id: "social-landscape",
            title: "White & Black Landscape",
            // title: "Social Landscape",
            size: "1200 × 800",
            preview: "/social-landscape.jpg",
        },
        {
            id: "blog-portrait",
            title: "Golden & Black Portrait",
            // title: "Blog Portrait",
            size: "1080 × 1350",
            preview: "/blog-portrait.jpg",
        },
        {
            id: "blog-landscape",
            title: "Golden & Black Landscape",
            // title: "Blog Landscape",
            size: "1200 × 800",
            preview: "/blog-landscape.jpg",
        },
        {
            id: "social-portrait2",
            title: "Premium White & Brown Portrait",
            size: "1080 × 1350",
            preview: "/social-portrait2.jpg",
        },
                {
            id: "social-landscape2",
            title: "Premium White & Brown Landscape",
            // title: "Blog Landscape",
            size: "1200 × 800",
            preview: "/blog-landscape2.jpg",
        },
    ];


    return (
        <div className="min-h-screen bg-slate-50 p-6">
            <div className="max-w-7xl mx-auto">
                <div className="mb-8 flex flex-col md:flex-row md:items-center md:justify-between gap-4">

                    <div>
                        <h1 className="text-4xl font-bold text-slate-900">
                            Image Design Studio
                        </h1>

                        <p className="text-slate-500 mt-2">
                            Upload images, choose a template,
                            and download all generated designs.
                        </p>
                    </div>

                    <div className="flex items-center">
                        <button
                            onClick={() => setShowBrandModal(true)}
                            className="px-4 py-2 rounded-xl bg-slate-900 text-white hover:bg-slate-800 transition"
                        >
                            Brand Settings
                        </button>
                    </div>

                </div>



                {/* <div className="grid xl:grid-cols-3 gap-6"> */}
                <div className="space-y-8">

                    {/* LEFT */}
                    {/* <div className="xl:col-span-2 space-y-6"> */}
                    {/* RIGHT */}
                    <div className="space-y-6">


                        {/* UPLOAD */}
                        <div className="bg-white rounded-3xl p-4 sm:p-6 border shadow-sm">

                            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">

                                <div>

                                    <h2 className="text-lg sm:text-xl font-semibold text-slate-900">
                                        Upload Images
                                    </h2>

                                    <p className="text-sm text-slate-500 mt-1">
                                        Drag & drop or browse images from your computer
                                    </p>

                                </div>

                                {files.length > 0 && (

                                    <div className="self-start sm:self-auto px-3 py-1 rounded-xl bg-green-50 border border-green-200 text-green-700 text-sm font-medium">
                                        {files.length} Selected
                                    </div>

                                )}

                            </div>

                            <div
                                onDragEnter={(e) => {
                                    e.preventDefault();
                                    setDragging(true);
                                }}
                                onDragOver={(e) => {
                                    e.preventDefault();
                                    setDragging(true);
                                }}
                                onDragLeave={(e) => {
                                    e.preventDefault();
                                    setDragging(false);
                                }}
                                onDrop={handleDrop}
                                className={`border-2 border-dashed rounded-2xl min-h-[180px] sm:h-44 flex flex-col items-center justify-center cursor-pointer transition-all px-4 text-center ${dragging ? "border-blue-500 bg-blue-50" : "border-slate-300 hover:border-blue-400 hover:bg-slate-50"}`}
                            >

                                <input
                                    id="image-upload"
                                    multiple
                                    type="file"
                                    accept="image/*"
                                    onChange={handleFiles}
                                    className="hidden"
                                />

                                <label
                                    htmlFor="image-upload"
                                    className="w-full h-full flex flex-col items-center justify-center cursor-pointer"
                                >

                                    <div className="text-4xl sm:text-5xl mb-2">
                                        📷
                                    </div>

                                    <p className="font-medium text-slate-900 text-base sm:text-lg">
                                        Upload Images
                                    </p>

                                    <p className="text-sm text-slate-500 mt-1">
                                        Drag & drop or click to browse
                                    </p>

                                    <p className="text-xs text-slate-400 mt-2">
                                        JPG • PNG • WEBP
                                    </p>

                                </label>

                            </div>

                            {files.length > 0 && (

                                <div className="mt-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 rounded-2xl border bg-slate-50 px-4 py-3">

                                    <div>

                                        <p className="font-medium text-slate-900">
                                            Ready to Generate
                                        </p>

                                        <p className="text-sm text-slate-500">
                                            {files.length} image(s) uploaded
                                        </p>

                                    </div>

                                    <div className="self-start sm:self-auto px-3 py-1 rounded-xl bg-green-100 text-green-700 text-sm font-semibold">
                                        Ready
                                    </div>

                                </div>

                            )}

                        </div>

                        {/* DESIGNS */}
                        <div className="bg-white rounded-3xl sm:rounded-[32px] p-4 sm:p-6 lg:p-8 shadow-xl border border-slate-200">

                            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6 lg:mb-8">

                                <div>

                                    <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold text-slate-900">
                                        Select Design Template
                                    </h2>

                                    <p className="text-sm sm:text-base text-slate-500 mt-1 sm:mt-2">
                                        Choose a design style for all uploaded images.
                                    </p>

                                </div>

                                <div className="self-start sm:self-auto px-3 py-2 rounded-xl sm:rounded-2xl bg-blue-50 border border-blue-100 text-blue-700 font-semibold text-sm">
                                    {designs.length} Templates
                                </div>

                            </div>

                            <div className="grid md:grid-cols-2 gap-4 sm:gap-6 lg:gap-8">

                                {designs.map((item) => (

                                    <button
                                        key={item.id}
                                        type="button"
                                        onClick={() => {
                                            setDesign(item.id as DesignType);
                                            setGeneratedImages([]);
                                            setZipBlob(null);
                                        }}
                                        className={`group overflow-hidden rounded-2xl sm:rounded-3xl bg-white border-2 text-left transition-all duration-200 ${design === item.id
                                            ? "border-blue-500 shadow-lg ring-2 ring-blue-100"
                                            : "border-slate-200 hover:border-blue-300 hover:shadow-md"
                                            }`}
                                    >

                                        <div className="bg-slate-50 h-[260px] sm:h-[340px] lg:h-[420px] flex items-center justify-center p-3 sm:p-4">

                                            <img
                                                src={item.preview}
                                                alt={item.title}
                                                draggable={false}
                                                className="w-full h-full object-contain transition-transform duration-300 group-hover:scale-[1.02]"
                                            />

                                        </div>

                                        <div className="p-4 sm:p-5 border-t bg-white">

                                            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">

                                                <div className="min-w-0">

                                                    <h3 className="font-bold text-base sm:text-lg text-slate-900">
                                                        {item.title}
                                                    </h3>

                                                    <p className="text-sm text-slate-500 mt-1">
                                                        {item.size}
                                                    </p>

                                                    <p className="text-xs sm:text-sm text-slate-400 mt-2">
                                                        Professional Realtor Marketing Template
                                                    </p>

                                                </div>

                                                {design === item.id ? (

                                                    <div className="self-start px-3 py-1 rounded-full bg-blue-600 text-white text-xs font-semibold whitespace-nowrap">
                                                        Selected
                                                    </div>

                                                ) : (

                                                    <div className="self-start px-3 py-1 rounded-full bg-slate-100 text-slate-600 text-xs font-medium whitespace-nowrap">
                                                        Choose
                                                    </div>

                                                )}

                                            </div>

                                        </div>

                                    </button>

                                ))}

                            </div>

                        </div>



                    </div>

                    {/* RIGHT */}
                    <div className="space-y-5">

                        {/* SUMMARY */}

                        <div className="bg-white rounded-3xl p-6 border shadow-sm">

                            <h2 className="text-lg font-semibold text-slate-900 mb-4">
                                Summary
                            </h2>

                            <div className="space-y-3">

                                <div className="flex items-center justify-between py-2 border-b">
                                    <span className="text-slate-500">
                                        Template
                                    </span>

                                    <span className="font-medium text-slate-900 capitalize">
                                        {design.split("-").join(" ")}
                                    </span>
                                </div>

                                <div className="flex items-center justify-between py-2 border-b">
                                    <span className="text-slate-500">
                                        Images
                                    </span>

                                    <span className="font-medium text-slate-900">
                                        {files.length}
                                    </span>
                                </div>

                                <div className="flex items-center justify-between py-2 border-b">
                                    <span className="text-slate-500">
                                        Branding
                                    </span>

                                    <span
                                        className={`text-sm font-medium ${hasBrandSettings()
                                            ? "text-green-600"
                                            : "text-red-500"
                                            }`}
                                    >
                                        {
                                            hasBrandSettings()
                                                ? "Configured"
                                                : "Required"
                                        }
                                    </span>
                                </div>

                                <div className="flex items-center justify-between py-2">
                                    <span className="text-slate-500">
                                        Status
                                    </span>

                                    <span
                                        className={`text-sm font-medium ${files.length &&
                                            hasBrandSettings()
                                            ? "text-green-600"
                                            : "text-slate-400"
                                            }`}
                                    >
                                        {
                                            files.length &&
                                                hasBrandSettings()
                                                ? "Ready"
                                                : "Waiting"
                                        }
                                    </span>
                                </div>

                            </div>

                            {!hasBrandSettings() && (

                                <div className="mt-4 p-3 rounded-xl border border-amber-200 bg-amber-50">

                                    <p className="text-sm text-amber-700">

                                        Complete Brand Settings before generating designs.

                                    </p>

                                    <button
                                        onClick={() => setShowBrandModal(true)}
                                        className="mt-2 text-sm font-medium text-blue-600 hover:text-blue-700"
                                    >
                                        Open Brand Settings →
                                    </button>

                                </div>

                            )}

                            {zipBlob ? (

                                <div className="grid grid-cols-2 gap-3 mt-5">

                                    {/* <button
                                        onClick={handleGenerateClick}
                                        disabled={!files.length}
                                        className={`text-white py-2.5 rounded-xl font-medium transition ${hasBrandSettings()
                                            ? "bg-blue-600 hover:bg-blue-700"
                                            : "bg-slate-400 cursor-not-allowed"
                                            }`}
                                    >
                                        Regenerate
                                    </button> */}

                                    <button
                                        onClick={() =>
                                            saveAs(
                                                zipBlob,
                                                `${design}-images.zip`
                                            )
                                        }
                                        className="bg-green-600 hover:bg-green-700 text-white py-2.5 rounded-xl font-medium transition"
                                    >
                                        Download
                                    </button>

                                </div>

                            ) : (

                                <button
                                    onClick={handleGenerateClick}
                                    disabled={!files.length}
                                    className={`w-full mt-5 py-2.5 rounded-xl font-medium transition text-white ${hasBrandSettings()
                                        ? "bg-blue-600 hover:bg-blue-700"
                                        : "bg-slate-400 cursor-not-allowed"
                                        }`}
                                >
                                    Generate Preview
                                </button>

                            )}

                        </div>

                        {/* UPLOADED IMAGES */}

                        {files.length > 0 && (

                            <div className="bg-white rounded-3xl p-4 sm:p-5 border shadow-sm">

                                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-4">

                                    <h2 className="text-lg font-semibold text-slate-900">
                                        Uploaded Images
                                    </h2>

                                    <span className="text-sm text-slate-500">
                                        {files.length} Files
                                    </span>

                                </div>

                                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">

                                    {files.map((file, i) => (

                                        <div
                                            key={i}
                                            className="relative bg-white border rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition"
                                        >

                                            <img
                                                src={URL.createObjectURL(file)}
                                                alt={`Upload ${i + 1}`}
                                                className="w-full h-28 sm:h-36 lg:h-40 object-cover"
                                            />

                                            <div className="flex items-center justify-between px-2 sm:px-3 py-2 bg-white border-t">

                                                <span className="text-xs text-slate-500 truncate">
                                                    Image {i + 1}
                                                </span>

                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        setFiles(prev =>
                                                            prev.filter((_, index) => index !== i)
                                                        )
                                                    }
                                                    className="text-red-600 hover:text-red-700 text-xs sm:text-sm font-medium"
                                                >
                                                    Remove
                                                </button>

                                            </div>

                                        </div>

                                    ))}

                                </div>

                            </div>

                        )}

                        {/* GENERATED IMAGES */}

                        {generatedImages.length > 0 && (

                            <div className="bg-white rounded-3xl p-4 sm:p-6 border shadow-sm">

                                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-4">

                                    <h2 className="text-lg font-semibold text-slate-900">
                                        Generated Images
                                    </h2>

                                    <span className="text-sm font-medium text-green-600">
                                        Ready
                                    </span>

                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">

                                    {generatedImages.map((src, i) => (

                                        <div
                                            key={i}
                                            className="bg-white rounded-2xl overflow-hidden border shadow-sm"
                                        >

                                            <img
                                                src={src}
                                                alt={`Generated ${i + 1}`}
                                                draggable={false}
                                                className="w-full object-contain"
                                            />

                                        </div>

                                    ))}

                                </div>

                            </div>

                        )}

                    </div>

                </div>
            </div>

            {
                showBrandModal && (

                    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">

                        <div className="bg-white w-full max-w-5xl rounded-3xl shadow-2xl overflow-hidden">

                            {/* HEADER */}

                            <div className="flex items-center justify-between px-6 py-5 border-b">

                                <div>

                                    <h2 className="text-2xl font-bold text-slate-900">
                                        Brand Settings
                                    </h2>

                                    <p className="text-sm text-slate-500 mt-1">
                                        Manage your realtor branding information
                                    </p>

                                </div>

                                <button
                                    onClick={() => setShowBrandModal(false)}
                                    className="w-10 h-10 rounded-xl hover:bg-slate-100 flex items-center justify-center"
                                >
                                    ✕
                                </button>

                            </div>

                            <div className="max-h-[75vh] overflow-y-auto">

                                {/* CURRENT BRANDING */}

                                {(savedAgentImage ||
                                    savedBrokerLogo ||
                                    savedGoldenBrokerLogo ||
                                    agentName ||
                                    agentPhone) && (

                                        <div className="p-6 border-b bg-slate-50">

                                            <h3 className="font-semibold text-slate-900 mb-4">
                                                Current Branding
                                            </h3>

                                            <div className="grid md:grid-cols-3 gap-6">

                                                {/* AGENT */}

                                                <div className="bg-white rounded-2xl border p-5">

                                                    <div className="flex flex-col items-center text-center">

                                                        {savedAgentImage ? (

                                                            <img
                                                                src={savedAgentImage}
                                                                alt="Agent"
                                                                className="w-24 h-24 rounded-full object-cover border"
                                                            />

                                                        ) : (

                                                            <div className="w-24 h-24 rounded-full border bg-slate-100 flex items-center justify-center text-3xl">
                                                                👤
                                                            </div>

                                                        )}

                                                        <p className="font-semibold text-slate-900 mt-4">
                                                            {agentName || "No Name"}
                                                        </p>

                                                        <p className="text-sm text-slate-500">
                                                            {agentPhone || "No Phone"}
                                                        </p>

                                                    </div>

                                                </div>

                                                {/* WHITE LOGO */}

                                                <div className="bg-white rounded-2xl border p-5">

                                                    <p className="font-medium text-slate-900 mb-3">
                                                        White & Black Logo
                                                    </p>

                                                    {savedBrokerLogo ? (

                                                        <img
                                                            src={savedBrokerLogo}
                                                            alt="Broker Logo"
                                                            className="h-24 object-contain border rounded-xl p-2 bg-white w-full"
                                                        />

                                                    ) : (

                                                        <div className="h-24 border rounded-xl flex items-center justify-center text-slate-400">
                                                            No Logo Uploaded
                                                        </div>

                                                    )}

                                                </div>

                                                {/* GOLD LOGO */}

                                                <div className="bg-white rounded-2xl border p-5">

                                                    <p className="font-medium text-slate-900 mb-3">
                                                        Golden & Black Logo
                                                    </p>

                                                    {savedGoldenBrokerLogo ? (

                                                        <img
                                                            src={savedGoldenBrokerLogo}
                                                            alt="Golden Logo"
                                                            className="h-24 object-contain border rounded-xl p-2 bg-white w-full"
                                                        />

                                                    ) : (

                                                        <div className="h-24 border rounded-xl flex items-center justify-center text-slate-400">
                                                            No Golden Logo Uploaded
                                                        </div>

                                                    )}

                                                </div>

                                            </div>

                                        </div>

                                    )}

                                {/* FORM */}

                                <div className="p-6 space-y-6">

                                    {/* NAME */}

                                    <div>

                                        <label className="block text-sm font-medium text-slate-700 mb-2">
                                            Agent Name
                                        </label>

                                        <input
                                            value={agentName}
                                            onChange={(e) =>
                                                setAgentName(e.target.value)
                                            }
                                            placeholder="Your Name"
                                            className="w-full border border-slate-300 rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                                        />

                                    </div>

                                    {/* PHONE */}

                                    <div>

                                        <label className="block text-sm font-medium text-slate-700 mb-2">
                                            Phone Number
                                        </label>

                                        <input
                                            value={agentPhone}
                                            onChange={(e) =>
                                                setAgentPhone(e.target.value)
                                            }
                                            placeholder="123-456-7890"
                                            className="w-full border border-slate-300 rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                                        />

                                    </div>

                                    {/* UPLOADS */}

                                    <div className="grid lg:grid-cols-3 gap-6">

                                        {/* AGENT PHOTO */}

                                        <div className="border rounded-2xl p-5">

                                            <label className="block font-medium text-slate-900 mb-3">
                                                Agent Photo
                                            </label>

                                            <input
                                                type="file"
                                                accept="image/*"
                                                onChange={(e) =>
                                                    setAgentImage(
                                                        e.target.files?.[0] || null
                                                    )
                                                }
                                                className="w-full"
                                            />

                                            {(agentImage || savedAgentImage) && (

                                                <img
                                                    src={
                                                        agentImage
                                                            ? URL.createObjectURL(agentImage)
                                                            : savedAgentImage
                                                    }
                                                    alt="Agent Preview"
                                                    className="mt-4 w-32 h-32 rounded-full object-cover border mx-auto"
                                                />

                                            )}

                                        </div>

                                        {/* WHITE & BLACK LOGO */}

                                        <div className="border rounded-2xl p-5">

                                            <label className="block font-medium text-slate-900 mb-3">
                                                White & Black Logo
                                            </label>

                                            <input
                                                type="file"
                                                accept="image/*"
                                                onChange={(e) =>
                                                    setBrokerLogo(
                                                        e.target.files?.[0] || null
                                                    )
                                                }
                                                className="w-full"
                                            />

                                            {(brokerLogo || savedBrokerLogo) && (

                                                <img
                                                    src={
                                                        brokerLogo
                                                            ? URL.createObjectURL(brokerLogo)
                                                            : savedBrokerLogo
                                                    }
                                                    alt="Logo Preview"
                                                    className="mt-4 h-24 object-contain border rounded-xl p-2 bg-white w-full"
                                                />

                                            )}

                                        </div>

                                        {/* GOLDEN & BLACK LOGO */}

                                        <div className="border rounded-2xl p-5">

                                            <label className="block font-medium text-slate-900 mb-3">
                                                Golden & Black Logo
                                            </label>

                                            <input
                                                type="file"
                                                accept="image/*"
                                                onChange={(e) =>
                                                    setGoldenBrokerLogo(
                                                        e.target.files?.[0] || null
                                                    )
                                                }
                                                className="w-full"
                                            />

                                            {(goldenBrokerLogo ||
                                                savedGoldenBrokerLogo) && (

                                                    <img
                                                        src={
                                                            goldenBrokerLogo
                                                                ? URL.createObjectURL(goldenBrokerLogo)
                                                                : savedGoldenBrokerLogo
                                                        }
                                                        alt="Golden Logo Preview"
                                                        className="mt-4 h-24 object-contain border rounded-xl p-2 bg-white w-full"
                                                    />

                                                )}

                                        </div>

                                    </div>

                                </div>

                            </div>

                            {/* FOOTER */}

                            <div className="border-t px-6 py-5 flex flex-col sm:flex-row justify-between gap-3">

                                <button
                                    onClick={deleteBranding}
                                    className="px-5 py-3 rounded-xl bg-red-600 hover:bg-red-700 text-white font-medium"
                                >
                                    Delete Branding
                                </button>

                                <div className="flex gap-3">

                                    <button
                                        onClick={() =>
                                            setShowBrandModal(false)
                                        }
                                        className="px-5 py-3 rounded-xl border border-slate-300 hover:bg-slate-50"
                                    >
                                        Cancel
                                    </button>

                                    <button
                                        onClick={saveBranding}
                                        disabled={savingBranding}
                                        className="px-5 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-medium disabled:opacity-50"
                                    >
                                        {
                                            savingBranding
                                                ? "Saving..."
                                                : "Save Branding"
                                        }
                                    </button>

                                </div>

                            </div>

                        </div>

                    </div>

                )
            }

        </div>


    );
}


























                // if (design === "social-portrait") {
                //     canvas.width = 1080;
                //     canvas.height = 1350;

                //     // 1. BACKGROUND IMAGE
                //     drawImageCover(
                //         ctx,
                //         img,
                //         0,
                //         0,
                //         1080,
                //         1350
                //     );

                //     // ==================================
                //     // 2. FOOTER BACKGROUNDS 
                //     // ==================================
                //     // LEFT FOOTER (White box for logo)
                //     ctx.fillStyle = "#ffffff";
                //     ctx.fillRect(0, 1160, 280, 190);

                //     // RIGHT FOOTER (Brand deep brown)
                //     ctx.fillStyle = "#4b2b2b";
                //     ctx.fillRect(280, 1160, 800, 190);

                //     // ==================================
                //     // 3. LOGO (Drawn over white area)
                //     // ==================================
                //     ctx.drawImage(
                //         logo,
                //         12,                // Left offset
                //         1168,              // Top offset
                //         255,               // Scaled width
                //         175                // Scaled height
                //     );

                //     // ==================================
                //     // 4. CONTACT INFO (Left side of the brown block)
                //     // ==================================
                //     ctx.textAlign = "left";
                //     ctx.fillStyle = "#ffffff";

                //     // NAME 
                //     ctx.font = "800 38px Arial, Helvetica, sans-serif";
                //     ctx.fillText(
                //         displayName.toUpperCase(),
                //         315,
                //         1220
                //     );

                //     // ROLE
                //     ctx.font = "400 30px Arial, Helvetica, sans-serif";
                //     ctx.fillText(
                //         "Realtor",
                //         450,
                //         1272
                //     );

                //     // PHONE
                //     ctx.font = "500 38px Arial, Helvetica, sans-serif";
                //     ctx.fillText(
                //         displayPhone,
                //         380,
                //         1325
                //     );

                //     // ==================================
                //     // 5. REALTOR IMAGE (Scaled up to crop cleanly at chest / first blazer button level)
                //     // ==================================
                //     const agentHeight = 580; // Increased from 640 to 880 to zoom in on his upper body/chest
                //     const agentWidth = (agent.width / agent.height) * agentHeight;
                //     ctx.drawImage(
                //         agent,
                //         650,                          // Adjusted X position slightly left to match the larger width gracefully
                //         canvas.height - agentHeight,  // Aligns his base way below canvas so he crops right at the chest button level
                //         agentWidth,
                //         agentHeight
                //     );
                // }