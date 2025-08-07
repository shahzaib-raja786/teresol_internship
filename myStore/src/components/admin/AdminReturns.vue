<template>
  <div class="returns-container">
    <h2>All Return Requests</h2>

    <table class="returns-table">
      <thead>
        <tr>
          <th>ID</th>
          <th>Order ID</th>
          <th>User ID</th>
          <th>Reason</th>
          <th>Status</th>
          <th>Change Status</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="ret in returns" :key="ret.id">
          <td>{{ ret.id }}</td>
          <td>{{ ret.order_id }}</td>
          <td>{{ ret.user_id }}</td>
          <td>{{ ret.reason }}</td>
          <td>{{ ret.status }}</td>
          <td>
            <select v-model="ret.status" @change="updateStatus(ret)">
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
            </select>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script>
import { toast } from "vue3-toastify";
import api from "../axios/Axios2";
export default {
  name: "AdminReturns",
  data() {
    return {
      returns: [],
    };
  },
  methods: {
    async fetchReturns() {
      try {
        this.loading = true;

        const token = localStorage.getItem("auth_token");
        const res = await api.post("/auth", {
          transition: "FETCH_RETURNS",
          data: {
            token: token,
          },
        });

        this.returns = res.data.fullContext.returns;
      } catch (err) {
        console.error("Failed to fetch returns:", err);
      } finally {
        this.loading = false;
      }
    },

    async updateStatus(returns) {
      const token = localStorage.getItem("auth_token");
      try {
        await api.post(`/auth`, {
          transition: "UPDATE_RETURN_STATUS",
          data: {
            returnId: returns.id,
            newStatus: returns.status,
            token: token,
          },
        });
        toast.success(`Return #${returns.id} status updated.`);
      } catch (err) {
        console.error("Status update failed:", err);
        toast.error("Failed to update status.");
      }
    },

    async returnfsm() {
      const res = await api.post("/auth", {
        transition: "RETURNS",
        data: {},
      });
    },
  },
  mounted() {
    this.returnfsm();
    this.fetchReturns();
  },
};
</script>

<style scoped>
.returns-container {
  padding: 24px;
  font-family: 'Segoe UI', sans-serif;
}

.returns-title {
  font-size: 24px;
  margin-bottom: 20px;
  background: linear-gradient(90deg, #ff6b00, #ff2a00);
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
}

.table-wrapper {
  background: white;
  border-radius: 12px;
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.08);
  overflow-x: auto;
}

.returns-table {
  width: 100%;
  border-collapse: collapse;
  min-width: 800px;
}

.returns-table th,
.returns-table td {
  padding: 14px;
  border-bottom: 1px solid #eee;
  text-align: left;
}

.returns-table th {
  background-color: #f8f8f8;
  font-weight: 600;
  color: #333;
}

.returns-table select {
  padding: 6px 10px;
  border-radius: 6px;
  border: 1px solid #ccc;
  outline: none;
  transition: 0.2s;
}

.returns-table select:focus {
  border-color: #ff6b00;
}

.status {
  padding: 4px 10px;
  border-radius: 16px;
  font-size: 13px;
  font-weight: 500;
  text-transform: capitalize;
  display: inline-block;
}

.status.pending {
  background-color: #fff3cd;
  color: #856404;
}

.status.approved {
  background-color: #d4edda;
  color: #155724;
}

.status.rejected {
  background-color: #f8d7da;
  color: #721c24;
}
</style>