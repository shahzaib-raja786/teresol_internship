<template>
  <div class="orders">
    <div v-for="order in orders" :key="order.id" class="order-card">
      <div class="order-header">
        <span><strong>Order ID:</strong> {{ order.id }}</span>
        <span class="status" :class="order.status.toLowerCase()">{{
          order.status
        }}</span>
      </div>

      <div class="order-details">
        <p><strong>Date:</strong> {{ formatDate(order.created_at) }}</p>
        <p><strong>Amount:</strong> Rs. {{ order.total_amount }}</p>
        <p><strong>Items:</strong> {{ order.items.length }}</p>
        <ul>
          <li v-for="item in order.items" :key="item.product_id">
            {{ item.name }} - Qty: {{ item.quantity }}
          </li>
        </ul>
      </div>

      <div class="order-actions">
        <button
          v-if="!['shipped', 'delivered', 'cancelled'].includes(order.status)"
          @click="cancelOrder(order.id)"
          class="cancel-btn"
        >
          Cancel Order
        </button>

        <button
          v-if="order.status === 'delivered'"
          @click="openReviewModal(order)"
          class="review-btn"
        >
          Add Review
        </button>

        <!-- 🆕 Return Button -->
        <button
          v-if="order.status === 'delivered'"
          @click="openReturnModal(order)"
          class="return-btn"
        >
          Request Return
        </button>
      </div>
    </div>

    <!-- Review Modal -->
    <div v-if="showReview" class="modal">
      <div class="modal-content">
        <h3>Add Review</h3>
        <label
          >Rating:
          <select v-model="review.rating">
            <option v-for="n in 5" :key="n" :value="n">{{ n }}</option>
          </select>
        </label>
        <label
          >Comment:
          <textarea v-model="review.comment"></textarea>
        </label>
        <input type="file" @change="handleImageUpload" multiple />
        <button :disabled="isSubmitting" @click="submitReview">
          <span v-if="isSubmitting"
            ><span class="spinner"></span>Submitting...</span
          >
          <span v-else>Submit</span>
        </button>
        <button @click="closeReviewModal">Close</button>
      </div>
    </div>

    <!-- 🆕 Return Modal -->
    <div v-if="showReturn" class="modal">
      <div class="modal-content">
        <h3>Request Return</h3>
        <label
          >Reason for return:
          <textarea
            v-model="returnReason"
            placeholder="Enter your reason..."
          ></textarea>
        </label>
        <button :disabled="isSubmitting" @click="submitReturn">
          <span v-if="isSubmitting">
            <span class="spinner"></span> Submitting...
          </span>
          <span v-else>Submit Return</span>
        </button>
        <button @click="closeReturnModal">Cancel</button>
      </div>
    </div>

    
  </div>
</template>

<script>
import api from "../axios/Axios";
import { uploadToCloudinary } from "@/utils/cloudinary";
import { toast } from "vue3-toastify";

export default {
  name: "MyOrders",
  data() {
    return {
      orders: [],
      showReview: false,
      showReturn: false, // 🆕
      currentOrder: null,
      isSubmitting: false,
      review: {
        rating: 5,
        comment: "",
        images: [],
      },
      returnReason: "", // 🆕
    };
  },

async mounted() {
  await this.fetchOrders();
}
,

  methods: {
    async fetchOrders() {
  const userData = await api.get("/auth/me");
  const userId = userData.data.user.id;
  const res = await api.get(`/orders/${userId}`);
  this.orders = res.data;
}
,
    async submitReview() {
  this.isSubmitting = true;

  try {
    const userRes = await api.get("/auth/me");
    const userId = userRes.data.user.id;
    const productId = this.currentOrder.items[0].product_id; // assuming 1 product per order

    // Step 1: Upload images to Cloudinary (if any)
    const uploadedImageUrls = [];
    if (this.review.images.length > 0) {
      for (const file of this.review.images) {
        const imageUrl = await uploadToCloudinary(file); // expects a single URL per image
        uploadedImageUrls.push(imageUrl);
      }
    }

    // Step 2: Send review to backend
    await api.post("/reviews", {
      user_id: userId,
      product_id: productId,
      rating: this.review.rating,
      comment: this.review.comment,
      images: uploadedImageUrls,
      order_id: this.currentOrder.id, // pass order ID to
    });

    toast.success("✅ Review submitted!");

    // Step 3: Cleanup
    this.review = { rating: 5, comment: "", images: [] };
    this.currentOrder = null;
    this.showReview = false;
    await this.fetchOrders(); // 🔄 Refresh orders
  } catch (err) {
    console.error("❌ Review submission failed:", err);
    toast.error("Failed to submit review.");
  } finally {
    this.isSubmitting = false;
  }
},

    formatDate(dateStr) {
      return new Date(dateStr).toLocaleDateString();
    },

    async cancelOrder(orderId) {
      try {
        await api.put(`/orders/${orderId}`);
        const order = this.orders.find((o) => o.id === orderId);
        if (order) order.status = "cancelled";
      } catch (err) {
        alert(err.response.data.error || "Cancel failed");
      }
    },

    openReviewModal(order) {
      this.currentOrder = order;
      this.review = { rating: 5, comment: "", images: [] };
      this.showReview = true;
    },

    closeReviewModal() {
      this.showReview = false;
    },

    handleImageUpload(event) {
      this.review.images = Array.from(event.target.files);
    },

    async submitReturn() {
      this.isSubmitting = true;
      try {
        const userRes = await api.get("/auth/me");
        const userId = userRes.data.user.id;

        await api.post("/returns", {
          orderId: this.currentOrder.id,
          userId: userId,
          reason: this.returnReason,
          status: "pending",
        });

        toast.success("Return request submitted.");

        // Reset fields
        this.returnReason = "";
        this.currentOrder = null;
        await this.fetchOrders(); // 🔄 Refresh orders

        // ✅ Smoothly close the modal
        setTimeout(() => {
          this.showReturn = false;
        }, 500);
      } catch (err) {
        console.error("❌ Return request failed:", err);
        toast.error("Return request failed.");
      } finally {
        this.isSubmitting = false;
      }
    },

    // 🆕 Return Logic
    openReturnModal(order) {
      this.currentOrder = order;
      this.returnReason = "";
      this.showReturn = true;
    },

    closeReturnModal() {
      this.showReturn = false;
    },
  },
};
</script>

<style scoped>
.orders {
  max-width: 900px;
  margin: 40px auto;
  padding: 0 20px;
  font-family: "Segoe UI", sans-serif;
}

.order-card {
  background-color: #fff;
  border: 1px solid #e1e1e1;
  border-radius: 12px;
  padding: 20px;
  margin-bottom: 30px;
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.03);
  transition: box-shadow 0.3s;
}

.order-card:hover {
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.06);
}

.order-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 12px;
}

.status {
  padding: 4px 10px;
  border-radius: 6px;
  font-size: 14px;
  font-weight: bold;
  text-transform: capitalize;
}

.status.pending {
  background-color: #ffc107;
  color: #212529;
}

.status.shipped {
  background-color: #17a2b8;
  color: white;
}

.status.delivered {
  background-color: #28a745;
  color: white;
}

.status.cancelled {
  background-color: #dc3545;
  color: white;
}

.order-details p,
.order-details li {
  font-size: 15px;
  color: #333;
}

.order-details ul {
  padding-left: 18px;
  margin-top: 10px;
  list-style: disc;
}

.order-actions {
  margin-top: 16px;
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.cancel-btn,
.review-btn {
  padding: 8px 14px;
  border: none;
  border-radius: 6px;
  font-weight: 500;
  font-size: 14px;
  cursor: pointer;
  transition: background 0.2s;
  white-space: nowrap;
}

.cancel-btn {
  background-color: #dc3545;
  color: #fff;
}
.cancel-btn:hover {
  background-color: #c82333;
}

.review-btn {
  background-color: #28a745;
  color: #fff;
}
.review-btn:hover {
  background-color: #218838;
}

/* Modal */
.modal {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.6);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 20px;
}

.modal-content {
  background: #fff;
  padding: 25px 30px;
  width: 100%;
  max-width: 480px;
  border-radius: 10px;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1);
}

.modal-content h3 {
  margin-bottom: 15px;
  font-size: 20px;
}

.modal-content label {
  display: block;
  margin-bottom: 10px;
  font-weight: 500;
}

.modal-content select,
.modal-content textarea {
  width: 100%;
  padding: 8px 10px;
  margin-top: 5px;
  border-radius: 6px;
  border: 1px solid #ccc;
  font-size: 14px;
}

.modal-content textarea {
  resize: vertical;
  height: 80px;
}

.modal-content input[type="file"] {
  margin-top: 10px;
  width: 100%;
}

.modal-content button {
  margin-top: 15px;
  margin-right: 10px;
  padding: 8px 16px;
  border: none;
  border-radius: 6px;
  font-weight: 500;
  cursor: pointer;
  width: fit-content;
}

.modal-content button:first-of-type {
  background-color: #007bff;
  color: white;
}
.modal-content button:first-of-type:hover {
  background-color: #0056b3;
}

.modal-content button:last-of-type {
  background-color: #6c757d;
  color: white;
}
.modal-content button:last-of-type:hover {
  background-color: #5a6268;
}

.spinner {
  width: 16px;
  height: 16px;
  border: 2px solid #ccc;
  border-top: 2px solid #007bff;
  border-radius: 50%;
  animation: spin 0.7s linear infinite;
  display: inline-block;
  margin-right: 6px;
  vertical-align: middle;
}
.return-btn {
  padding: 8px 14px;
  border: none;
  border-radius: 6px;
  font-weight: 500;
  font-size: 14px;
  cursor: pointer;
  background-color: #ffc107;
  color: #fff;
  transition: background 0.2s;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

/* ✅ Responsive Styles */
@media (max-width: 600px) {
  .order-header {
    flex-direction: column;
    align-items: flex-start;
  }

  .order-actions {
    flex-direction: column;
    align-items: stretch;
  }

  .cancel-btn,
  .review-btn {
    width: 100%;
  }

  .modal-content {
    padding: 20px;
  }

  .modal-content button {
    width: 100%;
    margin-right: 0;
    margin-bottom: 10px;
  }
}
</style>
