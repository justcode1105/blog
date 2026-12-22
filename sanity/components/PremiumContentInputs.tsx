"use client";

import { useEffect, useState } from "react";
import {
  set,
  useClient,
  useFormValue,
  type StringInputProps,
} from "sanity";
import { apiVersion } from "../env";

export function PremiumContentIdInput(props: StringInputProps) {
  const documentId = useFormValue(["_id"]);
  const title = useFormValue(["title"]);
  const client = useClient({ apiVersion }).withConfig({ useCdn: false });
  const [isCreating, setIsCreating] = useState(false);
  const [error, setError] = useState("");
  const id =
    typeof documentId === "string"
      ? `premium.${documentId.replace(/^drafts\./, "")}`
      : "";

  async function createDocument() {
    if (!id) return;

    setIsCreating(true);
    setError("");
    try {
      await client.createIfNotExists({
        _id: id,
        _type: "premiumContent",
        title: typeof title === "string" ? title : "Premium article",
        encryptedPayload: "",
      });
      props.onChange(set(id));
    } catch (createError) {
      console.error("Unable to create premium content document", createError);
      setError("The secure content document could not be created.");
    } finally {
      setIsCreating(false);
    }
  }

  return (
    <div>
      {props.value ? (
        <p>Secure content document: {props.value}</p>
      ) : (
        <button
          type="button"
          onClick={createDocument}
          disabled={!id || isCreating}
        >
          {isCreating ? "Creating..." : "Create secure content document"}
        </button>
      )}
      {error && <p role="alert">{error}</p>}
    </div>
  );
}

export function PremiumContentBodyInput(props: StringInputProps) {
  const documentId = useFormValue(["_id"]);
  const [content, setContent] = useState("");
  const [status, setStatus] = useState("Loading secure content...");
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (typeof documentId !== "string") {
      setStatus("Save this document before editing its secure content.");
      return;
    }

    let active = true;
    const url = new URL("/api/studio/premium-content", window.location.origin);
    url.searchParams.set("documentId", documentId);

    fetch(url)
      .then(async (response) => {
        const result = (await response.json()) as {
          content?: unknown;
          error?: string;
        };
        if (!response.ok || typeof result.content !== "string") {
          throw new Error(result.error || "Secure content could not be loaded.");
        }
        if (active) {
          setContent(result.content);
          setStatus("Edits are encrypted before they are stored in Sanity.");
        }
      })
      .catch((loadError: unknown) => {
        if (active) {
          setStatus(
            loadError instanceof Error
              ? loadError.message
              : "Secure content could not be loaded.",
          );
        }
      });

    return () => {
      active = false;
    };
  }, [documentId, props.value]);

  async function saveContent() {
    if (typeof documentId !== "string") return;

    let parsedContent: unknown;
    try {
      parsedContent = JSON.parse(content);
    } catch {
      setStatus("Content must be valid JSON.");
      return;
    }

    setIsSaving(true);
    setStatus("Saving encrypted content...");
    try {
      const response = await fetch("/api/studio/premium-content", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ documentId, content: parsedContent }),
      });
      const result = (await response.json()) as {
        encryptedPayload?: string;
        error?: string;
      };
      if (!response.ok || !result.encryptedPayload) {
        throw new Error(result.error || "Secure content could not be saved.");
      }
      props.onChange(set(result.encryptedPayload));
      setStatus("Secure content saved.");
    } catch (saveError) {
      setStatus(
        saveError instanceof Error
          ? saveError.message
          : "Secure content could not be saved.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div>
      <p>{status}</p>
      <p>
        Include alt text on new image blocks. A licence and source URL are
        required, except that own-work images do not need a source URL. Use
        licence values: ownWork, stock, creativeCommons, pressKit,
        permissionGranted, or unknown.
      </p>
      <textarea
        aria-label="Premium article content JSON"
        value={content}
        onChange={(event) => setContent(event.target.value)}
        rows={24}
        spellCheck={false}
      />
      <button
        type="button"
        onClick={saveContent}
        disabled={isSaving || props.readOnly || typeof documentId !== "string"}
      >
        {isSaving ? "Saving..." : "Save encrypted content"}
      </button>
    </div>
  );
}
