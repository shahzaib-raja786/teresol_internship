<template>
  <div class="product-management">
    <h2>Add New Product</h2>

    <form @submit.prevent="submitProduct" class="form">
      <input
        v-model="product.title"
        placeholder="Product Title"
        required
        @input="validateTitle"
      />
      <p v-if="titleError" style="color: red">Title must start with a letter</p>
      <input
        v-model="product.brand"
        placeholder="Brand Name"
        required
        @input="validateBrand"
      />
      <p v-if="brandError" style="color: red">Brand must start with a letter</p>
      <label>Category:</label>
      <select v-model="product.category_id" required>
        <option disabled value="">Select Category</option>
        <option v-for="cat in categories" :key="cat.id" :value="cat.id">
          {{ cat.name }}
        </option>
      </select>

      <input
        type="number"
        v-model="product.stock"
        placeholder="Stock"
        required
        min="0"
        @input="validateNumber('stock')"
        />
      <input
        type="number"
        v-model="product.original_price"
        placeholder="Original Price (e.g. 299.99)"
        min="0"
        default="0"
        @input="validateNumber('original_price')"
        />

      <input
        type="number"
        v-model="product.current_price"
        placeholder="Current Price (e.g. 199.99)"
        required
        min="0"
        @input="validateNumber('current_price')"
      />

      <label>Thumbnail:</label>
      <input type="file" @change="handleThumbnail" accept="image/*" required />

      <label>Gallery Images:</label>
      <input
        type="file"
        multiple
        @change="handleGalleryImages"
        accept="image/*"
      />

      <label>Description:</label>
      <QuillEditor
        class="editor"
        v-model:content="product.description"
        contentType="html"
        theme="snow"
      />

      <button type="submit" :disabled="uploading">
        {{ uploading ? "Uploading..." : "Add Product" }}
      </button>
    </form>
  </div>
</template>

<script>
import axios from "axios";
import api from "../axios/Axios2";
import { QuillEditor } from "@vueup/vue-quill";
import "@vueup/vue-quill/dist/vue-quill.snow.css";
import { uploadToCloudinary } from "@/utils/cloudinary.js";
import { toast } from "vue3-toastify";

export default {
  name: "AdminAddProduct",
  components: { QuillEditor },
  data() {
    return {
      product: {
        title: "",
        brand: "",
        category_id: "",
        stock: null,
        original_price: null,
        current_price: null,
        thumbnail: null,
        gallery: [],
        description: "",
      },
      categories: [],
      uploading: false,
      brandError: false,
      titleError: false,
    };
  },
  mounted() {
    this.fetchCategories();
  },
  methods: {
    validateNumber(field) {
      // Convert to string in case of number input
      let value = String(this.product[field]);

      // Remove minus sign if present
      if (value.startsWith("-")) {
        value = value.slice(1);
      }

      // Remove any non-digit or decimal characters
      value = value.replace(/[^0-9.]/g, "");

      // Remove extra decimals
      const parts = value.split(".");
      if (parts.length > 2) {
        value = parts[0] + "." + parts[1];
      }

      // Assign cleaned value back
      this.product[field] = value;
    },
    validateBrand() {
      const brand = this.product.brand;
      this.brandError = brand !== "" && !/^[A-Za-z]/.test(brand);
    },
    validateTitle() {
      const title = this.product.title;
      this.titleError = title !== "" && !/^[A-Za-z]/.test(title);
    },
    async fetchCategories() {
      try {
        const res = await api.post("/auth", {
          transition: "ADD_PRODUCT_NAV",
          data: {},
        });
        console.log("Categories fetched:?", res.data);
        const data = res.data.fullContext.categories;
        console.log("Categories data1:", data);
        this.categories = data;
      } catch (err) {
        console.error("❌ Failed to load categories:", err);
      }
    },
    handleThumbnail(e) {
      this.product.thumbnail = e.target.files[0];
    },
    handleGalleryImages(e) {
      this.product.gallery = Array.from(e.target.files);
    },
    async submitProduct() {
      this.uploading = true;

      try {
        // Upload thumbnail
        const thumbnailUrl = await uploadToCloudinary(this.product.thumbnail);

        // Upload gallery
        const galleryUrls = [];
        for (const file of this.product.gallery) {
          const url = await uploadToCloudinary(file);
          galleryUrls.push(url);
        }

        const productData = {
          title: this.product.title,
          brand: this.product.brand,
          category_id: Number(this.product.category_id),
          stock: Number(this.product.stock),
          original_price: Number(this.product.original_price), // ✅
          current_price: Number(this.product.current_price),
          thumbnail: thumbnailUrl,
          gallery: galleryUrls,
          description: this.product.description,
        };

        // Send to backend
        const response = await api.post("/auth", {
          transition: "SUBMIT_PRODUCT",
          data: {
            productData,
          },
        });

        if (response.data.type === "success") {
          toast.success("✅ Product added successfully!");
          this.resetForm();
        } else {
          toast.error(response.data.error || "❌ Failed to save product.");
        }
      } catch (err) {
        console.error("❌ Failed to submit product:", err);
        toast.error("❌ Failed to upload or save product.");
      } finally {
        this.uploading = false;
      }
    },

    resetForm() {
      this.product = {
        title: "",
        brand: "",
        category_id: "",
        stock: null,
        original_price: null,
        current_price: null,
        thumbnail: null,
        gallery: [],
        description: "",
      };
    },
  },
};
</script>

<style scoped>
.product-management {
  max-width: 800px;
  margin: 40px auto;
  padding: 30px 20px;
  background: #fff;
  border-radius: 16px;
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.15);
}

.product-management h2 {
  margin-bottom: 24px;
  font-size: 28px;
  font-weight: 600;
  text-align: center;
  color: #333;
}

.form {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

input,
select,
.editor .ql-container {
  padding: 12px;
  border-radius: 8px;
  border: 1px solid #ddd;
  font-size: 14px;
  width: 100%;
  box-shadow: inset 0 1px 3px rgba(0, 0, 0, 0.05);
  transition: border-color 0.2s;
}

input:focus,
select:focus,
.editor .ql-container:focus-within {
  border-color: #ff6b00;
  outline: none;
}

label {
  font-weight: 500;
  margin-top: 10px;
  color: #333;
}

button {
  margin-top: 16px;
  padding: 12px;
  border-radius: 8px;
  font-weight: 600;
  font-size: 16px;
  color: white;
  background: linear-gradient(90deg, #ff6b00, #ff2a00);
  cursor: pointer;
  transition: all 0.3s ease;
  border: none;
}

button:disabled {
  background: #ccc;
  cursor: not-allowed;
}

button:hover:not(:disabled) {
  filter: brightness(1.1);
}

.editor {
  border: 1px solid #ddd;
  border-radius: 8px;
  overflow: hidden;
}

.editor .ql-toolbar {
  border-bottom: 1px solid #eee;
  background: #fafafa;
}

.editor .ql-container {
  min-height: 160px;
  font-size: 14px;
  background: white;
}
</style>
