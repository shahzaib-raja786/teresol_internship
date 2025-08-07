<template>
  <div class="card-flash-sale" v-if="product" @click="goToProductDescription">
    <img
      :src="product.thumbnail || fallbackImage"
      :alt="product.title || 'Product image'"
    />

    <div class="card-content">
      <p class="title">{{ product.title }}</p>

      <p class="current-price">Rs. {{ formattedCurrentPrice }}</p>

      <p class="original-price" v-if="product.original_price > 0">
        <span class="price-strike"> Rs. {{ formattedOriginalPrice }}</span>
        <span class="discount" v-if="discountPercentage > 0">
          -{{ discountPercentage }}%
        </span>
      </p>
    </div>
  </div>
</template>

<script>
import api2 from '../axios/Axios2';
export default {
  name: "CardFlashSale",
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
  // Add the computed property here
  computed: {
    formattedCurrentPrice() {
      return parseInt(this.product.current_price);
    },
    formattedOriginalPrice() {
      return parseInt(this.product.original_price);
    },

    discountPercentage() {
      if (this.product.original_price > 0 && this.product.current_price > 0) {
        const discount =
          ((this.product.original_price - this.product.current_price) /
            this.product.original_price) *
          100;
        return Math.round(discount);
      }
      return 0;
    },
  },
  methods: {
    goToProductDescription() {
      api2.post("/auth", {
        transition: "PRODUCT_DESCRIPTION",
        data: {},
      });
      this.$router.push({
        name: "ProductDescriptionView",
        params: { id: this.product.id },
      });
    },
  },
};
</script>

<style scoped>
.card-flash-sale {
  flex: 0 0 auto;
  width: 230px;
  border-radius: 12px;
  overflow: hidden;
  background-color: #fff;
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.08);
  cursor: pointer;
  transition: all 0.3s ease;
  position: relative;
  border: 1px solid rgba(255, 107, 107, 0.1);
}

.card-flash-sale:hover {
  transform: translateY(-10px) scale(1.03);
}

.card-flash-sale img {
  width: 100%;
  height: 200px;
  object-fit: cover;
  transition: transform 0.5s ease;
}

.card-flash-sale:hover img {
  transform: scale(1.1);
}

.card-content {
  padding: 15px;
}

.title {
  font-size: 1rem;
  font-weight: 600;
  color: #333;
  height: 40px;
  overflow: hidden;
  display: -webkit-box;
  -webkit-line-clamp: 1;
  line-clamp: 1;
  -webkit-box-orient: vertical;
}

.current-price {
  font-size: 1.2rem;
  font-weight: 800;
  color: #f85606;
}

.original-price {
  font-size: 0.9rem;
  color: #999;
}
.price-strike {
  text-decoration: line-through;
  color: #999;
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
