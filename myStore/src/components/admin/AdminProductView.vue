<template>
  <div class="admin-product-view">
    <aside class="sidebar">
      <h3>Categories</h3>
      <ul>
        <li
          :class="{ active: selectedCategory === null }"
          @click="selectCategory(null)"
        >
          All
        </li>
        <li
          v-for="cat in categories"
          :key="cat.id"
          :class="{ active: selectedCategory === cat.id }"
          @click="selectCategory(cat.id, cat.name)"
        >
          {{ cat.name }}
        </li>
      </ul>
    </aside>

    <main class="main">
      <h2>{{ selectedCategoryName || "All Products" }}</h2>

      <input
        type="text"
        v-model="searchQuery"
        class="search"
        placeholder="🔍 Search by title..."
      />

      <div class="grid">
        <div class="card" v-for="product in filteredProducts" :key="product.id">
          <img :src="product.thumbnail" alt="Product image" class="thumbnail" />
          <div class="info">
            <h3>{{ product.title }}</h3>
            <p>Brand: {{ product.brand }}</p>
            <p>
              Price: ₹{{ product.current_price }}
              <del v-if="product.original_price"
                >₹{{ product.original_price }}</del
              >
            </p>
            <p>Stock: {{ product.stock }}</p>
            <p>Category: {{ product.category }}</p>
          </div>
          <div class="actions">
            <button class="edit" @click="editProduct(product)">Edit</button>
            <button class="delete" @click="openDeleteModal(product.id)">
              Delete
            </button>
          </div>
        </div>
      </div>
    </main>
    <!-- After the product list grid -->
  </div>
  <AdminUpdateProduct
    v-if="selectedProductId"
    :productId="selectedProductId"
    @updated="closeUpdateForm"
    ref="updateForm"
  />
  <ConfirmationModal
    :isVisible="showConfirmModal"
    message="Are you sure you want to delete this product?"
    @confirm="handleModalConfirm"
    @cancel="handleModalCancel"
  />
</template>

<script>
import ConfirmationModal from "./ConfirmationModal.vue";
import api from "../axios/Axios2";
import { toast } from "vue3-toastify";
import AdminUpdateProduct from "./AdminUpdateProduct.vue";
export default {
  name: "AdminProductView",
  components: {
    AdminUpdateProduct,
    ConfirmationModal,
  },
  data() {
    return {
      products: [],
      categories: [],
      searchQuery: "",
      selectedCategory: null,
      selectedCategoryName: "",
      selectedProductId: null,
      showConfirmModal: false,
    };
  },
  created() {
    this.initManageProductsFSM();
    this.fetchProducts();
    this.fetchCategories();
  },
  computed: {
    filteredProducts() {
      return this.products.filter((product) =>
        product.title.toLowerCase().includes(this.searchQuery.toLowerCase())
      );
    },
  },
  methods: {
    openDeleteModal(id) {
      this.productToDeleteId = id;
      this.showConfirmModal = true;
    },

    handleModalConfirm() {
      this.deleteProduct(this.productToDeleteId);
      this.showConfirmModal = false;
    },

    handleModalCancel() {
      this.showConfirmModal = false;
      this.productToDeleteId = null;
    },
    openDeleteModal(id) {
      this.productToDeleteId = id;
      this.showConfirmModal = true;
    },

    handleModalConfirm() {
      this.deleteProduct(this.productToDeleteId);
      this.showConfirmModal = false;
    },

    handleModalCancel() {
      this.showConfirmModal = false;
      this.productToDeleteId = null;
    },

    async fetchProducts() {
      try {
        const res = await api.post("/auth", {
          transition: "FETCH_PRODUCTS",
          data: {},
        });
        this.products = res.data.fullContext.products;
        console.log("Products fetched:", this.products);
        this.selectedCategoryName = "";
      } catch (err) {
        console.error("❌ FSM: Failed to fetch products", err);
      }
    },
    async fetchProductsByCategory(categoryId) {
      try {
        const res = await api.post("/auth", {
          transition: "FILTER_BY_CATEGORY",
          data: { categoryId },
        });
        this.products = res.data.fullContext.products;
        console.log("Products fetched by category:", this.products);
      } catch (err) {
        console.error("❌ FSM: Failed to fetch by category", err);
      }
    },

    async fetchCategories() {
      try {
        const res = await api.post("/auth", {
          transition: "FETCH_CATEGORIES",
          data: {},
        });
        this.categories = res.data.fullContext.categories;
        console.log("Categories fetched:", this.categories);
      } catch (err) {
        console.error("❌ FSM: Failed to fetch categories", err);
      }
    },
    async selectCategory(categoryId, categoryName = "") {
      this.selectedCategory = categoryId;
      this.selectedCategoryName = categoryName;
      if (categoryId === null) {
        this.fetchProducts();
      } else {
        await this.fetchProductsByCategory(categoryId);
      }
    },
    async deleteProduct(id) {
      try {
        const response = await api.post("/auth", {
          transition: "DELETE_PRODUCT",
          data: { id },
        });

        const { data, state } = response.data;

        toast.success("Product deleted successfully!");
        this.fetchProducts(); // or however you're refreshing the list
      } catch (error) {
        console.error("❌ FSM: Failed to delete product", error);
        toast.error(
          error.response?.data?.message || "Failed to delete product!"
        );
      }
    },
    editProduct(product) {
      this.selectedProductId = product.id;
      this.$nextTick(() => {
        const el = this.$refs.updateForm?.$el || this.$refs.updateForm;
        if (el?.scrollIntoView) {
          el.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      });
    },
    closeUpdateForm() {
      this.selectedProductId = null;
      this.fetchProducts(); // refresh product list after update
    },
    async initManageProductsFSM() {
      try {
        await api.post("/auth", {
          transition: "MANAGE_PRODUCTS",
          data: {},
        });
        // After FSM has entered manageProducts, fetch products & categories
        await Promise.all([this.fetchProducts(), this.fetchCategories()]);
      } catch (err) {
        console.error("❌ FSM: Failed to initiate MANAGE_PRODUCTS", err);
      }
    },
  },
};
</script>

<style scoped>
.admin-product-view {
  display: flex;
  max-width: 1400px;
  margin: 20px auto;
  padding: 16px;
  gap: 20px;
  flex-wrap: wrap;
}

.sidebar {
  width: 200px;
  min-width: 160px;
  padding: 10px;
  border-right: 1px solid #eee;
}

.sidebar h3 {
  font-size: 16px;
  margin-bottom: 12px;
  color: #333;
}

.sidebar ul {
  list-style: none;
  padding: 0;
  margin: 0;
}

.sidebar li {
  padding: 8px 10px;
  margin-bottom: 6px;
  border-radius: 6px;
  font-size: 14px;
  cursor: pointer;
  transition: background-color 0.2s ease;
  color: #333;
}

.sidebar li:hover,
.sidebar li.active {
  background-color: #007bff;
  color: #fff;
}

.main {
  flex: 1;
  min-width: 0;
}

.main h2 {
  font-size: 22px;
  margin-bottom: 20px;
  text-align: center;
}

.search {
  width: 100%;
  padding: 10px;
  border-radius: 8px;
  border: 1px solid #ccc;
  margin-bottom: 20px;
  font-size: 15px;
}

.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: 16px;
}

.card {
  background-color: #fff;
  border-radius: 10px;
  overflow: hidden;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.08);
  display: flex;
  flex-direction: column;
  transition: transform 0.2s ease;
}

.card:hover {
  transform: translateY(-2px);
}

.thumbnail {
  width: 100%;
  height: 170px;
  object-fit: cover;
  background-color: #f4f4f4;
}

.info {
  padding: 12px;
  flex: 1;
}

.info h3 {
  font-size: 16px;
  margin-bottom: 6px;
  color: #222;
}

.info p {
  font-size: 13px;
  margin: 3px 0;
  color: #555;
}

.actions {
  display: flex;
  justify-content: space-between;
  padding: 10px 12px;
  border-top: 1px solid #eee;
}

button {
  padding: 6px 10px;
  border: none;
  border-radius: 4px;
  font-size: 13px;
  cursor: pointer;
  font-weight: 500;
}

.edit {
  background-color: #007bff;
  color: white;
}

.edit:hover {
  background-color: #0056b3;
}

.delete {
  background-color: #ff2a00;
  color: white;
}

.delete:hover {
  background-color: #c82333;
}

/* ✅ Mobile & Tablet */
@media (max-width: 768px) {
  .admin-product-view {
    flex-direction: column;
    padding: 12px;
  }

  .sidebar {
    width: 100%;
    border-right: none;
    border-bottom: 1px solid #ddd;
    padding-bottom: 10px;
    margin-bottom: 20px;
  }

  .sidebar ul {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
  }

  .sidebar li {
    flex: 1 1 auto;
    text-align: center;
  }

  .main h2 {
    font-size: 20px;
  }

  .search {
    font-size: 14px;
  }

  .grid {
    grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
  }
}
</style>
