<template>
  <div>
    <Header />
    <div class="product-layout">
      <!-- Sidebar -->
      <aside class="sidebar">
        <h3>Category</h3>
        <ul>
          <li
            v-for="(cat, index) in allCategories"
            :key="index"
            :class="{ active: cat === selectedCategory }"
            @click="selectedCategory = cat"
          >
            {{ cat }}
          </li>
        </ul>
      </aside>

      <!-- Product Grid -->
      <main class="product-area">
        <div class="product-grid">
          <CardFlashSale
            v-for="(item, index) in filteredProducts"
            :key="index"
            :product="item"
          />
          <div v-if="filteredProducts.length === 0" class="no-products-message">
            😔 Sorry, no products found for your search.
          </div>
        </div>
      </main>
    </div>
    <Footer />
  </div>
</template>

<script>
import CardFlashSale from "../home/CardFlashSale.vue";
import Header from "../home/Header.vue";
import Footer from "../home/Footer.vue";

export default {
  name: "ProductListing",
  components: { CardFlashSale, Header, Footer },
  data() {
    return {
      products: [],
      categories: new Set(),
      selectedCategory: "All",
    };
  },
  computed: {
    allCategories() {
      return ["All", ...Array.from(this.categories)];
    },
    filteredProducts() {
      if (this.selectedCategory === "All") return this.products;
      return this.products.filter((p) => p.category === this.selectedCategory);
    },
  },
  created() {
    const query = this.$route.query.q;
    const categoryFromQuery = this.$route.query.category;
    this.selectedCategory = categoryFromQuery || "All";

    if (query) {
      this.searchProducts(query);
    } else {
      this.loadAllProducts();
    }

    this.fetchCategories();
  },

  watch: {
    "$route.query.q"(newQuery) {
      if (newQuery) {
        this.searchProducts(newQuery);
      } else {
        this.loadAllProducts();
      }
    },
    "$route.query.category"(newCategory) {
      this.selectedCategory = newCategory || "All";
    },
  },

  methods: {
    fetchCategories() {
      fetch("http://localhost:5000/api/categories")
        .then((res) => res.json())
        .then((data) => {
          const names = data.map((cat) => cat.name);
          this.categories = new Set(names);
        });
    },

    loadAllProducts() {
      fetch("http://localhost:5000/api/products")
        .then((res) => res.json())
        .then((data) => {
          this.products = data;
          data.forEach((item) => this.categories.add(item.category));
        });
    },

    searchProducts(query) {
      fetch(
        `http://localhost:5000/api/products/search?q=${encodeURIComponent(
          query
        )}`
      )
        .then((res) => res.json())
        .then((data) => {
          this.products = data;
        });
    },
  },
};
</script>

<style scoped>
.product-layout {
  display: flex;
  padding: 20px;
  gap: 20px;
  background-color: #fff;
  flex-wrap: wrap;
}

/* Sidebar */
.sidebar {
  width: 220px;
  min-width: 200px;
  border-right: 1px solid #eee;
}
.sidebar h3 {
  margin-bottom: 10px;
  font-size: 18px;
}
.sidebar ul {
  list-style: none;
  padding: 0;
}
.sidebar li {
  padding: 10px;
  cursor: pointer;
  color: #333;
  border-radius: 4px;
  transition: background 0.2s;
}
.sidebar li:hover,
.sidebar li.active {
  background-color: #ffe1d2;
  color: #f85606;
  font-weight: bold;
}

/* Product Area */
.product-area {
  flex: 1;
}

.product-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 20px;
}

/* Responsive */
@media (max-width: 768px) {
  .product-layout {
    flex-direction: column;
  }

  .sidebar {
    width: 100%;
    border-right: none;
    border-bottom: 1px solid #eee;
    padding-bottom: 10px;
  }

  .product-grid {
    grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
  }
}
.no-products-message {
  grid-column: 1 / -1;
  text-align: center;
  padding: 40px 20px;
  font-size: 18px;
  color: #999;
}

</style>
