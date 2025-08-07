<template>
  <div class="container">
    <h2>Product Questions</h2>

    <div v-for="q in questions" :key="q.id" class="question-card">
      <div class="product-info">
        <img :src="q.product_thumbnail" alt="Product Image" class="thumbnail" />
        <div class="text">
          <h3>{{ q.product_title }}</h3>
          <p><strong>User Question:</strong> {{ q.user_comment }}</p>
        </div>
      </div>

      <div class="reply-section">
        <label for="reply">Admin Reply:</label>
        <textarea
          id="reply"
          v-model="q.admin_reply"
          rows="3"
          placeholder="Write your reply..."
        ></textarea>
        <button @click="submitReply(q)">Submit Reply</button>
      </div>
    </div>
  </div>
</template>

<script>
import api from "../axios/Axios2";
import { toast } from "vue3-toastify";
import "vue3-toastify/dist/index.css";

export default {
  name: "AdminQuestions",
  data() {
    return {
      questions: [],
    };
  },
  methods: {
    async fetchQuestions() {
      try {
        const token=localStorage.getItem("auth_token");
        const res = await api.post("/auth",{
          transition:"FETCH_QUESTIONS",
          data:{token:token},
        });
        this.questions = res.data.fullContext.questions;
      } catch (err) {
        toast.error("Failed to fetch questions");
        console.error(err);
      }
    },

    async submitReply(question) {
      try {
        //const token = localStorage.getItem("auth_token");
        await api.post(`/auth`, {
          transition:"SUBMIT_REPLY",
          data:{
          //  token:token,
            admin_reply: question.admin_reply,
            id: question.id
          }
        });
        toast.success("Reply submitted successfully!");
        this.fetchQuestions();
      } catch (err) {
        toast.error("Failed to submit reply");
        console.error(err);
      }
    },
    async questionfsm() {
      const res = await api.post("/auth", {
        transition: "QNA",
        data: {},
      });
    },
  },
  mounted() {
    this.questionfsm();
    this.fetchQuestions();
  },
};
</script>

<style>
.container {
  max-width: 800px;
  margin: 20px auto;
  padding: 16px;
  font-family: sans-serif;
}

.question-card {
  border: 1px solid #ccc;
  padding: 16px;
  margin-bottom: 20px;
  border-radius: 8px;
}

.product-info {
  display: flex;
  gap: 16px;
  margin-bottom: 10px;
}

.thumbnail {
  width: 100px;
  height: 100px;
  object-fit: cover;
  border-radius: 4px;
}

.text h3 {
  margin: 0;
  font-size: 18px;
}

.reply-section textarea {
  width: 100%;
  padding: 8px;
  margin-top: 6px;
  margin-bottom: 10px;
  border-radius: 4px;
  border: 1px solid #ddd;
}

.reply-section button {
  padding: 8px 16px;
  background-color: #ff2a00;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}

.reply-section button:hover {
  background-color: #0056b3;
}
</style>
