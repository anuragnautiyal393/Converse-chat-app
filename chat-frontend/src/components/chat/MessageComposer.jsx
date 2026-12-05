
import { useState, useRef, useEffect } from "react";
import toast from "react-hot-toast";
import { sendMessage } from "../../api/chatApi";
import { useSocket } from "../../hooks/useSocket";

const MAX_FILE_SIZE = 10 * 1024 * 1024;

const ALLOWED_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "text/plain",
];

export default function MessageComposer({
  conversationId,
  onMessageSent,
}) {
  const [draft, setDraft] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);
  const [isSending, setIsSending] = useState(false);

  const fileInputRef = useRef(null);
  const typingTimeoutRef = useRef(null);
  const isTypingRef = useRef(false);

  const { socket, isConnected } = useSocket();

  const previewUrl = selectedFile
    ? URL.createObjectURL(selectedFile)
    : null;

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  function stopTyping() {
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
      typingTimeoutRef.current = null;
    }

    if (isTypingRef.current && socket && isConnected) {
      socket.emit("stop-typing", conversationId);
    }

    isTypingRef.current = false;
  }

  function handleDraftChange(e) {
    setDraft(e.target.value);

    if (!conversationId || !socket || !isConnected) return;

    if (!isTypingRef.current) {
      socket.emit("typing", conversationId);
      isTypingRef.current = true;
    }

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    typingTimeoutRef.current = setTimeout(() => {
      stopTyping();
    }, 1500);
  }

  function handleFileChange(e) {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!ALLOWED_TYPES.includes(file.type)) {
      toast.error("Unsupported file type.");
      e.target.value = "";
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      toast.error("File size cannot exceed 10 MB.");
      e.target.value = "";
      return;
    }

    setSelectedFile(file);
  }

  function removeFile() {
    setSelectedFile(null);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  useEffect(() => {
    return () => {
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }

      if (isTypingRef.current && socket && isConnected) {
        socket.emit("stop-typing", conversationId);
      }
    };
  }, [socket, isConnected, conversationId]);

  async function handleSubmit(e) {
    e.preventDefault();
    stopTyping();

    if ((!draft.trim() && !selectedFile) || !conversationId) return;

    try {
      setIsSending(true);

      const message = await sendMessage(
        conversationId,
        draft.trim(),
        selectedFile
      );

      onMessageSent?.(message);

      setDraft("");
      setSelectedFile(null);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    } catch (err) {
      toast.error(err?.message || "Could not send message.");
    } finally {
      setIsSending(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-2 border-t border-ink-faint/10 bg-surface px-3 py-3 dark:border-white/5 dark:bg-surface-dark-subtle"
    >
      {selectedFile && (
        <div className="flex items-center gap-3 rounded-lg bg-ink-faint/5 p-2 dark:bg-white/5">
          {selectedFile.type.startsWith("image/") ? (
            <img
              src={previewUrl}
              alt="Attachment preview"
              className="h-14 w-14 rounded-md object-cover"
            />
          ) : (
            <div className="flex h-14 w-14 items-center justify-center rounded-md bg-ink-faint/10 text-xs font-semibold dark:bg-white/10">
              FILE
            </div>
          )}

          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">
              {selectedFile.name}
            </p>
            <p className="text-xs text-ink-muted">
              {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB
            </p>
          </div>

          <button
            type="button"
            onClick={removeFile}
            disabled={isSending}
            className="rounded-md px-2 py-1 text-sm text-red-500 hover:bg-red-500/10"
            aria-label="Remove attachment"
          >
            Remove
          </button>
        </div>
      )}

      <div className="flex items-end gap-2">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif,.pdf,.doc,.docx,.txt"
          onChange={handleFileChange}
          className="hidden"
        />

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={isSending}
          className="btn-secondary !px-3.5"
          aria-label="Attach file"
          title="Attach file"
        >
          <svg
            width="19"
            height="19"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.82-2.83l8.49-8.48"
            />
          </svg>
        </button>

        <textarea
          value={draft}
          onChange={handleDraftChange}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              handleSubmit(e);
            }
          }}
          rows={1}
          placeholder="Type a message"
          className="input-field max-h-32 flex-1 resize-none py-2.5"
        />

        <button
          type="submit"
          disabled={isSending || (!draft.trim() && !selectedFile)}
          className="btn-primary !px-3.5"
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M22 2L11 13"
            />
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M22 2l-7 20-4-9-9-4 20-7Z"
            />
          </svg>
        </button>
      </div>
    </form>
  );
}
