<template>
  <div class="container">
    <div class="mini-container">
      <div class="review">
        <p class="rating">{{ averageRating.toFixed(1) }} <span>/5</span></p>
        <p class="stars">
          <i
            v-for="(icon, index) in renderStars(averageRating)"
            :key="index"
            :class="icon"
          ></i>
        </p>
        <p class="review-count">{{ totalReviews }} Reviews</p>
      </div>

      <div class="review-stars">
        <div class="five-star" v-for="star in [5, 4, 3, 2, 1]" :key="star">
          <div class="stars-combo">
            <i class="fas fa-star" v-for="n in star" :key="n"></i>
          </div>
          <div class="rating-bar-container">
            <p
              class="rating-bar"
              :style="{ width: starPercentages[star] + '%' }"
            ></p>
          </div>
          <div class="rating-count">
            <p>{{ ratingsCount[star] }}</p>
          </div>
        </div>
      </div>
    </div>

    <div class="mini-container">
      <div class="comment-header">
        <p style="border: none">Product Reviews</p>
        <p>
          <i class="fas fa-sort"></i>Sort:
          <select name="sort" id="sort" class="sort-select" v-model="selectedSort">
  <option value="high-to-low">High to Low</option>
  <option value="low-to-high">Low to High</option>
</select>
        </p>
        <p>
          <i class="fas fa-filter"></i>Filter:
          <select name="filter" id="filter" class="sort-select" v-model="selectedRatingFilter">
  <option value="all">All</option>
  <option value="5">5 Star</option>
  <option value="4">4 Star</option>
  <option value="3">3 Star</option>
  <option value="2">2 Star</option>
  <option value="1">1 Star</option>
</select>

        </p>
      </div>
    </div>
  <UserReview
  v-for="(review, index) in filteredReviews"
  :key="index"
  :rating="review.rating"
  :username="review.user_name"
  :comment="review.comment"
  :images="review.image_urls"
/>

  </div>
</template>

<script>
import UserReview from "./UserReview.vue";
import axios from "axios";

export default {
  name: "ProductReview",
  components: { UserReview },
  data() {
    return {
      averageRating: 0,
      totalReviews: 0,
      ratingsCount: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
      reviews: [],         
      filteredReviews: [], 
      selectedSort: "high-to-low", 
      selectedRatingFilter: "all",
    };
  },
  computed: {
    productId() {
      return this.$route.params.id;
    },
    starPercentages() {
      const total = Object.values(this.ratingsCount).reduce((a, b) => a + b, 0);
      const percentages = {};
      for (let i = 1; i <= 5; i++) {
        percentages[i] = total ? (this.ratingsCount[i] / total) * 100 : 0;
      }
      return percentages;
    },
  },
  watch: {
  selectedRatingFilter() {
    this.applyFilter();
  },
  selectedSort() {
    this.applyFilter();
  },
},

  mounted() {
    this.fetchReviewStats();
    this.fetchReviewDetails();
  },
  methods: {
    async fetchReviewStats() {
      try {
        const { data } = await axios.get(
          `http://localhost:5000/api/reviews/detail/${this.productId}`
        );
        this.averageRating = data.averageRating;
        this.totalReviews = data.totalReviews;
        this.ratingsCount = data.starCounts;
      } catch (error) {
        console.error("Failed to fetch review stats:", error);
      }
    },

    async fetchReviewDetails() {
      try {
        const { data } = await axios.get(
          `http://localhost:5000/api/reviews/productReviewDetail/${this.productId}`
        );
        this.reviews = data;
        this.filteredReviews = data;
        //this.image_urls=image_urls; // initially show all
      } catch (error) {
        console.error("Failed to fetch review details:", error);
      }
    },

    applyFilter() {
  let filtered = [...this.reviews];

  // Filter by rating
  if (this.selectedRatingFilter !== "all") {
    const star = parseInt(this.selectedRatingFilter);
    filtered = filtered.filter((r) => r.rating === star);
  }

  // Sort by rating
  if (this.selectedSort === "high-to-low") {
    filtered.sort((a, b) => b.rating - a.rating);
  } else if (this.selectedSort === "low-to-high") {
    filtered.sort((a, b) => a.rating - b.rating);
  }

  this.filteredReviews = filtered;
}
,

    renderStars(rating) {
      const full = Math.floor(rating);
      const half = rating % 1 >= 0.5 ? 1 : 0;
      const empty = 5 - full - half;
      return [
        ...Array(full).fill("fas fa-star"),
        ...Array(half).fill("fas fa-star-half-alt"),
        ...Array(empty).fill("far fa-star"),
      ];
    },
  },
};

</script>

<style scoped>
.container {
  width: 90%;
  height: auto;
  background-color: #ffffff;
  margin: auto;
  padding: 20px;
}
.mini-container {
  width: 100%;
  height: auto;
  display: flex;
}
.review {
  width: 30%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
}
.rating {
  font-size: 40px;
  font-weight: bold;
  padding-top: 10px;
  color: black;
}
.rating span {
  font-size: 20px;
  color: #757575;
}
.stars {
  display: flex;
  align-items: center;
  font-size: 25px;
  color: #ffd700;
  padding-top: 10px;
}
.review-count {
  font-size: 12px;
  color: #757575;
  padding-top: 10px;
}
.review-stars {
  width: 70%;
  height: 100%;
  display: flex;
  flex-direction: column;
}
.five-star {
  width: 100%;
  height: 20%;
  display: flex;
  align-items: center;
  padding: 10px;
}
.starts-combo {
  display: flex;
  align-items: center;
}
.stars-combo i {
  font-size: 12px;
  color: #ffd700;
}
.rating-bar-container {
  width: 70%;
  height: 10px;
  background-color: #eff0f5;
  margin-left: 10px;
  padding-top: 1px;
}
.rating-bar {
  width: 80%;
  height: 100%;
  background-color: #ffd700;
  border-radius: 5px;
}
.rating-count {
  width: 10%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}
.rating-count p {
  font-size: 12px;
  font-weight: bold;
  color: #757575;
  padding-top: 1px;
}
.comment-header {
  width: 100%;
  height: 100%;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 10px;
  border: 1px solid #e0e0e0;
}
.comment-header p {
  height: 100%;
  font-size: 14px;
  color: #757575;
  border-left: 1px solid #e0e0e0;
  padding: 10px;
}
.sort-select {
  border: none;
  background-color: transparent;
  color: #757575;
  font-size: 14px;
  padding: 5px;
}
.comment-header p i {
  padding-right: 10px;
}
@media screen and (max-width: 768px) {
  .mini-container {
    flex-direction: row;
  }
  .review {
    width: 100%;
  }
  .review-stars {
    width: 100%;
  }
  .five-star {
    width: 100%;
  }
  .sort-select {
    width: 100%;
    border: 1px solid #e0e0e0;
  }
  .sort-select option {
    width: 5px;
    font-size: 10px;
    font-weight: normal;
  }
}
</style>
