<template>
    <Header />
    <Hero />
    <FlashSale />
    <CategorySection />
    <RecommendProduct  />
    <Footer />

</template>

<script>
import CategorySection from '../home/CategorySection.vue';
import FlashSale from '../home/FlashSale.vue';
import Header from '../home/Header.vue';
import Hero from '../home/Hero.vue';
import RecommendProduct from '../home/RecommendProduct.vue';
import Footer from '../home/Footer.vue';
import api from '../axios/Axios2';
export default {
    name: "HomeView",
    components: {
        Header,
        Hero,
        FlashSale,
        CategorySection,
        RecommendProduct,
        Footer

    },
    
   mounted(){
    api.post('/auth', {
      transition: 'HOME',
      data: {}
    })
   }
}
</script>
<style scoped>
h1 {
  width: 90%;
  margin: auto;
  color: #424242;
  font-size: 22px;
  padding-top: 10px;
  margin-top: 10px;
}

/* Responsive adjustments */
@media (max-width: 768px) {
  h1 {
    font-size: 18px;
    text-align: left;
    padding-left: 10px;
    margin-top: 8px;
  }
}

</style>
