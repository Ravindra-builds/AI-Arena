import { type ArenaSSEEvent}from "./types";
import { API_BASE_URL } from "./api";

export const createArenaSSEConnection = async (
  prompt: string,
  token: string,
  onEvent: (event: ArenaSSEEvent) => void,
  onClose: () => void
) => {
  try {
    const response = await fetch(`${API_BASE_URL}/api/arena/query`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ prompt }),
    });

    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      onEvent({
        type: "fatal_error",
        data: { message: err?.error?.message || `HTTP Error ${response.status}` },
      });
      return;
    }

    if (!response.body) {
      onEvent({ type: "fatal_error", data: { message: "No response body" } });
      return;
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder("utf-8");
    let buffer = "";

    while (true) {
      const { value, done } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const parts = buffer.split("\n\n");

      // Process all complete events
      while (parts.length > 1) {
        const chunk = parts.shift() || "";
        const lines = chunk.split("\n");
        let eventType = "";
        let eventData = "";

        for (const line of lines) {
          if (line.startsWith("event: ")) {
            eventType = line.substring(7).trim();
          } else if (line.startsWith("data: ")) {
            eventData = line.substring(6).trim();
          }
        }

        if (eventType && eventData) {
          try {
            const data = JSON.parse(eventData);
            onEvent({ type: eventType as any, data });
          } catch (e) {
            console.error("Failed to parse event data", e);
          }
        }
      }
      
      // Keep the incomplete part in the buffer
      buffer = parts[0];
    }
  } catch (error: any) {
    onEvent({ type: "fatal_error", data: { message: error.message || "Network error" } });
  } finally {
    onClose();
  }
};
