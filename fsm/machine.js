import { createMachine, assign } from "xstate";
import {
  loginActor,
  signupActor,
  addProductActor,
  updateProductActor,
  deleteProductActor,
  fetchProductsByCategoryActor,
  fetchCategoriesActor,
  fetchProductsActor,
  fetchOrdersActor,
  updateOrderStatusActor,
  fetchReturnsActor,
  updateReturnStatusActor,
  fetchQuestionsActor,
  submitQuestionReply,
  addCategoryActor,
  deleteCategoryActor,
  fetchHeroesActor,
  addHeroActor,
  deleteHeroActor,
  fetchUserAddressActor,
  fetchCartItemsActor,
  deleteCartItemActor,
  placeOrderActor,
} from "./actors.js";

const authMachine = createMachine({
  id: "auth",
  initial: "idle",
  context: {
    userData: [],
    email: "",
    password: "",
    name: "",
    user: null,
    error: null,
    response: null,
    productData: null,
    products: [],
    id: null,
    status: null,
    token: null,
    orders: [],
    returns: [],
    questions: [],
    admin_reply: null,
    categories: [],
    categoryData: null,
    heroes: [],
    heroData: null,
    cartItems: [],
    address: null,
    orderDetails: null,
    orderData:[]
  },
  on: {
    LOGOUT: {
      target: "idle",
      actions: assign({
        email: () => "",
        password: () => "",
        name: () => "",
        user: () => null,
        token: () => null,
        response: () => null,
        categories: () => [],
        cartItems: () => [],
        address: () => null,
        // reset any other context keys as needed
      }),
    },
  },
  states: {
    idle: {
      id: "idle",
      on: {
        LOGIN: {
          target: "loggingIn",
          actions: assign((_, event) => ({
            userData: event,
          })),
        },
        SIGNUP: {
          target: "signingUp",
          actions: assign((_, event) => ({
            userData: event,
          })),
        },
        HOME: "user"
      },
    },

    loggingIn: {
      invoke: {
        id: "loginService",
        src: (context) => loginActor(context),
        onDone: [
          {
            cond: (context, event) => event.data?.user?.role == "admin",
            actions: assign({
              token: (_, event) => event.data.token,
              user: (_, event) => event.data.user,
              response: (_, event) => event.data, // ✅ full actor response
            }),

            target: "admin",
          },
          {
            cond: (context, event) => event.data?.user?.role === "user",
            actions: assign({
              token: (_, event) => event.data.token,
              user: (_, event) => event.data.user,
              response: (_, event) => event.data,
            }),
            target: "user",
          },
          {
            target: "failure",
            actions: assign({
              error: () => "Unknown role",
            }),
          },
        ],

        onError: {
          target: "failure",
          actions: assign({ error: (context, event) => event.data }),
        },
      },
    },

    signingUp: {
      invoke: {
        id: "signupService",
        src: (context) => signupActor(context),
        onDone: {
          target: "idle",
          actions: assign({ user: (context, event) => event.data }),
        },
        onError: {
          target: "failure",
          actions: assign({ error: (context, event) => event.data }),
        },
      },
    },

    admin: {
      initial: "overview",
      states: {
        overview: {
          on: {
            LOGOUT: {
              target: "#idle",
            },
            ADD_PRODUCT_NAV: {
              target: "addProduct",
              actions: assign((_, event) => ({
                productData: event.productData, // ✅ Store productData in context
              })),
            },
            MANAGE_PRODUCTS: { target: "manageProducts" },
            ORDERS: "orders",
            RETURNS: "returns",
            QNA: "qna",
            CATEGORIES: "categories",
            HERO: "hero",
          },
        },

        // --- MODIFIED ADD_PRODUCT STATE ---
        addProduct: {
          initial: "fetchingCategories", // Start by fetching categories
          states: {
            fetchingCategories: {
              invoke: {
                id: "fetchCategoriesForProductAdd",
                src: fetchCategoriesActor, // Re-use the existing fetchCategoriesActor
                onDone: {
                  target: "adding", // Transition to the actual adding state
                  actions: assign({
                    categories: (_, event) => event.data, // Store fetched categories
                  }),
                },
                onError: {
                  target: "#auth.failure", // If categories can't be fetched, it's a critical failure for adding a product
                  actions: assign({
                    error: (_, event) => event.data,
                  }),
                },
              },
            },
            adding: {
              // This is where the product data is actually submitted
              on: {
                SUBMIT_PRODUCT: {
                  // New event to trigger product submission
                  target: "submittingProduct",
                  actions: assign((_, event) => ({
                    productData: event.productData, // Store productData from the form
                  })),
                },
              },
            },
            submittingProduct: {
              // New state for invoking the addProductActor
              invoke: {
                id: "addProductService",
                src: (context) => addProductActor(context),
                onDone: {
                  target: "#auth.admin.overview", // Go back to overview after successful add
                  actions: assign({
                    response: (_, event) => {
                      console.log("✅ Product added:", event.data);
                      return event.data;
                    },
                    productData: null, // Clear product data after successful submission
                  }),
                },
                onError: {
                  target: "adding", // Go back to the adding form on error
                  actions: assign({
                    error: (_, event) => event.data,
                  }),
                },
              },
            },
          },
          // Global transitions for addProduct nested state
          on: {
            BACK: "overview", // Allows going back from any substate within addProduct
          },
        },
        manageProducts: {
          initial: "fetchingProducts",
          states: {
            fetchingProducts: {
              invoke: {
                id: "fetchProducts",
                src: fetchProductsActor,
                onDone: {
                  target: "fetchingCategories",
                  actions: assign({
                    products: (_, event) => {
                      return event.data;
                    },
                    response: (context, event) => ({
                      ...context.response,
                      products: event.data,
                    }),
                  }),
                },
                onError: {
                  target: "#auth.failure",
                  actions: assign({ error: (_, event) => event.data }),
                },
              },
            },

            fetchingCategories: {
              invoke: {
                id: "fetchCategories",
                src: fetchCategoriesActor,
                onDone: {
                  target: "idle",
                  actions: assign({
                    categories: (_, event) => {
                      return event.data;
                    },
                    response: (context, event) => ({
                      ...context.response,
                      categories: event.data,
                    }),
                  }),
                },
                onError: {
                  target: "#auth.failure",
                  actions: assign({ error: (_, event) => event.data }),
                },
              },
            },
            //
            idle: {
              on: {
                FILTER_BY_CATEGORY: {
                  target: "fetchingProductsByCategory",
                  actions: assign((_, event) => ({
                    selectedCategory: event.categoryId,
                  })),
                },
                DELETE_PRODUCT: {
                  target: "deletingProduct",
                  actions: assign((_, event) => ({
                    id: event.id,
                  })),
                },
                EDIT_PRODUCT: {
                  target: "updatingProduct",
                  actions: assign((_, event) => {
                    return {
                      id: event.id,
                      productData: event.updatedProduct,
                    };
                  }),
                },
                FETCH_PRODUCTS: {
                  target: "fetchingProducts",
                },
                BACK: "#auth.admin.overview", // global navigation
              },
            },

            fetchingProductsByCategory: {
              invoke: {
                src: (context) => fetchProductsByCategoryActor(context),
                onDone: {
                  target: "idle",
                  actions: assign({
                    products: (_, event) => event.data,
                  }),
                },
                onError: {
                  target: "idle",
                  actions: assign({ error: (_, event) => event.data }),
                },
              },
            },

            deletingProduct: {
              invoke: {
                src: (context) =>
                  deleteProductActor(context, { id: context.id }),
                onDone: {
                  target: "fetchingProducts", // Re-fetch after deletion
                },
                onError: {
                  target: "idle",
                  actions: assign({ error: (_, event) => event.data }),
                },
              },
            },

            updatingProduct: {
              invoke: {
                src: (context) => {
                  return updateProductActor(context);
                },
                onDone: {
                  target: "fetchingProducts", // Re-fetch after update
                },
                onError: {
                  target: "idle",
                  actions: assign({ error: (_, event) => event.data }),
                },
              },
            },
          },
        },

        orders: {
          initial: "fetchingOrders", // default substate

          states: {
            fetchingOrders: {
              invoke: {
                id: "fetchOrdersService",
                src: (context) => fetchOrdersActor(context),
                onDone: {
                  target: "idle",
                  actions: assign({
                    orders: (_, event) => event.data, // store orders in context
                    response: (context, event) => ({
                      ...context.response,
                      orders: event.data,
                    }),
                  }),
                },
                onError: {
                  target: "#auth.failure",
                  actions: assign({ error: (_, event) => event.data }),
                },
              },
            },

            updatingOrderStatus: {
              invoke: {
                id: "updateOrderStatusService",
                src: (context) => updateOrderStatusActor(context),
                onDone: {
                  target: "fetchingOrders", // re-fetch after update
                  actions: assign({
                    response: (_, event) => event.data,
                  }),
                },
                onError: {
                  target: "idle",
                  actions: assign({ error: (_, event) => event.data }),
                },
              },
            },

            idle: {
              on: {
                FETCH_ORDERS: "fetchingOrders",
                UPDATE_ORDER_STATUS: {
                  target: "updatingOrderStatus",
                  actions: assign((_, event) => ({
                    id: event.orderId,
                    status: event.newStatus,
                  })),
                },
                BACK: "#auth.admin.overview",
              },
            },
          },
        },
        // Returns
        returns: {
          initial: "fetchingReturns", // default substate

          states: {
            fetchingReturns: {
              invoke: {
                id: "fetchReturnsService",
                src: (context) => fetchReturnsActor(context),
                onDone: {
                  target: "idle",
                  actions: assign({
                    returns: (_, event) => {
                      return event.data;
                    }, // store returns in context
                    response: (context, event) => ({
                      ...context.response,
                      returns: event.data,
                    }),
                  }),
                },
                onError: {
                  target: "#auth.failure",
                  actions: assign({ error: (_, event) => event.data }),
                },
              },
            },

            updatingReturnStatus: {
              invoke: {
                id: "updateReturnStatusService",
                src: (context) => updateReturnStatusActor(context),
                onDone: {
                  target: "fetchingReturns", // re-fetch after update
                  actions: assign({
                    response: (_, event) => event.data,
                  }),
                },
                onError: {
                  target: "idle",
                  actions: assign({ error: (_, event) => event.data }),
                },
              },
            },

            idle: {
              on: {
                FETCH_RETURNS: "fetchingReturns",
                UPDATE_RETURN_STATUS: {
                  target: "updatingReturnStatus",
                  actions: assign((_, event) => ({
                    id: event.returnId,
                    status: event.newStatus,
                  })),
                },
                BACK: "#auth.admin.overview",
              },
            },
          },
        },
        //qna
        qna: {
          initial: "fetchingQuestions",
          states: {
            fetchingQuestions: {
              invoke: {
                id: "fetchQuestionsService",
                src: (context) => fetchQuestionsActor(context),
                onDone: {
                  target: "idle",
                  actions: assign({
                    questions: (_, event) => event.data,
                    response: (context, event) => ({
                      ...context.response,
                      questions: event.data,
                    }),
                  }),
                },
                onError: {
                  target: "#auth.failure",
                  actions: assign({ error: (_, event) => event.data }),
                },
              },
            },

            submittingReply: {
              invoke: {
                id: "submitQuestionReplyService",
                src: (context) => submitQuestionReply(context),
                onDone: {
                  target: "fetchingQuestions", // Re-fetch after reply
                  actions: assign({
                    response: (_, event) => event.data,
                  }),
                },
                onError: {
                  target: "idle",
                  actions: assign({ error: (_, event) => event.data }),
                },
              },
            },

            idle: {
              on: {
                FETCH_QUESTIONS: "fetchingQuestions",
                SUBMIT_REPLY: {
                  target: "submittingReply",
                  actions: assign((_, event) => ({
                    id: event.id,
                    admin_reply: event.admin_reply,
                  })),
                },
                BACK: "#auth.admin.overview",
              },
            },
          },
        },
        //categories
        categories: {
          initial: "fetchingCategories", // Start by fetching categories

          states: {
            fetchingCategories: {
              invoke: {
                id: "fetchCategoriesService",
                src: (context) => fetchCategoriesActor(context), // Actors receive context
                onDone: {
                  target: "idle",
                  actions: assign({
                    categories: (_, event) => event.data, // Store fetched categories
                    response: (context, event) => ({
                      ...context.response,
                      categories: event.data,
                    }),
                  }),
                },
                onError: {
                  target: "#auth.failure", // Global failure for unauthenticated API calls
                  actions: assign({ error: (_, event) => event.data }),
                },
              },
            },

            addingCategory: {
              invoke: {
                id: "addCategoryService",
                src: (context) => addCategoryActor(context), // Actor uses context
                onDone: {
                  target: "fetchingCategories", // Re-fetch after successful add
                  actions: assign({
                    response: (_, event) => event.data,
                  }),
                },
                onError: {
                  target: "idle", // Stay in idle but set error
                  actions: assign({ error: (_, event) => event.data }),
                },
              },
            },

            deletingCategory: {
              invoke: {
                id: "deleteCategoryService",
                src: (context) => deleteCategoryActor(context), // Actor uses context
                onDone: {
                  target: "fetchingCategories", // Re-fetch after successful delete
                  actions: assign({
                    response: (_, event) => event.data,
                  }),
                },
                onError: {
                  target: "idle", // Stay in idle but set error
                  actions: assign({ error: (_, event) => event.data }),
                },
              },
            },

            idle: {
              on: {
                FETCH_CATEGORIES: "fetchingCategories", // Manual re-fetch
                ADD_CATEGORY: {
                  target: "addingCategory",
                  actions: assign((_, event) => ({
                    categoryData: {
                      // Store the new category data
                      name: event.name,
                      image: event.image,
                    },
                  })),
                },
                DELETE_CATEGORY: {
                  target: "deletingCategory",
                  actions: assign((_, event) => ({
                    id: event.id, // Pass the ID of the category to delete
                  })),
                },
                BACK: "#auth.admin.overview", // Navigate back to admin overview
              },
            },
          },
        },
        // Hero section
        hero: {
          initial: "fetchingHeroes", // Start by fetching heroes

          states: {
            fetchingHeroes: {
              invoke: {
                id: "fetchHeroesService",
                src: (context) => fetchHeroesActor(context), // Actors receive context
                onDone: {
                  target: "idle",
                  actions: assign({
                    heroes: (_, event) => event.data, // Store fetched heroes
                    response: (context, event) => ({
                      ...context.response,
                      heroes: event.data,
                    }),
                  }),
                },
                onError: {
                  target: "#auth.failure", // Global failure for unauthenticated API calls
                  actions: assign({ error: (_, event) => event.data }),
                },
              },
            },

            addingHero: {
              invoke: {
                id: "addHeroService",
                src: (context) => addHeroActor(context), // Actor uses context
                onDone: {
                  target: "fetchingHeroes", // Re-fetch after successful add
                  actions: assign({
                    response: (_, event) => event.data,
                  }),
                },
                onError: {
                  target: "idle", // Stay in idle but set error
                  actions: assign({ error: (_, event) => event.data }),
                },
              },
            },

            deletingHero: {
              invoke: {
                id: "deleteHeroService",
                src: (context) => deleteHeroActor(context), // Actor uses context
                onDone: {
                  target: "fetchingHeroes", // Re-fetch after successful delete
                  actions: assign({
                    response: (_, event) => event.data,
                  }),
                },
                onError: {
                  target: "idle", // Stay in idle but set error
                  actions: assign({ error: (_, event) => event.data }),
                },
              },
            },

            idle: {
              on: {
                FETCH_HEROES: "fetchingHeroes", // Manual re-fetch
                ADD_HERO: {
                  target: "addingHero",
                  actions: assign((_, event) => ({
                    heroData: {
                      // Store the new hero data
                      image_url: event.image_url,
                      title: event.title,
                      link: event.link,
                    },
                  })),
                },
                DELETE_HERO: {
                  target: "deletingHero",
                  actions: assign((_, event) => ({
                    id: event.id, // Pass the ID of the hero to delete
                  })),
                },
                BACK: "#auth.admin.overview", // Navigate back to admin overview
              },
            },
          },
        },
      },
    },

    user: {
      initial: "home",
      states: {
        home: {
          on: {
            SEARCH: "search",
            CART: "cart",
            PROFILE: "profile",
            PRODUCT_DESCRIPTION: "productDescription",
            CATEGORY_PRODUCTS: "categoryProducts",
            LOGIN: "#auth.idle",
            LOGOUT: "#auth.idle",
            SIGNUP: "#auth.idle",
          },
        },
        search: {
          // implement data fetching / logic as needed
          on: {
            SEARCH_PRODUCTS: "search",
            PROFILE: "profile",
            PRODUCT_DESCRIPTION: "productDescription",
            BACK: "home",
          },
        },
        profile: {
          // implement profile fetching / update
          on: {
            BACK: "home",
          },
        },
        productDescription: {
          // show single product
          on: {
            ADD_TO_CART: "cart",
            PROFILE: "profile",
            BUY_NOW: "checkout",
            LOGIN: "#auth.idle",
            LOGOUT: "#auth.idle",
            ASK_QUESTION: "askQuestion",
            BACK: "home",
          },
        },
        categoryProducts: {
          // show products of a category
          on: {
            SEARCH_BY_CATEGORY: "categoryProducts",
            LOGIN: "login",
            LOGOUT: "idle",
            PROFILE: "profile",
            PRODUCT_DESCRIPTION: "productDescription",
            BACK: "home",
          },
        },
        askQuestion: {
          BACK: "home",
        },
        cart: {
          entry: assign((context, event) => {
            if (!context.token) {
              return { ...context, redirectTo: "idle" };
            }
            return context;
          }),
          always: [
            {
              target: "#idle",
              cond: (context) => !context.token,
            },
          ],
          on: {
            FETCH_ADDRESS: {
              target: "fetchingAddress",
            },
            FETCH_ITEMS: {
              target: "fetchingCartItems",
            },
            DELETE_ITEM: {
              target: "deletingCartItem",
              actions: assign((_, event) => ({
                id: event.productId, // Pass the product ID to delete
              })),
            },
            CHECKOUT: "checkout",
            BACK: "home",
          },
        },
        fetchingAddress: {
          invoke: {
            src: (context) => fetchUserAddressActor(context),
            onDone: {
              target: "cart",
              actions: assign({
                address: (_, event) => { 
                  console.log("Address fetched:", event.data);
                  return event.data }
              }),
            },
            onError: {
              target: "cart",
              actions: (context, event) => {
                console.error("Failed to fetch address:", event.data);
              },
            },
          },
        },

        fetchingCartItems: {
          invoke: {
            src: (context) => fetchCartItemsActor(context),
            onDone: {
              target: "cart",
              actions: assign({
                cartItems: (_, event) =>{console.log("Cart items fetched:", event.data); return event.data},
              }),
            },
            onError: {
              target: "cart",
              actions: (context, event) => {
                console.error("Failed to fetch cart items:", event.data);
              },
            },
          },
        },

        deletingCartItem: {
          invoke: {
            src: (context) => deleteCartItemActor(context),
            onDone: {
              target: "cart",
              actions: assign({
                cartItems: (context, event) =>
                  context.cartItems.filter((item) => item.id !== event.data.id),
              }),
            },
            onError: {
              target: "cart",
              actions: (context, event) => {
                console.error("Failed to delete item:", event.data);
              },
            },
          },
        },
        checkout: {
          // yaha aik transition banao place rder ky liay waha actor call ho
          on: {
            BACK: "cart",
            PLACE_ORDER: {
              target: "placeOrder",
              actions: assign((_, event) => ({
                orderData:event // Pass total amount from event
              })),
            },
          },
        },
        placeOrder: {
          invoke: {
            src: (context) => placeOrderActor(context),
            onDone: {
              target: "cart",
              actions: assign({
                orderDetails: (_, event) => event.data,
              }),
            },
            onError: {
              target: "cart",
              actions: (context, event) => {
                console.error("Failed to place order:", event.data);
              },
            },
          },
        },

        profile: {
          // implement profile fetching / update
          on: {
            BACK: "home",
          },
        },

        categoryProducts: {
          // show products of a category
          on: {
            BACK: "home",
          },
        },
      },
    },

    failure: {
      id: "failure",
      type: "final",
    },
  },
});

export default authMachine;
