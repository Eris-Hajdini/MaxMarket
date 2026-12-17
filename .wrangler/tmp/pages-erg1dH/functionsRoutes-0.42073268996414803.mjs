import { onRequestOptions as __api_ai_description_js_onRequestOptions } from "C:\\Users\\erish\\Desktop\\Max\\functions\\api\\ai-description.js"
import { onRequestPost as __api_ai_description_js_onRequestPost } from "C:\\Users\\erish\\Desktop\\Max\\functions\\api\\ai-description.js"
import { onRequestDelete as __api_categories_js_onRequestDelete } from "C:\\Users\\erish\\Desktop\\Max\\functions\\api\\categories.js"
import { onRequestGet as __api_categories_js_onRequestGet } from "C:\\Users\\erish\\Desktop\\Max\\functions\\api\\categories.js"
import { onRequestOptions as __api_categories_js_onRequestOptions } from "C:\\Users\\erish\\Desktop\\Max\\functions\\api\\categories.js"
import { onRequestPost as __api_categories_js_onRequestPost } from "C:\\Users\\erish\\Desktop\\Max\\functions\\api\\categories.js"
import { onRequestDelete as __api_orders_js_onRequestDelete } from "C:\\Users\\erish\\Desktop\\Max\\functions\\api\\orders.js"
import { onRequestGet as __api_orders_js_onRequestGet } from "C:\\Users\\erish\\Desktop\\Max\\functions\\api\\orders.js"
import { onRequestOptions as __api_orders_js_onRequestOptions } from "C:\\Users\\erish\\Desktop\\Max\\functions\\api\\orders.js"
import { onRequestPost as __api_orders_js_onRequestPost } from "C:\\Users\\erish\\Desktop\\Max\\functions\\api\\orders.js"
import { onRequestPut as __api_orders_js_onRequestPut } from "C:\\Users\\erish\\Desktop\\Max\\functions\\api\\orders.js"
import { onRequestDelete as __api_products_js_onRequestDelete } from "C:\\Users\\erish\\Desktop\\Max\\functions\\api\\products.js"
import { onRequestGet as __api_products_js_onRequestGet } from "C:\\Users\\erish\\Desktop\\Max\\functions\\api\\products.js"
import { onRequestOptions as __api_products_js_onRequestOptions } from "C:\\Users\\erish\\Desktop\\Max\\functions\\api\\products.js"
import { onRequestPost as __api_products_js_onRequestPost } from "C:\\Users\\erish\\Desktop\\Max\\functions\\api\\products.js"
import { onRequestPut as __api_products_js_onRequestPut } from "C:\\Users\\erish\\Desktop\\Max\\functions\\api\\products.js"
import { onRequestGet as __api_settings_js_onRequestGet } from "C:\\Users\\erish\\Desktop\\Max\\functions\\api\\settings.js"
import { onRequestOptions as __api_settings_js_onRequestOptions } from "C:\\Users\\erish\\Desktop\\Max\\functions\\api\\settings.js"
import { onRequestPost as __api_settings_js_onRequestPost } from "C:\\Users\\erish\\Desktop\\Max\\functions\\api\\settings.js"

export const routes = [
    {
      routePath: "/api/ai-description",
      mountPath: "/api",
      method: "OPTIONS",
      middlewares: [],
      modules: [__api_ai_description_js_onRequestOptions],
    },
  {
      routePath: "/api/ai-description",
      mountPath: "/api",
      method: "POST",
      middlewares: [],
      modules: [__api_ai_description_js_onRequestPost],
    },
  {
      routePath: "/api/categories",
      mountPath: "/api",
      method: "DELETE",
      middlewares: [],
      modules: [__api_categories_js_onRequestDelete],
    },
  {
      routePath: "/api/categories",
      mountPath: "/api",
      method: "GET",
      middlewares: [],
      modules: [__api_categories_js_onRequestGet],
    },
  {
      routePath: "/api/categories",
      mountPath: "/api",
      method: "OPTIONS",
      middlewares: [],
      modules: [__api_categories_js_onRequestOptions],
    },
  {
      routePath: "/api/categories",
      mountPath: "/api",
      method: "POST",
      middlewares: [],
      modules: [__api_categories_js_onRequestPost],
    },
  {
      routePath: "/api/orders",
      mountPath: "/api",
      method: "DELETE",
      middlewares: [],
      modules: [__api_orders_js_onRequestDelete],
    },
  {
      routePath: "/api/orders",
      mountPath: "/api",
      method: "GET",
      middlewares: [],
      modules: [__api_orders_js_onRequestGet],
    },
  {
      routePath: "/api/orders",
      mountPath: "/api",
      method: "OPTIONS",
      middlewares: [],
      modules: [__api_orders_js_onRequestOptions],
    },
  {
      routePath: "/api/orders",
      mountPath: "/api",
      method: "POST",
      middlewares: [],
      modules: [__api_orders_js_onRequestPost],
    },
  {
      routePath: "/api/orders",
      mountPath: "/api",
      method: "PUT",
      middlewares: [],
      modules: [__api_orders_js_onRequestPut],
    },
  {
      routePath: "/api/products",
      mountPath: "/api",
      method: "DELETE",
      middlewares: [],
      modules: [__api_products_js_onRequestDelete],
    },
  {
      routePath: "/api/products",
      mountPath: "/api",
      method: "GET",
      middlewares: [],
      modules: [__api_products_js_onRequestGet],
    },
  {
      routePath: "/api/products",
      mountPath: "/api",
      method: "OPTIONS",
      middlewares: [],
      modules: [__api_products_js_onRequestOptions],
    },
  {
      routePath: "/api/products",
      mountPath: "/api",
      method: "POST",
      middlewares: [],
      modules: [__api_products_js_onRequestPost],
    },
  {
      routePath: "/api/products",
      mountPath: "/api",
      method: "PUT",
      middlewares: [],
      modules: [__api_products_js_onRequestPut],
    },
  {
      routePath: "/api/settings",
      mountPath: "/api",
      method: "GET",
      middlewares: [],
      modules: [__api_settings_js_onRequestGet],
    },
  {
      routePath: "/api/settings",
      mountPath: "/api",
      method: "OPTIONS",
      middlewares: [],
      modules: [__api_settings_js_onRequestOptions],
    },
  {
      routePath: "/api/settings",
      mountPath: "/api",
      method: "POST",
      middlewares: [],
      modules: [__api_settings_js_onRequestPost],
    },
  ]