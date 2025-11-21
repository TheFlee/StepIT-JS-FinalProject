const basketContainer = document.getElementById("basketContainer")
const basketTitle = document.getElementById("basketTitle")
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

    options.headers = {
        ...(options.headers || {}),
        "Authorization": `Bearer ${accessToken}`
    }
    let res = await fetch(url, options)

    if (res.status === 401) {
        accessToken = await refreshAccessToken()
        if (!accessToken) return null
        options.headers["Authorization"] = `Bearer ${accessToken}`
        res = await fetch(url, options)
    }

    return res
}

const renderBasket = (basketItems) => {
    basketContainer.innerHTML = ""

    let totalPrice = 0
    basketItems.forEach(product => {
        totalPrice += parseFloat(product.total)
    })

    const totalPriceEl = document.getElementById("totalPrice")
    totalPriceEl.innerHTML = `Total Price: <span class="text-[#DB4444]">${basketItems[0]?.currency || ''} ${totalPrice.toFixed(2)}</span>`

    if (basketItems.length === 0) {
        basketContainer.innerHTML = `
            <div class="col-span-4 text-center text-gray-500 py-20">
                Your basket is empty
            </div>
        `
        basketTitle.textContent = `Basket (0)`
        return
    }

    basketItems.forEach(product => {
        const title = product.title
        const price = parseFloat(product.total)
        const quantity = product.count
        const currency = product.currency
        const imageUrl = product.image

        const productCard = document.createElement("div")
        productCard.className = "w-[270px] h-[320px] flex flex-col justify-center relative"

        productCard.innerHTML = `
            <div class="w-[270px] h-[250px] overflow-hidden bg-[#F5F5F5] mb-4 relative rounded-sm">
                <img src="${imageUrl}" alt="${title}" class="w-full h-full object-contain">
                <button class="remove-product absolute top-2 right-2 w-6 h-6 cursor-pointer">
                    <img src="./assets/icons/icon-delete.svg" alt="remove" class="w-full h-full" />
                </button>
            </div>
            <h3 class="poppins-medium mb-2">${title} (${quantity})</h3>
            <p class="poppins-semibold text-[18px] text-[#DB4444]">${currency} ${price}</p>
        `

        const removeBtn = productCard.querySelector(".remove-product")
        removeBtn.addEventListener("click", async () => {
            try {
                const res = await authFetch(
                    `https://ilkinibadov.com/api/v1/basket/delete/${product.id}`,
                    { method: "DELETE" }
                )

                if (!res) return
                const data = await res.json()
                if (data.success) {
                    loadBasketProducts()
                }
            } catch (error) {
                console.error(error)
            }
        })

        productCard.addEventListener("click", e => {
            if (!e.target.closest(".remove-product")) {
                window.location.href = `product.html?id=${product.productId}`
            }
        })

        basketContainer.append(productCard)
    })

    basketTitle.textContent = `Basket (${basketItems.length})`
}

const loadBasketProducts = async () => {
    try {
        const res = await authFetch("https://ilkinibadov.com/api/v1/basket/products")
        const json = await res.json()
        renderBasket(json.content)
    } catch (error) {
        console.error(error)
    }
}

const clearBasket = async () => {
    try {
        const res = await authFetch("https://ilkinibadov.com/api/v1/basket/products")
        const data = await res.json()
        const products = data.content || []

        await Promise.all(
            products.map(item =>
                authFetch(`https://ilkinibadov.com/api/v1/basket/delete/${item.id}`, { method: "DELETE" })
            )
        )
        loadBasketProducts()
    } catch (error) {
        console.error(error)
    }
}

const clearAllBtn = document.getElementById("clearAllBtn")
clearAllBtn.addEventListener("click", clearBasket)

window.addEventListener("load", loadBasketProducts)
