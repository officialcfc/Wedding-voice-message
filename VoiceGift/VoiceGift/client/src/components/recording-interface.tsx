import { useState, useRef, useCallback, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Modal, ModalIcon } from "@/components/ui/modal";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Mic, Square, Play, RotateCcw, Send, Check, AlertTriangle, User } from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { 
  RecordingState, 
  formatDuration, 
  createAudioBlob, 
  getMediaRecorderOptions, 
  getUserMediaConstraints,
  generateFileName 
} from "@/lib/audio-utils";
import { apiRequest } from "@/lib/queryClient";

export function RecordingInterface() {
  const { toast } = useToast();
  const [recordingState, setRecordingState] = useState<RecordingState>({
    isRecording: false,
    duration: 0,
    blob: null,
  });
  
  const [showPlaybackModal, setShowPlaybackModal] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [showErrorModal, setShowErrorModal] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [uploadProgress, setUploadProgress] = useState(0);
  const [showUploadProgress, setShowUploadProgress] = useState(false);
  const [guestName, setGuestName] = useState("");

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const uploadMutation = useMutation({
    mutationFn: async (blob: Blob) => {
      const formData = new FormData();
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
      const filename = generateFileName(timestamp);
      
      formData.append('voiceNote', blob, filename);
      formData.append('timestamp', timestamp);
      formData.append('guestName', guestName.trim() || 'Anonymous Guest');
      formData.append('metadata', JSON.stringify({
        duration: formatDuration(recordingState.duration),
        format: 'audio/webm',
        size: blob.size,
        guestName: guestName.trim() || 'Anonymous Guest'
      }));

      // Use direct fetch for FormData uploads (apiRequest sets wrong headers)
      const response = await fetch('/api/upload-voice-note', {
        method: 'POST',
        body: formData,
        credentials: 'include',
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || `Upload failed: ${response.status}`);
      }

      return response.json();
    },
    onSuccess: () => {
      setShowUploadProgress(false);
      setShowPlaybackModal(false);
      setShowSuccessModal(true);
      triggerConfetti();
      
      // Auto-hide success modal after 5 seconds
      setTimeout(() => {
        setShowSuccessModal(false);
      }, 5000);
    },
    onError: (error: Error) => {
      setShowUploadProgress(false);
      setErrorMessage(error.message || 'Failed to upload voice message. Please try again.');
      setShowErrorModal(true);
    },
  });

  const triggerConfetti = () => {
    if (typeof window !== 'undefined' && (window as any).confetti) {
      (window as any).confetti({
        particleCount: 150,
        spread: 60,
        origin: { y: 0.6 },
        colors: ['#00b894', '#f1c40f', '#ff6b6b']
      });
    }
  };

  const startTimer = useCallback(() => {
    timerRef.current = setInterval(() => {
      setRecordingState(prev => ({ ...prev, duration: prev.duration + 1 }));
    }, 1000);
  }, []);

  const stopTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia(getUserMediaConstraints());
      
      mediaRecorderRef.current = new MediaRecorder(stream, getMediaRecorderOptions());
      chunksRef.current = [];
      
      mediaRecorderRef.current.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };
      
      mediaRecorderRef.current.onstop = () => {
        const blob = createAudioBlob(chunksRef.current);
        setRecordingState(prev => ({ ...prev, blob, isRecording: false }));
        setShowPlaybackModal(true);
        
        // Stop all tracks
        stream.getTracks().forEach(track => track.stop());
      };
      
      mediaRecorderRef.current.start(100);
      setRecordingState(prev => ({ ...prev, isRecording: true, duration: 0 }));
      startTimer();
      
    } catch (error) {
      console.error('Error starting recording:', error);
      toast({
        title: "Recording Error",
        description: "Could not access microphone. Please check permissions.",
        variant: "destructive",
      });
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && recordingState.isRecording) {
      mediaRecorderRef.current.stop();
      stopTimer();
    }
  };

  const resetRecording = () => {
    setRecordingState({ isRecording: false, duration: 0, blob: null });
    setShowPlaybackModal(false);
    chunksRef.current = [];
  };

  const handleUpload = () => {
    if (recordingState.blob) {
      setShowUploadProgress(true);
      uploadMutation.mutate(recordingState.blob);
    }
  };

  const handleRecordClick = () => {
    if (!recordingState.isRecording) {
      startRecording();
    } else {
      stopRecording();
    }
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopTimer();
      if (mediaRecorderRef.current && recordingState.isRecording) {
        mediaRecorderRef.current.stop();
      }
    };
  }, [recordingState.isRecording, stopTimer]);

  const progressPercentage = Math.min((recordingState.duration / 300) * 100, 100); // Max 5 minutes

  return (
    <div className="space-y-4">
      {/* Guest Name Input */}
      <div className="bg-white bg-opacity-20 backdrop-blur-md rounded-lg p-3 mx-auto max-w-xs">
        <Label htmlFor="guestName" className="text-white text-xs font-medium mb-1.5 block">
          <User className="inline h-3 w-3 mr-1" />
          Your Name (Optional)
        </Label>
        <Input
          id="guestName"
          type="text"
          placeholder="Enter your name..."
          value={guestName}
          onChange={(e) => setGuestName(e.target.value)}
          className="bg-white bg-opacity-90 text-gray-800 placeholder-gray-500 border-0 text-sm py-2"
          maxLength={50}
        />
      </div>

      {/* Record Button */}
      <Button
        onClick={handleRecordClick}
        size="default"
        className={`${
          recordingState.isRecording
            ? 'bg-red-500 hover:bg-red-600'
            : 'wedding-primary hover:wedding-secondary'
        } text-white font-semibold py-3 px-6 rounded-full transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl`}
      >
        {recordingState.isRecording ? (
          <>
            <Square className="mr-2 h-4 w-4" />
            Stop Recording
          </>
        ) : (
          <>
            <Mic className="mr-2 h-4 w-4" />
            Record Message
          </>
        )}
      </Button>

      {/* Recording Indicator */}
      {recordingState.isRecording && (
        <div className="space-y-3">
          <div className="flex items-center justify-center space-x-2 text-white">
            <div className="w-2 h-2 bg-red-500 rounded-full recording-pulse"></div>
            <span className="text-sm font-medium">Recording...</span>
            <span className="font-mono text-sm">{formatDuration(recordingState.duration)}</span>
          </div>
          <div className="w-48 mx-auto">
            <Progress value={progressPercentage} className="h-1.5" />
          </div>
        </div>
      )}

      {/* Upload Progress */}
      {showUploadProgress && (
        <div className="bg-white bg-opacity-20 backdrop-blur-md rounded-lg p-3 mx-auto max-w-xs">
          <div className="flex items-center space-x-2 mb-2">
            <div className="text-white">
              <svg className="animate-spin h-3 w-3" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
            </div>
            <span className="text-xs font-medium text-white">Saving...</span>
          </div>
          <Progress value={uploadProgress} className="h-1" />
        </div>
      )}

      {/* Playback Modal */}
      <Modal 
        isOpen={showPlaybackModal} 
        onClose={() => setShowPlaybackModal(false)}
        title="Review Your Message"
      >
        <div className="text-center space-y-6">
          <ModalIcon icon={<Play />} />
          <p className="text-gray-600">Listen to your recording before sending</p>
          
          {/* Audio Player */}
          <div className="bg-gray-50 rounded-lg p-4">
            {recordingState.blob && (
              <audio 
                ref={audioRef}
                controls 
                className="w-full"
                src={URL.createObjectURL(recordingState.blob)}
              />
            )}
          </div>
          
          {/* Action Buttons */}
          <div className="flex space-x-3">
            <Button 
              variant="outline" 
              className="flex-1"
              onClick={resetRecording}
            >
              <RotateCcw className="mr-2 h-4 w-4" />
              Re-record
            </Button>
            <Button 
              className="flex-1 wedding-primary hover:wedding-secondary"
              onClick={handleUpload}
              disabled={uploadMutation.isPending}
            >
              <Send className="mr-2 h-4 w-4" />
              Send Message
            </Button>
          </div>
        </div>
      </Modal>

      {/* Success Modal */}
      <Modal 
        isOpen={showSuccessModal} 
        onClose={() => setShowSuccessModal(false)}
      >
        <div className="text-center space-y-6">
          <ModalIcon icon={<Check />} bgColor="bg-green-100" iconColor="text-green-500" />
          <div>
            <h3 className="text-2xl font-bold text-gray-800 mb-2">Message Sent!</h3>
            <p className="text-gray-600">Your heartfelt message has been saved for the couple</p>
          </div>
          
          <div className="flex items-center justify-center space-x-2 text-sm text-gray-500">
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
              <path d="M18.944 11.112C18.507 7.67 15.56 5 12 5 8.44 5 5.493 7.67 5.056 11.112L12 18.056l6.944-6.944z"/>
            </svg>
            <span>Saved securely on this app</span>
          </div>
          
          <Button 
            className="w-full wedding-primary hover:wedding-secondary"
            onClick={() => {
              setShowSuccessModal(false);
              resetRecording();
            }}
          >
            Record Another Message
          </Button>
        </div>
      </Modal>

      {/* Error Modal */}
      <Modal 
        isOpen={showErrorModal} 
        onClose={() => setShowErrorModal(false)}
      >
        <div className="text-center space-y-6">
          <ModalIcon icon={<AlertTriangle />} bgColor="bg-red-100" iconColor="text-red-500" />
          <div>
            <h3 className="text-2xl font-bold text-gray-800 mb-2">Upload Failed</h3>
            <p className="text-gray-600">{errorMessage}</p>
          </div>
          
          <Button 
            className="w-full bg-red-500 hover:bg-red-600"
            onClick={() => setShowErrorModal(false)}
          >
            Try Again
          </Button>
        </div>
      </Modal>
    </div>
  );
}
