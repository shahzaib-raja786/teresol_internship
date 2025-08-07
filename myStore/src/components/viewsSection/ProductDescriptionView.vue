<template>
  <div :key="productId">
    <!-- Force re-render on productId change -->
    <Header />
    <ProductTitleCard :product="product" />
    <ProductDescription :product="product" />
    <ProductReview :productId="productId" />
    <ProductQuestion :productId="productId" />
    <Footer />
  </div>
</template>

<script>
import { ref, watch, onMounted } from "vue";
import { useRoute } from "vue-router";
import api from "../axios/Axios";

import Header from "../home/Header.vue";
import ProductTitleCard from "../products/ProductTitleCard.vue";
import ProductDescription from "../products/ProductDescription.vue";
import ProductReview from "../products/ProductReview.vue";
import ProductQuestion from "../products/ProductQuestion.vue";
import Footer from "../home/Footer.vue";

export default {
  name: "ProductDescriptionView",
  components: {
    Header,
    ProductTitleCard,
    ProductDescription,
    ProductReview,
    ProductQuestion,
    Footer,
  },
  props: {
    productId: {
      type: Number,
      required: true,
    },
  },
  setup(props) {
    const product = ref(null);

    const fetchProduct = async () => {
      try {
        const res = await api.get(`/products/details/${props.productId}`);
        product.value = res.data;
      } catch (error) {
        console.error("Error fetching product:", error);
      }
    };

    // Fetch on mount
    onMounted(() => {
      fetchProduct();
      window.scrollTo({ top: 0, behavior: "auto" });
    });

    // Watch for changes in prop productId
    watch(
      () => props.productId,
      () => {
        fetchProduct();
      }
    );

    return {
      product,
    };
  },
};
</script>

<style scoped>
/* Add your styles here */
</style>
