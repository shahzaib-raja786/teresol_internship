<template>
  <div class="admin-category">
    <h2>Add New Category</h2>

    <form @submit.prevent="handleAddCategory" class="form">
      <input v-model="name" type="text" placeholder="Category Name" required />
      <input type="file" @change="handleImageChange" accept="image/*" required />
      <button type="submit" :disabled="loading">
        {{ loading ? "Uploading..." : "Add Category" }}
      </button>
    </form>

    <div class="category-grid">
      <div v-for="category in categories" :key="category.id" class="category-card">
        <img :src="category.image" alt="Category Image" />
        <h3>{{ category.name }}</h3>
        <button @click="showDeleteConfirmation(category.id)">Delete</button>
      </div>
    </div>
  </div>

  <ConfirmationModal
    :isVisible="showModal"
    message="Are you sure you want to delete this category? This action cannot be undone."
    @confirm="deleteConfirmed"
    @cancel="deleteCancelled"
  />
</template>

<script>
import { toast } from 'vue3-toastify';
import { ref, onMounted } from 'vue';
import { uploadToCloudinary } from '@/utils/cloudinary';
import api from '../axios/Axios2';
import ConfirmationModal from './ConfirmationModal.vue';

export default {
  name: 'AdminCategories',
  components: {
    ConfirmationModal
  },
  setup() {
    const name = ref('');
    const imageFile = ref(null);
    const categories = ref([]);
    const loading = ref(false);

    // 🔴 Reactive state for the modal
    const showModal = ref(false);
    const categoryIdToDelete = ref(null);

    const fetchCategories = async () => {
      try {
        const res = await api.post('/auth', {
          transition: 'FETCH_CATEGORIES',
          data: {},
        });
        categories.value = res.data.fullContext.categories;
      } catch (err) {
        toast.error('Failed to fetch categories');
      }
    };

    const handleImageChange = (e) => {
      imageFile.value = e.target.files[0];
    };

    const handleAddCategory = async () => {
      if (!name.value || !imageFile.value) {
        toast.warn("Please enter a name and select an image");
        return;
      }

      try {
        loading.value = true;
        const imageUrl = await uploadToCloudinary(imageFile.value);

        await api.post('/auth', {
          transition: "ADD_CATEGORY",
          data: {
            name: name.value,
            image: imageUrl,
          },
        });

        toast.success("Category added successfully");
        name.value = '';
        imageFile.value = null;
        fetchCategories();
      } catch (err) {
        toast.error("Category creation failed");
      } finally {
        loading.value = false;
      }
    };
    
    // 🔴 CORRECTED: This is the new, single method for deletion
    const showDeleteConfirmation = (id) => {
      categoryIdToDelete.value = id;
      showModal.value = true;
    };
    
    const deleteConfirmed = async () => {
      showModal.value = false; // Hide the modal
      if (categoryIdToDelete.value === null) return;

      try {
        await api.post(`/auth`, {
          transition: "DELETE_CATEGORY",
          data: { id: categoryIdToDelete.value },
        });
        toast.success("Category deleted");
        fetchCategories();
      } catch (err) {
        toast.error("Failed to delete category");
      } finally {
        categoryIdToDelete.value = null; // Reset the ID
      }
    };
    
    const deleteCancelled = () => {
      showModal.value = false;
      categoryIdToDelete.value = null;
    };

    const categoryfsm = async () => {
      try {
        await api.post('/auth', {
          transition: 'CATEGORIES',
          data: {},
        });
      } catch (err) {
        console.error("Failed to initialize category FSM", err);
      }
    };

    onMounted(() => {
      categoryfsm();
      fetchCategories();
    });

    return {
      name,
      imageFile,
      loading,
      categories,
      showModal,
      handleAddCategory,
      handleImageChange,
      showDeleteConfirmation, // 🔴 Expose the new method
      deleteConfirmed, // 🔴 Expose the new method
      deleteCancelled, // 🔴 Expose the new method
    };
  },
};
</script>



<style scoped>
.admin-category {
  max-width: 900px;
  margin: auto;
  padding: 30px 20px;
  background: #fff;
  border-radius: 16px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.06);
}

h2 {
  text-align: center;
  margin-bottom: 24px;
  font-size: 1.8rem;
  font-weight: 600;
  color: #333;
}

.form {
  display: flex;
  flex-direction: column;
  gap: 14px;
  margin-bottom: 40px;
}

input[type="text"],
input[type="file"] {
  padding: 12px 14px;
  border: 1px solid #ddd;
  border-radius: 10px;
  font-size: 1rem;
  transition: border-color 0.2s ease;
}

input[type="text"]:focus,
input[type="file"]:focus {
  border-color: #ff6b00;
  outline: none;
}

button {
  padding: 12px;
  font-size: 1rem;
  font-weight: 500;
  background: linear-gradient(90deg, #ff6b00, #ff2a00);
  color: #fff;
  border: none;
  border-radius: 10px;
  cursor: pointer;
  transition: opacity 0.3s ease;
}

button:hover {
  opacity: 0.9;
}

button:disabled {
  background: #ccc;
  cursor: not-allowed;
}

.category-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 24px;
}

.category-card {
  border: none;
  border-radius: 14px;
  padding: 16px;
  background-color: #fff;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
  transition: transform 0.2s ease;
}

.category-card:hover {
  transform: translateY(-2px);
}

.category-card img {
  width: 100%;
  height: 140px;
  object-fit: cover;
  border-radius: 10px;
  margin-bottom: 12px;
}

.category-card h3 {
  margin: 10px 0;
  font-size: 1.15rem;
  font-weight: 600;
  color: #333;
}

.category-card button {
  margin-top: 10px;
  padding: 10px;
  width: 100%;
  border-radius: 8px;
  background-color: #ff2a00;
  color: white;
  font-weight: 500;
  border: none;
  cursor: pointer;
  transition: background 0.2s ease;
}

.category-card button:hover {
  background-color: #e02400;
}

</style>