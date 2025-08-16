const {default: axios} = require("axios");

// ek enstance create krte hai taki in futur, kabhi koi url me koi changes aaye to pura url change na karna pde

export const BASE_URL = "http://localhost:9000"

export const clientServer = axios.create({
    baseURL: BASE_URL,
})