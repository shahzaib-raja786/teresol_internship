<!-- components/OrderSuccessModal.vue -->
<template>
  <transition name="fade-zoom">
    <div v-if="visible" class="modal-overlay" @click.self="close">
      <div class="modal-box">
        <div class="check-icon">🎉</div>
        <h2>Congratulations!</h2>
        <p>Your order has been placed successfully.</p>
        <p class="subtext">Your items will be delivered shortly.</p>
        <button class="modal-btn" @click="goHome">Continue Shopping</button>
      </div>
    </div>
  </transition>
</template>

<script>
export default {
  name: "OrderSuccessModal",
  props: {
    visible: Boolean,
  },
  emits: ["close"],
  methods: {
    close() {
      this.$emit("close");
    },
    goHome() {
      this.$emit("close");
      this.$router.push("/");
      const res = this.$api.post("/auth", {
        transition: "BACK",
        data: {},
      });
    },
  },
};
</script>

<style scoped>
.modal-overlay {
  position: fixed;
  inset: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
}

.modal-box {
  background: #fff;
  padding: 30px;
  max-width: 400px;
  width: 90%;
  border-radius: 16px;
  text-align: center;
  animation: popIn 0.4s ease-out;
  box-shadow: 0 8px 30px rgba(0, 0, 0, 0.15);
}

.check-icon {
  font-size: 48px;
  margin-bottom: 10px;
}

h2 {
  font-size: 22px;
  margin-bottom: 8px;
  color: #2d3748;
}

p {
  font-size: 15px;
  color: #4a5568;
  margin-bottom: 5px;
}

.subtext {
  font-size: 13px;
  color: #718096;
  margin-bottom: 20px;
}

.modal-btn {
  background-color: #38a169;
  color: white;
  padding: 10px 20px;
  border: none;
  font-weight: bold;
  border-radius: 8px;
  cursor: pointer;
  transition: background-color 0.3s;
}

.modal-btn:hover {
  background-color: #2f855a;
}

/* Fade + Zoom Animation */
.fade-zoom-enter-active,
.fade-zoom-leave-active {
  transition: all 0.4s ease;
}
.fade-zoom-enter-from,
.fade-zoom-leave-to {
  opacity: 0;
  transform: scale(0.85);
}

/* Keyframes (Optional) */
@keyframes popIn {
  0% {
    transform: scale(0.9);
    opacity: 0;
  }
  100% {
    transform: scale(1);
    opacity: 1;
  }
}
</style>
