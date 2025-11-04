import Vue from 'vue'
import App from './App.vue'
import axios from 'axios'  // 引入Axios
axios.defaults.baseURL = 'http://localhost:3001/api'

Vue.prototype.$axios = axios
Vue.config.productionTip = false
new Vue({ render: h => h(App) }).$mount('#app')

// 设置基础URL，指向你的后端服务（3001端口）
