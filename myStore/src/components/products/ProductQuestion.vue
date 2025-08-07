<template>
  <div class="container">
    <div class="header">
      <!-- Auth-based Question Prompt -->
      <div class="ask-question">
        <p v-if="!isLoggedIn">
          Ask a question? <a href="/login">Login</a> or
          <a href="/signup">Signup</a>
        </p>
        <p v-else>Ask a question about this product:</p>
      </div>

      <!-- Only show input when logged in -->
      <div v-if="isLoggedIn" class="ask-question-input">
        <input
          type="text"
          v-model="questionText"
          placeholder="Enter your question(s) here"
        />
        <button @click="askQuestion">Ask Question</button>
      </div>

      <p>
        Other questions answered by ReliableMart.com ({{ questions.length }})
      </p>
    </div>

    <!-- Display questions -->
    <ProductQuestionCard
      v-for="(q, index) in questions"
      :key="index"
      :question="q"
    />

    <!-- Recommended section -->
    <div class="my-container">
      <div class="suggestion-header">
        <p>You may also like</p>
      </div>
    </div>

    <div class="recommend-container">
      <RecommendProductCard
        v-for="(product, index) in recommendedProducts"
        :key="index"
        :product="product"
        class="recommend-card"
      />
    </div>
  </div>
</template>

<script>
import api from '../axios/Axios';
import { ref, onMounted, watch } from 'vue';
import { useRoute } from 'vue-router';
import RecommendProductCard from '../home/RecommendProductCard.vue';
import ProductQuestionCard from './ProductQuestionCard.vue';
import { toast } from 'vue3-toastify';

export default {
  name: 'ProductQuestion',
  components: {
    ProductQuestionCard,
    RecommendProductCard,
  },
  setup() {
    const questions = ref([]);
    const questionText = ref('');
    const isLoggedIn = ref(false);
    const recommendedProducts = ref([]);
    const route = useRoute();
    const productId = Number(route.params.id);

    const fetchQuestions = async () => {
      try {
        const res = await api.get(`/reviews/questionByReviewId/${productId}`);
        questions.value = res.data;
      } catch (error) {
        console.error("Failed to fetch questions:", error);
      }
    };

    const fetchRecommendedProducts = async () => {
      try {
        const res = await api.get(`/products/recommend/${productId}`);
        recommendedProducts.value = res.data;
      } catch (error) {
        console.error("Failed to fetch recommended products:", error);
      }
    };

const checkAuth = async () => {
  try {
    await api.get('/auth/me');
    isLoggedIn.value = true;
  } catch (error) {
    if (error.response && (error.response.status === 401 || error.response.status === 403)) {
      // Token missing or invalid – set isLoggedIn false silently
      isLoggedIn.value = false;
    } else {
      // Other errors (network/server), optionally log
      console.error('Unexpected error:', error.message);
    }
  }
};


    const askQuestion = async () => {
      if (!questionText.value.trim()) {
        toast.error("Please enter a question before submitting.");
        return;
      }

      try {
        await api.post('/reviews/add-question', {
          product_id: productId,
          user_comment: questionText.value.trim(),
        });
        questionText.value = '';
        fetchQuestions();
      } catch (err) {
        if (err.response?.status === 401) {
          toast.error("You must be logged in to ask a question.");
        } else {
          console.error("Failed to post question:", err);
          toast.error("An error occurred while posting the question.");
        }
      }
    };

    onMounted(() => {
      checkAuth();
      fetchQuestions();
      fetchRecommendedProducts();
    });

    // Watch for route changes to re-check login (useful after login/logout)
    watch(() => route.fullPath, () => {
      checkAuth();
    });

    return {
      questions,
      questionText,
      askQuestion,
      isLoggedIn,
      recommendedProducts,
    };
  },
};
</script>

<style scoped>
.container {
  width: 90%;
  background-color: #fff;
  margin: auto;
  padding: 20px;
  overflow-x: hidden;
  box-sizing: border-box;
}

.header {
  padding-bottom: 10px;
}

.header p {
  color: #212121;
  font-size: 15px;
  font-weight: bold;
}

.ask-question {
  padding: 10px 0;
}

.ask-question p {
  color: #212121;
  font-size: 15px;
  font-weight: bold;
}

.ask-question a {
  text-decoration: none;
  color: rgb(57, 57, 161);
}

.ask-question-input {
  padding: 10px 0;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.ask-question-input input {
  width: 80%;
  height: 40px;
  border: 1px solid #e0e0e0;
  padding: 0 10px;
  outline: none;
}

.ask-question-input button {
  width: 20%;
  height: 40px;
  border: none;
  background-color: #f85606;
  color: white;
  cursor: pointer;
}

.suggestion-header {
  padding: 10px 0;
  border-top: 1px solid #e0e0e0;
  border-bottom: 1px solid #e0e0e0;
}

.suggestion-header p {
  color: #212121;
  font-size: 15px;
  font-weight: bold;
}

.recommend-container {
  display: flex;
  flex-wrap: nowrap;
  overflow-x: auto;
  gap: 10px;
  padding: 10px 0;
}

.recommend-card {
  width: 280px;
  height: auto;
}

.my-container {
  padding: 10px 0;
  border-bottom: 1px solid #e0e0e0;
}

@media screen and (max-width: 600px) {
  .recommend-container {
    justify-content: start;
  }

  .recommend-container > * {
    flex: 0 0 calc(33.333% - 2px);
    max-width: calc(33.333% - 2px);
  }
}
</style>
