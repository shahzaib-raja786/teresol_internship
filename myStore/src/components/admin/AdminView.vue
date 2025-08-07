<template>
  <div class="admin-container">
    <!-- Header -->
    <header class="admin-header">
      <h1 class="logo">Admin Panel</h1>
      <div class="profile-menu">
        <i class="profile-icon fas fa-user" @click="toggleLogoutDropdown" ></i>
        <div v-if="showLogout" class="logout-dropdown">
          <button @click="handleLogout">Logout</button>
        </div>
      </div>
    </header>

    <!-- Layout -->
    <div class="admin-body">
      <!-- Sidebar -->
      <nav class="admin-sidebar">
        <ul>
          <li @click="currentView = 'Overview'" >🏠 Overview</li>
          <li @click="currentView = 'AddProduct'">➕ Add Product</li>
          <li @click="currentView = 'ManageProducts'">🛠️ Manage Products</li>
          <li @click="currentView = 'Orders'">📦 Orders</li>
          <li @click="currentView = 'Returns'">↩️ Returns</li>
          <li @click="currentView = 'Questions'">❓ Product Q&A</li>
          <li @click="currentView = 'Categories'">📂 Categories</li>
          <li @click="currentView = 'HeroView'">🏠 Hero View</li>
        </ul>
      </nav>

      <!-- Main Content -->
      <main class="admin-main">
        <component :is="componentMap[currentView]" />
      </main>
    </div>
  </div>
</template>

<script>
import api from '../axios/Axios2';
import axios from 'axios';
import { toast } from 'vue3-toastify';
import AddProduct from './AdminAddProduct.vue';
import ManageProducts from './AdminProductView.vue';
import Orders from './AdminOrders.vue';
import Returns from './AdminReturns.vue';
import Questions from './AdminQuestions.vue';
import Categories from './AdminCategories.vue';
import Overview from './AdminDashboard.vue';
import HeroView from './AdminHeroView.vue';

export default {
  name: 'AdminView',
  components: {
    AddProduct,
    ManageProducts,
    Orders,
    Returns,
    Questions,
    Categories,
    Overview,
    HeroView,
  },
  data() {
    return {
      currentView: 'Overview',
      showLogout: false,
      componentMap: {
        Overview: 'Overview',
        AddProduct: 'AddProduct',
        ManageProducts: 'ManageProducts',
        Orders: 'Orders',
        Returns: 'Returns',
        Questions: 'Questions',
        Categories: 'Categories',
        HeroView: 'HeroView',
      },
      isInitialViewLoaded: false,
    }
  },
    watch: {
    currentView() {
      if(this.isInitialViewLoaded==true){
      api.post('/auth', {
        transition: 'BACK',
        data: {}
      }).catch(err => {
        console.error('Failed to log view switch:', err);
      });}
      this.isInitialViewLoaded = true;
    }
  },
  methods: {
    toggleLogoutDropdown() {
      this.showLogout = !this.showLogout;
    },
    async handleLogout() {
      try {
        await api.post('/auth', { transition: 'LOGOUT' , data: {} });
        await axios.get('http://localhost:5000/api/users/logout'); // Replace with your logout endpoint
        localStorage.removeItem('auth_token'); 
        toast.success('Logged out successfully');
        this.$router.push('/login'); // Navigate to login
      } catch (err) {
        console.error('Logout failed', err);
        toast.error('Logout failed.');
      }
    }
  }
}
</script>

<style scoped>
/* General Layout */
.admin-container {
  display: flex;
  flex-direction: column;
  height: 100vh;
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
  color: #2c3e50;
  background-color: #eef2f6;
}

/* Header */
.admin-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: #1f2937;
  color: white;
  padding: 1rem 2rem;
  position: relative;
}

.logo {
  font-size: 1.5rem;
  font-weight: 600;
}

.profile-menu {
  position: relative;
}

.profile-icon {
  width: 36px;
  height: 36px;
  cursor: pointer;
  border-radius: 50%;
  object-fit: cover;
}

/* Logout Dropdown */
.logout-dropdown {
  position: absolute;
  top: 48px;
  right: 0;
  background: white;
  border: 1px solid #ccc;
  border-radius: 6px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
}

.logout-dropdown button {
  padding: 10px 16px;
  border: none;
  background: white;
  cursor: pointer;
  font-size: 14px;
  width: 100%;
  text-align: left;
}

.logout-dropdown button:hover {
  background-color: #f0f0f0;
}

/* Sidebar */
.admin-body {
  display: flex;
  flex: 1;
  overflow: hidden;
}

.admin-sidebar {
  width: 220px;
  background-color: #2d3748;
  color: white;
  padding: 1rem 0;
  flex-shrink: 0;
}

.admin-sidebar ul {
  list-style: none;
  padding: 0;
  margin: 0;
}

.admin-sidebar li {
  padding: 0.75rem 1.5rem;
  cursor: pointer;
  transition: background 0.3s;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.admin-sidebar li:hover {
  background-color: #1f2937;
}

/* Main Content */
.admin-main {
  flex: 1;
  padding: 1.5rem;
  overflow-y: auto;
  background-color: #f9fafb;
}

/* Responsive */
@media (max-width: 768px) {
  .admin-body {
    flex-direction: column;
  }

  .admin-sidebar {
    width: 100%;
    display: flex;
    overflow-x: auto;
    white-space: nowrap;
  }

  .admin-sidebar ul {
    display: flex;
    flex-direction: row;
  }

  .admin-sidebar li {
    flex: 1;
    justify-content: center;
    text-align: center;
    padding: 0.5rem;
    font-size: 0.9rem;
  }

  .logout-dropdown {
    top: 56px;
    right: 10px;
  }
}
</style>

