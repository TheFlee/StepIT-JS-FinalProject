const productContainer = document.getElementById("productContainer")
const viewMoreBtn = document.getElementById("viewMoreBtn")
const hideBtn = document.getElementById("hideBtn")

let allProducts = []
let productsLoaded = 0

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

const loadProducts = async () => {
    try {
        const res = await fetch("https://ilkinibadov.com/api/v1/products")
        const json = await res.json()
        allProducts = json.products

        productsLoaded = 0
        productContainer.innerHTML = ""
        loadMoreProducts(8)
    } catch (error) {
        console.error(error)
    }
}

const loadMoreProducts = (count) => {
    const remaining = allProducts.length - productsLoaded
    const toLoad = Math.min(count, remaining)

    const productsToRender = allProducts.slice(productsLoaded, productsLoaded + toLoad)

    productsToRender.forEach(product => {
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
            if (!e.target.closest(".add-to-basket")) {
                window.location.href = `product.html?id=${product._id}`
            }
        })

        productContainer.append(productCard)
    })

    productsLoaded += toLoad

    if (productsLoaded >= allProducts.length) viewMoreBtn.style.display = "none"
    else viewMoreBtn.style.display = "inline-block"
}

const addToBasket = async productId => {
    try {
        const accessToken = localStorage.getItem("accessToken")
        if (!accessToken) {
            alert("Failed to add to basket")
            return console.error("User not logged in")
        }

        const res = await fetch("https://ilkinibadov.com/api/v1/basket/add", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${accessToken}`
            },
            body: JSON.stringify({ productId, count: 1 })
        })

        if (res.status === 401) return console.error("Access token expired or invalid")
        await res.json()
        alert("Added to basket!")
    } catch (error) {
        console.error(error)
        alert("Failed to add to basket")
    }
}

productContainer.addEventListener("click", e => {
    const btn = e.target.closest(".add-to-basket")
    if (!btn) return
    const id = btn.getAttribute("data-id")
    addToBasket(id)
})

viewMoreBtn.addEventListener("click", () => loadMoreProducts(4))
const ourP = document.getElementById("ourP")

hideBtn.addEventListener("click", () => {
    productContainer.innerHTML = ""
    productsLoaded = 0
    loadMoreProducts(8)

    window.scrollTo({
        top: ourP.offsetTop,
        behavior: "smooth"
    })
})

window.addEventListener("load", loadProducts)

const categoryCards = document.querySelectorAll(".category-card")

categoryCards.forEach(card => {
    card.addEventListener("click", () => {
        const category = card.dataset.category
        const title = card.querySelector("h4").textContent

        searchTitle.textContent = title
        const filteredProducts = allProducts.filter(p => p.category.toLowerCase() === category.toLowerCase())

        searchResults.innerHTML = ""

        if (filteredProducts.length === 0) {
            searchResults.innerHTML = `<p class="col-span-4 text-center">No products in ${title}</p>`
        } else {
            filteredProducts.forEach(p => {
                const wrapper = document.createElement("div")
                wrapper.className = "cursor-pointer"

                wrapper.innerHTML = `
                    <div class="w-[270px] h-[250px] overflow-hidden bg-[#F5F5F5] mb-4 relative rounded-sm group">
                        <img src="${p.images[0]}" 
                             alt="${p.title}" 
                             class="w-full h-full object-contain">
                        <button 
                            data-id="${p._id}" 
                            class="add-to-basket absolute w-full h-10 bottom-0 left-0 bg-black text-white opacity-0 group-hover:opacity-100 transition-opacity duration-300 cursor-pointer">
                            Add to Basket
                        </button>
                    </div>
                    <h3 class="poppins-medium mb-2">${p.title}</h3>
                    <p class="poppins-semibold text-[18px] text-[#DB4444]">
                        ${p.currency} ${p.price}
                    </p>
                `

                wrapper.querySelector(".add-to-basket").addEventListener("click", async (e) => {
                    e.stopPropagation()
                    await addToBasket2(p._id)
                })

                wrapper.addEventListener("click", () => {
                    location.href = `product.html?id=${p._id}`
                })

                searchResults.appendChild(wrapper)
            })
        }

        searchPopup.classList.remove("hidden")
    })
})