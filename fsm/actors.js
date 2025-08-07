// actors.js
import axios from "axios";
import api from "./axios.js";
export const loginActor = async (context) => {
  console.log("loginActor called");
  const { email, password } = context.userData;

  const res = await axios.post("http://localhost:5000/api/users/login", {
    email,
    password,
  });
  if (res.status !== 200) {
    throw new Error(res.data.message || "Login failed");
  }
  return res.data;
};

export const signupActor = async (context) => {
  const { email, password, name } = context.userData;
  const res = await api.post("/users/register", {
    email,
    password,
    name,
  });

  if (res.status !== 200 && res.status !== 201) {
    throw new Error(res.data.message || "Signup failed");
  }
  return res.data;
};

export const addProductActor = async (context) => {

  const productData = context.productData; // ✅ Corrected

  const res = await axios.post("http://localhost:5000/api/products/add", productData);

  if (res.status !== 201) {
    throw new Error(res.data.message || "Product addition failed");
  }

  return res.data;
};

export const deleteProductActor = async (_, event) => {
  const productId = event.id;
  const res = await axios.delete(`http://localhost:5000/api/products/${productId}`);
  if (res.status !== 200) {
    throw new Error("Failed to delete product");
  }
  return { id: productId };
};

export const updateProductActor = async (context) => {
  const { id, productData } = context;
  const res = await axios.put(`http://localhost:5000/api/products/${id}`, productData);
  if (res.status !== 200) {
    throw new Error("Product update failed");
  }
  return res.data;
};


export const fetchCategoriesActor = async () => {
  const res = await axios.get("http://localhost:5000/api/categories");
  if (res.status !== 200) {
    throw new Error("Failed to fetch categories");
  }
  return res.data;
};


export const fetchProductsByCategoryActor = async (context) => {
  const { selectedCategory } = context;
  const res = await axios.get(`http://localhost:5000/api/products/category/${selectedCategory}`);
  if (res.status !== 200) {
    throw new Error("Failed to fetch products by category");
  }
  return res.data;
};


export const fetchProductsActor = async () => {
  const res = await axios.get("http://localhost:5000/api/products");
  if (res.status !== 200) {
    throw new Error("Failed to fetch products");
  }
  return res.data;
};

//fetchorders
export const fetchOrdersActor=async(context)=>{
  const token=context.token;
  console.log("fetchOrdersActor called with token:", token);
  const res = await api.get("/orders",   
    { headers: {
      Authorization: `Bearer ${token}`,
    }},
  );
  if (res.status !== 200) {
    throw new Error("Failed to fetch orders");
  }
  return res.data;
}



export const updateOrderStatusActor = async (context) => {
  console.log("updateOrderStatusActor called token:",context.token, "id:", context.id, "status:", context.status);

  const token = context.token; 
  const { id, status } = context;

  try {
    const res = await api.put(`/orders/${id}/status`, {
      status, 
    },
    { headers: {
      Authorization: `Bearer ${token}`,
    }},
    );

    if (res.status !== 200) {
   
      throw new Error("Failed to update order status: " + res.statusText);
    }

    return res.data;
  } catch (error) {
    console.error("Actor error:", error);
    throw error;
  }
};

export const fetchReturnsActor = async (context) => {
  const token = context.token;
  const res = await api.get("/returns", {
    headers: {
      Authorization: `Bearer ${token}`,
    }},
  );
  if (res.status !== 200) {
    throw new Error("Failed to fetch returns");
  }
  return res.data;
}


export const updateReturnStatusActor = async (context) => {
  console.log("updateReturnStatusActor called");
  const token=context.token;
  console.log("token:", token);
  const { id, status } = context;

  try {
    const res = await api.put(`/returns/${id}`, {
      status
    },
        { headers: {
      Authorization: `Bearer ${token}`,
    }},
  );
    if (res.status !== 200 || res.statusText !== "OK") {
      throw new Error("Failed to update return status");
    }

    return res.data;
  } catch (error) {
    console.error("Actor error:", error);
    throw error;
  }
};

export const fetchQuestionsActor = async (context) => {
  const token = context.token;
  const res = await api.get("/products/questions/users", {
    headers: {
      Authorization: `Bearer ${token}`,
    }},
  );
  if (res.status !== 200) {
    throw new Error("Failed to fetch questions");
  }
  return res.data;
}
  
export const submitQuestionReply=async (context)=>{
  const token=context.token;
  const {id, admin_reply}=context;
  const res= await api.put(`/products/questions/${id}`, {admin_reply}, {
    headers: {
      Authorization: `Bearer ${token}`,
    }},
  );
  if (res.status !== 200) {
    throw new Error("Failed to submit question reply");
  }
  return res.data;
}

export const addCategoryActor = async (context) => {
const token = context.token;
const { name, image, } = context.categoryData; // ✅ Corrected

const res = await api.post("/categories", { name, image}, {
  headers: {
    Authorization: `Bearer ${token}`,
  },
});
if (res.status !== 201) {
  throw new Error("Failed to add category");
}
return res.data;
}

export const deleteCategoryActor = async (context) => {
  const token = context.token;
  const { id } = context;

  const res = await api.delete(`/categories/${id}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  if (res.status !== 200) {
    throw new Error("Failed to delete category");
  }
  return { id };
};

//actors for heroes and slider
export const fetchHeroesActor = async () => {
  const res = await api.get("/heroes");
  if (res.status !== 200) {
    throw new Error("Failed to fetch hero images");
  }
  return res.data;
};

export const addHeroActor = async (context) => {
  const { image_url,title,link } = context.heroData; // ✅ Corrected
  const res = await api.post("/heroes", { image_url,title,link },{
    headers: {
      Authorization: `Bearer ${context.token}`,
    },
  });
  if (res.status !== 201) {
    throw new Error("Failed to add hero image");
  }
  return res.data;
};

export const deleteHeroActor = async (context) => {
  const { id } = context;
  const res = await api.delete(`/heroes/${id}`, {
    headers: {
      Authorization: `Bearer ${context.token}`,
    },
  });
  if (res.status !== 200) {
    throw new Error("Failed to delete hero image");
  }
  return { id };
};


export const fetchDashboardDataActor = async () => {
  try {
    // Sabhi API calls ko Promise.all mein daal den
    const [
      heroesRes,
      flashProductsRes,
      categoriesRes,
      allProductsRes
    ] = await Promise.all([
      api.get("/heroes"),
      api.get("/products/flashProduct"),
      api.get("/categories"),
      api.get("/products")
    ]);
    
    // Ek single object return karen jismein saara data shamil ho
    return {
      heroes: heroesRes.data,
      flashProducts: flashProductsRes.data,
      categories: categoriesRes.data,
      allProducts: allProductsRes.data,
    };
  } catch (error) {
    console.error("Dashboard data fetch failed:", error);
    // Behtar error handling ke liye, server se mili message ya generic message return karen
    throw error.response?.data?.message || "Failed to fetch dashboard data.";
  }
};

export const fetchCartItemsActor = async (context) => {
  console.log("fetchCartItemsActor called with token:", context.token);
  const res = await api.get("/carts/getproduct", {
    headers: {
      Authorization: `Bearer ${context.token}`,
    },
  });

  if (res.status !== 200) {
    throw new Error("Failed to fetch cart items");
  }
  console.log("Cart items fetched:", res.data);
  return res.data; // this should be cart items
};


export const deleteCartItemActor = async (context) => {
  console.log("deleteCartItemActor called with context:", context.id);
  const { id } = context.id; // product/cart item id
  const res = await fetch(`http://localhost:5000/api/carts/${id}`, {
    method: "DELETE",
  });

  if (!res.ok) {
    throw new Error("Failed to delete cart item");
  }

  return { id };
};


export const fetchUserAddressActor = async (context) => {
  console.log("fetchUserAddressActor called with token:", context.token);
  const res = await api.get("users/address", {
    headers: {
      Authorization: `Bearer ${context.token}`,
    },
  });

  if (res.status !== 200) {
    throw new Error("Failed to fetch user address");
  }
  console.log("User address fetched:", res.data);
  return res.data; // assuming data is address object
};


export const placeOrderActor = async (_, event) => {
  const { user_id, total } = event.orderData; 
  console.log("placeOrderActor called with user_id:", user_id, "and total:", total);

  const orderRes = await api.post("/orders", {
    user_id: user_id,
    total_amount: total,
    status: "pending",
    payment_method: "cash",
  });

  if (orderRes.status !== 201 && orderRes.status !== 200) {
    throw new Error("Failed to place order");
  }

  return orderRes.data; // this will be available in FSM's onDone
};