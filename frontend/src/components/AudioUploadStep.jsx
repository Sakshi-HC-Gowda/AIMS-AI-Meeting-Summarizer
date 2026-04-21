import React, { useState } from "react";
import { Upload, CheckCircle } from "lucide-react";

export default function AudioUploadStep({ onTranscriptReady }) {

  const [isTranscribing, setIsTranscribing] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const [transcript, setTranscript] = useState("");
  const [editableTranscript, setEditableTranscript] = useState("");
  const [isEditing, setIsEditing] = useState(false);

  const handleUpload = async (file) => {
    console.log("FILE SELECTED:", file); // ✅ debug

    try {
      setIsTranscribing(true);
      setTranscript("");
      setStatusMessage("Uploading audio...");

      const formData = new FormData();
      formData.append("audio", file);

      const response = await fetch("http://localhost:5000/api/recording/transcribe", {
        method: "POST",
        body: formData,
      });

      setStatusMessage("Transcribing...");

      const data = await response.json();
      console.log("RESPONSE:", data); // ✅ debug

      let text = "";
      if (data.data?.transcript?.text) {
        text = data.data.transcript.text;
      } else if (data.data?.transcript?.transcript) {
        text = data.data.transcript.transcript;
      }

      setTranscript(text);
      setEditableTranscript(text);
      setStatusMessage("Done");

      onTranscriptReady(text);

    } catch (err) {
      console.error("ERROR:", err);
      setStatusMessage("Error during transcription");
    } finally {
      setIsTranscribing(false);
    }
  };

  return (
    <div className="rounded-3xl border border-dashed border-slate-300 bg-white/80 p-6 space-y-4">

      {/* 🔥 ALWAYS KEEP INPUT (IMPORTANT FIX) */}
      <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
        <Upload size={18} />
        Upload audio file
      </label>

      <input
        type="file"
        accept=".mp3,.wav,.m4a"
        className="mt-2 block w-full text-sm"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleUpload(file);
        }}
      />

      {/* 🔄 Transcribing */}
      {isTranscribing && (
        <div className="bg-blue-50 p-4 rounded">
          <p className="font-semibold text-blue-900">Transcribing...</p>
          <p className="text-sm text-blue-700 mt-1">{statusMessage}</p>
        </div>
      )}

      {/* ✅ Transcript */}
      {transcript && (
        <div className="bg-green-50 p-4 rounded space-y-3">
          <p className="font-semibold text-green-800">
            <CheckCircle size={16} /> Transcription Complete
          </p>

          {!isEditing ? (
            <p className="text-sm whitespace-pre-wrap">{transcript}</p>
          ) : (
            <textarea
              value={editableTranscript}
              onChange={(e) => setEditableTranscript(e.target.value)}
              className="w-full border p-2 rounded"
            />
          )}

          <div className="flex gap-2">
            <button
              onClick={() => {
                setIsEditing(!isEditing);
                setEditableTranscript(transcript);
              }}
              className="text-xs bg-blue-600 text-white px-3 py-1 rounded"
            >
              {isEditing ? "Close" : "Edit"}
            </button>

            {isEditing && (
              <button
                onClick={() => {
                  setTranscript(editableTranscript);
                  setIsEditing(false);
                  onTranscriptReady(editableTranscript);
                }}
                className="text-xs bg-green-600 text-white px-3 py-1 rounded"
              >
                Save
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}