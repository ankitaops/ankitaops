const productsGrid = document.getElementById('products-grid');
const searchInput = document.getElementById('tea-search');
const filterButtons = document.querySelectorAll('#category-filters button');

let selectedCategory = 'All Teas';

function renderTeas(teas) {
    if (!teas.length) {
        productsGrid.innerHTML = '<p class="tl-no-results">No tea found</p>';
        return;
    }

    productsGrid.innerHTML = teas
        .map(
            (tea, idx) => `
        <article class="product-card">
            <div class="product-image">
                <span class="tag">${tea.tag || 'FRESH'}</span>
                <img src="${tea.image}" alt="${tea.name}">
            </div>

            <div class="product-info">
                <p class="category">${tea.category.toUpperCase()}</p>
                <h3>${tea.name}</h3>

                <p class="description">
                    ${tea.description}
                </p>

                <div class="rating">
                    ★★★★★ <span>(${tea.reviewsCount ?? 100} reviews)</span>
                </div>

                <div class="product-bottom">
                    <strong>₹${Number(tea.price).toLocaleString('en-IN')}</strong>
                    <button class="add-to-bag-btn" data-index="${idx}">Add to Bag +</button>
                </div>
            </div>
        </article>`
        )
        .join('');

    productsGrid.querySelectorAll('.add-to-bag-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
            const tea = teas[Number(btn.dataset.index)];
            if (tea && window.addToBag) {
                window.addToBag({
                    name: tea.name,
                    price: tea.price,
                    image: tea.image
                });
            }
        });
    });
}

async function fetchTeas() {
    const params = new URLSearchParams();
    if (selectedCategory && selectedCategory !== 'All Teas') {
        params.set('category', selectedCategory);
    }
    if (searchInput.value.trim()) {
        params.set('search', searchInput.value.trim());
    }

    try {
        const res = await fetch(`/api/teas?${params.toString()}`);
        if (!res.ok) {
            throw new Error(`HTTP ${res.status}`);
        }
        const teas = await res.json();
        renderTeas(teas);
    } catch (error) {
        productsGrid.innerHTML = '<p>Unable to load teas right now. Please try again later.</p>';
        console.error('Error loading teas:', error);
    }
}

filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
        filterButtons.forEach((b) => b.classList.remove('selected'));
        btn.classList.add('selected');
        selectedCategory = btn.textContent.trim();
        fetchTeas();
    });
});

searchInput.addEventListener('input', () => {
    fetchTeas();
});

fetchTeas();
