import express from "express";
import cors from "cors";
import { interpret } from "xstate";
import authMachine from "./test-sample-machine.js";

const app = express();
const port = 8000;

app.use(express.json());

app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

app.post("/api/auth", (req, res) => {
  const { transition, data } = req.body;

  if (!transition || !data) {
    return res.status(400).json({ error: "Missing transition or data." });
  }

  const machineInstance = authMachine.withContext({
    ...authMachine.context,
    ...data,
  });

  const service = interpret(machineInstance);

  service.onTransition((state) => {
    console.log("🔄 New state:", state.value);
    if (state.done || state.value === "idle" || state.value === "done") {
      if (!res.headersSent) {
        res.status(200).json({
          currentState: state.value,
          context: state.context,
        });
      }
    }

    if (["login_failure", "signup_failure", "reset_failure", "forgot_failure","logout_failure"].includes(state.value)) {
      if (!res.headersSent) {
        res.status(401).json({
          error: state.context.errorMessage || "Auth error",
          currentState: state.value,
        });
      }
    }
  });

  service.start();

  try {
    service.send({ type: transition, value: data });
  } catch (err) {
    console.error("FSM Error:", err.message);
    if (!res.headersSent) {
      res.status(500).json({ error: "FSM Internal Error" });
    }
  }
});

app.listen(port, () => {
  console.log(`✅ FSM server listening on http://localhost:${port}`);
});
