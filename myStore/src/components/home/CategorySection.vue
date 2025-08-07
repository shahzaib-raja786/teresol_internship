<template>
  <div class="category-section">
    <div class="category-header">
      <h2>Explore Categories</h2>
      <p>Find your favorite items by browsing through our diverse range of product categories.</p>
    </div>
    <div class="category-cards">
      <CategoryCard
        v-for="category in categories"
        :key="category._id"
        :title="category.name"
        :image="category.image"
      />
    </div>
  </div>
</template>

<script>
import axios from 'axios';
import CategoryCard from './CategoryCard.vue';

export default {
  name: "CategorySection",
  components: {
    CategoryCard
  },
  data() {
    return {
      categories: []
    };
  },
  async created() {
    try {
      const res = await axios.get("/api/categories");
      this.categories = res.data.categories || res.data; 
    } catch (error) {
      console.error("Failed to fetch categories:", error);
    }
  }
};
</script>

<style scoped>
.category-section {
  background-color: #fff;
  width: 100%;
  margin: 0 auto;
  padding: 7rem 1rem;
  
}

.category-header {
  text-align: center;
  margin-bottom: 2rem;
  max-width: 800px;
  margin-left: auto;
  margin-right: auto;
}

.category-header h2 {
  font-size: clamp(1.75rem, 4vw, 2.25rem);
  font-weight: 700;
  color: #1a1d2b;
  margin-bottom: 1rem;
  position: relative;
  display: inline-block;
}

.category-header h2:after {
  content: '';
  position: absolute;
  bottom: -0.75rem;
  left: 50%;
  transform: translateX(-50%);
  width: 300px;
  height: 4px;
  background: linear-gradient(90deg, #ff6b00, #ff2a00);
  border-radius: 2px;
}

.category-header p {
  font-size: clamp(1rem, 2vw, 1.1rem);
  color: #5a5d70;
  margin-top: 1rem;
  line-height: 1.6;
}

.category-cards {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 1.5rem;
  padding: 0 1rem;
}


@media screen and (max-width: 600px) {
  .category-cards > * {
    flex: 0 0 45%;
    max-width: 45%;
  }

  .category-header h2:after {
    width: 230px;
  }
}

@media screen and (max-width: 400px) {
  .category-cards > * {
    flex: 0 0 100%;
    max-width: 100%;
  }
}


</style>