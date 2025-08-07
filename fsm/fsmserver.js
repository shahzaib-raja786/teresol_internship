

// fsmserver.js
import express from "express";
import cors from "cors";
import { interpret } from "xstate";
import authMachine from "./machine.js";

const app = express();
const port = 8000;

app.use(express.json());
app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  })
);

// 🔁 Shared FSM instance (persisted across requests)
const authService = interpret(authMachine)
  .onTransition((state) => {
    console.log(`🌀 Current State: ${JSON.stringify(state.value)}`);
    console.log(`🔮 Possible Next Events: ${state.nextEvents.join(", ")}`);

    // --- Start of change ---
    // Log the error if present
    if (state.context.error) {
      console.error(`❌ FSM Context Error: ${state.context.error}`);
    }
    // --- End of change ---
  })
  .start(); // ✅ Start once when server starts

// ✅ Store response resolvers
let pendingResolvers = [];

// Listen to state changes and resolve or reject responses
authService.subscribe((state) => {
  if (!state.changed) return;

  const nextEvents = state.nextEvents;

  // 🔍 Loop through all pending resolvers
  pendingResolvers.forEach(({ resolve, reject, responded }) => {
    if (responded.value) return; // Already responded

    // --- Start of change ---
    // Priority 1: If the machine is in a 'failure' state or has an error in context, reject
    if (state.matches("failure") || state.context.error) {
      responded.value = true;
      // Use the error from context if available, otherwise a generic error
      reject({ type: "error", error: state.context.error || "An unknown error occurred" });
    }
    // Priority 2: If the machine reaches a final success state or a stable idle state, resolve
    else if (
      state.done ||
      state.matches("idle") ||
      state.matches("user") ||
      state.matches({ admin: "overview" }) ||
      state.matches({ admin: { manageProducts: "idle" } }) ||
      state.matches({ admin: { orders: "idle" } }) ||
      state.matches({ admin: { returns: "idle" } })||
      state.matches({ admin: { qna: "idle" } })||
      state.matches({ admin: { categories: "idle" } })||
      state.matches({ admin: { hero: "idle" } })||
      state.matches({ admin: { addProduct: "adding" } })
    ) {
      responded.value = true;
      resolve({
        type: "success",
        fullContext: state.context, // ✅ send entire context
        nextPossibleEvents: nextEvents,
      });
    }
    // --- End of change ---
  });

  pendingResolvers = pendingResolvers.filter(
    ({ responded }) => !responded.value
  );
});

app.post("/api/auth", async (req, res) => {
  const { transition, data } = req.body;
  console.log("⚙️ FSM server received:", transition, data);

  if (!transition || !data) {
    return res.status(400).json({ error: "Transition and data are required." });
  }

  try {
    const result = await new Promise((resolve, reject) => {
      const responded = { value: false }; // 🧠 Safe flag per request
      pendingResolvers.push({ resolve, reject, responded });

      authService.send({ type: transition, ...data });
    });

    res.json(result); // ✅ Always respond
  } catch (error) {
    console.error("❌ FSM Error:", error);
    // Ensure the client receives the error message
    res.status(500).json(error); // ✅ Send proper response
  }
});

app.listen(port, () => {
  console.log(`✅ Server is running at http://localhost:${port}`);
});
