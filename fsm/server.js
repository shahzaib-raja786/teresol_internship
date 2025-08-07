import express from 'express';
import cors from 'cors';
import { interpret } from 'xstate';
import { loginMachine, signupMachine } from './mainMachine.js';

const app = express();
const port = 8000;

// ✅ FIRST — Allow credentials explicitly
const corsOptions = {
  origin: 'http://localhost:5173', // exact frontend origin
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization'],
};

// ✅ Apply CORS BEFORE any routes
app.use(cors(corsOptions));

// ✅ These come after CORS
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// ✅ Optional test route
app.get('/', (req, res) => {
  res.setHeader('Access-Control-Allow-Credentials', 'true'); // also here
  res.send('✅ FSM Server Running');
});

// ✅ FSM Login Route
app.post('/api/fsm/login', (req, res) => {
  res.setHeader('Access-Control-Allow-Credentials', 'true'); // Required for preflight response

  const httpReq = req.body;

  const machineWithSend = loginMachine.withConfig({
    actions: {
      sendCtx: (context) => {
        const { users } = context;
        res.json({
          success: users?.success ?? true,
          user: users?.user,
        });
      },
    },
  });

  const service = interpret(machineWithSend)
    .onTransition((state) => {
      console.log('LOGIN STATE:', state.value);
    })
    .onStop(() => {
      console.log('Login Machine STOPPED');
    });

  console.log('Received login data:', httpReq.data);
  service.start();
  service.send({ type: httpReq.transition, value: httpReq.data });
});

// ✅ Start server
app.listen(port, () => {
  console.log(`✅ FSM server running at http://localhost:${port}`);
});
