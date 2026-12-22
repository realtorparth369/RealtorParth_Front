import React, { useEffect, useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import { CalendarDays, Clock3, CheckCircle2, Loader2, ArrowLeft, Instagram, Facebook, Linkedin, X, Trash2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { MessageCircle, ChevronDown, ChevronUp, RefreshCw, } from "lucide-react";
import { ThumbsUp, ChevronRight, SendHorizontal } from "lucide-react";
const API_URL = "https://realtorparth.ca";
// ===============================
// TYPES
// ===============================
interface ScheduledPost {
    _id: string;
    topic: string;
    caption: string;
    images: string[];
    platforms: string[];
    publishDate: string;
    status: string;
    socialPostIds?: {
        Facebook?: string;
        Instagram?: string;
        LinkedIn?: string;
    };
    platformStatuses?: {
        [key: string]: string;
    };
}

interface SocialComment {
    id: string;
    message?: string;
    text?: string;
    like_count?: number;
    created_time?: string;
    timestamp?: string;
    platform: "facebook" | "instagram";
    from?: {
        name?: string;
        username?: string;
    };
}

const ScheduledPosts: React.FC = () => {
    const navigate = useNavigate();
    const [posts, setPosts] = useState<ScheduledPost[]>([]);
    const [isEditing, setIsEditing] = useState(false);
    const [editLoading, setEditLoading] = useState(false);
    // ===============================
    // MODAL STATE
    // ===============================
    const [selectedPost, setSelectedPost] = useState<ScheduledPost | null>(null);
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
    const [initialLoading, setInitialLoading] = useState(true);
    const [currentTime, setCurrentTime] = useState(Date.now());
    const [currentImageIndex, setCurrentImageIndex] = useState(0);
    const [editableTopic, setEditableTopic] = useState("");
    const [editableCaption, setEditableCaption] = useState("");
    const [nextSyncTime, setNextSyncTime] = useState<number>(0);
    // ===============================
    // COMMENTS
    // ===============================
    const [comments, setComments] = useState<SocialComment[]>([]);
    const [commentsLoading, setCommentsLoading] = useState(false);
    const [commentsLoaded, setCommentsLoaded] = useState(false);
    const [replyingComment, setReplyingComment] = useState<string | null>(null);
    const [replyMessage, setReplyMessage] = useState("");
    const [replying, setReplying] = useState(false);
    const [deletingComment, setDeletingComment] = useState<string | null>(null);
    const [deletingCommentLoading, setDeletingCommentLoading] = useState(false);
    const [commentsExpanded, setCommentsExpanded] = useState(false);
    // const [commentToDelete, setCommentToDelete] = useState<string | null>(null);
    const [commentToDelete, setCommentToDelete] = useState<SocialComment | null>(null);
    // // ===============================
    // // FETCH POSTS
    // // ===============================
    const fetchPosts =
        async (): Promise<void> => {
            try {
                const response = await axios.get(`${API_URL}/api/socialpost/scheduled`);
                setPosts(response.data.posts || []);
                const serverResponse = await axios.get(`${API_URL}/api/servertime`);
                setNextSyncTime(serverResponse.data.nextSyncTime);
            } catch (err) {
                console.error(err);
            } finally {
                setInitialLoading(false);
            }
        };
    // ===============================
    // AUTO REFRESH
    // ===============================
    useEffect(() => {
        fetchPosts();
        const interval =
            setInterval(() => {
                fetchPosts();
            }, 3000);
        return () =>
            clearInterval(interval);
    }, []);
    // ===============================
    // LIVE TIMER
    // ===============================
    useEffect(() => {
        const timer =
            setInterval(() => {
                setCurrentTime(Date.now());
            }, 1000);
        return () =>
            clearInterval(timer);
    }, []);
    // ===============================
    // COUNTDOWN
    // ===============================
    const getCountdown = (publishDate: string): string | null => {
            const now = currentTime;
            const publish = new Date(publishDate).getTime();
            const diff = publish - now;
            if (diff <= 0)
                return null;
            const hours = Math.floor(
                diff /
                (
                    1000 *
                    60 *
                    60
                )
            );
            const minutes = Math.floor(
                (
                    diff %
                    (
                        1000 *
                        60 *
                        60
                    )
                ) /
                (
                    1000 *
                    60
                )
            );
            const seconds = Math.floor(
                (
                    diff %
                    (
                        1000 *
                        60
                    )
                ) /
                1000
            );
            return `${hours}h ${minutes}m ${seconds}s`;
        };
    // ===============================
    // SHORT CAPTION
    // ===============================
    const shortCaption = (text: string): string => {
        if (!text) return "";
        if (text.length <= 90)
            return text;
        return (text.slice(0, 90) + "...");
    };
    // ===============================
    // PLATFORM ICON
    // ===============================
    const getPlatformIcon = (platform: string) => {
        switch (platform) {
            case "Instagram":
                return (<Instagram className="w-4 h-4" />);
            case "Facebook":
                return (<Facebook className="w-4 h-4" />);
            case "LinkedIn":
                return (<Linkedin className="w-4 h-4" />);
            default:
                return null;
        }
    };
    // ===============================
    // REMOVE POST
    // ===============================
    const handleRemovePost = async (): Promise<void> => {
        if (!selectedPost)
            return;
        try {
            await axios.post(`${API_URL}/api/socialpost/remove/${selectedPost._id}`);
            toast.success("Post removed successfully");
            setSelectedPost(null);
            fetchPosts();
        } catch (err) {
            console.error(err);
            toast.error("Failed to remove post");
        }
    };
    const getNextSyncTime = () => {
        if (!nextSyncTime)
            return "Loading...";
        const remaining = nextSyncTime - currentTime;
        if (remaining <= 0)
            return "Syncing...";
        const hours = Math.floor(remaining / (1000 * 60 * 60));
        const mins = Math.floor((remaining % (1000 * 60 * 60)) / (1000 * 60));
        const secs = Math.floor((remaining % (1000 * 60)) / 1000);
        return `${hours}h ${mins}m ${secs}s`;
    };

    // ===============================
    // LOAD COMMENTS
    // ===============================
    const loadComments = async () => {
        if (!selectedPost) return;
        try {
            setCommentsLoading(true);
            const requests: Promise<{
                platform: "facebook" | "instagram";
                data: any;
            }>[] = [];
            // =========================
            // FACEBOOK
            // =========================
            if (
                selectedPost.platforms.includes("Facebook") &&
                selectedPost.socialPostIds?.Facebook
            ) {
                requests.push(
                    axios.post(
                        `${API_URL}/api/social-comments/list`,
                        {
                            platform: "facebook",
                            postId: selectedPost.socialPostIds.Facebook,
                        }
                    )
                        .then((response) => ({
                            platform: "facebook" as const,
                            data: response.data,
                        }))
                );
            }

            // =========================
            // INSTAGRAM
            // =========================
            if (
                selectedPost.platforms.includes("Instagram") &&
                selectedPost.socialPostIds?.Instagram
            ) {
                requests.push(
                    axios.post(
                            `${API_URL}/api/social-comments/list`,
                            {
                                platform: "instagram",
                                postId: selectedPost.socialPostIds.Instagram,
                            }
                        )
                        .then((response) => ({
                            platform: "instagram" as const,
                            data: response.data,
                        }))
                );
            }
            if (requests.length === 0) {
                toast.error("Social post id not found.");
                setComments([]);
                setCommentsLoaded(true);
                return;
            }
            const responses = await Promise.allSettled(requests);
            const allComments: SocialComment[] = [];
            responses.forEach((result) => {
                if (result.status !== "fulfilled") {
                    console.error(
                        "COMMENT REQUEST FAILED:",
                        result.reason
                    );
                    return;
                }
                const { platform, data } = result.value;
                console.log(
                    `${platform.toUpperCase()} COMMENTS:`,
                    data
                );
                if (!Array.isArray(data)) {
                    return;
                }
                data.forEach((comment) => {
                    // Ignore empty / invalid Make aggregator items
                    if (
                        !comment ||
                        !comment.id ||
                        !(comment.message || comment.text)
                    ) {
                        console.log(`Ignoring invalid ${platform} comment:`,comment);
                        return;
                    }
                    allComments.push({
                        ...comment,
                        platform,
                    });
                });
            });
            console.log(
                "FINAL COMMENTS:",
                allComments
            );
            setComments(allComments);
            setCommentsLoaded(true);
        }
        catch (err) {
            console.error(err);
            toast.error("Failed to load comments.");
        }
        finally {
            setCommentsLoading(false);
        }
    };

    // ===============================
    // REPLY COMMENT
    // ===============================
    const replyComment = async (comment: SocialComment) => {
        if (!selectedPost) return;
        if (!replyMessage.trim()) return;
        try {
            setReplying(true);
            const platform = comment.platform;
            const postId =
                platform === "facebook"
                    ? selectedPost.socialPostIds?.Facebook
                    : selectedPost.socialPostIds?.Instagram;
            if (!postId) {
                toast.error(
                    `${platform === "facebook" ? "Facebook" : "Instagram"} post ID not found.`
                );
                return;
            }
            console.log("REPLY DATA:", {platform, postId, commentId: comment.id, message: replyMessage});
            await axios.post(
                `${API_URL}/api/social-comments/reply`,
                {
                    platform,
                    postId,
                    commentId: comment.id,
                    message: replyMessage.trim()
                }
            );
            toast.success(
                `Reply sent on ${platform === "facebook"
                    ? "Facebook"
                    : "Instagram"
                }.`
            );
            setReplyMessage("");
            setReplyingComment(null);
            await loadComments();
        }
        catch (err: any) {
            console.error(
                "Reply error:",
                err.response?.data || err
            );

            toast.error("Failed to send reply.");
        }
        finally {
            setReplying(false);
        }
    };
    // ===============================
    // DELETE COMMENT
    // ===============================

    const deleteComment = async (comment: SocialComment) => {
        try {
            setDeletingComment(comment.id);
            console.log("DELETE DATA:", {
                platform: comment.platform,
                commentId: comment.id
            });
            await axios.post(
                `${API_URL}/api/social-comments/delete`,
                {
                    platform: comment.platform,
                    commentId: comment.id
                }
            );
            toast.success(
                `Comment deleted from ${comment.platform === "facebook"
                    ? "Facebook"
                    : "Instagram"
                }.`
            );
            await loadComments();
        }
        catch (err: any) {
            console.error(
                "Delete error:",
                err.response?.data || err
            );
            toast.error("Failed to delete comment.");
        }
        finally {
            setDeletingComment(null);
        }
    };

    // ===============================
    // UI
    // ===============================
    return (
        <>
            <div className="space-y-4 sm:space-y-6">
                {/* HEADER */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0">
                        <div className="flex items-start sm:items-center gap-2 sm:gap-3 mb-2">
                            <button
                                onClick={() => navigate(-1)}
                                className="flex-shrink-0 p-2 rounded-xl border border-gray-200 hover:border-bronze hover:text-bronze transition-colors"
                            >
                                <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5" />
                            </button>
                            <div className="min-w-0">
                                <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-charcoal-dark leading-tight break-words">
                                    Scheduled Social Posts
                                </h1>

                                <p className="text-xs sm:text-sm text-gray-500 mt-1">
                                    Manage pending and published social media posts
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
                {/* LOADING */}
                {initialLoading && (
                    <div className="bg-white rounded-2xl border border-gray-200 p-6 sm:p-10 flex flex-col sm:flex-row items-center justify-center gap-3 text-gray-500 text-sm sm:text-base">
                        <Loader2 className="w-5 h-5 animate-spin flex-shrink-0" />
                        <span className="text-center sm:text-left">
                            Loading scheduled posts...
                        </span>
                    </div>
                )
                }
                {/* EMPTY */}
                {!initialLoading && posts.length === 0 && (
                    <div className="bg-white rounded-2xl border border-gray-200 p-8 sm:p-12 text-center text-sm sm:text-base text-gray-500">
                        No scheduled posts found.
                    </div>
                )
                }
                {/* TABLE DESKTOP */}
                {!initialLoading && posts.length > 0 && (
                    <>
                        {/* MOBILE + TABLET CARDS */}
                        <div className="grid gap-4 lg:hidden">
                            {
                                posts.map((post) => (
                                    <div
                                        key={post._id}
                                        onClick={() => {
                                            setSelectedPost(post);
                                            setCurrentImageIndex(0);
                                            setEditableTopic(post.topic);
                                            setEditableCaption(post.caption);
                                        }}
                                        className="bg-white border border-gray-200 rounded-2xl p-4 shadow-sm hover:shadow-md transition-all cursor-pointer"
                                    >
                                        <div className="flex gap-3">
                                            {/* IMAGE */}
                                            <div className="relative flex-shrink-0">
                                                <img
                                                    src={post.images?.[0]}
                                                    alt={post.topic}
                                                    className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl object-cover border border-gray-200"
                                                    loading="lazy"
                                                />
                                                {
                                                    post.images?.length > 1 && (
                                                        <div className="absolute -top-1 -right-1 bg-bronze text-white text-[10px] font-bold min-w-[18px] h-[18px] px-1 rounded-full flex items-center justify-center">
                                                            +{post.images.length - 1}
                                                        </div>
                                                    )
                                                }
                                            </div>
                                            {/* CONTENT */}
                                            <div className="flex-1 min-w-0">
                                                <h3 className="font-semibold text-sm sm:text-base text-charcoal-dark line-clamp-2 leading-5">
                                                    {post.topic}
                                                </h3>
                                                <p className="text-xs sm:text-sm text-gray-500 mt-1 line-clamp-3">
                                                    {shortCaption(post.caption)}
                                                </p>
                                                {/* PLATFORMS */}
                                                <div className="flex flex-wrap gap-1.5 mt-3">
                                                    {
                                                        post.platforms.map((platform, index) => (
                                                            <div
                                                                key={index}
                                                                className="flex items-center gap-1 px-2 py-1 rounded-full bg-bronze/10 text-bronze text-[10px] sm:text-xs font-medium"
                                                            >
                                                                {getPlatformIcon(platform)}
                                                                {platform}
                                                            </div>
                                                        ))
                                                    }
                                                </div>

                                                {/* DATE */}
                                                <div className="mt-3 flex flex-wrap items-center gap-3 text-xs sm:text-sm text-gray-600">
                                                    <div className="flex items-center gap-1">
                                                        <CalendarDays className="w-3.5 h-3.5" />
                                                        {
                                                            new Date(
                                                                post.publishDate
                                                            ).toLocaleDateString()
                                                        }
                                                    </div>
                                                    {
                                                        post.status === "scheduled" &&
                                                        getCountdown(post.publishDate) && (

                                                            <div className="text-bronze font-semibold">
                                                                {getCountdown(post.publishDate)}
                                                            </div>
                                                        )
                                                    }
                                                </div>
                                                {/* STATUS */}
                                                <div className="mt-3">
                                                    {
                                                        post.status === "posted" ? (
                                                            <div className="inline-flex items-center gap-1 bg-green-100 text-green-700 px-3 py-1.5 rounded-full text-xs font-semibold">
                                                                <CheckCircle2 className="w-3.5 h-3.5" />
                                                                Posted
                                                            </div>
                                                        ) : post.status === "deleted" ? (
                                                            <div className="inline-flex items-center gap-1 bg-gray-200 text-gray-700 px-3 py-1.5 rounded-full text-xs font-semibold">
                                                                <X className="w-3.5 h-3.5" />
                                                                Deleted
                                                            </div>
                                                        ) : post.status === "failed" ? (
                                                            <div className="inline-flex items-center gap-1 bg-red-100 text-red-700 px-3 py-1.5 rounded-full text-xs font-semibold">
                                                                <X className="w-3.5 h-3.5" />
                                                                Failed
                                                            </div>
                                                        ) : (
                                                            <div className="inline-flex items-center gap-1 bg-yellow-100 text-yellow-700 px-3 py-1.5 rounded-full text-xs font-semibold">
                                                                <Clock3 className="w-3.5 h-3.5" />
                                                                Pending
                                                            </div>
                                                        )
                                                    }
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))
                            }
                        </div>

                        {/* DESKTOP TABLE */}
                        <div className="hidden lg:block bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
                            <div className="overflow-x-auto">
                                <table className="w-full min-w-[950px]">
                                    <thead className="bg-gray-50 border-b border-gray-100">
                                        <tr>
                                            <th className="px-4 xl:px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider whitespace-nowrap">
                                                Post
                                            </th>
                                            <th className="px-4 xl:px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider whitespace-nowrap">
                                                Caption
                                            </th>
                                            <th className="px-4 xl:px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider whitespace-nowrap">
                                                Platforms
                                            </th>
                                            <th className="px-4 xl:px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider whitespace-nowrap">
                                                Publish Date
                                            </th>
                                            <th className="px-4 xl:px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider whitespace-nowrap">
                                                Status
                                            </th>
                                        </tr>
                                    </thead>

                                    <tbody className="divide-y divide-gray-100">
                                        {
                                            posts.map((post) => (
                                                <tr
                                                    key={post._id}
                                                    onClick={() => {
                                                        setSelectedPost(post);
                                                        setCurrentImageIndex(0);
                                                        setEditableTopic(post.topic);
                                                        setEditableCaption(post.caption);
                                                    }}
                                                    className="hover:bg-gray-50/60 transition-colors cursor-pointer"
                                                >
                                                    {/* IMAGE + TOPIC */}
                                                    <td className="px-4 xl:px-6 py-4 min-w-[260px]">
                                                        <div className="flex items-center gap-3">
                                                            <div className="relative flex-shrink-0">
                                                                <img
                                                                    src={post.images?.[0]}
                                                                    alt={post.topic}
                                                                    className="w-14 h-14 rounded-xl object-cover border border-gray-200"
                                                                    loading="lazy"
                                                                />
                                                                {
                                                                    post.images?.length > 1 && (
                                                                        <div className="absolute -top-1 -right-1 bg-bronze text-white text-[10px] font-bold min-w-[18px] h-[18px] px-1 rounded-full flex items-center justify-center">
                                                                            +{post.images.length - 1}
                                                                        </div>
                                                                    )
                                                                }
                                                            </div>
                                                            <div className="min-w-0">
                                                                <p className="font-semibold text-sm text-charcoal-dark line-clamp-2 leading-5">
                                                                    {post.topic}
                                                                </p>
                                                                <p className="text-xs text-gray-400 mt-1">
                                                                    {post.images?.length || 0} image
                                                                    {post.images?.length !== 1 ? "s" : ""}
                                                                </p>
                                                            </div>
                                                        </div>
                                                    </td>

                                                    {/* CAPTION */}
                                                    <td className="px-4 xl:px-6 py-4 min-w-[240px]">
                                                        <p className="text-sm text-gray-600 leading-5 line-clamp-3">
                                                            {shortCaption(post.caption)}
                                                        </p>
                                                    </td>

                                                    {/* PLATFORMS */}
                                                    <td className="px-4 xl:px-6 py-4 min-w-[180px]">
                                                        <div className="flex flex-wrap gap-2">
                                                            {
                                                                post.platforms.map((platform, index) => (
                                                                    <div
                                                                        key={index}
                                                                        className="flex items-center gap-1 px-2 py-1 rounded-full bg-bronze/10 text-bronze text-xs font-medium whitespace-nowrap"
                                                                    >
                                                                        {getPlatformIcon(platform)}
                                                                        {platform}
                                                                    </div>
                                                                ))
                                                            }
                                                        </div>
                                                    </td>

                                                    {/* DATE */}
                                                    <td className="px-4 xl:px-6 py-4 min-w-[160px]">
                                                        <div className="space-y-1">
                                                            <div className="flex items-center gap-1.5 text-sm text-gray-700">
                                                                <CalendarDays className="w-3.5 h-3.5" />
                                                                {
                                                                    new Date(
                                                                        post.publishDate
                                                                    ).toLocaleDateString()
                                                                }
                                                            </div>
                                                            {
                                                                post.status === "scheduled" &&
                                                                getCountdown(post.publishDate) && (
                                                                    <div className="text-xs text-bronze font-semibold">
                                                                        {getCountdown(post.publishDate)}
                                                                    </div>
                                                                )
                                                            }
                                                        </div>
                                                    </td>

                                                    {/* STATUS */}
                                                    <td className="px-4 xl:px-6 py-4 min-w-[260px]">
                                                        <div className="space-y-2">
                                                            {/* GLOBAL STATUS */}
                                                            {
                                                                post.status === "posted" ? (
                                                                    <div className="inline-flex items-center gap-1 bg-green-100 text-green-700 px-2 py-1 rounded-full text-xs font-semibold">
                                                                        <CheckCircle2 className="w-3.5 h-3.5" />
                                                                        Posted
                                                                    </div>
                                                                ) : post.status === "deleted" ? (
                                                                    <div className="inline-flex items-center gap-1 bg-gray-200 text-gray-700 px-2 py-1 rounded-full text-xs font-semibold">
                                                                        <X className="w-3.5 h-3.5" />
                                                                        Deleted
                                                                    </div>
                                                                ) : post.status === "failed" ? (
                                                                    <div className="inline-flex items-center gap-1 bg-red-100 text-red-700 px-2 py-1 rounded-full text-xs font-semibold">
                                                                        <X className="w-3.5 h-3.5" />
                                                                        Failed
                                                                    </div>
                                                                ) : (
                                                                    <div className="inline-flex items-center gap-1 bg-yellow-100 text-yellow-700 px-2 py-1 rounded-full text-xs font-semibold">
                                                                        <Clock3 className="w-3.5 h-3.5" />
                                                                        Pending
                                                                    </div>
                                                                )
                                                            }

                                                            {/* PLATFORM STATUSES */}
                                                            <div className="flex flex-col gap-1">
                                                                {
                                                                    post.platforms?.map((platform, index) => {
                                                                        const platformStatus = post.platformStatuses?.[platform];
                                                                        return (
                                                                            <div
                                                                                key={index}
                                                                                className="flex items-center justify-between gap-2 text-xs"
                                                                            >
                                                                                <div className="flex items-center gap-1">
                                                                                    {getPlatformIcon(platform)}
                                                                                    <span className="text-gray-700 font-medium">
                                                                                        {platform}
                                                                                    </span>
                                                                                </div>
                                                                                {
                                                                                    platformStatus === "posted" ? (
                                                                                        <span className="text-green-600 font-semibold">
                                                                                            Posted
                                                                                        </span>
                                                                                    ) : platformStatus === "deleted" ? (
                                                                                        <span className="text-gray-500 font-semibold">
                                                                                            Deleted
                                                                                        </span>
                                                                                    ) : platformStatus === "failed" ? (
                                                                                        <span className="text-red-600 font-semibold">
                                                                                            Failed
                                                                                        </span>
                                                                                    ) : (
                                                                                        <span className="text-yellow-600 font-semibold">
                                                                                            Pending
                                                                                        </span>
                                                                                    )
                                                                                }
                                                                            </div>
                                                                        );
                                                                    })
                                                                }
                                                            </div>

                                                            {/* NEXT SYNC */}

                                                            <div className="pt-1 border-t border-gray-100">
                                                                <p className="text-[11px] text-gray-400">
                                                                    Next status sync in{" "}
                                                                    <span className="font-semibold text-bronze">
                                                                        {getNextSyncTime()}
                                                                    </span>
                                                                </p>
                                                            </div>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))
                                        }
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </>
                )
                }
            </div>

            {/* ===============================
                MODAL
            =============================== */}
            {
                selectedPost && (
                    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
                        <div className="bg-white w-full max-w-6xl rounded-3xl overflow-hidden shadow-2xl relative animate-in fade-in zoom-in duration-200 max-h-[95vh] flex flex-col">

                            {/* CLOSE */}
                            <button
                                onClick={() => {
                                    setSelectedPost(null);
                                    setComments([]);
                                    setCommentsLoaded(false);
                                    setCommentsExpanded(false);
                                    setReplyMessage("");
                                    setReplyingComment(null);
                                    setIsEditing(false);
                                    setCurrentImageIndex(0);
                                    setEditableTopic("");
                                    setEditableCaption("");
                                    setShowDeleteConfirm(false);
                                }}
                                className="absolute top-5 right-5 z-20 bg-white/90 hover:bg-white p-2 rounded-full border border-gray-200 transition-colors shadow-sm"
                            >
                                <X className="w-5 h-5 text-charcoal-dark" />
                            </button>

                            <div className="grid grid-cols-1 lg:grid-cols-2 min-h-0 flex-1 overflow-hidden">
                                {/* IMAGE SIDE */}
                                <div className="relative bg-black min-h-[400px] lg:min-h-[750px] flex flex-col">
                                    {/* MAIN IMAGE */}
                                    <div className="relative flex-1 overflow-hidden bg-black">
                                        <img
                                            src={
                                                selectedPost.images?.[
                                                currentImageIndex
                                                ] || ""
                                            }
                                            alt={selectedPost.topic}
                                            className="absolute inset-0 w-full h-full object-contain"
                                        />
                                        {/* LEFT BUTTON */}
                                        {
                                            selectedPost.images?.length > 1 && (
                                                <button
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        setCurrentImageIndex(
                                                            (prev) =>
                                                                prev === 0
                                                                    ? selectedPost.images.length - 1
                                                                    : prev - 1
                                                        );
                                                    }}
                                                    className="absolute left-4 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full bg-black/60 hover:bg-black/80 text-white flex items-center justify-center transition-all"
                                                >
                                                    ←
                                                </button>
                                            )
                                        }
                                        {/* RIGHT BUTTON */}
                                        {
                                            selectedPost.images?.length > 1 && (
                                                <button
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        setCurrentImageIndex(
                                                            (prev) =>
                                                                prev ===
                                                                    selectedPost.images.length - 1
                                                                    ? 0
                                                                    : prev + 1
                                                        );
                                                    }}
                                                    className="absolute right-4 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full bg-black/60 hover:bg-black/80 text-white flex items-center justify-center transition-all"
                                                >
                                                    →
                                                </button>
                                            )
                                        }
                                        {/* IMAGE COUNTER */}
                                        {
                                            selectedPost.images?.length > 1 && (
                                                <div className="absolute top-4 right-4 z-20 bg-black/60 text-white text-sm px-3 py-1 rounded-full backdrop-blur-sm">
                                                    {
                                                        currentImageIndex + 1
                                                    } / {
                                                        selectedPost.images.length
                                                    }
                                                </div>
                                            )
                                        }
                                    </div>

                                    {/* THUMBNAILS */}
                                    {
                                        selectedPost.images?.length > 1 && (
                                            <div className="p-4 border-t border-white/10 bg-[#0f0f0f]">
                                                <div className="flex gap-3 overflow-x-auto scrollbar-hide">
                                                    {
                                                        selectedPost.images.map(
                                                            (
                                                                img,
                                                                index
                                                            ) => (
                                                                <button
                                                                    key={img}
                                                                    onClick={(e) => {
                                                                        e.stopPropagation();
                                                                        setCurrentImageIndex(
                                                                            index
                                                                        );
                                                                    }}
                                                                    className={`relative flex-shrink-0 rounded-xl overflow-hidden border-2 transition-all ${currentImageIndex === index
                                                                        ? "border-bronze scale-105"
                                                                        : "border-transparent opacity-70 hover:opacity-100"
                                                                        }`}
                                                                >
                                                                    <img
                                                                        src={img}
                                                                        alt={`Thumbnail ${index + 1}`}
                                                                        className="w-20 h-20 sm:w-24 sm:h-24 object-cover"
                                                                    />
                                                                    {/* ACTIVE OVERLAY */}
                                                                    {
                                                                        currentImageIndex === index && (
                                                                            <div className="absolute inset-0 ring-2 ring-bronze rounded-xl" />
                                                                        )
                                                                    }
                                                                </button>
                                                            )
                                                        )
                                                    }
                                                </div>
                                            </div>
                                        )
                                    }
                                </div>

                                {/* CONTENT SIDE */}
                                <div className="p-5 sm:p-7 lg:p-8 flex flex-col overflow-y-auto">
                                    <div className="space-y-6 flex-1">
                                        {/* TOPIC */}
                                        <div>
                                            <p className="text-sm font-semibold text-bronze uppercase tracking-wider mb-3">
                                                AI Generated Social Post
                                            </p>
                                            {
                                                isEditing ? (
                                                    <input
                                                        type="text"
                                                        value={editableTopic}
                                                        onChange={(e) =>
                                                            setEditableTopic(
                                                                e.target.value
                                                            )
                                                        }
                                                        className="w-full text-2xl sm:text-3xl font-bold text-charcoal-dark border border-gray-200 rounded-2xl px-4 py-3 outline-none focus:border-bronze"
                                                    />
                                                ) : (
                                                    <h2 className="text-2xl sm:text-3xl font-bold text-charcoal-dark leading-tight">
                                                        {editableTopic}
                                                    </h2>
                                                )
                                            }
                                        </div>

                                        {/* STATUS */}
                                        <div className="space-y-4">
                                            {/* GLOBAL STATUS */}
                                            <div>
                                                {
                                                    selectedPost.status === "posted" ? (
                                                        <div className="space-y-2">
                                                            <div className="inline-flex items-center gap-2 bg-green-100 text-green-700 px-4 py-2 rounded-full text-sm font-semibold">
                                                                <CheckCircle2 className="w-4 h-4" />
                                                                Posted
                                                            </div>
                                                            <p className="text-xs text-gray-500">
                                                                Post is active on at least one connected platform.
                                                            </p>
                                                        </div>
                                                    ) : selectedPost.status === "deleted" ? (
                                                        <div className="space-y-2">
                                                            <div className="inline-flex items-center gap-2 bg-gray-200 text-gray-700 px-4 py-2 rounded-full text-sm font-semibold">
                                                                <X className="w-4 h-4" />
                                                                Deleted
                                                            </div>
                                                            <p className="text-xs text-gray-500">
                                                                Removed from all connected platforms.
                                                            </p>
                                                        </div>
                                                    ) : selectedPost.status === "failed" ? (
                                                        <div className="space-y-2">
                                                            <div className="inline-flex items-center gap-2 bg-red-100 text-red-700 px-4 py-2 rounded-full text-sm font-semibold">
                                                                <X className="w-4 h-4" />
                                                                Failed
                                                            </div>
                                                            <p className="text-xs text-gray-500">
                                                                Failed while publishing the post.
                                                            </p>
                                                        </div>
                                                    ) : (
                                                        <div className="space-y-2">
                                                            <div className="inline-flex items-center gap-2 bg-yellow-100 text-yellow-700 px-4 py-2 rounded-full text-sm font-semibold">
                                                                <Clock3 className="w-4 h-4" />
                                                                Pending
                                                            </div>
                                                            <p className="text-xs text-gray-500">
                                                                Publishing may take a few minutes after scheduled time.
                                                            </p>
                                                        </div>
                                                    )
                                                }
                                            </div>

                                            {/* PLATFORM STATUS */}
                                            <div className="space-y-2">
                                                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide">
                                                    Platform Status
                                                </p>
                                                <div className="space-y-2">
                                                    {
                                                        selectedPost.platforms?.map((platform, index) => {
                                                            const platformStatus = selectedPost.platformStatuses?.[platform];
                                                            return (
                                                                <div
                                                                    key={index}
                                                                    className="flex items-center justify-between bg-gray-50 border border-gray-100 rounded-xl px-3 py-2"
                                                                >
                                                                    <div className="flex items-center gap-2">
                                                                        {getPlatformIcon(platform)}
                                                                        <span className="text-sm font-medium text-gray-700">
                                                                            {platform}
                                                                        </span>
                                                                    </div>
                                                                    {
                                                                        platformStatus === "posted" ? (
                                                                            <span className="text-xs font-semibold text-green-600">
                                                                                Posted
                                                                            </span>
                                                                        ) : platformStatus === "deleted" ? (
                                                                            <span className="text-xs font-semibold text-gray-500">
                                                                                Deleted
                                                                            </span>
                                                                        ) : platformStatus === "failed" ? (
                                                                            <span className="text-xs font-semibold text-red-600">
                                                                                Failed
                                                                            </span>
                                                                        ) : (
                                                                            <span className="text-xs font-semibold text-yellow-600">
                                                                                Pending
                                                                            </span>
                                                                        )
                                                                    }
                                                                </div>
                                                            );
                                                        })
                                                    }
                                                </div>
                                            </div>

                                            {/* NEXT SYNC */}
                                            <div className="pt-2 border-t border-gray-100">
                                                <p className="text-xs text-gray-400">
                                                    Next platform sync in{" "}
                                                    <span className="font-semibold text-bronze">
                                                        {getNextSyncTime()}
                                                    </span>
                                                </p>
                                            </div>
                                        </div>

                                        {/* DATE */}
                                        <div className="space-y-4">
                                            <p className="font-semibold text-charcoal-dark">
                                                Publish Schedule
                                            </p>
                                            {
                                                isEditing && selectedPost.status !== "posted" ? (
                                                    <div className="bg-gradient-to-r from-[#faf7f2] to-white border border-[#e9dccb] rounded-3xl p-5 shadow-sm">
                                                        <div className="flex items-start gap-4">
                                                            {/* ICON */}
                                                            <div className="w-12 h-12 rounded-2xl bg-bronze/10 flex items-center justify-center flex-shrink-0">
                                                                <CalendarDays className="w-6 h-6 text-bronze" />
                                                            </div>
                                                            {/* CONTENT */}
                                                            <div className="flex-1">
                                                                <p className="text-xs font-bold uppercase tracking-[0.2em] text-bronze mb-4">
                                                                    Edit Publish Date & Time
                                                                </p>
                                                                <DatePicker
                                                                    selected={
                                                                        selectedPost?.publishDate
                                                                            ? new Date(
                                                                                selectedPost.publishDate
                                                                            )
                                                                            : null
                                                                    }
                                                                    onChange={(date: Date | null) => {
                                                                        if (
                                                                            !date ||
                                                                            !selectedPost
                                                                        )
                                                                            return;
                                                                        setSelectedPost({
                                                                            ...selectedPost,
                                                                            publishDate:
                                                                                date.toISOString()
                                                                        });
                                                                    }}
                                                                    showTimeSelect
                                                                    timeIntervals={1}
                                                                    minDate={new Date()}
                                                                    dateFormat="MMMM d, yyyy h:mm aa"
                                                                    className="w-full bg-white border border-gray-200 rounded-2xl px-5 py-4 text-charcoal-dark font-medium outline-none focus:border-bronze focus:ring-4 focus:ring-bronze/10 transition-all"
                                                                    calendarClassName="shadow-2xl border border-gray-200 rounded-3xl overflow-hidden"
                                                                    popperClassName="z-[9999]"
                                                                />
                                                                <p className="text-sm text-gray-500 mt-4 leading-6">
                                                                    Choose when this social post should automatically publish.
                                                                </p>
                                                            </div>
                                                        </div>
                                                    </div>
                                                ) : (
                                                    <div className="bg-gradient-to-r from-[#faf7f2] to-white border border-[#e9dccb] rounded-3xl p-5 shadow-sm">
                                                        <div className="flex items-start gap-4">
                                                            {/* ICON */}
                                                            <div className="w-12 h-12 rounded-2xl bg-bronze/10 flex items-center justify-center flex-shrink-0">
                                                                <CalendarDays className="w-6 h-6 text-bronze" />
                                                            </div>
                                                            {/* CONTENT */}
                                                            <div className="flex-1">
                                                                <p className="text-xs font-bold uppercase tracking-[0.2em] text-bronze mb-2">
                                                                    {
                                                                        selectedPost.status === "posted"
                                                                            ? "Published On"
                                                                            : "Scheduled Publish"
                                                                    }
                                                                </p>
                                                                <h3 className="text-xl font-bold text-charcoal-dark leading-tight">
                                                                    {
                                                                        new Date(
                                                                            selectedPost.publishDate
                                                                        ).toLocaleDateString(
                                                                            "en-US",
                                                                            {
                                                                                weekday: "long",
                                                                                month: "long",
                                                                                day: "numeric",
                                                                                year: "numeric",
                                                                            }
                                                                        )
                                                                    }
                                                                </h3>
                                                                <div className="flex items-center gap-2 mt-2">
                                                                    <div className="w-2 h-2 rounded-full bg-bronze" />
                                                                    <p className="text-gray-600 font-medium">
                                                                        {
                                                                            new Date(
                                                                                selectedPost.publishDate
                                                                            ).toLocaleTimeString(
                                                                                "en-US",
                                                                                {
                                                                                    hour: "numeric",
                                                                                    minute: "2-digit",
                                                                                    hour12: true,
                                                                                }
                                                                            )
                                                                        }
                                                                    </p>
                                                                </div>
                                                                <p className="text-sm text-gray-500 mt-3 leading-6">
                                                                    {
                                                                        selectedPost.status === "posted"
                                                                            ? "This post has already been published to social media platforms."
                                                                            : "Your social post will automatically publish at the scheduled time."
                                                                    }
                                                                </p>
                                                            </div>
                                                        </div>
                                                    </div>
                                                )
                                            }
                                        </div>

                                        {/* PLATFORMS */}
                                        <div>
                                            <p className="font-semibold text-charcoal-dark mb-3">
                                                Platforms
                                            </p>
                                            <div className="flex flex-wrap gap-3">
                                                {
                                                    selectedPost.platforms.map((platform, index) => (
                                                        <div
                                                            key={index}
                                                            className="flex items-center gap-2 px-4 py-2 rounded-full bg-bronze/10 text-bronze font-medium"
                                                        >
                                                            {
                                                                getPlatformIcon(
                                                                    platform
                                                                )
                                                            }
                                                            {platform}
                                                        </div>
                                                    )
                                                    )
                                                }
                                            </div>
                                        </div>

                                        {/* CAPTION */}
                                        <div>
                                            <p className="font-semibold text-charcoal-dark mb-3">
                                                Caption
                                            </p>
                                            {
                                                isEditing ? (
                                                    <textarea
                                                        rows={10}
                                                        value={editableCaption}
                                                        onChange={(e) =>
                                                            setEditableCaption(
                                                                e.target.value
                                                            )
                                                        }
                                                        className="w-full bg-gray-50 border border-gray-200 rounded-2xl p-5 text-gray-700 leading-8 outline-none focus:border-bronze resize-none"
                                                    />
                                                ) : (
                                                    <div className="bg-gray-50 border border-gray-200 rounded-2xl p-5 text-gray-700 leading-8 whitespace-pre-wrap max-h-[260px] overflow-y-auto">
                                                        {editableCaption}
                                                    </div>
                                                )
                                            }
                                        </div>
                                    </div>






                                    {/* ===============================
                                    COMMENTS
                                    =============================== */}
                                    <div className="mt-8 border-t pt-6">
                                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-gradient-to-r from-white to-gray-50 border border-gray-200 rounded-2xl p-5 shadow-sm">

                                            <button
                                                onClick={async () => {
                                                    if (!commentsLoaded) {
                                                        await loadComments();
                                                    }
                                                    setCommentsExpanded(!commentsExpanded);
                                                }}
                                                className="flex items-center justify-between sm:justify-start gap-4 w-full sm:w-auto group"
                                            >
                                                <div className="flex items-center gap-3">

                                                    <div className="w-11 h-11 rounded-xl bg-blue-50 flex items-center justify-center border border-blue-100">
                                                        <MessageCircle className="w-5 h-5 text-blue-600" />
                                                    </div>

                                                    <div className="text-left">
                                                        <h3 className="text-lg font-bold text-gray-800">
                                                            Comments
                                                        </h3>

                                                        {commentsExpanded && commentsLoaded && (
                                                            <p className="text-sm text-gray-500">
                                                                {comments.length} Comment{comments.length !== 1 && "s"}
                                                            </p>
                                                        )}
                                                    </div>
                                                </div>

                                                <div className="text-gray-400 group-hover:text-gray-700 transition-colors">
                                                    {commentsExpanded ? (
                                                        <ChevronUp className="w-5 h-5" />
                                                    ) : (
                                                        <ChevronDown className="w-5 h-5" />
                                                    )}
                                                </div>
                                            </button>

                                            {commentsExpanded && commentsLoaded && (
                                                <button
                                                    onClick={loadComments}
                                                    disabled={commentsLoading}
                                                    className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 hover:border-gray-300 transition-all shadow-sm disabled:opacity-60 disabled:cursor-not-allowed"
                                                >
                                                    <RefreshCw
                                                        className={`w-4 h-4 ${commentsLoading ? "animate-spin" : ""
                                                            }`}
                                                    />

                                                    {commentsLoading ? "Refreshing..." : "Refresh"}
                                                </button>
                                            )}
                                        </div>




                                        {commentsExpanded && commentsLoaded && (
                                            <div className="mt-6 space-y-5">

                                                {/* Loading */}
                                                {commentsLoading && (
                                                    <div className="rounded-3xl border border-gray-200 bg-white p-8 shadow-sm">
                                                        <div className="flex items-center justify-center gap-3 text-gray-500">
                                                            <Loader2 className="w-6 h-6 animate-spin text-bronze" />
                                                            <span className="font-medium">
                                                                Loading comments...
                                                            </span>
                                                        </div>
                                                    </div>
                                                )}

                                                {/* Empty */}
                                                {!commentsLoading &&
                                                    comments.length === 0 && (
                                                        <div className="rounded-3xl border border-dashed border-gray-300 bg-gradient-to-br from-gray-50 to-white p-12 text-center">

                                                            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-bronze/10">
                                                                <MessageCircle className="w-10 h-10 text-bronze" />
                                                            </div>

                                                            <h3 className="mt-5 text-xl font-bold text-gray-800">
                                                                No comments yet
                                                            </h3>

                                                            <p className="mt-2 text-gray-500 max-w-md mx-auto">
                                                                Once people start interacting with this post,
                                                                all comments will appear here.
                                                            </p>

                                                        </div>
                                                    )}

                                                {!commentsLoading &&
                                                    comments.map((comment) => {

                                                        const userName =
                                                            comment.from?.name ||
                                                            comment.from?.username ||
                                                            "Unknown User";

                                                        const getInitials = (name: string) => {
                                                            const cleaned = name
                                                                .replace(/^[^a-zA-Z]+/, "")
                                                                .trim();

                                                            if (!cleaned) return "?";

                                                            const words = cleaned
                                                                .split(/\s+/)
                                                                .filter(Boolean);

                                                            // Multiple words: John Doe → JD
                                                            if (words.length >= 2) {
                                                                return (
                                                                    words[0][0] +
                                                                    words[1][0]
                                                                ).toUpperCase();
                                                            }

                                                            // Single username: _dhruvit → DH
                                                            return words[0]
                                                                .replace(/[^a-zA-Z]/g, "")
                                                                .substring(0, 2)
                                                                .toUpperCase() || "?";
                                                        };

                                                        const initials = getInitials(userName);
                                                        // const initials = userName
                                                        //     .split(" ")
                                                        //     .map((n) => n[0])
                                                        //     .join("")
                                                        //     .substring(0, 2)
                                                        //     .toUpperCase();

                                                        return (

                                                            <div
                                                                key={comment.id}
                                                                className="
                            overflow-hidden
                            rounded-3xl
                            border
                            border-gray-200
                            bg-white
                            shadow-sm
                            transition-all
                            duration-300
                            hover:-translate-y-1
                            hover:shadow-xl
                        "
                                                            >

                                                                {/* HEADER */}
                                                                <div className="bg-gradient-to-r from-gray-50 to-white px-6 py-5 border-b">

                                                                    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-5">

                                                                        {/* LEFT */}
                                                                        <div className="flex items-start gap-4">

                                                                            <div className="flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-bronze to-yellow-600 text-lg font-bold text-white shadow-md">
                                                                                {initials}
                                                                            </div>

                                                                            <div>

                                                                                <h4 className="text-lg font-bold text-gray-800">
                                                                                    {userName}
                                                                                </h4>

                                                                                <div className="mt-2 flex flex-wrap items-center gap-2">

                                                                                    {/* COMMENT PLATFORM */}
                                                                                    {comment.platform === "facebook" && (
                                                                                        <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                                                                                            <Facebook className="w-3.5 h-3.5" />
                                                                                            Facebook
                                                                                        </span>
                                                                                    )}

                                                                                    {comment.platform === "instagram" && (
                                                                                        <span className="inline-flex items-center gap-1 rounded-full bg-pink-50 px-3 py-1 text-xs font-semibold text-pink-700">
                                                                                            <Instagram className="w-3.5 h-3.5" />
                                                                                            Instagram
                                                                                        </span>
                                                                                    )}

                                                                                    <span className="inline-flex items-center gap-1 text-xs text-gray-400">
                                                                                        <Clock3 className="w-3.5 h-3.5" />
                                                                                        {new Date(
                                                                                            comment.created_time ||
                                                                                            comment.timestamp ||
                                                                                            ""
                                                                                        ).toLocaleString(
                                                                                            "en-US",
                                                                                            {
                                                                                                weekday: "short",
                                                                                                month: "short",
                                                                                                day: "numeric",
                                                                                                hour: "numeric",
                                                                                                minute: "2-digit",
                                                                                            }
                                                                                        )}
                                                                                    </span>

                                                                                </div>

                                                                            </div>

                                                                        </div>

                                                                        {/* RIGHT */}
                                                                        <div className="inline-flex items-center justify-center gap-2 rounded-2xl bg-blue-50 px-4 py-2 text-blue-700 shadow-sm">

                                                                            <ThumbsUp className="w-4 h-4 fill-current" />

                                                                            <span className="font-semibold">
                                                                                {comment.like_count || 0}
                                                                            </span>

                                                                        </div>

                                                                    </div>

                                                                </div>

                                                                {/* BODY */}
                                                                <div className="p-6">

                                                                    {/* COMMENT MESSAGE */}
                                                                    <div className="rounded-2xl bg-gray-50 border border-gray-100 px-5 py-4 leading-8 text-gray-700 whitespace-pre-wrap">
                                                                        {comment.message || comment.text}
                                                                    </div>

                                                                    {/* ACTION BUTTONS */}
                                                                    <div className="mt-6 flex flex-col sm:flex-row gap-3">

                                                                        {/* REPLY */}
                                                                        <button
                                                                            onClick={() => {
                                                                                if (replyingComment === comment.id) {
                                                                                    setReplyingComment(null);
                                                                                    setReplyMessage("");
                                                                                } else {
                                                                                    setReplyingComment(comment.id);
                                                                                    setReplyMessage("");
                                                                                }
                                                                            }}
                                                                            className="
                w-full sm:w-auto
                inline-flex items-center justify-center gap-2
                rounded-2xl
                bg-bronze
                px-5 py-3
                text-sm font-semibold text-white
                shadow-sm
                transition-all
                hover:-translate-y-0.5
                hover:shadow-lg
                hover:bg-bronze-dark
            "
                                                                        >
                                                                            <MessageCircle className="w-4 h-4" />

                                                                            {replyingComment === comment.id
                                                                                ? "Close Reply"
                                                                                : "Reply"}
                                                                        </button>

                                                                        {/* DELETE */}
                                                                        {/* DELETE - FACEBOOK ONLY */}
                                                                        {comment.platform === "facebook" && (
                                                                            <button
                                                                                onClick={() =>
                                                                                    setCommentToDelete(comment)
                                                                                }
                                                                                disabled={
                                                                                    deletingComment === comment.id
                                                                                }
                                                                                className="
                                                                                    w-full sm:w-auto
                                                                                    inline-flex items-center justify-center gap-2
                                                                                    rounded-2xl
                                                                                    border border-red-200
                                                                                    bg-white
                                                                                    px-5 py-3
                                                                                    text-sm font-semibold text-red-600
                                                                                    shadow-sm
                                                                                    transition-all
                                                                                    hover:-translate-y-0.5
                                                                                    hover:bg-red-50
                                                                                    hover:shadow-lg
                                                                                    disabled:cursor-not-allowed
                                                                                    disabled:opacity-60
                                                                                "
                                                                            >
                                                                                {deletingComment === comment.id ? (
                                                                                    <>
                                                                                        <Loader2 className="w-4 h-4 animate-spin" />
                                                                                        Deleting...
                                                                                    </>
                                                                                ) : (
                                                                                    <>
                                                                                        <Trash2 className="w-4 h-4" />
                                                                                        Delete
                                                                                    </>
                                                                                )}
                                                                            </button>
                                                                        )}
                                                                       
                                                                    </div>

                                                                    {/* REPLY BOX */}
                                                                    {replyingComment === comment.id && (

                                                                        <div
                                                                            className="
                mt-7
                overflow-hidden
                rounded-3xl
                border
                border-blue-100
                bg-gradient-to-br
                from-blue-50
                via-white
                to-white
                shadow-sm
            "
                                                                        >

                                                                            {/* HEADER */}
                                                                            <div className="flex items-center gap-3 border-b bg-white px-5 py-4">

                                                                                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-bronze text-white">
                                                                                    <ChevronRight className="w-5 h-5" />
                                                                                </div>

                                                                                <div>
                                                                                    <h4 className="font-semibold text-gray-800">
                                                                                        Reply to Comment
                                                                                    </h4>

                                                                                    <p className="text-sm text-gray-500">
                                                                                        Your reply will be posted publicly on{" "}
                                                                                        <span className="font-semibold">
                                                                                            {comment.platform === "instagram"
                                                                                                ? "Instagram"
                                                                                                : "Facebook"}
                                                                                        </span>.
                                                                                    </p>
                                                                                </div>

                                                                            </div>

                                                                            <div className="p-5">

                                                                                <textarea
                                                                                    rows={5}
                                                                                    value={replyMessage}
                                                                                    onChange={(e) =>
                                                                                        setReplyMessage(e.target.value)
                                                                                    }
                                                                                    placeholder={`Write a reply on ${comment.platform === "instagram"
                                                                                        ? "Instagram"
                                                                                        : "Facebook"
                                                                                        }...`}
                                                                                    className="
                        w-full
                        resize-none
                        rounded-2xl
                        border
                        border-gray-200
                        bg-white
                        p-4
                        outline-none
                        transition-all
                        focus:border-bronze
                        focus:ring-4
                        focus:ring-bronze/10
                    "
                                                                                />

                                                                                {/* FOOTER */}
                                                                                <div className="mt-5 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3">

                                                                                    <div className="flex flex-col sm:flex-row gap-3">

                                                                                        {/* CANCEL */}
                                                                                        <button
                                                                                            onClick={() => {
                                                                                                setReplyingComment(null);
                                                                                                setReplyMessage("");
                                                                                            }}
                                                                                            className="
                                w-full sm:w-auto
                                rounded-2xl
                                border border-gray-200
                                bg-white
                                px-5 py-3
                                font-medium
                                text-gray-700
                                transition-all
                                hover:bg-gray-100
                            "
                                                                                        >
                                                                                            Cancel
                                                                                        </button>

                                                                                        {/* SEND REPLY */}
                                                                                        <button
                                                                                            onClick={() =>
                                                                                                replyComment(comment)
                                                                                            }
                                                                                            disabled={
                                                                                                replying ||
                                                                                                !replyMessage.trim()
                                                                                            }
                                                                                            className="
                                w-full sm:w-auto
                                inline-flex
                                items-center
                                justify-center
                                gap-2
                                rounded-2xl
                                bg-bronze
                                px-6
                                py-3
                                font-semibold
                                text-white
                                shadow-md
                                transition-all
                                hover:-translate-y-0.5
                                hover:shadow-xl
                                hover:bg-bronze-dark
                                disabled:cursor-not-allowed
                                disabled:opacity-50
                            "
                                                                                        >
                                                                                            {replying ? (
                                                                                                <>
                                                                                                    <Loader2 className="h-4 w-4 animate-spin" />
                                                                                                    Sending...
                                                                                                </>
                                                                                            ) : (
                                                                                                <>
                                                                                                    <SendHorizontal className="h-4 w-4" />

                                                                                                    Send to{" "}
                                                                                                    {comment.platform === "instagram"
                                                                                                        ? "Instagram"
                                                                                                        : "Facebook"}
                                                                                                </>
                                                                                            )}
                                                                                        </button>

                                                                                    </div>
                                                                                </div>

                                                                            </div>
                                                                        </div>
                                                                    )}

                                                                </div>

                                                            </div>
                                                        );
                                                    })
                                                }
                                            </div>
                                        )}
                                    </div>
                                    {
                                        commentToDelete && (
                                            <div className="fixed inset-0 z-[70] bg-black/40 backdrop-blur-sm flex items-center justify-center">
                                                <div className="bg-white rounded-3xl p-8 w-full max-w-md">
                                                    <h2 className="text-2xl font-bold">
                                                        Delete Comment?
                                                    </h2>
                                                    <p className="text-gray-500 mt-3">
                                                        This action cannot be undone.
                                                    </p>
                                                    <div className="flex justify-end gap-3 mt-8">
                                                        <button
                                                            onClick={() =>
                                                                setCommentToDelete(null)
                                                            }
                                                            className="px-5 py-2 rounded-xl border"
                                                        >
                                                            Cancel
                                                        </button>
                                                        <button
                                                            onClick={async () => {
                                                                try {
                                                                    setDeletingCommentLoading(true);
                                                                    await deleteComment(
                                                                        commentToDelete
                                                                    );
                                                                    setCommentToDelete(
                                                                        null
                                                                    );
                                                                } finally {
                                                                    setDeletingCommentLoading(false);
                                                                }
                                                            }}
                                                            disabled={deletingCommentLoading}
                                                            className="px-5 py-2 rounded-xl bg-red-500 text-white hover:bg-red-600 disabled:opacity-60 flex items-center justify-center gap-2 min-w-[120px]"
                                                        >
                                                            {
                                                                deletingCommentLoading ? (
                                                                    <>
                                                                        <Loader2 className="w-4 h-4 animate-spin" />
                                                                        Deleting...
                                                                    </>
                                                                ) : (
                                                                    "Delete"
                                                                )
                                                            }
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                        )
                                    }







                                    {/* ACTIONS */}
                                    <div className="flex flex-wrap items-center gap-3 mt-8 pt-6 border-t">
                                        {/* EDIT BUTTON */}
                                        {
                                            isEditing ? (
                                                <button
                                                    onClick={async () => {
                                                        if (!selectedPost) return;
                                                        try {
                                                            setEditLoading(true);

                                                            await axios.post(
                                                                `${API_URL}/api/socialpost/edit/${selectedPost._id}`,
                                                                {
                                                                    topic: editableTopic,
                                                                    caption: editableCaption,
                                                                    images: selectedPost.images,
                                                                    publishDate: selectedPost.publishDate,
                                                                }
                                                            );

                                                            setSelectedPost({
                                                                ...selectedPost,
                                                                topic: editableTopic,
                                                                caption: editableCaption,
                                                                publishDate: selectedPost.publishDate,
                                                            });

                                                            setPosts((prev) =>
                                                                prev.map((p) =>
                                                                    p._id === selectedPost._id
                                                                        ? {
                                                                            ...p,
                                                                            topic: editableTopic,
                                                                            caption: editableCaption,
                                                                            publishDate:
                                                                                selectedPost.publishDate,
                                                                        }
                                                                        : p
                                                                )
                                                            );

                                                            toast.success(
                                                                selectedPost.status === "posted"
                                                                    ? "Post updated successfully"
                                                                    : "Scheduled post updated successfully"
                                                            );

                                                            setIsEditing(false);
                                                        } catch (err) {
                                                            console.error(err);
                                                            toast.error("Failed to update post");
                                                        } finally {
                                                            setEditLoading(false);
                                                        }
                                                    }}
                                                    disabled={editLoading}
                                                    className="w-full sm:w-auto px-4 py-3 rounded-xl bg-green-600 text-white hover:bg-green-700 transition-colors font-medium text-sm disabled:opacity-50 flex items-center justify-center gap-2 text-center"
                                                >
                                                    {editLoading ? (
                                                        <>
                                                            <Loader2 className="w-4 h-4 animate-spin flex-shrink-0" />
                                                            <span>Saving...</span>
                                                        </>
                                                    ) : (
                                                        <span>Save Changes</span>
                                                    )}
                                                </button>
                                            ) : (
                                                <button
                                                    onClick={() => setIsEditing(true)}
                                                    className="w-full sm:w-auto px-4 py-3 rounded-xl bg-bronze text-white hover:opacity-90 transition-colors font-medium text-sm flex items-center justify-center text-center"
                                                >
                                                    {selectedPost.status === "posted"
                                                        ? "Edit Uploaded Post"
                                                        : "Edit Scheduled Post"}
                                                </button>
                                            )
                                        }

                                        {/* REMOVE SOCIAL POST */}
                                        {
                                            selectedPost.status === "posted" && (
                                                <button
                                                    onClick={async () => {
                                                        try {
                                                            const hasInstagram =
                                                                selectedPost.platforms.includes("Instagram");

                                                            await handleRemovePost();

                                                            if (hasInstagram) {
                                                                toast(
                                                                    "Instagram posts must be deleted manually from the Instagram app because Instagram API does not support direct deletion."
                                                                );
                                                            } else {
                                                                toast.success(
                                                                    "Post removed from social platforms"
                                                                );
                                                            }
                                                        } catch (err) {
                                                            console.error(err);
                                                            toast.error("Failed to remove post");
                                                        }
                                                    }}
                                                    className="
                                                        w-full sm:w-auto
                                                        px-4 py-3
                                                        rounded-xl
                                                        border border-red-200
                                                        text-red-600
                                                        hover:bg-red-50
                                                        transition-colors
                                                        font-medium
                                                        text-sm
                                                        flex
                                                        items-center
                                                        justify-center
                                                        text-center
                                                        break-words
                                                    "
                                                >
                                                    Remove From Social Platforms
                                                </button>
                                            )
                                        }

                                        {/* CANCEL SCHEDULED POST */}
                                        {
                                            selectedPost.status !== "posted" && (
                                                <>
                                                    <button
                                                        onClick={() =>
                                                            setShowDeleteConfirm(true)
                                                        }
                                                        className="px-4 py-2.5 rounded-xl border border-red-200 text-red-600 hover:bg-red-50 transition-colors font-medium text-sm flex-1 sm:flex-none"
                                                    >
                                                        Cancel Scheduled Post
                                                    </button>
                                                    {/* DELETE MODAL */}
                                                    {
                                                        showDeleteConfirm && (
                                                            <div className="fixed inset-0 z-[60] bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
                                                                <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl p-7 animate-in fade-in zoom-in duration-200">
                                                                    {/* ICON */}
                                                                    <div className="flex items-center justify-center w-16 h-16 rounded-full bg-red-100 mx-auto mb-5">
                                                                        <Trash2 className="w-8 h-8 text-red-500" />
                                                                    </div>
                                                                    {/* TITLE */}
                                                                    <h2 className="text-2xl font-bold text-charcoal-dark text-center">
                                                                        Cancel Scheduled Post?
                                                                    </h2>
                                                                    {/* DESCRIPTION */}
                                                                    <p className="text-gray-500 text-center mt-3 leading-7">
                                                                        After canceling, you may never recover this exact AI-generated image or caption again.
                                                                    </p>
                                                                    {/* IMAGE */}
                                                                    {
                                                                        selectedPost.images?.[0] && (
                                                                            <div className="mt-6 rounded-2xl overflow-hidden border border-gray-200">
                                                                                <img
                                                                                    src={
                                                                                        selectedPost.images[0]
                                                                                    }
                                                                                    alt={
                                                                                        selectedPost.topic
                                                                                    }
                                                                                    className="w-full h-48 object-cover"
                                                                                />
                                                                            </div>
                                                                        )
                                                                    }
                                                                    {/* ACTIONS */}
                                                                    <div className="grid grid-cols-2 gap-4 mt-8">
                                                                        {/* KEEP */}
                                                                        <button
                                                                            onClick={() =>
                                                                                setShowDeleteConfirm(false)
                                                                            }
                                                                            className="px-5 py-3 rounded-xl border border-gray-200 hover:bg-gray-50 transition-colors font-medium"
                                                                        >
                                                                            Keep Post
                                                                        </button>
                                                                        {/* DELETE */}
                                                                        <button
                                                                            onClick={async () => {
                                                                                if (!selectedPost)
                                                                                    return;
                                                                                try {
                                                                                    await axios.delete(
                                                                                        `${API_URL}/api/socialpost/${selectedPost._id}`
                                                                                    );
                                                                                    setPosts(
                                                                                        posts.filter(
                                                                                            (p) =>
                                                                                                p._id !== selectedPost._id
                                                                                        )
                                                                                    );
                                                                                    setSelectedPost(null);
                                                                                    setShowDeleteConfirm(false);
                                                                                    toast.success(
                                                                                        "Scheduled post canceled successfully"
                                                                                    );
                                                                                } catch (err) {
                                                                                    console.error(err);
                                                                                    toast.error(
                                                                                        "Failed to cancel scheduled post"
                                                                                    );
                                                                                }
                                                                            }}
                                                                            className="px-5 py-3 rounded-xl bg-red-500 text-white hover:bg-red-600 transition-colors font-medium"
                                                                        >
                                                                            Cancel Post
                                                                        </button>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        )
                                                    }
                                                </>
                                            )
                                        }

                                        {/* CLOSE */}
                                        <button
                                            onClick={() => {
                                                setSelectedPost(null);
                                                setComments([]);
                                                setCommentsLoaded(false);
                                                setCommentsExpanded(false);
                                                setReplyMessage("");
                                                setReplyingComment(null);
                                                setIsEditing(false);
                                                setCurrentImageIndex(0);
                                                setEditableTopic("");
                                                setEditableCaption("");
                                                setShowDeleteConfirm(false);
                                            }}
                                            className="px-4 py-2.5 rounded-xl bg-charcoal-dark text-white hover:bg-bronze transition-colors font-medium text-sm flex-1 sm:flex-none"
                                        >
                                            Close
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )
            }
        </>
    );
};

export default ScheduledPosts;
