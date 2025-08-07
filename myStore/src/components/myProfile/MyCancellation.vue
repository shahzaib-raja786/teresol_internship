<template>
  <div class="return-section">
    <h2 class="section-title">
      <i class="fas fa-undo-alt"></i>
      My Cancellations
    </h2>

    <div v-if="loading" class="loading">
      <span class="loader"></span> Loading your return orders...
    </div>

    <div v-else-if="returns.length === 0" class="empty-message">
      <img src="https://cdn-icons-png.flaticon.com/512/4076/4076549.png" alt="No returns" />
      <p>You haven’t returned any items yet.</p>
    </div>

    <div v-else>
      <ul class="return-list">
        <li v-for="order in returns" :key="order.id" class="return-card">
          <div class="order-info">
            <h3>Order #{{ order.id }}</h3>
            <p>Status: <strong>{{ order.status }}</strong></p>
            <p>Payment: {{ order.payment_method }}</p>
            <p>Date: {{ new Date(order.created_at).toLocaleDateString() }}</p>
          </div>
        </li>
      </ul>
    </div>
  </div>
</template>

<script>
import api from '../axios/Axios';
export default {
  name: "MyReturn",
  data() {
    return {
      returns: [],
      loading: true,
    };
  },
  async created() {
    try {
      const userData = await api.get("/auth/me");
      const userId = userData.data.user.id;
      const response = await api.get(`/orders/return/${userId}`);
      this.returns = response.data;
    } catch (error) {
      console.error("Failed to fetch return orders", error);
    } finally {
      this.loading = false;
    }
  },
};
</script>

<style scoped>
.return-section {
  background: #f9fafb;
  padding: 2rem;
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.06);
}

.section-title {
  font-size: 1.5rem;
  font-weight: 600;
  color: #1f2937;
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 1rem;
}

.loading {
  display: flex;
  align-items: center;
  gap: 10px;
  font-weight: 500;
  color: #555;
}

.loader {
  width: 16px;
  height: 16px;
  border: 3px solid #ddd;
  border-top-color: #3b82f6;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.empty-message {
  text-align: center;
  color: #6b7280;
}

.empty-message img {
  width: 120px;
  opacity: 0.6;
  margin-bottom: 10px;
}

.return-list {
  display: grid;
  gap: 1rem;
}

.return-card {
  background-color: #ffffff;
  border: 1px solid #e5e7eb;
  border-radius: 10px;
  padding: 1rem 1.5rem;
  transition: all 0.3s ease-in-out;
}

.return-card:hover {
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.08);
  transform: translateY(-2px);
}

.order-info h3 {
  margin-bottom: 0.5rem;
  color: #111827;
  font-size: 1.1rem;
}

.order-info p {
  margin: 4px 0;
  color: #4b5563;
}
</style>
