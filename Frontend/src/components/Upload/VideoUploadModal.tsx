"use client";

import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Upload, Play, AlertCircle, CheckCircle, Clock } from "lucide-react";
import axios from "axios";
import { v4 as uuidv4 } from 'uuid';


interface VideoUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  type: "codeClip" | "feedVideo";
  onUpload: (videoData: any) => Promise<void>;
}

export default function VideoUploadModal({
  isOpen,
  onClose,
  type,
  onUpload,
}: VideoUploadModalProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [videoDuration, setVideoDuration] = useState<number | null>(null);
  const [videoPreview, setVideoPreview] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    tags: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const maxDuration = type === "codeClip" ? 60 : null;
  const minDuration = type === "feedVideo" ? 60 : null;

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith("video/")) {
      setErrors({ file: "Please select a valid video file" });
      return;
    }

    // Validate file size (max 100MB)
    if (file.size > 100 * 1024 * 1024) {
      setErrors({ file: "Video file must be less than 100MB" });
      return;
    }

    setSelectedFile(file);
    setErrors({});

    // Create preview URL
    const previewUrl = URL.createObjectURL(file);
    setVideoPreview(previewUrl);
  };

  const handleVideoLoad = () => {
    if (videoRef.current) {
      const duration = videoRef.current.duration;
      setVideoDuration(duration);

      // Validate duration based on type
      if (type === "codeClip" && duration > 60) {
        setErrors({ duration: "Code clips must be 60 seconds or less" });
      } else if (type === "feedVideo" && duration <= 60) {
        setErrors({ duration: "Feed videos must be longer than 60 seconds" });
      } else {
        setErrors((prev) => ({ ...prev, duration: "" }));
      }
    }
  };

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.title.trim()) {
      newErrors.title = "Title is required";
    }

    if (!formData.description.trim()) {
      newErrors.description = "Description is required";
    }

    if (!selectedFile) {
      newErrors.file = "Please select a video file";
    }

    if (videoDuration) {
      if (type === "codeClip" && videoDuration > 60) {
        newErrors.duration = "Code clips must be 60 seconds or less";
      } else if (type === "feedVideo" && videoDuration <= 60) {
        newErrors.duration = "Feed videos must be longer than 60 seconds";
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    console.log("handleUpload triggered");
    if (uploading) {
      console.log("Upload already in progress, ignoring");
      return;
    }
    if (!validateForm() || !selectedFile) return;
    setUploading(true);
    setUploadProgress(0);

    try {
      console.log(
        formData.title,
        formData.description,
        formData.tags,
        type,
        videoDuration
      );

      const formDataToSend = new FormData();
      formDataToSend.append("id", uuidv4());
      formDataToSend.append("video", selectedFile);
      formDataToSend.append("title", formData.title);
      formDataToSend.append("description", formData.description);
      formDataToSend.append("tags", formData.tags);
      formDataToSend.append("type", type); // or 'feedVideo'
      formDataToSend.append("duration", String(videoDuration));

      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_API_URL}/upload/video`,
        formDataToSend,
        {
          headers: {
            "Content-Type": "multipart/form-data",
            Authorization: `Bearer ${localStorage.getItem("token")}`, // if you're using auth
          },
          onUploadProgress: (progressEvent) => {
            const percentCompleted = Math.round(
              (progressEvent.loaded * 100) / (progressEvent.total || 1)
            );
            setUploadProgress(percentCompleted);
          },
        }
      );

      const data = response.data;

      const videoData = {
        title: data?.video?.title,
        description: data?.video?.description,
        videoUrl: data?.video?.videoUrl,
        duration: data?.video?.duration,
        tags: data?.video?.tags,
        fileSize: data?.video?.fileSize,
        fileName: data?.video?.fileName,
      };

      await onUpload(videoData);
      onClose();
      resetForm();
    } catch (error) {
      console.error(error);
      setErrors({ upload: "Failed to upload video. Please try again." });
    } finally {
      setUploading(false);
      setUploadProgress(0);
    }
  };

  const resetForm = () => {
    setSelectedFile(null);
    setVideoPreview(null);
    setVideoDuration(null);
    setFormData({ title: "", description: "", tags: "" });
    setErrors({});
    setUploadProgress(0);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleClose = () => {
    if (videoPreview) {
      URL.revokeObjectURL(videoPreview);
    }
    resetForm();
    onClose();
  };

  if (!isOpen) return null;

  const isDurationValid =
    videoDuration &&
    ((type === "codeClip" && videoDuration <= 60) ||
      (type === "feedVideo" && videoDuration > 60));

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
        onClick={handleClose}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          transition={{ type: "spring", duration: 0.5 }}
          onClick={(e) => e.stopPropagation()}
          className="bg-white dark:bg-dark-800 rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden"
        >
          {/* Header */}
          <div className="relative bg-gradient-to-r from-primary-500 to-secondary-500 p-6 text-white">
            <button
              onClick={handleClose}
              className="absolute top-4 right-4 p-2 hover:bg-white/20 rounded-full transition-colors"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="text-center">
              <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <Play className="h-8 w-8" />
              </div>
              <h2 className="text-2xl font-bold mb-2">
                Upload {type === "codeClip" ? "Code Clip" : "Feed Video"}
              </h2>
              <p className="text-white/80">
                {type === "codeClip"
                  ? "Share a quick tutorial or demo (max 60 seconds)"
                  : "Share a longer video with your followers (min 60 seconds)"}
              </p>
            </div>
          </div>

          {/* Content */}
          <form onSubmit={handleUpload}>
            <div className="p-6 max-h-[70vh] overflow-y-auto">
              {/* File Upload Area */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Video File *
                </label>

                {!selectedFile ? (
                  <div
                    onClick={() => fileInputRef.current?.click()}
                    className="border-2 border-dashed border-gray-300 dark:border-dark-600 rounded-xl p-8 text-center cursor-pointer hover:border-primary-500 transition-colors"
                  >
                    <Upload className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-600 dark:text-gray-400 mb-2">
                      Click to upload or drag and drop
                    </p>
                    <p className="text-sm text-gray-500">
                      MP4, MOV, AVI up to 100MB
                    </p>
                    <p className="text-xs text-primary-500 mt-2">
                      {type === "codeClip"
                        ? "Max 60 seconds"
                        : "Min 60 seconds"}
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {/* Video Preview */}
                    <div className="relative bg-black rounded-xl overflow-hidden">
                      <video
                        ref={videoRef}
                        src={videoPreview || undefined}
                        onLoadedMetadata={handleVideoLoad}
                        controls
                        className="w-full h-48 object-contain"
                      />
                    </div>

                    {/* Video Info */}
                    <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-dark-700 rounded-xl">
                      <div className="flex items-center space-x-3">
                        <Play className="h-5 w-5 text-primary-500" />
                        <div>
                          <p className="font-medium text-gray-900 dark:text-white">
                            {selectedFile.name}
                          </p>
                          <p className="text-sm text-gray-500">
                            {(selectedFile.size / (1024 * 1024)).toFixed(1)} MB
                          </p>
                        </div>
                      </div>

                      {videoDuration && (
                        <div className="flex items-center space-x-2">
                          <Clock className="h-4 w-4 text-gray-400" />
                          <span
                            className={`text-sm font-medium ${
                              isDurationValid
                                ? "text-green-600"
                                : "text-red-600"
                            }`}
                          >
                            {formatDuration(videoDuration)}
                          </span>
                          {isDurationValid ? (
                            <CheckCircle className="h-4 w-4 text-green-500" />
                          ) : (
                            <AlertCircle className="h-4 w-4 text-red-500" />
                          )}
                        </div>
                      )}
                    </div>

                    {/* Change File Button */}
                    <button
                      onClick={() => fileInputRef.current?.click()}
                      className="text-sm text-primary-500 hover:text-primary-600"
                    >
                      Change file
                    </button>
                  </div>
                )}

                <input
                  name="video"
                  ref={fileInputRef}
                  type="file"
                  accept="video/*"
                  onChange={handleFileSelect}
                  className="hidden"
                />

                {errors.file && (
                  <p className="text-red-500 text-sm mt-2">{errors.file}</p>
                )}
                {errors.duration && (
                  <p className="text-red-500 text-sm mt-2">{errors.duration}</p>
                )}
              </div>

              {/* Form Fields */}
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Title *
                  </label>
                  <input
                    type="text"
                    value={formData.title}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        title: e.target.value,
                      }))
                    }
                    className="w-full px-4 py-3 border border-gray-300 dark:border-dark-600 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-gray-50 dark:bg-dark-700 transition-all"
                    placeholder="Enter video title"
                  />
                  {errors.title && (
                    <p className="text-red-500 text-sm mt-1">{errors.title}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Description *
                  </label>
                  <textarea
                    value={formData.description}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        description: e.target.value,
                      }))
                    }
                    rows={3}
                    className="w-full px-4 py-3 border border-gray-300 dark:border-dark-600 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-gray-50 dark:bg-dark-700 transition-all resize-none"
                    placeholder="Describe your video"
                  />
                  {errors.description && (
                    <p className="text-red-500 text-sm mt-1">
                      {errors.description}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Tags
                  </label>
                  <input
                    type="text"
                    value={formData.tags}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, tags: e.target.value }))
                    }
                    className="w-full px-4 py-3 border border-gray-300 dark:border-dark-600 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-gray-50 dark:bg-dark-700 transition-all"
                    placeholder="react, tutorial, javascript (comma separated)"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Separate tags with commas
                  </p>
                </div>
              </div>

              {/* Upload Progress */}
              {uploading && (
                <div className="mt-6">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      Uploading...
                    </span>
                    <span className="text-sm text-gray-500">
                      {Math.round(uploadProgress)}%
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 dark:bg-dark-700 rounded-full h-2">
                    <div
                      className="bg-primary-500 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${uploadProgress}%` }}
                    />
                  </div>
                </div>
              )}

              {errors.upload && (
                <div className="mt-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                  <p className="text-red-600 dark:text-red-400 text-sm">
                    {errors.upload}
                  </p>
                </div>
              )}

              {/* Action Buttons */}
              <div className="sticky bottom-0 bg-white dark:bg-dark-800 pt-4 pb-6 px-6 border-t border-gray-200 dark:border-dark-700">
                <div className="flex space-x-3">
                  <button
                    type="button"
                    onClick={handleClose}
                    disabled={uploading}
                    className="flex-1 btn-secondary disabled:opacity-50"
                  >
                    Cancel
                  </button>
                  <button
                    // onClick={handleUpload}
                    type="submit"
                    disabled={
                      uploading ||
                      !selectedFile ||
                      !isDurationValid ||
                      !formData.title.trim() ||
                      !formData.description.trim()
                    }
                    className="flex-1 btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {uploading ? (
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mx-auto" />
                    ) : (
                      "Upload Video"
                    )}
                  </button>
                </div>
              </div>
            </div>
          </form>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
