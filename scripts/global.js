const userIcon = document.getElementById("userIcon")

if (userIcon) {
    userIcon.addEventListener("click", async e => {
        const token = localStorage.getItem("accessToken")
        if (!token) return

        e.preventDefault()

        try {
            const res = await fetch("https://ilkinibadov.com/api/v1/auth/me", {
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            })

            if (res.ok) {
                alert("You are already logged in!")
            } else {
                window.location.href = "./login.html"
            }
        } catch (error) {
            console.error(error)
            window.location.href = "./login.html"
        }
    })
}

const searchInput = document.getElementById("search")
const searchBtn = document.getElementById("searchBtn")
const searchPopup = document.getElementById("searchPopup")
const searchResults = document.getElementById("searchResults")
const searchTitle = document.getElementById("searchTitle")

let searchTimeout = null

function openPopup() { searchPopup.classList.remove("hidden") }
function closePopup() { searchPopup.classList.add("hidden") }

async function fetchSearchResults(query) {
    const url = `https://ilkinibadov.com/api/v1/search?searchterm=${encodeURIComponent(query)}`

    try {
        const res = await fetch(url)
        const json = await res.json()

        return Array.isArray(json.content) ? json.content : []
    } catch (error) {
        console.error(error)
        return []
    }
}

function renderResults(results, q) {
    searchTitle.textContent = results.length
        ? `Results for "${q}" (${results.length})`
        : `No results for "${q}"`

    searchResults.innerHTML = ""

    results.forEach((p) => {
        const wrapper = document.createElement("div")
        wrapper.className = "cursor-pointer"

        wrapper.innerHTML = `
            <div class="w-[270px] h-[250px] overflow-hidden bg-[#F5F5F5] mb-4 relative rounded-sm group">
                <img src="${p.image}" 
                     alt="${p.title}" 
                     class="w-full h-full object-contain">
                <button 
                    data-id="${p.id}" 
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
            await addToBasket2(p.id)
        })

        wrapper.addEventListener("click", () => {
            location.href = `/product.html?id=${p.id}`
        })

        searchResults.appendChild(wrapper)
    })

    openPopup()
}

const addToBasket2 = async (productId) => {
    try {
        const accessToken = localStorage.getItem("accessToken")
        if (!accessToken) {
            alert("Please log in first!")
            return
        }

        const res = await fetch("https://ilkinibadov.com/api/v1/basket/add", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${accessToken}`
            },
            body: JSON.stringify({ productId, count: 1 })
        })

        if (res.status === 401) {
            alert("Your session expired. Please log in again.")
            return
        }

        await res.json()
        alert("Added to basket!")
    } catch (error) {
        console.error(error)
        alert("Failed to add to basket")
    }
}

searchInput.addEventListener("input", () => {
    const q = searchInput.value.trim()
    if (!q) return closePopup()

    if (searchTimeout) clearTimeout(searchTimeout)

    searchTimeout = setTimeout(async () => {
        const results = await fetchSearchResults(q)
        renderResults(results, q)
    }, 300)
})

searchPopup.addEventListener("click", (e) => {
    if (e.target === searchPopup) closePopup()
})
