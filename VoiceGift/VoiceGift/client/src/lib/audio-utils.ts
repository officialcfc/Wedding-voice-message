export interface RecordingState {
  isRecording: boolean;
  duration: number;
  blob: Blob | null;
}

export const formatDuration = (seconds: number): string => {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
};

export const createAudioBlob = (chunks: BlobPart[]): Blob => {
  return new Blob(chunks, { type: 'audio/webm;codecs=opus' });
};

export const getMediaRecorderOptions = (): MediaRecorderOptions => {
  return {
    mimeType: 'audio/webm;codecs=opus',
  };
};

export const getUserMediaConstraints = (): MediaStreamConstraints => {
  return {
    audio: {
      echoCancellation: true,
      noiseSuppression: true,
      sampleRate: 44100,
    },
  };
};

export const generateFileName = (timestamp?: string): string => {
  const ts = timestamp || new Date().toISOString().replace(/[:.]/g, '-');
  return `voice_message_${ts}.webm`;
};
