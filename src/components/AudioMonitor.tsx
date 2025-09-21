import { Mic, MicOff, Upload, Volume2 } from 'lucide-react';
import React, { useRef, useState } from 'react';
import { SpeechToTextService } from '../utils/speechToText';

interface AudioMonitorProps {
  onAudioAnalyzed: (transcript: string) => void;
}

export function AudioMonitor({ onAudioAnalyzed }: AudioMonitorProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const speechService = useRef(new SpeechToTextService());
  const fileInputRef = useRef<HTMLInputElement>(null);

  const startRecording = async () => {
    try {
      setIsRecording(true);
      setTranscript('');
      
      await speechService.current.startListening((newTranscript) => {
        setTranscript(prev => prev + ' ' + newTranscript);
        onAudioAnalyzed(newTranscript);
      });
    } catch (error) {
      console.error('Recording failed:', error);
      setIsRecording(false);
    }
  };

  const stopRecording = () => {
    speechService.current.stopListening();
    setIsRecording(false);
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setAudioFile(file);
      setIsProcessing(true);
      
      try {
        const result = await speechService.current.processAudioFile(file);
        setTranscript(result.transcript);
        onAudioAnalyzed(result.transcript);
      } catch (error) {
        console.error('Audio processing failed:', error);
      } finally {
        setIsProcessing(false);
      }
    }
  };

  const clearTranscript = () => {
    setTranscript('');
    setAudioFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-6 h-full flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-purple-500 rounded-lg flex items-center justify-center">
            <Volume2 className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-gray-800">Audio Monitoring</h2>
            <p className="text-sm text-gray-500">Speech-to-text analysis</p>
          </div>
        </div>

        {isProcessing && (
          <div className="flex items-center gap-2 text-sm text-purple-600">
            <div className="w-4 h-4 border-2 border-purple-600 border-t-transparent rounded-full animate-spin"></div>
            <span>Processing...</span>
          </div>
        )}
      </div>

      {/* Controls */}
      <div className="space-y-4 mb-6">
        {/* Live Recording */}
        <div className="p-4 bg-gray-50 rounded-lg">
          <h3 className="font-medium text-gray-800 mb-3">Live Recording</h3>
          <div className="flex items-center gap-3">
            <button
              onClick={isRecording ? stopRecording : startRecording}
              disabled={!speechService.current.isSupported()}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors ${
                isRecording
                  ? 'bg-red-500 text-white hover:bg-red-600'
                  : 'bg-purple-500 text-white hover:bg-purple-600 disabled:opacity-50 disabled:cursor-not-allowed'
              }`}
            >
              {isRecording ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              {isRecording ? 'Stop Recording' : 'Start Recording'}
            </button>
            
            {isRecording && (
              <div className="flex items-center gap-2 text-red-600">
                <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
                <span className="text-sm font-medium">Recording...</span>
              </div>
            )}
          </div>
          
          {!speechService.current.isSupported() && (
            <p className="text-sm text-amber-600 mt-2">
              Speech recognition not supported in this browser
            </p>
          )}
        </div>

        {/* File Upload */}
        <div className="p-4 bg-gray-50 rounded-lg">
          <h3 className="font-medium text-gray-800 mb-3">Upload Audio File</h3>
          <div className="flex items-center gap-3">
            <input
              ref={fileInputRef}
              type="file"
              accept="audio/*"
              onChange={handleFileUpload}
              className="hidden"
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center gap-2 px-4 py-2 bg-gray-600 text-white rounded-lg font-medium hover:bg-gray-700 transition-colors"
            >
              <Upload className="w-4 h-4" />
              Upload Audio
            </button>
            
            {audioFile && (
              <div className="text-sm text-gray-600">
                <span className="font-medium">{audioFile.name}</span>
                <span className="ml-2">({Math.round(audioFile.size / 1024)} KB)</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Transcript */}
      <div className="flex-1">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-medium text-gray-800">Live Transcript</h3>
          {transcript && (
            <button
              onClick={clearTranscript}
              className="text-sm text-gray-500 hover:text-gray-700 transition-colors"
            >
              Clear
            </button>
          )}
        </div>
        
        <div className="h-48 p-4 bg-gray-50 rounded-lg border overflow-y-auto">
          {transcript ? (
            <div className="text-gray-800 leading-relaxed">
              {transcript}
            </div>
          ) : (
            <div className="text-center text-gray-400 py-12">
              <Mic className="w-12 h-12 mx-auto mb-4 opacity-30" />
              <p>Start recording or upload an audio file</p>
              <p className="text-sm mt-1">Transcript will appear here</p>
            </div>
          )}
        </div>
      </div>

      {/* Status */}
      <div className="pt-4 border-t">
        <div className="flex items-center justify-between text-sm">
          <span className="text-gray-500">AI monitoring active</span>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
            <span className="text-green-600">Real-time analysis</span>
          </div>
        </div>
      </div>
    </div>
  );
}