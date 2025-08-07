<template>
  <div class="review-container">
    <div class="review-date">
      <p>
        <i 
          v-for="n in rating" 
          :key="n" 
          class="fas fa-star"
        ></i>
      </p>
      <p>
        <time>{{ date }}</time>
      </p>
    </div>

    <div class="user-name">
      <p>{{ username }}</p>
      <p class="verify"><i class="fas fa-shield-alt"></i> Verified Purchase</p>
    </div>

    <div class="user-comment">
      <p>{{ comment }}</p>
    </div>

<!-- Images that fetch -->
<div class="user-images" v-if="images && images.length">
  <img 
    v-for="(img, index) in images" 
    :key="index" 
    :src="img" 
    :alt="'Image ' + (index + 1)" 
    @click="toggleImage(img)"
  />
</div>


    <!-- Image preview section -->
    <div v-if="selectedImage" class="preview-box" @click="toggleImage(selectedImage)">
      <img :src="selectedImage" alt="Selected" />
    </div>
  </div>
</template>



<script setup>
defineProps({
  username: String,
  comment: String,
  rating: Number,
  date: String,
  images: Array
})

import { ref } from 'vue'

const selectedImage = ref(null)

function toggleImage(img) {
  selectedImage.value = selectedImage.value === img ? null : img
}
</script>




<style scoped>
.review-container {    
    width: 100%;
    height: auto;
    background-color: white;
    margin: auto;
    padding: 10px;
    border-bottom: 1px solid #E0E0E0;

}
.review-date {
    width: 100%;
    height: auto;
    display: flex;
    justify-content: space-between;
    align-items: center;

}
.review-date p i{
  color:#FFD700 ;
  font-size: 12px;
}
.user-name :first-child{
color: grey;
}
.user-name{
  padding-bottom: 10px;
  display: flex;
}

.verify,.verify i{
  color: #4caf50;
  padding-left: 10px;
  font-size: 12px;
}
.user-comment{
  color:#212121;
  font-size: 14px;
}
.user-images{
  display: flex;
  gap: 10px;
  padding-top: 10px;
  position: relative;
}
.user-images img{
  width: 50px;
  height: 50px;
  object-fit: cover;
  border-radius: 8px;
}
.user-images img:hover {
  cursor: pointer;
  transform: scale(1.1);
  
}

.preview-box{
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.7);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 9999;
}
.preview-box img{
  max-width: 90%;
  max-height: 90%;
  min-width: 30%;
  min-width: 30%;
}
.color-family{
  color: grey;
  font-size: 12px;
  padding-top: 10px;
}
@media screen and (max-width: 600px) {
  .user-images img{
    width: 30px;
    height: 30px;
    object-fit: cover;
    border-radius: 8px;
  }
  
  
}
</style>