const productDetailsContainer = document.getElementById("productDetails")
const ACCESS_KEY = "accessToken"
const REFRESH_KEY = "refreshToken"

const refreshAccessToken = async () => {
    const refreshToken = localStorage.getItem(REFRESH_KEY)
    try {
        const res = await fetch("https://ilkinibadov.com/api/v1/auth/refresh", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ refreshToken })
        })
        const data = await res.json()
        localStorage.setItem(ACCESS_KEY, data.accessToken)
        return data.accessToken
    } catch (error) {
        console.error(error)
    }
}

const authFetch = async (url, options = {}) => {
    let accessToken = localStorage.getItem(ACCESS_KEY)
    options.headers = { ...(options.headers || {}), "Authorization": `Bearer ${accessToken}` }

    let res = await fetch(url, options)

    if (res.status === 401) {
        accessToken = await refreshAccessToken()
        if (!accessToken) return null
        options.headers["Authorization"] = `Bearer ${accessToken}`
        res = await fetch(url, options)
    }

    return res
}

const urlParams = new URLSearchParams(window.location.search)
const productId = urlParams.get("id")

const loadProductDetails = async () => {
    try {
        const res = await authFetch(`https://ilkinibadov.com/api/v1/products/${productId}/details`)
        const product = await res.json()

        let quantity = 1

        productDetailsContainer.innerHTML = `
            <div class="flex justify-between">
                <div class="flex flex-col gap-4 mr-[30px]">
                    ${product.images.map((img, index) => `
                        <img src="${img}" data-index="${index}" class="thumb w-[170px] h-[140px] object-contain bg-[#f5f5f5] cursor-pointer">
                    `).join("")}
                </div>

                <div class="mr-[70px]">
                    <img id="mainImage" src="${product.images[0]}" class="w-[500px] h-[600px] object-contain bg-[#f5f5f5]">
                </div>

                <div class="w-[400px] flex flex-col justify-between">
                    <div>
                        <h1 class="text-[24px] inter-semibold">${product.title}</h1>
                        <p class="text-[14px] border-l pl-4 border-[#00000050] text-[#00FF66] my-4">${product.stock > 0 ? "In Stock" : "Out of Stock"}</p>
                        <p class="text-[24px] inter mb-6">${product.currency} ${product.price}</p>
                        <p class="text-[14px]">${product.description || "No description available."}</p>
                        <hr class="text-[#00000050] my-6">
                    </div>
                    <div>
                        <div class="flex justify-between items-center">
                            <div class="flex items-center border border-[#00000050] rounded-sm overflow-hidden">
                                <button id="minusBtn" class="w-[40px] h-[45px] text-[24px] cursor-pointer hover:bg-[#e5e5e5]">-</button>
                                <span id="quantityDisplay" class="text-[20px] w-[80px] flex justify-center poppins-medium h-full border-l py-[7px] border-[#00000050]">${quantity}</span>
                                <button id="plusBtn" class="w-[40px] h-[45px] text-[24px] bg-[#DB4444] text-white hover:bg-[#C53D3D] cursor-pointer">+</button>
                            </div>
                            <button id="addToBasketBtn" class="w-[224px] h-[45px] bg-[#DB4444] text-white rounded-sm poppins-medium hover:bg-[#C53D3D]">
                                Add to Basket
                            </button>
                        </div>
                        <div class="border border-[#00000050] rounded flex flex-col py-4 mt-10">
                            <div class="flex pl-4 items-center gap-4">
                                <img class="w-[40px] h-[40px]" src="./assets/icons/icon-delivery.svg" alt="delivery.svg">
                                <div class="flex flex-col gap-2">
                                    <h3 class="poppins-medium">Free Delivery</h3>
                                    <a class="poppins-medium text-[12px] underline" href="">Enter your postal code for Delivery Availability</a>
                                </div>
                            </div>
                            <hr class="my-4 border-[#00000050]">
                            <div class="flex pl-4 items-center gap-4">
                                <img class="w-[40px] h-[40px]" src="./assets/icons/icon-return.svg" alt="return.svg">
                                <div class="flex flex-col gap-2">
                                    <h3 class="poppins-medium">Return Delivery</h3>
                                    <p class="poppins-medium text-[12px]">Free 30 Days Delivery Returns. <a class="underline" href="">Details</a></p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            
        `

        const mainImage = document.getElementById("mainImage")
        document.querySelectorAll(".thumb").forEach(thumb => {
            thumb.addEventListener("click", () => {
                const index = thumb.dataset.index
                mainImage.src = product.images[index]
            })
        })

        const quantityDisplay = document.getElementById("quantityDisplay")

        document.getElementById("minusBtn").addEventListener("click", () => {
            if (quantity > 1) quantity--
            quantityDisplay.textContent = quantity
        })

        document.getElementById("plusBtn").addEventListener("click", () => {
            quantity++
            quantityDisplay.textContent = quantity
        })

        document.getElementById("addToBasketBtn").addEventListener("click", async () => {
            await authFetch("https://ilkinibadov.com/api/v1/basket/add", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ productId, count: quantity })
            })
            alert("Added to basket!")
        })

        loadRelatedItems(productId)
    } catch (error) {
        console.error(error)
    }
}

const loadRelatedItems = async id => {
    const res = await authFetch(`https://ilkinibadov.com/api/v1/products/${id}/similar`)
    const items = await res.json()

    const container = document.getElementById("relatedItems")
    container.innerHTML = ""

    items.slice(0, 4).forEach(product => {
        const title = product.title
        const price = product.price
        const imageUrl = product.images[0]
        const currency = product.currency

        const productCard = document.createElement("div")
        const styleString = "w-[270px] h-[320px] flex flex-col justify-center group"
        styleString.split(" ").forEach(style => productCard.classList.add(style))

        productCard.innerHTML = `
            <div class="w-[270px] h-[250px] overflow-hidden bg-[#F5F5F5] mb-4 relative rounded-sm">
                <img src="${imageUrl}" alt="${title}" class="w-full h-full object-contain">
                <button data-id="${product._id}" class="add-to-basket absolute w-full h-10 bottom-0 left-0 bg-black text-white opacity-0 group-hover:opacity-100 transition-opacity duration-300 cursor-pointer">
                    Add to Basket
                </button>
            </div>
            <h3 class="poppins-medium mb-2">${title}</h3>
            <p class="poppins-semibold text-[18px] text-[#DB4444]">${currency} ${price}</p>
        `

        productCard.addEventListener("click", e => {
            if (!e.target.classList.contains("add-to-basket")) {
                window.location.href = `product.html?id=${product._id}`
            }
        })

        container.append(productCard)
    })

    container.addEventListener("click", e => {
        const btn = e.target.closest(".add-to-basket")
        const id = btn.getAttribute("data-id")
        addToBasket(id)
    })
}

const addToBasket = async productId => {
    try {
        const accessToken = localStorage.getItem("accessToken")

        if (!accessToken) {
            console.error("User not logged in")
            return
        }

        const res = await fetch("https://ilkinibadov.com/api/v1/basket/add", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${accessToken}`
            },
            body: JSON.stringify({
                productId,
                count: 1
            })
        })

        if (res.status === 401) {
            console.error("Access token expired or invalid")
            return
        }

        const json = await res.json()
        alert("Added to basket!")

    } catch (error) {
        console.error(error)
    }
}

window.addEventListener("load", loadProductDetails)
