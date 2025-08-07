import { createMachine, assign, spawn, sendParent } from "xstate";
import fetch from "node-fetch";

// Helper machine to perform async fetch
const fetchMachine = createMachine(
  {
    id: "fetchMachine",
    initial: "idle",
    context: {
      url: "",
      method: "",
      payload: {},
      successType: "",
      failureType: "",
    },
    states: {
      idle: {
        on: {
          FETCH: {
            target: "fetching",
            actions: assign((_, event) => ({
              url: event.value.url,
              method: event.value.method,
              payload: event.value.payload,
              successType: event.value.successType,
              failureType: event.value.failureType,
            })),
          },
        },
      },
      fetching: {
        invoke: {
          src: async (ctx) => {
            const response = await fetch(ctx.url, {
              method: ctx.method,
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(ctx.payload),
            });

            if (!response.ok) throw new Error(await response.text());
            return response.json();
          },
          onDone: {
            target: "done",
            actions: sendParent((ctx, event) => ({
              type: ctx.successType,
              result: event.data,
            })),
          },
          onError: {
            target: "done",
            actions: sendParent((ctx, event) => ({
              type: ctx.failureType,
              errorMessage: event.data?.message || "Request failed.",
            })),
          },
        },
      },
      done: { type: "final" },
    },
  }
);

// Auth FSM
const authMachine = createMachine(
  {
    id: "authFSM",
    initial: "idle",
    context: {
      email: "",
      password: "",
      username: "",
      newPassword: "",
      errorMessage: "",
      result: null,
      fetchRef: null,
    },
    states: {
      idle: {
        entry: () => console.log("🟢 Entered idle"),
        on: {
          LOGIN: {
            target: "login",
            actions: [
              assign((_, event) => ({
                email: event.value.email,
                password: event.value.password,
              })),
            ],
          },
          SIGNUP: {
            target: "signup",
            actions: assign((_, event) => ({
              username: event.value.username,
              email: event.value.email,
              password: event.value.password,
            })),
          },
          FORGOT: {
            target: "forgot",

            actions: assign((_, event) => ({
              
              email: event.value.email,
            })),
          },
          RESET: {
            target: "reset",
            actions: assign((_, event) => ({
              token: event.value.token,
              password: event.value.password,
            })),
          },
          LOGOUT: {
            target: "logout",
            actions: assign((_, event) => ({
              
            })),
          },
        },
      },

login: {
  entry: ["spawnFetcher", "doLogin"],
  on: {
    LOGIN_SUCCESS: {
      target: "idle", // or 'done' in production
      actions: [
        assign({ result: (_, e) => e.result }),
        (ctx, e) => {
          console.log("✅ LOGIN_SUCCESS received from backend:", e.result);
          // Optionally update frontend state/UI here
        },
      ],
    },
    LOGIN_FAILURE: {
      target: "idle",
      actions: [
        assign({ errorMessage: (_, e) => e.errorMessage }),
        (_, e) => {
          console.log("❌ LOGIN_FAILURE:", e.errorMessage);
        },
      ],
    },
  },
}
,

      signup: {
        entry: ["spawnFetcher", "doSignup"],
        on: {
          SIGNUP_SUCCESS: {
            target: "done",
            actions: assign({ result: (_, e) => e.result }),
          },
          SIGNUP_FAILURE: {
            target: "idle",
            actions: assign({ errorMessage: (_, e) => e.errorMessage }),
          },
        },
      },

      forgot: {
        entry: ["spawnFetcher", "doForgot"],
        on: {
          FORGOT_SUCCESS: { target: "reset" },
          FORGOT_FAILURE: {
            target: "idle",
            actions: assign({ errorMessage: (_, e) => e.errorMessage }),
          },
        },
      },

      reset: {
        entry: ["spawnFetcher", "doReset"],
        on: {
          RESET_SUCCESS: {
            target: "idle",
            actions: assign({ result: (_, e) => e.result }),
          },
          RESET_FAILURE: {
            target: "idle",
            actions: assign({ errorMessage: (_, e) => e.errorMessage }),
          },
        },
      },

      logout: {
        entry: ["spawnFetcher", "doLogout"],
        on: {
          LOGOUT_SUCCESS: { target: "idle" },
          LOGOUT_FAILURE: { target: "idle", actions: assign({ errorMessage: (_, e) => e.errorMessage }) },
        },
      },

      done: {
        type: "final",
        entry: () => console.log("✅ Authentication flow complete"),
      },
    },
  },
  {
    actions: {
      spawnFetcher: assign({
        fetchRef: () => spawn(fetchMachine),
      }),

      doLogin: (ctx) => {
          console.log("🔁 doLogin action running", ctx.email, ctx.password);

        ctx.fetchRef.send({
          type: "FETCH",
          value: {
            url: "http://localhost:5000/api/users/login",
            method: "POST",
            payload: { email: ctx.email, password: ctx.password },
            successType: "LOGIN_SUCCESS",
            failureType: "LOGIN_FAILURE",
          },
        });
      },

      doSignup: (ctx) => {
        ctx.fetchRef.send({
          type: "FETCH",
          value: {
            url: "http://localhost:5000/api/users/register",
            method: "POST",
            payload: {
              name: ctx.username,
              email: ctx.email,
              password: ctx.password,
            },
            successType: "SIGNUP_SUCCESS",
            failureType: "SIGNUP_FAILURE",
          },
        });
      },

      doForgot: (ctx) => {
        console.log("🔁 doForgot123 action running", ctx.email);
        ctx.fetchRef.send({
          type: "FETCH",
          value: {
            url: "http://localhost:5000/api/users/forgot-password",
            method: "POST",
            payload: { email: ctx.email },
            successType: "FORGOT_SUCCESS",
            failureType: "FORGOT_FAILURE",
            // Display a message when the forgot password backend call is made
          },
        });
      },

      doReset: (ctx) => {
        console.log("🔁 doReset action running", ctx.token, ctx.password);
        ctx.fetchRef.send({
          type: "FETCH",
          value: {
            url: `http://localhost:5000/api/users/reset-password/${ctx.token}`,
            method: "POST",
            payload: {
              password: ctx.password,
            },
            successType: "RESET_SUCCESS",
            failureType: "RESET_FAILURE",
          },
        });
      },

      doLogout: (ctx) => {
        ctx.fetchRef.send({
          type: "FETCH",
          value: {
            url: "http://localhost:5000/api/users/logout",
            method: "GET",
            successType: "LOGOUT_SUCCESS",
            failureType: "LOGOUT_FAILURE",
          },
        });
      },
    },
  }
);

export default authMachine;
