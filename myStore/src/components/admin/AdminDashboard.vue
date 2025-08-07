<template>
  <div class="dashboard-container">
    <div class="header">
      <h1>Dashboard Overview</h1>
      <div class="header-controls">
        <div class="date-filter">
          <i class="fas fa-calendar"></i>
          <span>Last 30 Days</span>
        </div>
        <div class="search-bar">
          <i class="fas fa-search"></i>
          <input type="text" placeholder="Search dashboard...">
        </div>
      </div>
    </div>
    
    <div class="overview-cards">
      <div class="card total-orders">
        <div class="icon-container">
          <i class="fas fa-shopping-cart icon"></i>
        </div>
        <div class="info">
          <h2>152</h2>
          <p>Total Orders</p>
          <div class="trend up">
            <i class="fas fa-arrow-up"></i>
            12.5% from last month
          </div>
        </div>
      </div>
      
      <div class="card total-revenue">
        <div class="icon-container">
          <i class="fas fa-dollar-sign icon"></i>
        </div>
        <div class="info">
          <h2>Rs. 45,000</h2>
          <p>Total Revenue</p>
          <div class="trend up">
            <i class="fas fa-arrow-up"></i>
            8.3% from last month
          </div>
        </div>
      </div>
      
      <div class="card total-users">
        <div class="icon-container">
          <i class="fas fa-users icon"></i>
        </div>
        <div class="info">
          <h2>78</h2>
          <p>Total Users</p>
          <div class="trend up">
            <i class="fas fa-arrow-up"></i>
            5.2% from last month
          </div>
        </div>
      </div>
      
      <div class="card active-products">
        <div class="icon-container">
          <i class="fas fa-box icon"></i>
        </div>
        <div class="info">
          <h2>120</h2>
          <p>Active Products</p>
          <div class="trend down">
            <i class="fas fa-arrow-down"></i>
            3.7% from last month
          </div>
        </div>
      </div>
    </div>
    
    <div class="stats-container">
      <div class="chart-container">
        <div class="section-header">
          <h3>Revenue Analytics</h3>
          <a href="#">View Report <i class="fas fa-arrow-right"></i></a>
        </div>
        <div class="chart-placeholder">
          <img src="https://tse2.mm.bing.net/th?id=OIF.WJfwG4zj%2fUCJX3%2fxIlYJBA&pid=Api&P=0&h=220"></img>
        </div>
      </div>
      
      <div class="recent-activity">
        <div class="section-header">
          <h3>Recent Activity</h3>
          <a href="#">View All <i class="fas fa-arrow-right"></i></a>
        </div>
        <div class="activity-list">
          <div class="activity-item">
            <div class="activity-icon">
              <i class="fas fa-shopping-cart"></i>
            </div>
            <div class="activity-details">
              <h4>New Order Received</h4>
              <p>Order #ORD-1025 for Rs. 2,500</p>
              <div class="activity-time">10 minutes ago</div>
            </div>
          </div>
          
          <div class="activity-item">
            <div class="activity-icon">
              <i class="fas fa-user-plus"></i>
            </div>
            <div class="activity-details">
              <h4>New User Registered</h4>
              <p>John Doe signed up</p>
              <div class="activity-time">45 minutes ago</div>
            </div>
          </div>
          
          <div class="activity-item">
            <div class="activity-icon">
              <i class="fas fa-box-open"></i>
            </div>
            <div class="activity-details">
              <h4>Product Restocked</h4>
              <p>Wireless Headphones (25 units)</p>
              <div class="activity-time">2 hours ago</div>
            </div>
          </div>
          
          <div class="activity-item">
            <div class="activity-icon">
              <i class="fas fa-truck"></i>
            </div>
            <div class="activity-details">
              <h4>Order Shipped</h4>
              <p>Order #ORD-1024 to Mumbai</p>
              <div class="activity-time">4 hours ago</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>

</template>
<script>
export default {
  name: "AdminDashboard",
};
</script>

<style scoped>
* {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
      font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
    }
    
    body {
      background: linear-gradient(135deg, #f9fafb, #f0f2f5);
      min-height: 100vh;
      padding: 20px;
      color: #333;
    }
    
    .dashboard-container {
      max-width: 1400px;
      margin: 0 auto;
      padding: 30px 20px;
    }
    
    .header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 40px;
      flex-wrap: wrap;
      gap: 20px;
    }
    
    .header h1 {
      font-size: 32px;
      font-weight: 700;
      background: linear-gradient(90deg, #ff6b00, #ff2a00);
      -webkit-background-clip: text;
      background-clip: text;
      color: transparent;
      position: relative;
      padding-bottom: 10px;
    }
    
    .header h1::after {
      content: '';
      position: absolute;
      bottom: 0;
      left: 0;
      width: 70px;
      height: 4px;
      background: linear-gradient(90deg, #ff6b00, #ff2a00);
      border-radius: 2px;
    }
    
    .header-controls {
      display: flex;
      gap: 15px;
    }
    
    .date-filter {
      display: flex;
      align-items: center;
      background: white;
      padding: 10px 15px;
      border-radius: 12px;
      box-shadow: 0 4px 12px rgba(0,0,0,0.05);
      font-weight: 500;
    }
    
    .date-filter i {
      margin-right: 8px;
      color: #ff6b00;
    }
    
    .search-bar {
      position: relative;
    }
    
    .search-bar input {
      padding: 10px 15px 10px 40px;
      border: none;
      background: white;
      border-radius: 12px;
      box-shadow: 0 4px 12px rgba(0,0,0,0.05);
      width: 220px;
      font-size: 14px;
    }
    
    .search-bar i {
      position: absolute;
      left: 15px;
      top: 50%;
      transform: translateY(-50%);
      color: #888;
    }
    
    .overview-cards {
      display: flex;
      flex-wrap: wrap;
      gap: 24px;
      justify-content: space-between;
    }
    
    .card {
      flex: 1 1 calc(25% - 24px);
      min-width: 240px;
      background: #fff;
      padding: 28px 24px;
      border-radius: 20px;
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.05);
      display: flex;
      align-items: center;
      transition: all 0.3s ease;
      cursor: pointer;
      position: relative;
      overflow: hidden;
    }
    
    .card::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 4px;
      background: linear-gradient(90deg, #ff6b00, #ff2a00);
      transform: translateY(-4px);
      transition: transform 0.3s ease;
    }
    
    .card:hover {
      transform: translateY(-8px);
      box-shadow: 0 15px 35px rgba(255, 107, 0, 0.2);
    }
    
    .card:hover::before {
      transform: translateY(0);
    }
    
    .icon-container {
      width: 70px;
      height: 70px;
      border-radius: 16px;
      display: flex;
      align-items: center;
      justify-content: center;
      margin-right: 20px;
      background: rgba(255, 107, 0, 0.1);
    }
    
    .icon {
      font-size: 32px;
      background: linear-gradient(90deg, #ff6b00, #ff2a00);
      -webkit-background-clip: text;
      background-clip: text;
      color: transparent;
    }
    
    .info h2 {
      margin: 0;
      font-size: 28px;
      font-weight: 700;
      color: #333;
    }
    
    .info p {
      margin-top: 6px;
      font-size: 15px;
      color: #666;
      font-weight: 500;
    }
    
    .trend {
      display: flex;
      align-items: center;
      margin-top: 4px;
      font-size: 14px;
      font-weight: 600;
    }
    
    .trend.up {
      color: #10b981;
    }
    
    .trend.down {
      color: #ef4444;
    }
    
    .trend i {
      margin-right: 4px;
      font-size: 12px;
    }
    
    .stats-container {
      display: flex;
      gap: 24px;
      margin-top: 40px;
      flex-wrap: wrap;
    }
    
    .chart-container {
      flex: 2;
      min-width: 300px;
      background: #fff;
      border-radius: 20px;
      padding: 28px;
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.05);
    }
    
    .recent-activity {
      flex: 1;
      min-width: 300px;
      background: #fff;
      border-radius: 20px;
      padding: 28px;
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.05);
    }
    
    .section-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 24px;
    }
    
    .section-header h3 {
      font-size: 20px;
      font-weight: 600;
      color: #333;
    }
    
    .section-header a {
      color: #ff6b00;
      text-decoration: none;
      font-weight: 500;
      font-size: 14px;
    }
    
    .chart-placeholder {
      background: linear-gradient(90deg, #f8fafc, #f1f5f9);
      height: 300px;
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #94a3b8;
      font-weight: 500;
    }
    
    .activity-list {
      display: flex;
      flex-direction: column;
      gap: 20px;
    }
    
    .activity-item {
      display: flex;
      align-items: center;
      padding-bottom: 20px;
      border-bottom: 1px solid #f1f5f9;
    }
    
    .activity-item:last-child {
      border-bottom: none;
      padding-bottom: 0;
    }
    
    .activity-icon {
      width: 50px;
      height: 50px;
      border-radius: 12px;
      background: rgba(255, 107, 0, 0.1);
      display: flex;
      align-items: center;
      justify-content: center;
      margin-right: 16px;
    }
    
    .activity-icon i {
      font-size: 20px;
      color: #ff6b00;
    }
    
    .activity-details h4 {
      font-size: 16px;
      font-weight: 600;
      margin-bottom: 4px;
      color: #333;
    }
    
    .activity-details p {
      font-size: 14px;
      color: #64748b;
      margin-bottom: 4px;
    }
    
    .activity-time {
      font-size: 13px;
      color: #94a3b8;
      font-weight: 500;
    }
    
    /* Responsive */
    @media (max-width: 1200px) {
      .overview-cards {
        gap: 20px;
      }
      
      .card {
        flex: 1 1 calc(50% - 20px);
      }
    }
    
    @media (max-width: 768px) {
      .header {
        flex-direction: column;
        align-items: flex-start;
      }
      
      .header-controls {
        width: 100%;
        flex-wrap: wrap;
      }
      
      .search-bar {
        flex: 1;
      }
      
      .search-bar input {
        width: 100%;
      }
      
      .card {
        flex: 1 1 100%;
      }
      
      .stats-container {
        flex-direction: column;
      }
    }
</style>
