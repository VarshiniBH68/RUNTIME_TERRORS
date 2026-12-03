import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { Camera, Upload, X } from "lucide-react";

interface CameraCaptureBoxProps {
  label: string;
  onCaptureImage: (base64: string, mimeType: string, dataUrl: string) => void;
  onError: (msg: string) => void;
}

const ACCEPTED_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

export function CameraCaptureBox({
  label,
  onCaptureImage,
  onError,
}: CameraCaptureBoxProps) {
  const [cameraActive, setCameraActive] = useState(false);
  const [startingCamera, setStartingCamera] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const stopCameraStream = () => {
    if (streamRef.current) {
      for (const track of streamRef.current.getTracks()) {
        track.stop();
      }
      streamRef.current = null;
    }
    setCameraActive(false);
    setStartingCamera(false);
  };

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        for (const track of streamRef.current.getTracks()) {
          track.stop();
        }
      }
    };
  }, []);

  const startCamera = async () => {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      onError(
        "Live camera preview is unavailable in this browser. Use the Upload / Mobile Camera button instead."
      );
      return;
    }

    setStartingCamera(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: "environment" } },
        audio: false,
      });
      streamRef.current = stream;
      setCameraActive(true);
      setStartingCamera(false);

      requestAnimationFrame(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          void videoRef.current.play().catch(() => {});
        }
      });
    } catch {
      setStartingCamera(false);
      onError(
        "Could not access camera permission. Allow camera access or upload an image file below."
      );
    }
  };

  const captureSnapshot = () => {
    const video = videoRef.current;
    if (!video || video.videoWidth === 0 || video.videoHeight === 0) {
      onError("Camera frame is still loading. Wait a moment and try capturing again.");
      return;
    }

    const canvas = document.createElement("canvas");
    const maxWidth = 1024;
    const scale = Math.min(1, maxWidth / video.videoWidth);
    canvas.width = Math.round(video.videoWidth * scale);
    canvas.height = Math.round(video.videoHeight * scale);

    const ctx = canvas.getContext("2d");
    if (!ctx) {
      onError("Unable to process camera snapshot.");
      return;
    }

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL("image/jpeg", 0.86);
    const base64 = dataUrl.split(",")[1] || "";
    stopCameraStream();
    onCaptureImage(base64, "image/jpeg", dataUrl);
  };

  const handleFileInput = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!ACCEPTED_TYPES.has(file.type)) {
      onError("Unsupported file type. Please choose a JPG, PNG, or WebP photo.");
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      onError("Image exceeds 4 MB. Please choose a smaller photo.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === "string" ? reader.result : "";
      const base64 = dataUrl.split(",")[1] || "";
      stopCameraStream();
      onCaptureImage(base64, file.type, dataUrl);
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-3">
      {cameraActive && (
        <div className="rounded-xl overflow-hidden border border-[#15803D] bg-black space-y-2 p-2">
          <video
            ref={videoRef}
            playsInline
            muted
            className="w-full aspect-[4/3] object-cover rounded-lg"
          />
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={stopCameraStream}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-white bg-neutral-800 rounded-lg hover:bg-neutral-700 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              <span>Cancel</span>
            </button>
            <button
              type="button"
              onClick={captureSnapshot}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#15803D] rounded-lg hover:bg-[#166534] cursor-pointer"
            >
              <Camera className="w-3.5 h-3.5" />
              <span>Capture {label} Photo</span>
            </button>
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2.5">
        {!cameraActive && (
          <button
            type="button"
            onClick={() => void startCamera()}
            disabled={startingCamera}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-white bg-[#14261C] rounded-lg hover:bg-[#233D2E] disabled:opacity-60 transition-colors cursor-pointer"
          >
            <Camera className="w-3.5 h-3.5" />
            <span>{startingCamera ? "Opening Camera..." : `Take ${label} Photo`}</span>
          </button>
        )}

        <label className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-[#15803D] bg-[#EAF4ED] rounded-lg hover:bg-[#DCEEE2] transition-colors cursor-pointer">
          <Upload className="w-3.5 h-3.5" />
          <span>Upload Photo</span>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            capture="environment"
            onChange={handleFileInput}
            className="sr-only"
          />
        </label>
      </div>
    </div>
  );
}
