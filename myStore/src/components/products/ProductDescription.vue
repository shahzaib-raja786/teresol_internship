<template>
  <div class="container" >
    <div v-if="product" v-html="product.description"></div>
    <div v-else>Loading...</div>
  </div>
</template>

<script>
import axios from 'axios';

export default {
  name: "ProductDescription",
  data() {
    return {
      product: null,
    };
  },
  created() {
    const productId = this.$route.params.id;
    axios.get(`http://localhost:5000/api/products/${productId}`)
      .then((res) => {
        this.product = res.data;
      })
      .catch((err) => {
        console.error("Error fetching product:", err);
      });
  },
};
</script>

<style>
.container {
  width: 90%;
  background-color: #FFFFFF;
  margin: auto;
  padding: 20px;
  overflow-wrap: break-word;
  word-wrap: break-word;
}

/* Limit the image size inside the description */
.container img {
  max-width: 100%;
  height: auto;
  display: block;
  margin: 10px 0;
}
</style>

