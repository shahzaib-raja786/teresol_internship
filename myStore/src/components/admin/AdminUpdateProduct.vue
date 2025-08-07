<template>
  <div class="product-form-container">
    <h2 class="form-title">Update Product</h2>

    <form @submit.prevent="updateProduct" class="form-grid">
      <div class="form-group">
        <label>Title</label>
        <input v-model="product.title" type="text" required />
      </div>

      <div class="form-group">
        <label>Brand</label>
        <input v-model="product.brand" type="text" required />
      </div>

      <div class="form-group">
        <label>Stock</label>
        <input v-model.number="product.stock" type="number" required />
      </div>

      <div class="form-group">
        <label>Original Price</label>
        <input v-model.number="product.original_price" type="number" required />
      </div>

      <div class="form-group">
        <label>Current Price</label>
        <input v-model.number="product.current_price" type="number" required />
      </div>

      <div class="form-group full-width">
        <label>Description</label>
        <QuillEditor v-model:content="product.description" content-type="html" />
      </div>

      <div class="form-group full-width">
        <label>Category</label>
        <select v-model="product.category_id" required>
          <option disabled value="">Select a category</option>
          <option v-for="cat in categories" :key="cat.id" :value="cat.id">{{ cat.name }}</option>
        </select>
      </div>

      <div class="form-group full-width">
        <label>Thumbnail</label>
        <div class="thumb-preview" v-if="product.thumbnail">
          <img :src="product.thumbnail" alt="Thumbnail" />
        </div>
        <input type="file" @change="handleThumbnailUpload" />
      </div>

      <div class="form-group full-width">
        <button type="submit" class="submit-btn">
          Update Product
        </button>
      </div>
    </form>
  </div>
</template>

<script>
import api from '../axios/Axios2';
import axios from 'axios';
import { QuillEditor } from "@vueup/vue-quill";
import "@vueup/vue-quill/dist/vue-quill.snow.css";
import { uploadToCloudinary } from '@/utils/cloudinary';
import { toast } from 'vue3-toastify';
export default {
  name: 'AdminUpdateProduct',
  components: {
    QuillEditor
  },
  props: {
    productId: {
      type: Number,
      required: true
    }
  },
data() {
  return {
    product: {
      title: '',
      brand: '',
      stock: '',
      original_price: '',
      current_price: '',
      description: '',
      category_id: '',
      thumbnail: ''
    },
    richText: '', // 👈 store editor value here
    categories: [],
    selectedThumbnailFile: null
  };
},

  mounted() {
    this.fetchProductDetails();
    this.fetchCategories();
  },
  methods: {
    async fetchProductDetails() {
      try {
        const res = await axios.get(`http://localhost:5000/api/products/${this.productId}`);
        this.product = res.data;
      } catch (err) {
        console.error('Failed to fetch product details:', err);
      }
    },
    async fetchCategories() {
      try {
        const res = await axios.get('http://localhost:5000/api/categories');
        this.categories = res.data;
      } catch (err) {
        console.error('Failed to fetch categories:', err);
      }
    },
    handleThumbnailUpload(e) {
      const file = e.target.files[0];
      if (file) {
        this.selectedThumbnailFile = file;
      }
    },
async updateProduct() {
  try {
    let thumbnailUrl = this.product.thumbnail;

    // If user selected a new file, upload it to Cloudinary
    if (this.selectedThumbnailFile) {
      thumbnailUrl = await uploadToCloudinary(this.selectedThumbnailFile);
    }

    const updatedProduct = {
      title: this.product.title,
      brand: this.product.brand,
      stock: Number(this.product.stock),
      original_price: Number(this.product.original_price),
      current_price: Number(this.product.current_price),
      description: this.product.description,
      category_id: Number(this.product.category_id),
      thumbnail: thumbnailUrl,
    };

    await api.post(
      `/auth`,
      {
        transition: "EDIT_PRODUCT",
        data: {
          id: this.productId,
          updatedProduct,
        },
      },
      {
        headers: {
          'Content-Type': 'application/json',
        },
      }
     
    );

    toast.success('✅ Product updated successfully!');
    this.$emit('updated');

  } catch (err) {
    console.error('❌ Error updating product:', err);
    toast.error('❌ Failed to update product.');
  }
}


  }
};
</script>

<style scoped>
.product-form-container {
  max-width: 900px;
  margin: 40px auto;
  padding: 30px;
  background: #f9fafb;
  border-radius: 12px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
  font-family: 'Segoe UI', sans-serif;
}

.form-title {
  font-size: 28px;
  font-weight: 600;
  margin-bottom: 25px;
  text-align: center;
  color: #333;
}

.form-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 20px;
}

.full-width {
  grid-column: span 2;
}

.form-group {
  display: flex;
  flex-direction: column;
}

label {
  font-weight: 600;
  margin-bottom: 6px;
  color: #444;
}

input,
select,
textarea {
  padding: 10px 12px;
  border-radius: 8px;
  border: 1px solid #ccc;
  font-size: 15px;
  transition: border-color 0.2s;
}

input:focus,
select:focus,
textarea:focus {
  border-color: #3b82f6;
  outline: none;
}

textarea {
  resize: vertical;
}

.thumb-preview img {
  height: 100px;
  border-radius: 8px;
  margin-bottom: 10px;
  object-fit: cover;
  border: 1px solid #ccc;
}

.submit-btn {
  background-color: #3b82f6;
  color: #fff;
  padding: 12px;
  font-size: 16px;
  font-weight: 600;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  transition: background 0.3s ease;
}

.submit-btn:hover {
  background-color: #2563eb;
}
</style>
