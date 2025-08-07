<template>
  <Header />
  <div class="billpay-container">
    <h2 class="heading"><i class="fas fa-receipt"></i> Payment & Billing</h2>

    <!-- Order Summary -->
    <div class="summary-box">
      <h3><i class="fas fa-list-ul"></i> Order Summary</h3>
      <div class="summary-row">
        <span>Items Total ({{ totalQuantity }})</span>
        <span>Rs. {{ totalWithoutShipping }}</span>
      </div>
      <div class="summary-row">
        <span>Shipping Fee</span>
        <span>Rs. 135</span>
      </div>
      <div class="summary-total">
        <span>Total</span>
        <span class="total-price">Rs. {{ total }}</span>
      </div>
    </div>

    <!-- Payment Method (Only COD) -->
    <div class="payment-methods">
      <h3><i class="fas fa-money-bill-wave"></i> Select Payment Method</h3>
      <div class="payment-option selected">
        <i class="fas fa-truck method-icon"></i>
        <span>Cash on Delivery</span>
      </div>
    </div>

    <!-- Pay Button -->
    <button class="pay-btn" :disabled="loading" @click="payNow">
      <i class="fas fa-wallet"></i>
      {{ loading ? "Processing..." : "Pay Now with Cash on Delivery" }}
    </button>
  </div>
  <OrderSuccessModal :visible="showSuccessModal" @close="showSuccessModal = false" />

  <Footer />
</template>

<script>
import OrderSuccessModal from "./OrderSuccessModal.vue";
import Header from "../home/Header.vue";
import Footer from "../home/Footer.vue";
import api from "../axios/Axios";
import { toast } from "vue3-toastify";
export default {
  name: "BillPay",
  components: { Header, Footer, OrderSuccessModal },
  data() {
    return {
      loading: false,
      total: 0,
      totalQuantity: 0,
      items: [],
      shippingFee: 135,
      showSuccessModal: false,
    };
  },
  computed: {
    totalWithoutShipping() {
      return this.total - this.shippingFee;
    },
  },
  created() {
    // Read query data from BasketSection
    this.total = parseFloat(this.$route.query.total || 0);
    this.totalQuantity = parseInt(this.$route.query.totalQuantity || 0);

    try {
      this.items = JSON.parse(this.$route.query.items || "[]");
    } catch (err) {
      console.error("Invalid items data:", err);
    }
  },
  methods: {
    async payNow() {
      try {
        this.loading = true;
        const userdata = await api.get("/auth/me");
        const userData = userdata.data;
        const user_id = userData.user.id;

        // Step 1: Create order
        const orderRes = await api.post("/orders", {
          user_id: user_id,
          total_amount: this.total,
          status: "pending",
          payment_method: "cash",
        });

        const orderId = orderRes.data?.order?.id;
        console.log("Order created:", orderRes.data);
        console.log("Order ID:", orderId);

        // Step 2: Create order items
        const itemRes = await api.post("/order-items", {
          order_id: orderId,
          items: this.items, // [{ product_id, quantity, price }]
        });

        // Step 3: Delete cart items
        for (const item of this.items) {
          try {
            const res = await api.delete(`/carts/${item.product_id}`);
            if (![200, 204, 404].includes(res.status)) {
              console.warn(
                `Unexpected status when deleting product ${item.product_id}`
              );

            }
          } catch (err) {
            console.error(
              `Error deleting product ${item.product_id} from cart:`,
              err
            );
          }
        }

        toast.success("Order placed successfully!");
        this.showSuccessModal = true;
        api2.post("/auth", { transition: "PLACE_ORDER", data: {} });
      } catch (err) {
        console.error("Error placing order:", err);
      } finally {
        this.loading = false;
      }
    },
  },
};
</script>

<style scoped>
.billpay-container {
  width: 100%;
  max-width: 480px;
  margin: auto;
  background-color: #fff;
  padding: 20px;
  border-radius: 12px;
  box-shadow: 0 0 15px rgba(0, 0, 0, 0.05);
  font-family: "Segoe UI", sans-serif;
}

.heading {
  font-size: 20px;
  margin-bottom: 20px;
  color: #333;
  display: flex;
  align-items: center;
  gap: 8px;
}

.summary-box {
  border: 1px solid #ddd;
  padding: 15px;
  margin-bottom: 20px;
  border-radius: 8px;
  background-color: #fafafa;
}

.summary-box h3 {
  font-size: 16px;
  margin-bottom: 12px;
  color: #444;
  display: flex;
  align-items: center;
  gap: 6px;
}

.summary-row,
.summary-total {
  display: flex;
  justify-content: space-between;
  padding: 6px 0;
  font-size: 14px;
}

.summary-total {
  font-weight: bold;
  font-size: 16px;
}

.total-price {
  color: #f85606;
}

.payment-methods h3 {
  font-size: 16px;
  color: #444;
  margin-bottom: 12px;
  display: flex;
  align-items: center;
  gap: 6px;
}

.payment-option {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 14px;
  border: 1px solid #ccc;
  border-radius: 8px;
  background-color: #fff3eb;
  border-color: #f85606;
  margin-bottom: 10px;
}

.payment-option.selected {
  background-color: #fff3eb;
  border-color: #f85606;
}

.method-icon {
  font-size: 22px;
  color: #28a745;
}

.pay-btn {
  width: 100%;
  background-color: #f85606;
  color: white;
  padding: 12px;
  font-size: 15px;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 600;
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 10px;
  transition: background 0.3s ease;
}

.pay-btn:hover {
  background-color: #e04a00;
}

@media (max-width: 600px) {
  .billpay-container {
    padding: 16px;
    border-radius: 10px;
  }

  .heading,
  .summary-box h3,
  .payment-methods h3 {
    font-size: 17px;
  }

  .summary-row,
  .summary-total {
    font-size: 13px;
  }

  .payment-option {
    padding: 10px;
    font-size: 14px;
  }

  .pay-btn {
    font-size: 14px;
    padding: 10px;
  }
}
</style>
