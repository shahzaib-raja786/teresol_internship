<template>
  <div
    class="card-flash-sale"
    @click="goToProductDescription"
    v-if="product"
  >
    <img :src="product.thumbnail || fallbackImage" :alt="product.title" />
    <div class="card-content">
      <div class="title-row">
        <p class="title">{{ product.title }}</p>
      </div>

      <div class="price-row">
        <p class="current-price">Rs. {{ formattedCurrentPrice }}</p>
        <p class="original-price" v-if="product.original_price > 0">
          <span class="price-strike"> Rs. {{ formattedOriginalPrice }}</span>
          <span class="discount" v-if="discountPercentage > 0">
            -{{ discountPercentage }}%
          </span>
        </p>
      </div>

      <p class="category" v-if="product.category">{{ product.category }}</p>
    </div>
  </div>
</template>

<script>
import api from '../axios/Axios2';
import api2 from '../axios/Axios2';
export default {
  name: "RecommendProductCard",
  props: {
    product: {
      type: Object,
      required: true,
    },
  },
  data() {
    return {
      fallbackImage:
        "https://images.unsplash.com/photo-1519125323398-675f0ddb6308?auto=format&fit=crop&w=400&q=80",
    };
  },
  computed: {
    formattedCurrentPrice() {
      return parseInt(this.product.current_price);
    },
    formattedOriginalPrice() {
      return parseInt(this.product.original_price);
    },
    discountPercentage() {
      if (this.product.original_price > 0) {
        return Math.floor(
          ((this.product.original_price - this.product.current_price) /
            this.product.original_price) *
            100
        );
      }
      return 0;
    },
  },
  methods: {
    goToProductDescription() {
      this.$router.push({
        name: 'ProductDescriptionView',
        params: { id: this.product.id },
      });
      api2.post("/auth", {
        transition: "PRODUCT_DESCRIPTION",
        data: { },
      });
    },
  },
};
</script>

<style scoped>
.card-flash-sale {
  background: #ffffff;
  border-radius: 20px;
  overflow: hidden;
  border: 1px solid rgba(255, 106, 0, 0.15);
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.05);
  transition: transform 0.3s ease, box-shadow 0.3s ease;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  height: 100%;
  position: relative;
}

.card-flash-sale:hover {
  transform: translateY(-6px);
  box-shadow: 0 14px 35px rgba(255, 106, 0, 0.2);
  background: linear-gradient(0deg, #fff, #fffbe6);
}

.card-flash-sale img {
  aspect-ratio: 16/10;
  width: 100%;
  object-fit: cover;
  border-top-left-radius: 20px;
  border-top-right-radius: 20px;
  background-color: #f2f2f2;
}

.card-content {
  padding: 16px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 12px;
  height: 100%;
  position: relative;
}

.title-row {
  display: flex;
  justify-content: flex-start;
}

.title {
  font-size: 1rem;
  font-weight: 600;
  color: #333;
  overflow: hidden;
  display: -webkit-box;
  -webkit-line-clamp: 1;
  line-clamp: 1;
  -webkit-box-orient: vertical;
}

.price-row {
  display: flex;
  flex-direction: column;
}

.current-price {
  font-size: 1.1rem;
  font-weight: 700;
  color: #ff4500;
}

.price-strike {
  text-decoration: line-through;
  color: #999;
}

.category {
  text-align: center;
  font-size: 0.9rem;
  padding: 6px 12px;
  background: linear-gradient(135deg, #ff6b00, #ff2a00);
  border-radius: 12px;
  color: white;
  margin: 0 auto;
}
.discount {
  font-size: 0.8rem;
  background: rgba(255, 107, 107, 0.1);
  color: #ff6b6b;
  padding: 3px 8px;
  border-radius: 9px;
  font-weight: 700;
  margin-left: 10px;
}
</style>
